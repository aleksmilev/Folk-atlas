import { memo } from 'react'
import { rows } from '../data/provinces'

type RegionsLayerProps = {
  selectedId: string
  hoveredId: string | null
  regionVariants?: Record<string, { variant_id: string; color: string }>
  dimUnmatched?: boolean
}

export const RegionPaths = memo(function RegionPaths({
  selectedId,
  hoveredId,
  regionVariants = {},
  dimUnmatched = false,
}: RegionsLayerProps) {
  const activeRow = selectedId ? rows.find(([id]) => id === selectedId) : undefined

  return (
    <>
      {rows.map(([id, name, , , fill, d]) => {
        const className = [
          'region',
          selectedId === id ? 'active' : '',
          hoveredId === id ? 'hovered' : '',
          dimUnmatched && !regionVariants[id] ? 'muted' : '',
        ]
          .filter(Boolean)
          .join(' ')
        return (
          <path
            key={id}
            d={d}
            fill={fill}
            className={className}
            data-id={id}
            data-name={name}
            style={regionVariants[id] ? { fill: regionVariants[id].color } : undefined}
          />
        )
      })}
      {activeRow && (
        <path
          d={activeRow[5]}
          className="region-active-top"
          pointerEvents="none"
          style={regionVariants[selectedId] ? { fill: regionVariants[selectedId].color } : undefined}
        />
      )}
    </>
  )
})

export const RegionLabels = memo(function RegionLabels({
  selectedId,
  regionVariants = {},
  dimUnmatched = false,
}: {
  selectedId: string
  regionVariants?: Record<string, { variant_id: string; color: string }>
  dimUnmatched?: boolean
}) {
  return (
    <>
      {rows.map(([id, name, x, y]) => (
        <text
          key={id}
          x={x}
          y={y}
          className={[
            'label',
            selectedId === id ? 'active' : '',
            dimUnmatched && !regionVariants[id] ? 'muted' : '',
          ]
            .filter(Boolean)
            .join(' ')}
          data-id={id}
        >
          {name}
        </text>
      ))}
    </>
  )
})
