import { memo } from 'react'
import { rows } from '../data/provinces'

type RegionsLayerProps = {
  selectedId: string
  hoveredId: string | null
}

export const RegionPaths = memo(function RegionPaths({
  selectedId,
  hoveredId,
}: RegionsLayerProps) {
  const activeRow = selectedId ? rows.find(([id]) => id === selectedId) : undefined

  return (
    <>
      {rows.map(([id, name, , , fill, d]) => {
        const className = [
          'region',
          selectedId === id ? 'active' : '',
          hoveredId === id ? 'hovered' : '',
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
          />
        )
      })}
      {activeRow && (
        <path
          d={activeRow[5]}
          className="region-active-top"
          pointerEvents="none"
        />
      )}
    </>
  )
})

export const RegionLabels = memo(function RegionLabels({
  selectedId,
}: {
  selectedId: string
}) {
  return (
    <>
      {rows.map(([id, name, x, y]) => (
        <text
          key={id}
          x={x}
          y={y}
          className={selectedId === id ? 'label active' : 'label'}
          data-id={id}
        >
          {name}
        </text>
      ))}
    </>
  )
})
