import { memo } from 'react'
import {
  coastBorderPath,
  contextRect,
  fogImage,
  landPath,
  neighborBorderPath,
  neighborLabels,
} from '../data/mapContext'

export const MapContext = memo(function MapContext() {
  return (
    <g id="context" pointerEvents="none">
      <rect
        x={contextRect.x}
        y={contextRect.y}
        width={contextRect.width}
        height={contextRect.height}
        fill={contextRect.fill}
      />
      <path fill={landPath.fill} fillRule={landPath.fillRule} d={landPath.d} />
      <path className="neighbor-border" d={neighborBorderPath} />
      <path className="coast-border" d={coastBorderPath} />
      <image
        x={fogImage.x}
        y={fogImage.y}
        width={fogImage.width}
        height={fogImage.height}
        href={fogImage.href}
        preserveAspectRatio={fogImage.preserveAspectRatio}
      />
      {neighborLabels.map((label) => (
        <text key={label.text} className={label.className} x={label.x} y={label.y}>
          {label.text}
        </text>
      ))}
    </g>
  )
})
