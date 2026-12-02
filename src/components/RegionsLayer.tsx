import { rows } from '../data/provinces'

type RegionsLayerProps = {
  selectedId: string
  hoveredId: string | null
}

export function RegionPaths({ selectedId, hoveredId }: RegionsLayerProps) {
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
    </>
  )
}

export function RegionLabels({ selectedId }: { selectedId: string }) {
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
}
