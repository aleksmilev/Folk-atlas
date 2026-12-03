import { useCallback, useEffect, useRef, useState, type TransitionEvent } from 'react'
import {
  ETHNO_CATEGORIES,
  getCategoryHTML,
  type EthnoCategory,
} from '../data/ethnoData'

type EthnoPanelProps = {
  open: boolean
  regionName?: string
  onExitRegion?: () => void
}

export function EthnoPanel({ open, regionName, onExitRegion }: EthnoPanelProps) {
  const [rendered, setRendered] = useState(open)
  const [visible, setVisible] = useState(open)
  const [activeCategory, setActiveCategory] = useState<EthnoCategory | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [loadedHtml, setLoadedHtml] = useState('')

  const stickyHeaderRef = useRef<HTMLDivElement>(null)
  const contentAreaRef = useRef<HTMLDivElement>(null)
  const loadTimerRef = useRef<number | null>(null)
  const flipFrameRef = useRef<number | null>(null)

  const displayRegion = regionName?.trim() || 'Монтана'

  const clearTimers = useCallback(() => {
    if (loadTimerRef.current !== null) {
      window.clearTimeout(loadTimerRef.current)
      loadTimerRef.current = null
    }
    if (flipFrameRef.current !== null) {
      cancelAnimationFrame(flipFrameRef.current)
      flipFrameRef.current = null
    }
  }, [])

  const closeCategory = useCallback(() => {
    clearTimers()
    setActiveCategory(null)
    setIsLoading(false)
    setLoadedHtml('')
  }, [clearTimers])

  useEffect(() => {
    if (open) {
      setRendered(true)
      const id = requestAnimationFrame(() => {
        requestAnimationFrame(() => setVisible(true))
      })
      return () => cancelAnimationFrame(id)
    }
    setVisible(false)
    closeCategory()
  }, [open, closeCategory])

  useEffect(() => {
    closeCategory()
  }, [displayRegion, closeCategory])

  useEffect(() => clearTimers, [clearTimers])

  useEffect(() => {
    if (!open) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      e.preventDefault()
      if (activeCategory !== null) {
        closeCategory()
      } else {
        onExitRegion?.()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, activeCategory, closeCategory, onExitRegion])

  const onTransitionEnd = (e: TransitionEvent<HTMLElement>) => {
    if (e.target !== e.currentTarget) return
    if (e.propertyName !== 'opacity') return
    if (!open) setRendered(false)
  }

  const openCategory = (category: EthnoCategory, cardEl: HTMLElement) => {
    clearTimers()
    const firstRect = cardEl.getBoundingClientRect()

    setActiveCategory(category)
    setIsLoading(true)
    setLoadedHtml('')

    if (contentAreaRef.current) {
      contentAreaRef.current.scrollTop = 0
    }

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (!prefersReducedMotion) {
      flipFrameRef.current = requestAnimationFrame(() => {
        const header = stickyHeaderRef.current
        if (!header) return
        const lastRect = header.getBoundingClientRect()
        if (!lastRect.width || !lastRect.height) return

        const deltaX = firstRect.left - lastRect.left
        const deltaY = firstRect.top - lastRect.top
        const scaleX = firstRect.width / lastRect.width
        const scaleY = firstRect.height / lastRect.height

        header.style.transition = 'none'
        header.style.transform = `translate(${deltaX}px, ${deltaY}px) scale(${scaleX}, ${scaleY})`

        flipFrameRef.current = requestAnimationFrame(() => {
          header.style.transition = 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)'
          header.style.transform = 'translate(0, 0) scale(1, 1)'
        })
      })
    }

    loadTimerRef.current = window.setTimeout(() => {
      setLoadedHtml(getCategoryHTML(displayRegion, category.key, category.title))
      setIsLoading(false)
      if (contentAreaRef.current) {
        contentAreaRef.current.scrollTop = 0
      }
    }, 450)
  }

  if (!rendered) return null

  const detailOpen = activeCategory !== null

  return (
    <aside
      id="ethno-panel"
      className={visible ? 'is-open' : undefined}
      aria-hidden={!visible}
      aria-label={regionName ? `Информация за ${regionName}` : 'Етнографски характеристики'}
      onTransitionEnd={onTransitionEnd}
    >
      <div className={detailOpen ? 'ethno-region-bar recede-back' : 'ethno-region-bar'}>
        <div>
          <div className="ethno-region-label">Избрана област</div>
          <div className="ethno-region-name">{displayRegion}</div>
        </div>
      </div>

      <div className="ethno-menu">
        {ETHNO_CATEGORIES.map((category) => {
          const isSelected = activeCategory?.key === category.key
          const cardClass = [
            'ethno-card',
            detailOpen && !isSelected ? 'recede-back' : '',
          ]
            .filter(Boolean)
            .join(' ')

          return (
            <button
              key={category.key}
              type="button"
              className={cardClass}
              data-category={category.key}
              style={isSelected ? { opacity: 0 } : undefined}
              onClick={(e) => openCategory(category, e.currentTarget)}
            >
              <span className="ethno-card-title">{category.title}</span>
              <span className="ethno-card-arrow">→</span>
            </button>
          )
        })}
      </div>

      <div className={detailOpen ? 'ethno-detail-view active' : 'ethno-detail-view'}>
        <div className="ethno-sticky-header" ref={stickyHeaderRef}>
          <button
            type="button"
            className="ethno-back-btn"
            title="Назад"
            aria-label="Назад"
            onClick={closeCategory}
          >
            ←
          </button>
          <div>
            <h3 className="ethno-active-title">{activeCategory?.title ?? ''}</h3>
            <div className="ethno-active-subtitle">Област {displayRegion}</div>
          </div>
        </div>

        <div className="ethno-content-area" ref={contentAreaRef}>
          {isLoading ? (
            <div className="ethno-loader">
              <div className="ethno-skeleton title" />
              <div className="ethno-skeleton" />
              <div className="ethno-skeleton" />
              <div className="ethno-skeleton block" />
              <div className="ethno-skeleton short" />
              <div className="ethno-skeleton" />
            </div>
          ) : (
            <div dangerouslySetInnerHTML={{ __html: loadedHtml }} />
          )}
        </div>
      </div>
    </aside>
  )
}
