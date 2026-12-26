import { startTransition, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { EthnoPanel } from './components/EthnoPanel'
import { FolkMap, type FolkMapApi } from './components/FolkMap'
import { RegionLabels, RegionPaths } from './components/RegionsLayer'
import { RegionSearch } from './components/RegionSearch'
import { TraditionPanel } from './components/TraditionPanel'
import { useCameraFlight } from './hooks/useCameraFlight'
import { useIsMobile } from './hooks/useIsMobile'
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
  const { cancelFlightRef, focusRegion, restoreCamera, forgetCamera } =
    useCameraFlight(mapApiRef)
  const panelOpen = Boolean(selectedId || activeTradition)
  const isMobile = useIsMobile()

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

  const backToTraditionResults = useCallback(() => {
    setSelectedId('')
  }, [])

  /**
   * Every way of closing the region/tradition panel (close button, Esc, moving the map)
   * ends here: close, then fly back to the camera from before the panel was opened.
   */
  const dismissPanel = useCallback(() => {
    setActiveTradition(null)
    setSelectedId('')
    restoreCamera()
  }, [restoreCamera])

  /** Hard reset to the home view (Home key / reset button): close and forget the saved camera. */
  const onMapReset = useCallback(() => {
    forgetCamera()
    setActiveTradition(null)
    setSelectedId('')
  }, [forgetCamera])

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
        // On phones the sheet leaves the map visible, so panning must not close it.
        dismissOnNavigate={panelOpen && !isMobile}
        onDismissGesture={dismissPanel}
        onReset={onMapReset}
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
          onClose={dismissPanel}
        />
      ) : (
        <EthnoPanel open={Boolean(selectedId)} regionName={selectedName} onExitRegion={dismissPanel} />
      )}
    </>
  )
}
