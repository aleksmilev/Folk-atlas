import { useCallback, useRef, type RefObject } from 'react'
import type { FolkMapApi } from '../components/FolkMap'
import {
  cameraAt,
  createCameraMemory,
  lerpZoom,
  snapshotOf,
  type CameraSnapshot,
} from '../map/cameraMemory'
import {
  FLIGHT_DURATION_MS,
  FOCUS_VIEW_H_MOBILE,
  FOCUS_VIEW_X,
  FOCUS_VIEW_Y_MOBILE,
  MOBILE_QUERY,
  SEARCH_ZOOM,
  ZOOM_MIN,
} from '../map/constants'

/** Smootherstep — gentler ease-in/out than classic smoothstep. */
function ease(t: number) {
  return t * t * t * (t * (t * 6 - 15) + 10)
}

export function useCameraFlight(mapApiRef: RefObject<FolkMapApi | null>) {
  const flightRef = useRef(0)
  const cancelFlightRef = useRef<(() => void) | null>(null)
  const memoryRef = useRef(createCameraMemory())
  /** Destination of a restore flight that is still running, if any. */
  const restoringRef = useRef<CameraSnapshot | null>(null)

  const cancelFlight = useCallback(() => {
    if (flightRef.current) {
      cancelAnimationFrame(flightRef.current)
      flightRef.current = 0
    }
    restoringRef.current = null
  }, [])

  cancelFlightRef.current = cancelFlight

  /**
   * Animate from the current camera to `endZ` / `targetAt(z)`. `targetAt` receives the
   * zoom of each frame so a target can depend on the visible width (see focusRegion).
   */
  const flyTo = useCallback(
    (api: FolkMapApi, endZ: number, targetAt: (z: number) => CameraSnapshot) => {
      const { z: startZ, c: startC } = api.getCamera()
      const from = snapshotOf(startZ, startC)
      const duration = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 0
        : FLIGHT_DURATION_MS
      const start = performance.now()

      const frame = (now: number) => {
        const t = duration ? Math.min(1, (now - start) / duration) : 1
        const u = ease(t)
        const { z, c } = cameraAt(from, targetAt(lerpZoom(from.z, endZ, u)), u, api.fitSize)
        api.setCamera(z, c)
        // Skip boundary clamp mid-flight so the interpolated path isn't fought each frame.
        api.draw(t >= 1)
        if (t < 1) {
          flightRef.current = requestAnimationFrame(frame)
        } else {
          flightRef.current = 0
          restoringRef.current = null
        }
      }
      flightRef.current = requestAnimationFrame(frame)
    },
    [],
  )

  const focusRegion = useCallback(
    (id: string) => {
      const api = mapApiRef.current
      if (!api) {
        cancelFlight()
        return
      }
      // Remember the camera from before the panel opened. Must run before cancelFlight()
      // and ignores later calls (region switches) while a camera is already held. If a
      // restore flight is still running, its destination is the real "before" camera.
      const { z, c } = api.getCamera()
      memoryRef.current.capture(restoringRef.current ?? snapshotOf(z, c))
      cancelFlight()
      api.hideTipAndHover()
      const svg = api.getSvg()
      const region = svg?.querySelector(`#regions [data-id="${id}"]`) as SVGGraphicsElement | null
      if (!region) return

      const b = region.getBBox()
      const tx = b.x + b.width / 2
      const ty = b.y + b.height / 2
      // Phones show the panel as a bottom sheet: centre the region in the strip of map
      // above it. Otherwise keep it left of centre for the right-side panel.
      const mobile = window.matchMedia(MOBILE_QUERY).matches
      const [fullW, fullH] = api.fitSize(1)
      const availH = mobile ? fullH * FOCUS_VIEW_H_MOBILE : fullH
      const targetZ = Math.max(
        ZOOM_MIN,
        Math.min(SEARCH_ZOOM, fullW / (b.width * 1.35), availH / (b.height * 1.35)),
      )
      flyTo(api, targetZ, (frameZ) => {
        const [w, h] = api.fitSize(frameZ)
        return mobile
          ? { z: targetZ, cx: tx, cy: ty + h * (0.5 - FOCUS_VIEW_Y_MOBILE) }
          : { z: targetZ, cx: tx + w * (0.5 - FOCUS_VIEW_X), cy: ty }
      })
    },
    [cancelFlight, flyTo, mapApiRef],
  )

  /** Fly back to the camera held from before the panel opened. False if none is held. */
  const restoreCamera = useCallback((): boolean => {
    const api = mapApiRef.current
    const target = memoryRef.current.take()
    if (!api || !target) return false
    cancelFlight()
    api.hideTipAndHover()
    restoringRef.current = target
    flyTo(api, target.z, () => target)
    return true
  }, [cancelFlight, flyTo, mapApiRef])

  /** Drop the held camera without moving the map (e.g. after a hard reset to home). */
  const forgetCamera = useCallback(() => {
    memoryRef.current.clear()
  }, [])

  return { cancelFlightRef, focusRegion, cancelFlight, restoreCamera, forgetCamera }
}
