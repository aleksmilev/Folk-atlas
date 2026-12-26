import type { ViewBox } from './camera'

/** Zoom plus world-space center. Size is recomputed on use so a resized window still fits. */
export type CameraSnapshot = { z: number; cx: number; cy: number }

export function snapshotOf(z: number, c: ViewBox): CameraSnapshot {
  return { z, cx: c[0] + c[2] / 2, cy: c[1] + c[3] / 2 }
}

/** Holds the camera from just before a panel was first opened. The first capture wins. */
export function createCameraMemory() {
  let held: CameraSnapshot | null = null
  return {
    capture(s: CameraSnapshot) {
      if (!held) held = s
    },
    take(): CameraSnapshot | null {
      const s = held
      held = null
      return s
    },
    peek: (): CameraSnapshot | null => held,
    clear() {
      held = null
    },
  }
}

/** Zoom at progress `u` (0..1): geometric, so each frame zooms by the same ratio. */
export function lerpZoom(from: number, to: number, u: number): number {
  return from * Math.pow(to / from, u)
}

/** One interpolated camera frame between two snapshots. */
export function cameraAt(
  from: CameraSnapshot,
  to: CameraSnapshot,
  u: number,
  fit: (z: number) => [number, number],
): { z: number; c: ViewBox } {
  const z = lerpZoom(from.z, to.z, u)
  const [w, h] = fit(z)
  const cx = from.cx + (to.cx - from.cx) * u
  const cy = from.cy + (to.cy - from.cy) * u
  return { z, c: [cx - w / 2, cy - h / 2, w, h] }
}
