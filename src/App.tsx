import { startTransition, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { EthnoPanel } from './components/EthnoPanel'
import { FolkMap, type FolkMapApi } from './components/FolkMap'
import { RegionLabels, RegionPaths } from './components/RegionsLayer'
import { RegionSearch } from './components/RegionSearch'
import { TraditionPanel } from './components/TraditionPanel'
import { useCameraFlight } from './hooks/useCameraFlight'
import { useRegionHover } from './hooks/useRegionHover'
import { searchIndex, type SearchItem } from './map/searchIndex'
import type { TraditionSearchResult } from './data/traditions'
import './styles/map.css'

export default function App() {
  const mapApiRef = useRef<FolkMapApi | null>(null)
  const [selectedId, setSelectedId] = useState('')
  const [activeTradition, setActiveTradition] = useState<TraditionSearchResult | null>(null)
  const { hoveredId, tipText, tipVisible, tipStyle, hide, onPointerMoveIdle } =
    useRegionHover(mapApiRef)
  const { cancelFlightRef, focusRegion } = useCameraFlight(mapApiRef)
  const panelOpen = Boolean(selectedId || activeTradition)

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

  const backToTraditionResults = useCallback(() => {
    setSelectedId('')
  }, [])

  const exitRegion = useCallback(() => {
    setSelectedId('')
    mapApiRef.current?.reset()
  }, [])

  const onChoose = useCallback(
    (item: SearchItem) => {
      setActiveTradition(null)
      selectRegion(item.id)
    },
    [selectRegion],
  )

  const regionVariants = useMemo(() => {
    if (!activeTradition) return {}
    return Object.fromEntries(
      activeTradition.variants.flatMap((variant) =>
        variant.regions.map((region) => [
          region.regionId,
          { variant_id: variant.variant_id, color: variant.color },
        ]),
      ),
    )
  }, [activeTradition])

  const onChooseTradition = useCallback(
    (tradition: TraditionSearchResult) => {
      setSelectedId('')
      setActiveTradition(tradition)
      if (tradition.regionCount === 1) {
        focusRegion(tradition.variants[0].regions[0].regionId)
      }
    },
    [focusRegion],
  )

  const onMapRegionSelect = useCallback(
    (id: string) => {
      if (activeTradition) {
        if (!regionVariants[id]) return
        focusRegion(id)
        setSelectedId(id)
        return
      }
      setActiveTradition(null)
      selectRegion(id)
    },
    [activeTradition, focusRegion, regionVariants, selectRegion],
  )

  const onChooseVariantRegion = useCallback(
    (id: string) => {
      focusRegion(id)
      setSelectedId(id)
    },
    [focusRegion],
  )

  const closeTradition = useCallback(() => {
    setActiveTradition(null)
    setSelectedId('')
    mapApiRef.current?.reset()
  }, [])

  return (
    <>
      <FolkMap
        mapApiRef={mapApiRef}
        cancelFlightRef={cancelFlightRef}
        searchSlot={
          <RegionSearch
            onChooseRegion={onChoose}
            onChooseTradition={onChooseTradition}
            selectedId={selectedId}
          />
        }
        tipText={tipText}
        tipVisible={tipVisible}
        tipStyle={tipStyle}
        onPointerMoveIdle={onPointerMoveIdle}
        onPointerLeaveMap={hide}
        onRegionSelect={onMapRegionSelect}
        onUserNavigate={clearSelection}
        regions={
          <RegionPaths
            selectedId={selectedId}
            hoveredId={hoveredId}
            regionVariants={regionVariants}
            dimUnmatched={Boolean(activeTradition)}
          />
        }
        labels={
          <RegionLabels
            selectedId={selectedId}
            regionVariants={regionVariants}
            dimUnmatched={Boolean(activeTradition)}
          />
        }
      />
      {activeTradition ? (
        <TraditionPanel
          tradition={activeTradition}
          selectedRegionId={selectedId}
          onSelectRegion={onChooseVariantRegion}
          onBackToResults={backToTraditionResults}
          onClose={closeTradition}
        />
      ) : (
        <EthnoPanel open={Boolean(selectedId)} regionName={selectedName} onExitRegion={exitRegion} />
      )}
    </>
  )
}
