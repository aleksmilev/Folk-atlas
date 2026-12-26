import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MutableRefObject,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type WheelEvent as ReactWheelEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
} from 'react'
import { applyZoom, clampCamera, fitSize, homeViewBox, type ViewBox } from '../map/camera'
import { HOME } from '../map/constants'
import { MapChrome } from './MapChrome'
import { MapContext } from './MapContext'

type PointerSample = { x: number; y: number; sx: number; sy: number }

export type FolkMapApi = {
  getSvg: () => SVGSVGElement | null
  getRoot: () => HTMLDivElement | null
  getCamera: () => { z: number; c: ViewBox }
  setCamera: (z: number, c: ViewBox) => void
  draw: (clamp?: boolean) => void
  world: (clientX: number, clientY: number) => { x: number; y: number }
  fitSize: (zoom: number) => [number, number]
  zoomAt: (factor: number, worldX: number, worldY: number) => void
  reset: () => void
  hideTipAndHover: () => void
  isDragging: () => boolean
  wasMoved: () => boolean
}

type FolkMapProps = {
  searchSlot?: ReactNode
  regions?: ReactNode
  labels?: ReactNode
  cancelFlightRef?: MutableRefObject<(() => void) | null>
  tipText?: string
  tipStyle?: CSSProperties
  tipVisible?: boolean
  onPointerMoveIdle?: (e: ReactPointerEvent<SVGSVGElement>) => void
  onPointerLeaveMap?: () => void
  onRegionSelect?: (id: string) => void
  /** Fired on user pan/zoom — not during programmatic camera flights. */
  onUserNavigate?: () => void
  /**
   * While true, the first pan/zoom gesture is consumed as a dismiss: it calls
   * `onDismissGesture` instead of moving the camera, so the caller can fly it back.
   */
  dismissOnNavigate?: boolean
  onDismissGesture?: () => void
  /** Fired after a hard reset to the home view (reset button / Home key). */
  onReset?: () => void
  mapApiRef?: MutableRefObject<FolkMapApi | null>
}

