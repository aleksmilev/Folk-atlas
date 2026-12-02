import { FolkMap } from './components/FolkMap'
import { RegionSearchShell } from './components/RegionSearchShell'
import './styles/map.css'

export default function App() {
  return <FolkMap searchSlot={<RegionSearchShell />} />
}
