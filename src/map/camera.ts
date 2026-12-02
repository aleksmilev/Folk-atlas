import { ALLOW, HOME, STOP, ZOOM_MAX, ZOOM_MIN } from './constants'

export type ViewBox = [number, number, number, number]

export function fitSize(zoom: number, clientWidth: number, clientHeight: number): [number, number] {
  const r = Math.max(0.15, clientWidth / Math.max(1, clientHeight))
  return [
    Math.max(HOME[2], HOME[3] * r) / zoom,
    Math.max(HOME[3], HOME[2] / r) / zoom,
  ]
}

/** Mutates `c` in place like the demo's clampCamera. */
export function clampCamera(c: ViewBox): void {
  const cx = c[0] + c[2] / 2
  const cy = c[1] + c[3] / 2
  const sx = c[2]
  const sy = c[3]
  const x = cx / sx
  const y = cy / sy
  let inside = false
  let best = Infinity
  let bx = x
  let by = y
  for (let i = 0, j = STOP.length - 1; i < STOP.length; j = i++) {
    const ax = STOP[j][0] / sx
    const ay = STOP[j][1] / sy
    const dx = STOP[i][0] / sx - ax
    const dy = STOP[i][1] / sy - ay
    if (ay > y !== ay + dy > y && x < (dx * (y - ay)) / dy + ax) inside = !inside
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)))
    const qx = ax + t * dx
    const qy = ay + t * dy
    const d = (x - qx) ** 2 + (y - qy) ** 2
    if (d < best) {
      best = d
      bx = qx
      by = qy
    }
  }
  if (!inside && best > ALLOW * ALLOW) {
    const k = ALLOW / Math.sqrt(best)
    c[0] = (bx + (x - bx) * k) * sx - c[2] / 2
    c[1] = (by + (y - by) * k) * sy - c[3] / 2
  }
}

export function applyZoom(
  c: ViewBox,
  z: number,
  factor: number,
  worldX: number,
  worldY: number,
): { viewBox: ViewBox; zoom: number } {
  const n = Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, z * factor))
  const r = z / n
  const next: ViewBox = [
    worldX + (c[0] - worldX) * r,
    worldY + (c[1] - worldY) * r,
    c[2] * r,
    c[3] * r,
  ]
  clampCamera(next)
  return { viewBox: next, zoom: n }
}

export function homeViewBox(clientWidth: number, clientHeight: number): { viewBox: ViewBox; zoom: number } {
  const zoom = 1
  const [w, h] = fitSize(zoom, clientWidth, clientHeight)
  const viewBox: ViewBox = [
    HOME[0] + HOME[2] / 2 - w / 2,
    HOME[1] + HOME[3] / 2 - h / 2,
    w,
    h,
  ]
  clampCamera(viewBox)
  return { viewBox, zoom }
}

export function viewBoxString(c: ViewBox): string {
  return c.join(' ')
}
