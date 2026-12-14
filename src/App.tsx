import { startTransition, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { EthnoPanel } from './components/EthnoPanel'
import { FolkMap, type FolkMapApi } from './components/FolkMap'
import { RegionLabels, RegionPaths } from './components/RegionsLayer'
import { RegionSearch } from './components/RegionSearch'
import { useCameraFlight } from './hooks/useCameraFlight'
import { useRegionHover } from './hooks/useRegionHover'
import { searchIndex, type SearchItem } from './map/searchIndex'
import './styles/map.css'

export default function App() {
  const mapApiRef = useRef<FolkMapApi | null>(null)
  const [selectedId, setSelectedId] = useState('')
  const { hoveredId, tipText, tipVisible, tipStyle, hide, onPointerMoveIdle } =
    useRegionHover(mapApiRef)
  const { cancelFlightRef, focusRegion } = useCameraFlight(mapApiRef)
  const panelOpen = Boolean(selectedId)

  const selectedName = useMemo(
    () => searchIndex.find((item) => item.id === selectedId)?.name,
    [selectedId],
  )

  useEffect(() => {
    document.documentElement.toggleAttribute('data-ethno-open', panelOpen)
    return () => document.documentElement.removeAttribute('data-ethno-open')
  }, [panelOpen])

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

  const exitRegion = useCallback(() => {
    mapApiRef.current?.reset()
  }, [])

  const onChoose = useCallback(
    (item: SearchItem) => {
      selectRegion(item.id)
    },
    [selectRegion],
  )

  return (
    <>
      <FolkMap
        mapApiRef={mapApiRef}
        cancelFlightRef={cancelFlightRef}
        searchSlot={<RegionSearch onChoose={onChoose} selectedId={selectedId} />}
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
      <EthnoPanel open={panelOpen} regionName={selectedName} onExitRegion={exitRegion} />
    </>
  )
}
