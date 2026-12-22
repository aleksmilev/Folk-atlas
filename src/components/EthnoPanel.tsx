import { useCallback, useEffect, useRef, useState, type TransitionEvent } from 'react'
import {
  ETHNO_CATEGORIES,
  clearRegionImageCache,
  loadCategoryHTML,
  prefetchRegionData,
  type EthnoCategory,
} from '../data/ethnoData'

type EthnoPanelProps = {
  open: boolean
  regionName?: string
  onExitRegion?: () => void
}

type ActiveDetail = {
  region: string
  category: EthnoCategory
  loading: boolean
  html: string
  error: string | null
}

export function EthnoPanel({ open, regionName, onExitRegion }: EthnoPanelProps) {
  const [rendered, setRendered] = useState(open)
  const [visible, setVisible] = useState(open)
  const [detail, setDetail] = useState<ActiveDetail | null>(null)

  const stickyHeaderRef = useRef<HTMLDivElement>(null)
  const contentAreaRef = useRef<HTMLDivElement>(null)
  const loadTimerRef = useRef<number | null>(null)
  const flipFrameRef = useRef<number | null>(null)
  const requestIdRef = useRef(0)

  const displayRegion = regionName?.trim() || 'Монтана'

  if (open && !rendered) {
    setRendered(true)
  }

  const currentDetail = open && detail?.region === displayRegion ? detail : null

  const clearTimers = useCallback(() => {
    requestIdRef.current += 1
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
    setDetail(null)
  }, [clearTimers])

  useEffect(() => {
    if (open) {
      prefetchRegionData(displayRegion)
      let inner = 0
      const outer = requestAnimationFrame(() => {
        inner = requestAnimationFrame(() => setVisible(true))
      })
      return () => {
        cancelAnimationFrame(outer)
        cancelAnimationFrame(inner)
        // Leaving this region (switch or close) drops its held image blobs.
        clearRegionImageCache()
      }
    }
    clearRegionImageCache()
    const frame = requestAnimationFrame(() => setVisible(false))
    clearTimers()
    return () => cancelAnimationFrame(frame)
  }, [open, displayRegion, clearTimers])

  useEffect(() => clearTimers, [clearTimers])

  useEffect(() => {
    if (!open) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      e.preventDefault()
      if (currentDetail !== null) {
        closeCategory()
      } else {
        onExitRegion?.()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, currentDetail, closeCategory, onExitRegion])

  const onTransitionEnd = (e: TransitionEvent<HTMLElement>) => {
    if (e.target !== e.currentTarget || e.propertyName !== 'opacity') return
    if (!open) {
      setRendered(false)
      setDetail(null)
    }
  }

  const openCategory = (category: EthnoCategory, cardEl: HTMLElement) => {
    clearTimers()
    const ticket = requestIdRef.current
    const firstRect = cardEl.getBoundingClientRect()

    setDetail({ region: displayRegion, category, loading: true, html: '', error: null })
    if (contentAreaRef.current) contentAreaRef.current.scrollTop = 0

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

    const htmlPromise = loadCategoryHTML(displayRegion, category.key, category.title)
    const minDelayMs = prefersReducedMotion ? 0 : 450
    loadTimerRef.current = window.setTimeout(() => {
      loadTimerRef.current = null
      void htmlPromise
        .then((html) => {
          if (ticket !== requestIdRef.current) return
          setDetail({ region: displayRegion, category, loading: false, html, error: null })
          if (contentAreaRef.current) contentAreaRef.current.scrollTop = 0
        })
        .catch((error: unknown) => {
          if (ticket !== requestIdRef.current) return
          setDetail({
            region: displayRegion,
            category,
            loading: false,
            html: '',
            error: error instanceof Error ? error.message : String(error),
          })
        })
    }, minDelayMs)
  }

  if (!rendered) return null

  const detailOpen = currentDetail !== null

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
        <button
          type="button"
          className="ethno-close-btn"
          title="Към картата (Esc)"
          aria-label="Обратно към картата"
          onClick={onExitRegion}
        >
          ✕
        </button>
      </div>

      <div className="ethno-menu">
        {ETHNO_CATEGORIES.map((category) => {
          const isSelected = currentDetail?.category.key === category.key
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
            <h3 className="ethno-active-title">{currentDetail?.category.title ?? ''}</h3>
            <div className="ethno-active-subtitle">Област {displayRegion}</div>
          </div>
          <button
            type="button"
            className="ethno-close-btn"
            title="Към картата"
            aria-label="Обратно към картата"
            onClick={onExitRegion}
          >
            ✕
          </button>
        </div>

        <div className="ethno-content-area" ref={contentAreaRef}>
          {currentDetail?.loading ? (
            <div className="ethno-loader">
              <div className="ethno-skeleton title" />
              <div className="ethno-skeleton" />
              <div className="ethno-skeleton" />
              <div className="ethno-skeleton block" />
              <div className="ethno-skeleton short" />
              <div className="ethno-skeleton" />
            </div>
          ) : currentDetail?.error ? (
            <p className="ethno-load-error" role="alert">
              Информацията не можа да се зареди: {currentDetail.error}
            </p>
          ) : (
            <div dangerouslySetInnerHTML={{ __html: currentDetail?.html ?? '' }} />
          )}
        </div>
      </div>
    </aside>
  )
}
