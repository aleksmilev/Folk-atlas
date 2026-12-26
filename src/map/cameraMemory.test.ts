import { describe, expect, it } from 'vitest'
import { cameraAt, createCameraMemory, snapshotOf } from './cameraMemory'

const fit = (z: number): [number, number] => [1000 / z, 500 / z]

describe('createCameraMemory', () => {
  it('take returns the captured snapshot and clears it', () => {
    const m = createCameraMemory()
    m.capture({ z: 1, cx: 10, cy: 20 })
    expect(m.take()).toEqual({ z: 1, cx: 10, cy: 20 })
    expect(m.take()).toBeNull()
  })

  it('capture is ignored while a camera is already held', () => {
    const m = createCameraMemory()
    m.capture({ z: 1, cx: 0, cy: 0 })
    m.capture({ z: 4, cx: 99, cy: 99 }) // region switch A -> B
    expect(m.take()).toEqual({ z: 1, cx: 0, cy: 0 })
  })

  it('clear drops the held camera so the next capture wins', () => {
    const m = createCameraMemory()
    m.capture({ z: 1, cx: 0, cy: 0 })
    m.clear()
    m.capture({ z: 2, cx: 5, cy: 5 })
    expect(m.peek()).toEqual({ z: 2, cx: 5, cy: 5 })
  })
})

describe('snapshotOf', () => {
  it('stores the viewBox center, not its corner', () => {
    expect(snapshotOf(2, [100, 200, 400, 300])).toEqual({ z: 2, cx: 300, cy: 350 })
  })
})

describe('cameraAt', () => {
  const from = { z: 1, cx: 0, cy: 0 }
  const to = { z: 4, cx: 100, cy: 50 }

  it('u=0 is the start camera', () => {
    expect(cameraAt(from, to, 0, fit)).toEqual({ z: 1, c: [-500, -250, 1000, 500] })
  })

  it('u=1 lands exactly on the target', () => {
    expect(cameraAt(from, to, 1, fit)).toEqual({ z: 4, c: [100 - 125, 50 - 62.5, 250, 125] })
  })

  it('zoom interpolates geometrically', () => {
    expect(cameraAt(from, to, 0.5, fit).z).toBeCloseTo(2)
  })

  it('cameraAt recomputes size from fit at the target zoom', () => {
    const wide = (z: number): [number, number] => [2000 / z, 500 / z] // resized window
    const { c } = cameraAt(from, to, 1, wide)
    expect(c[2]).toBe(500)
    expect(c[0] + c[2] / 2).toBe(100)
  })
})
