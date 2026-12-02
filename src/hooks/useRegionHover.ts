import {
  useCallback,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from 'react'
import { HOVER_DELAY } from '../map/constants'
import type { FolkMapApi } from '../components/FolkMap'

export function useRegionHover(mapApiRef: RefObject<FolkMapApi | null>) {
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [tipText, setTipText] = useState('')
  const [tipVisible, setTipVisible] = useState(false)
  const [tipStyle, setTipStyle] = useState<CSSProperties>({})
  const hoverRegionRef = useRef<SVGPathElement | null>(null)
  const hoverTimerRef = useRef(0)
  const hoverPosRef = useRef({ x: 0, y: 0 })

  const clearRegionHover = useCallback(() => {
    clearTimeout(hoverTimerRef.current)
    hoverTimerRef.current = 0
    hoverRegionRef.current = null
    setHoveredId(null)
  }, [])

  const hide = useCallback(() => {
    setTipVisible(false)
    clearRegionHover()
  }, [clearRegionHover])

  const trackRegionHover = useCallback(
    (region: SVGPathElement | null, x: number, y: number) => {
      hoverPosRef.current = { x, y }
      if (region === hoverRegionRef.current) return
      clearRegionHover()
      if (!region) return
      hoverRegionRef.current = region
      const id = region.dataset.id ?? null
      hoverTimerRef.current = window.setTimeout(() => {
        hoverTimerRef.current = 0
        const current = hoverRegionRef.current
        if (current !== region) return
        const api = mapApiRef.current
        if (api?.isDragging()) {
          clearRegionHover()
          return
        }
        const still =
          document.elementFromPoint(hoverPosRef.current.x, hoverPosRef.current.y)?.closest('.region') ===
          region
        if (still) setHoveredId(id)
        else clearRegionHover()
      }, HOVER_DELAY)
    },
    [clearRegionHover, mapApiRef],
  )

  const onPointerMoveIdle = useCallback(
    (e: ReactPointerEvent<SVGSVGElement>) => {
      const region = (e.target as Element).closest?.('.region') as SVGPathElement | null
      if (region && e.pointerType === 'mouse') {
        trackRegionHover(region, e.clientX, e.clientY)
        const root = mapApiRef.current?.getRoot()
        if (!root) return
        const r = root.getBoundingClientRect()
        setTipText(region.dataset.name ?? '')
        setTipVisible(true)
        // Position after paint so offsetWidth is available; approximate first.
        setTipStyle({
          left: `${Math.max(0, e.clientX - r.left + 12)}px`,
          top: `${Math.max(0, e.clientY - r.top - 34)}px`,
        })
        requestAnimationFrame(() => {
          const tip = root.querySelector('.tip') as HTMLElement | null
          if (!tip) return
          const width = tip.offsetWidth
          setTipStyle({
            left: `${Math.max(0, Math.min(r.width - width, e.clientX - r.left + 12))}px`,
            top: `${Math.max(0, e.clientY - r.top - 34)}px`,
          })
        })
      } else {
        hide()
      }
    },
    [hide, mapApiRef, trackRegionHover],
  )

  return {
    hoveredId,
    tipText,
    tipVisible,
    tipStyle,
    hide,
    onPointerMoveIdle,
  }
}
