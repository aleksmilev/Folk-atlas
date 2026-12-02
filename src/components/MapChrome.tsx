import type { CSSProperties, ReactNode } from 'react'

type MapChromeProps = {
  tipText?: string
  tipStyle?: CSSProperties
  tipVisible?: boolean
  onZoomIn?: () => void
  onZoomOut?: () => void
  onReset?: () => void
  searchSlot?: ReactNode
}

export function MapChrome({
  tipText = '',
  tipStyle,
  tipVisible = false,
  onZoomIn,
  onZoomOut,
  onReset,
  searchSlot,
}: MapChromeProps) {
  return (
    <>
      <div className="north" aria-label="Север">
        N
        <svg width="28" height="38" viewBox="0 0 22 29" aria-hidden="true">
          <path d="M11 1 21 27 11 20 1 27Z" fill="#e4d8c8" stroke="#998470" />
          <path d="M11 1 11 20 1 27Z" fill="#998470" />
        </svg>
      </div>
      <div className="controls">
        <button type="button" data-a="+" aria-label="Приближи" onClick={onZoomIn}>
          +
        </button>
        <button type="button" data-a="-" aria-label="Отдалечи" onClick={onZoomOut}>
          −
        </button>
        <button type="button" data-a="r" aria-label="Начален изглед" onClick={onReset}>
          ⌂
        </button>
      </div>
      {searchSlot}
      <div
        className="tip"
        style={{ display: tipVisible ? 'block' : 'none', ...tipStyle }}
      >
        {tipText}
      </div>
      <div className="credit">
        Граници:{' '}
        <a href="https://commons.wikimedia.org/wiki/File:Bulgaria_NUTS-2_Proposal_2025_variant_7.svg">
          Ikonact / Wikimedia Commons
        </a>{' '}
        · © OpenStreetMap contributors ·{' '}
        <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a> ·
        променен стил · околни граници:{' '}
        <a href="https://www.soest.hawaii.edu/pwessel/gshhg/">
          GSHHG / WDBII (intermediate)
        </a>{' '}
        · <a href="https://pypi.org/project/basemap-data/">LGPL-3.0+</a>
      </div>
    </>
  )
}
