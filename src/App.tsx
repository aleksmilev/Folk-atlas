import { MapChrome } from './components/MapChrome'
import { MapContext } from './components/MapContext'
import { RegionSearchShell } from './components/RegionSearchShell'
import './styles/map.css'

const HOME_VIEW_BOX = '-280 -220 2960 1875'

export default function App() {
  return (
    <div id="map">
      <svg
        id="svg"
        viewBox={HOME_VIEW_BOX}
        tabIndex={0}
        aria-label="Карта на 28 области в България"
      >
        <MapContext />
        <g id="regions" />
        <g id="labels" />
      </svg>
      <MapChrome searchSlot={<RegionSearchShell />} />
    </div>
  )
}