export function FolkMap({
  searchSlot,
  regions,
  labels,
  cancelFlightRef,
  tipText,
  tipStyle,
  tipVisible,
  onPointerMoveIdle,
  onPointerLeaveMap,
  onRegionSelect,
  onUserNavigate,
  dismissOnNavigate,
  onDismissGesture,
  onReset,
  mapApiRef,
}: FolkMapProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const zRef = useRef(1)
  const cRef = useRef<ViewBox>([...HOME])
  const ptsRef = useRef(new Map<number, PointerSample>())
  const pinchRef = useRef<{ x: number; y: number; d: number } | null>(null)
  const movedRef = useRef(false)
  const clickRegionRef = useRef<string | null>(null)
  const [dragging, setDragging] = useState(false)
  // Props read from event handlers via refs so a re-render can't leave them stale.
  const dismissOnNavigateRef = useRef(dismissOnNavigate)
  const onDismissGestureRef = useRef(onDismissGesture)
  useEffect(() => {
    dismissOnNavigateRef.current = dismissOnNavigate
    onDismissGestureRef.current = onDismissGesture
  }, [dismissOnNavigate, onDismissGesture])
  /** True from the dismiss gesture until it ends: the rest of it must not move the camera. */
  const swallowRef = useRef(false)
  const swallowTimerRef = useRef(0)

  const cancelFlight = useCallback(() => {
    cancelFlightRef?.current?.()
  }, [cancelFlightRef])

  const draw = useCallback((clamp = true) => {
    if (clamp) clampCamera(cRef.current)
    svgRef.current?.setAttribute('viewBox', cRef.current.join(' '))
  }, [])

  const world = useCallback((clientX: number, clientY: number) => {
    const svg = svgRef.current
    if (!svg) return { x: 0, y: 0 }
    const p = svg.createSVGPoint()
    p.x = clientX
    p.y = clientY
    const ctm = svg.getScreenCTM()
    if (!ctm) return { x: 0, y: 0 }
    const w = p.matrixTransform(ctm.inverse())
    return { x: w.x, y: w.y }
  }, [])

  const fit = useCallback((zoom: number): [number, number] => {
    const svg = svgRef.current
    return fitSize(zoom, svg?.clientWidth ?? 1, svg?.clientHeight ?? 1)
  }, [])

  const hide = useCallback(() => {
    onPointerLeaveMap?.()
  }, [onPointerLeaveMap])

  /**
   * Call at the start of any user navigation. Returns true when the gesture was
   * swallowed (panel dismissed, or the tail of a gesture that dismissed it) and the
   * caller must not move the camera.
   */
  const tryDismiss = useCallback((): boolean => {
    // Wheel/key bursts have no pointer-up to end them: clear after a quiet moment.
    const armTimer = () => {
      window.clearTimeout(swallowTimerRef.current)
      if (!ptsRef.current.size) {
        swallowTimerRef.current = window.setTimeout(() => {
          swallowRef.current = false
        }, 150)
      }
    }
    if (swallowRef.current) {
      armTimer()
      return true
    }
    if (dismissOnNavigateRef.current) {
      swallowRef.current = true
      armTimer()
      onDismissGestureRef.current?.()
      return true
    }
    onUserNavigate?.()
    return false
  }, [onUserNavigate])

  const zoomAt = useCallback(
    (factor: number, worldX: number, worldY: number) => {
      hide()
      if (tryDismiss()) return
      cancelFlight()
      const next = applyZoom(cRef.current, zRef.current, factor, worldX, worldY)
      cRef.current = next.viewBox
      zRef.current = next.zoom
      draw()
    },
    [cancelFlight, draw, hide, tryDismiss],
  )

  const reset = useCallback(() => {
    hide()
    cancelFlight()
    const svg = svgRef.current
    const home = homeViewBox(svg?.clientWidth ?? 1, svg?.clientHeight ?? 1)
    zRef.current = home.zoom
    cRef.current = home.viewBox
    draw()
    onReset?.()
  }, [cancelFlight, draw, hide, onReset])

  useEffect(() => {
    const api: FolkMapApi = {
      getSvg: () => svgRef.current,
      getRoot: () => rootRef.current,
      getCamera: () => ({ z: zRef.current, c: [...cRef.current] as ViewBox }),
      setCamera: (z, c) => {
        zRef.current = z
        cRef.current = [...c] as ViewBox
      },
      draw,
      world,
      fitSize: fit,
      zoomAt,
      reset,
      hideTipAndHover: hide,
      isDragging: () => ptsRef.current.size > 0,
      wasMoved: () => movedRef.current,
    }
    if (mapApiRef) mapApiRef.current = api
    return () => {
      if (mapApiRef) mapApiRef.current = null
    }
  }, [draw, fit, hide, mapApiRef, reset, world, zoomAt])

  useEffect(() => {
    reset()
    const svg = svgRef.current
    if (!svg) return

    const onWheelNative = (e: WheelEvent) => {
      e.preventDefault()
      hide()
      const p = world(e.clientX, e.clientY)
      zoomAt(Math.exp(-Math.max(-200, Math.min(200, e.deltaY)) * 0.002), p.x, p.y)
    }
    svg.addEventListener('wheel', onWheelNative, { passive: false })

    const onBlur = () => hide()
    window.addEventListener('blur', onBlur)

    const ro = new ResizeObserver(() => {
      hide()
      const x = cRef.current[0] + cRef.current[2] / 2
      const y = cRef.current[1] + cRef.current[3] / 2
      const [w, h] = fit(zRef.current)
      cRef.current = [x - w / 2, y - h / 2, w, h]
      draw()
    })
    ro.observe(svg)

    return () => {
      svg.removeEventListener('wheel', onWheelNative)
      window.removeEventListener('blur', onBlur)
      ro.disconnect()
    }
  }, [draw, fit, hide, reset, world, zoomAt])

  const pair = () => {
    const [a, b] = [...ptsRef.current.values()]
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) }
  }

  const onPointerDown = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    // Don't cancel the restore flight a dismiss gesture just started.
    if (!swallowRef.current) cancelFlight()
    if (!ptsRef.current.size) {
      movedRef.current = false
      // Capture region under the pointer now; pointer capture retargets later events to the SVG.
      const region = (e.target as Element).closest?.('.region') as SVGPathElement | null
      clickRegionRef.current = region?.dataset.id ?? null
    }
    ptsRef.current.set(e.pointerId, {
      x: e.clientX,
      y: e.clientY,
      sx: e.clientX,
      sy: e.clientY,
    })
    e.currentTarget.setPointerCapture(e.pointerId)
    setDragging(true)
    hide()
    if (ptsRef.current.size === 2) {
      if (!movedRef.current) tryDismiss()
      movedRef.current = true
      pinchRef.current = pair()
      clickRegionRef.current = null
    }
  }

  const onPointerMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (!ptsRef.current.has(e.pointerId)) {
      onPointerMoveIdle?.(e)
      return
    }
    const old = ptsRef.current.get(e.pointerId)!
    const now = { ...old, x: e.clientX, y: e.clientY }
    ptsRef.current.set(e.pointerId, now)
    if (ptsRef.current.size === 2) {
      const n = pair()
      const pinch = pinchRef.current
      if (swallowRef.current) {
        pinchRef.current = n
      } else if (pinch && pinch.d && n.d) {
        const a = world(pinch.x, pinch.y)
        const b = world(n.x, n.y)
        cRef.current[0] += a.x - b.x
        cRef.current[1] += a.y - b.y
        draw()
        zoomAt(n.d / pinch.d, a.x, a.y)
      }
      pinchRef.current = n
      movedRef.current = true
    } else if (ptsRef.current.size === 1) {
      if (Math.hypot(now.x - now.sx, now.y - now.sy) > 3) {
        if (!movedRef.current) tryDismiss()
        movedRef.current = true
      }
      if (swallowRef.current) return
      const a = world(old.x, old.y)
      const b = world(now.x, now.y)
      cRef.current[0] += a.x - b.x
      cRef.current[1] += a.y - b.y
      draw()
    }
  }

  const endPointer = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (!ptsRef.current.delete(e.pointerId)) return
    pinchRef.current = null
    if (ptsRef.current.size) return
    setDragging(false)
    swallowRef.current = false
    const id = clickRegionRef.current
    clickRegionRef.current = null
    if (!movedRef.current && id) onRegionSelect?.(id)
  }

  const onKeyDown = (e: ReactKeyboardEvent<SVGSVGElement>) => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', '+', '=', '-', 'Home'].includes(e.key)) {
      // Don't cancel the restore flight a dismiss gesture just started.
      if (!swallowRef.current) cancelFlight()
    }
    const s = 100 / zRef.current
    switch (e.key) {
      case 'ArrowLeft':
        if (!tryDismiss()) cRef.current[0] -= s
        break
      case 'ArrowRight':
        if (!tryDismiss()) cRef.current[0] += s
        break
      case 'ArrowUp':
        if (!tryDismiss()) cRef.current[1] -= s
        break
      case 'ArrowDown':
        if (!tryDismiss()) cRef.current[1] += s
        break
      case '+':
      case '=':
        zoomAt(1.35, cRef.current[0] + cRef.current[2] / 2, cRef.current[1] + cRef.current[3] / 2)
        break
      case '-':
        zoomAt(1 / 1.35, cRef.current[0] + cRef.current[2] / 2, cRef.current[1] + cRef.current[3] / 2)
        break
      case 'Home':
        reset()
        break
      default:
        return
    }
    e.preventDefault()
    hide()
    // A swallowed key must not redraw (and clamp) over the restore flight.
    if (!swallowRef.current) draw()
  }

  const onDblClick = (e: ReactMouseEvent<SVGSVGElement>) => {
    const p = world(e.clientX, e.clientY)
    zoomAt(1.6, p.x, p.y)
  }

  const centerZoom = (factor: number) => {
    zoomAt(factor, cRef.current[0] + cRef.current[2] / 2, cRef.current[1] + cRef.current[3] / 2)
  }

  // Keep React's synthetic wheel unused; native non-passive listener handles it.
  const onWheel = (e: ReactWheelEvent<SVGSVGElement>) => {
    e.preventDefault()
  }

  return (
    <div id="map" ref={rootRef}>
      <svg
        id="svg"
        ref={svgRef}
        viewBox={HOME.join(' ')}
        tabIndex={0}
        aria-label="Карта на 28 области в България"
        className={dragging ? 'drag' : undefined}
        onWheel={onWheel}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endPointer}
        onPointerCancel={(e) => {
          endPointer(e)
          hide()
        }}
        onLostPointerCapture={endPointer}
        onPointerLeave={hide}
        onDoubleClick={onDblClick}
        onKeyDown={onKeyDown}
      >
        <MapContext />
        <g id="regions">{regions}</g>
        <g id="labels">{labels}</g>
      </svg>
      <MapChrome
        searchSlot={searchSlot}
        tipText={tipText}
        tipStyle={tipStyle}
        tipVisible={tipVisible}
        onZoomIn={() => centerZoom(1.35)}
        onZoomOut={() => centerZoom(1 / 1.35)}
        onReset={reset}
      />
    </div>
  )
}
