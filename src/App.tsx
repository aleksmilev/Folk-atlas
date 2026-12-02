import { useRef, useState } from 'react'
import { FolkMap, type FolkMapApi } from './components/FolkMap'
import { RegionLabels, RegionPaths } from './components/RegionsLayer'
import { RegionSearchShell } from './components/RegionSearchShell'
import { useRegionHover } from './hooks/useRegionHover'
import './styles/map.css'

export default function App() {
  const mapApiRef = useRef<FolkMapApi | null>(null)
  const [selectedId] = useState('')
  const { hoveredId, tipText, tipVisible, tipStyle, hide, onPointerMoveIdle } =
    useRegionHover(mapApiRef)

  return (
    <FolkMap
      mapApiRef={mapApiRef}
      searchSlot={<RegionSearchShell />}
      tipText={tipText}
      tipVisible={tipVisible}
      tipStyle={tipStyle}
      onPointerMoveIdle={onPointerMoveIdle}
      onPointerLeaveMap={hide}
      regions={<RegionPaths selectedId={selectedId} hoveredId={hoveredId} />}
      labels={<RegionLabels selectedId={selectedId} />}
    />
  )
}
