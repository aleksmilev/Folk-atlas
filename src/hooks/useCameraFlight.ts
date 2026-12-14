import { useCallback, useEffect, useRef, type RefObject } from 'react'
import type { FolkMapApi } from '../components/FolkMap'
import type { ViewBox } from '../map/camera'
import { FLIGHT_DURATION_MS, FOCUS_VIEW_X, SEARCH_ZOOM, ZOOM_MIN } from '../map/constants'

/** Smootherstep — gentler ease-in/out than classic smoothstep. */
function ease(t: number) {
  return t * t * t * (t * (t * 6 - 15) + 10)
}

export function useCameraFlight(mapApiRef: RefObject<FolkMapApi | null>) {
  const flightRef = useRef(0)
  const cancelFlightRef = useRef<(() => void) | null>(null)

  const cancelFlight = useCallback(() => {
    if (flightRef.current) {
      cancelAnimationFrame(flightRef.current)
      flightRef.current = 0
    }
  }, [])

  useEffect(() => {
    cancelFlightRef.current = cancelFlight
  }, [cancelFlight])

  const focusRegion = useCallback(
    (id: string) => {
      cancelFlight()
      const api = mapApiRef.current
      if (!api) return
      api.hideTipAndHover()
      const svg = api.getSvg()
      const region = svg?.querySelector(`#regions [data-id="${id}"]`) as SVGGraphicsElement | null
      if (!region) return

      const b = region.getBBox()
      const tx = b.x + b.width / 2
      const ty = b.y + b.height / 2
      const { z: startZ, c: startC } = api.getCamera()
      const startX = startC[0] + startC[2] / 2
      const startY = startC[1] + startC[3] / 2
      const [fullW, fullH] = api.fitSize(1)
      const targetZ = Math.max(
        ZOOM_MIN,
        Math.min(SEARCH_ZOOM, fullW / (b.width * 1.15), fullH / (b.height * 1.15)),
      )
      const duration = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 0
        : FLIGHT_DURATION_MS
      const start = performance.now()

      const frame = (now: number) => {
        const t = duration ? Math.min(1, (now - start) / duration) : 1
        const u = ease(t)
        const z = startZ * Math.pow(targetZ / startZ, u)
        const [w, h] = api.fitSize(z)
        // Keep the region left of center so the right-side info panel has room.
        const targetCenterX = tx + w * (0.5 - FOCUS_VIEW_X)
        const targetCenterY = ty
        const x = startX + (targetCenterX - startX) * u
        const y = startY + (targetCenterY - startY) * u
        const c: ViewBox = [x - w / 2, y - h / 2, w, h]
        api.setCamera(z, c)
        // Skip boundary clamp mid-flight so the interpolated path isn't fought each frame.
        api.draw(t >= 1)
        flightRef.current = t < 1 ? requestAnimationFrame(frame) : 0
      }
      flightRef.current = requestAnimationFrame(frame)
    },
    [cancelFlight, mapApiRef],
  )

  return { cancelFlightRef, focusRegion, cancelFlight }
}
