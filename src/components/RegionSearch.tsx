import { useCallback, useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react'
import { SEARCH_DELAY, SEARCH_MIN } from '../map/constants'
import { normalize, rankResults, type SearchItem } from '../map/searchIndex'

type RegionSearchProps = {
  onChoose: (item: SearchItem) => void
  /** When a region is selected (search or map), clear the field. */
  selectedId?: string
}

export function RegionSearch({ onChoose, selectedId = '' }: RegionSearchProps) {
  const fieldRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const statusRef = useRef<HTMLSpanElement>(null)
  const [value, setValue] = useState('')
  const [results, setResults] = useState<SearchItem[]>([])
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const [status, setStatus] = useState('')
  const composingRef = useRef(false)
  const readyQueryRef = useRef<string | null>(null)
  const revisionRef = useRef(0)
  const timerRef = useRef(0)

  const closeSuggestions = useCallback(() => {
    setOpen(false)
    setActiveIndex(-1)
    fieldRef.current?.removeAttribute('aria-activedescendant')
  }, [])

  const cancelSearch = useCallback(() => {
    clearTimeout(timerRef.current)
    timerRef.current = 0
    revisionRef.current++
  }, [])

  const showSuggestions = useCallback((nextResults: SearchItem[], query: string) => {
    if (
      readyQueryRef.current !== query ||
      document.activeElement !== fieldRef.current ||
      composingRef.current
    ) {
      return
    }
    setResults(nextResults)
    setActiveIndex(-1)
    fieldRef.current?.removeAttribute('aria-activedescendant')
    setOpen(true)
    setStatus(nextResults.length ? `Намерени области: ${nextResults.length}` : 'Няма намерени области')
  }, [])

  const schedule = useCallback(
    (raw: string) => {
      cancelSearch()
      closeSuggestions()
      readyQueryRef.current = null
      setResults([])
      setStatus('')
      const q = normalize(raw)
      if (composingRef.current || [...q].length < SEARCH_MIN) return
      const ticket = revisionRef.current
      timerRef.current = window.setTimeout(() => {
        timerRef.current = 0
        if (
          ticket !== revisionRef.current ||
          normalize(fieldRef.current?.value ?? '') !== q ||
          composingRef.current
        ) {
          return
        }
        const ranked = rankResults(q)
        readyQueryRef.current = q
        showSuggestions(ranked, q)
      }, SEARCH_DELAY)
    },
    [cancelSearch, closeSuggestions, showSuggestions],
  )

  useEffect(() => () => cancelSearch(), [cancelSearch])

  const clearField = useCallback(() => {
    cancelSearch()
    closeSuggestions()
    readyQueryRef.current = null
    setResults([])
    setValue('')
  }, [cancelSearch, closeSuggestions])

  const [prevSelectedId, setPrevSelectedId] = useState(selectedId)

  if (selectedId !== prevSelectedId) {
    setPrevSelectedId(selectedId)
    if (selectedId) {
      setOpen(false)
      setActiveIndex(-1)
      setResults([])
      setValue('')
    }
  }

  useEffect(() => {
    if (!selectedId) return
    cancelSearch()
    readyQueryRef.current = null
    fieldRef.current?.removeAttribute('aria-activedescendant')
  }, [selectedId, cancelSearch])

  const chooseRegion = (item: SearchItem) => {
    clearField()
    fieldRef.current?.blur()
    setStatus(`Избрана област: ${item.name}`)
    onChoose(item)
  }

  const setActive = (i: number) => {
    if (!results.length) return
    const next = (i + results.length) % results.length
    setActiveIndex(next)
    const el = listRef.current?.children[next] as HTMLElement | undefined
    if (el) {
      fieldRef.current?.setAttribute('aria-activedescendant', el.id)
      el.scrollIntoView({ block: 'nearest' })
    }
  }

  const onKeyDown = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      if (open) e.stopPropagation()
      cancelSearch()
      closeSuggestions()
      readyQueryRef.current = null
      e.preventDefault()
      return
    }
    if (!open || !results.length || e.nativeEvent.isComposing) return
    if (e.key === 'ArrowDown') {
      setActive(activeIndex + 1)
      e.preventDefault()
    } else if (e.key === 'ArrowUp') {
      setActive(activeIndex < 0 ? results.length - 1 : activeIndex - 1)
      e.preventDefault()
    } else if (e.key === 'Enter') {
      e.preventDefault()
      chooseRegion(results[activeIndex < 0 ? 0 : activeIndex])
    }
  }

  return (
    <div className="search" role="search">
      <div className="searchbox">
        <svg
          width="19"
          height="19"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <circle cx="10.8" cy="10.8" r="6.8" />
          <path d="m16 16 4.5 4.5" />
        </svg>
        <input
          ref={fieldRef}
          id="region-search"
          type="text"
          placeholder="Потърси област в България"
          aria-label="Потърси област"
          role="combobox"
          aria-autocomplete="list"
          aria-controls="region-suggestions"
          aria-expanded={open}
          autoComplete="off"
          spellCheck={false}
          value={value}
          onChange={(e) => {
            setValue(e.target.value)
            schedule(e.target.value)
          }}
          onCompositionStart={() => {
            composingRef.current = true
            cancelSearch()
            closeSuggestions()
          }}
          onCompositionEnd={() => {
            composingRef.current = false
            schedule(fieldRef.current?.value ?? '')
          }}
          onFocus={() => {
            if (readyQueryRef.current === normalize(value) && readyQueryRef.current !== null) {
              showSuggestions(results, readyQueryRef.current)
            }
          }}
          onBlur={closeSuggestions}
          onKeyDown={onKeyDown}
        />
        <button
          type="button"
          className="search-clear"
          aria-label="Изчисти търсенето"
          hidden={!value}
          onClick={() => {
            setValue('')
            schedule('')
            fieldRef.current?.focus()
          }}
        >
          <svg
            width="19"
            height="19"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="m6 6 12 12M18 6 6 18" />
          </svg>
        </button>
      </div>
      <div
        ref={listRef}
        id="region-suggestions"
        className="suggestions"
        role="listbox"
        hidden={!open}
      >
        {open && !results.length ? (
          <div className="empty">Няма намерени области</div>
        ) : (
          results.map((item, j) => (
            <button
              key={item.id}
              type="button"
              className="option"
              id={`suggest-${item.id}`}
              role="option"
              aria-selected={j === activeIndex}
              tabIndex={-1}
              onPointerDown={(ev) => ev.preventDefault()}
              onClick={() => chooseRegion(item)}
            >
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                aria-hidden="true"
              >
                <path d="M20 10c0 5-8 10-8 10S4 15 4 10a8 8 0 1 1 16 0Z" />
                <circle cx="12" cy="10" r="2.5" />
              </svg>
              <span className="result-copy">
                <span>{item.name}</span>
                <span className="result-subtitle">Област · България</span>
              </span>
              <svg
                className="result-arrow"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="m9 6 6 6-6 6" />
              </svg>
            </button>
          ))
        )}
      </div>
      <span ref={statusRef} className="searchstatus" role="status" aria-live="polite">
        {status}
      </span>
    </div>
  )
}
