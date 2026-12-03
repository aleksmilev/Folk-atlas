import { startTransition, useCallback, useRef, useState } from 'react'
import { FolkMap, type FolkMapApi } from './components/FolkMap'
import { RegionLabels, RegionPaths } from './components/RegionsLayer'
import { RegionSearch } from './components/RegionSearch'
import { useCameraFlight } from './hooks/useCameraFlight'
import { useRegionHover } from './hooks/useRegionHover'
import type { SearchItem } from './map/searchIndex'
import './styles/map.css'

export default function App() {
  const mapApiRef = useRef<FolkMapApi | null>(null)
  const [selectedId, setSelectedId] = useState('')
  const { hoveredId, tipText, tipVisible, tipStyle, hide, onPointerMoveIdle } =
    useRegionHover(mapApiRef)
  const { cancelFlightRef, focusRegion } = useCameraFlight(mapApiRef)

  const selectRegion = useCallback(
    (id: string) => {
      // Start the camera flight immediately; defer highlight re-render so it
      // doesn't hitch the first animation frames. Replaces any prior selection.
      focusRegion(id)
      startTransition(() => setSelectedId(id))
    },
    [focusRegion],
  )

  const clearSelection = useCallback(() => {
    setSelectedId('')
  }, [])

  const onChoose = useCallback(
    (item: SearchItem) => {
      selectRegion(item.id)
    },
    [selectRegion],
  )

  return (
    <FolkMap
      mapApiRef={mapApiRef}
      cancelFlightRef={cancelFlightRef}
      searchSlot={<RegionSearch onChoose={onChoose} />}
      tipText={tipText}
      tipVisible={tipVisible}
      tipStyle={tipStyle}
      onPointerMoveIdle={onPointerMoveIdle}
      onPointerLeaveMap={hide}
      onRegionSelect={selectRegion}
      onUserNavigate={clearSelection}
      regions={<RegionPaths selectedId={selectedId} hoveredId={hoveredId} />}
      labels={<RegionLabels selectedId={selectedId} />}
    />
  )
}
