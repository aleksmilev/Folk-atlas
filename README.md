# FolkAtlas

**Discover Bulgaria through its traditions.**  
*Открий България чрез нейните традиции.*

FolkAtlas is an interactive map-based project dedicated to the traditions, customs, folklore and cultural heritage of Bulgaria. Its goal is to make regional culture easier to explore through an intuitive geographical interface, with a game-inspired fog-of-war effect that keeps the focus on Bulgaria..

The project is currently in the **frontend prototype stage (v0.6.6)**. The interactive map ships as a Vite + React + TypeScript app with behavior matched to the standalone `demo.html` reference; regional cultural content and additional discovery features are planned for future releases.

## Features

- **Interactive map:** All 28 administrative provinces of Bulgaria, rendered using detailed SVG boundaries.
- **Map navigation:** Drag to pan, scroll or pinch to zoom, double-click to zoom, use keyboard arrows or the on-screen controls, and reset to the initial view.
- **Region search:** Search by Bulgarian or Latin-script province names, with case-insensitive partial matching and autocomplete suggestions.
- **Smart autocomplete:** Suggestions appear after at least 3 normalized characters and 1.3 seconds of typing inactivity.
- **Animated navigation:** Selecting a search result highlights the province and smoothly centers and zooms the camera to fit it.
- **Hover feedback:** Province tooltips and delayed highlighting (500 ms), with a 320 ms ease-in-out color transition. Direct province click selection is disabled.
- **Fog of war:** Neighboring countries and their borders appear under a layered fog that grows denser with distance from Bulgaria.
- **Camera limits:** Predefined geographical stopping points restrict panning into surrounding territories.
- **Visual design:** Muted sage-green provinces, a warm rounded search interface, Bulgarian labels and a north-pointing compass.
- **Offline-friendly assets:** Province geometry and surrounding map data ship with the app; fog imagery is a static PNG served from `public/`.

## Technology stack

| Technology | Purpose |
| --- | --- |
| Vite | Dev server and production bundler |
| React + TypeScript | Application UI, map interactions and search |
| CSS3 | Layout, responsive styling and transitions (ported from the demo) |
| SVG | Scalable administrative boundaries, labels and map rendering |
| PNG | Distance-based fog texture (`public/fog.png`) |

`demo.html` remains in the repository as the vanilla one-file reference prototype. No backend, database, external map API or API key is required.

## Getting started

Install dependencies and run the React app:

```bash
npm install
npm run dev
```

Then open the URL Vite prints (typically [http://localhost:5173](http://localhost:5173)).

Production build:

```bash
npm run build
npm run preview
```

To compare against the original prototype, open `demo.html` directly in a browser or serve the repo root:

```bash
python3 -m http.server 8000
```

Then visit [http://localhost:8000/demo.html](http://localhost:8000/demo.html).

## Map controls

| Action | Control |
| --- | --- |
| Pan | Click and drag, or arrow keys when the map has focus |
| Zoom in / out | Mouse wheel, pinch gesture, + / − buttons or keyboard |
| Zoom toward a point | Double-click on the map |
| Reset camera | Home button or Home key when the map has focus |
| Highlight a province | Hover for at least 500 ms |
| Search for a province | Type at least 3 characters and wait 1.3 seconds |
| Navigate to a province | Select a suggestion or use arrow keys and Enter |
| Dismiss suggestions | Escape or move focus away from the search field |

## Configuration

Camera, search and hover timings live in `src/map/constants.ts` (mirrored from `demo.html`):

| Setting | Default |
| --- | --- |
| `SEARCH_MIN` | 3 characters |
| `SEARCH_DELAY` | 1300 ms |
| `SEARCH_ZOOM` | 2.7× target, reduced when needed to fit the province |
| `HOVER_DELAY` | 500 ms |
| Region fill transition | 320 ms, ease-in-out |
| Camera flight duration | 850 ms (instant with reduced-motion preference) |
| Zoom range | 0.65×–16× |
| `HOME` | Initial map viewport |
| `STOP` | Fixed geographical camera boundary points |

Province rows live in `src/data/provinces.ts` (id, Bulgarian name, label position, fill, path). The search index in `src/map/searchIndex.ts` adds transliteration and alternate spellings. Surrounding land, borders and fog come from `src/data/mapContext.ts` and `public/fog.png`. Re-extract province data from `demo.html` with `node scripts/extract-demo-assets.mjs`.

## Development roadmap

- [x] Initial SVG map prototype and navigation
- [x] Detailed boundaries for all 28 provinces
- [x] Neighboring countries and fog-of-war effect
- [x] Geographical camera restrictions
- [x] Search with delayed autocomplete and animated camera navigation
- [x] Delayed hover effects and refined visual design
- [ ] Regional pages for traditions, customs and folklore
- [ ] Cultural articles, photographs and multimedia
- [ ] Content categories and filtering
- [ ] Extend the search to cultural content and individual locations
- [x] Refactor the standalone prototype into a maintainable React application
- [ ] Regional detail routes and content modules as the project grows

## Current limitations

- Cultural information and province detail pages are not implemented yet!
- Surrounding borders use a lower-resolution dataset than Bulgaria's province geometry.
- The camera limits approximate the intended 60% off-screen constraint; they do not dynamically calculate the percentage of Bulgaria visible.
- The fog is a static geographical texture, not an actual region-unlocking or progression system.

## Map data and attribution

- Bulgarian province geometry: [Bulgaria NUTS-2 Proposal 2025 variant 7.svg](https://commons.wikimedia.org/wiki/File:Bulgaria_NUTS-2_Proposal_2025_variant_7.svg), by **Ikonact**, via Wikimedia Commons, licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The geometry has been incorporated into a restyled interactive map. The original source uses OpenStreetMap data: © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), under the ODbL.
- Surrounding borders and coastline: [GSHHG / WDBII](https://www.soest.hawaii.edu/pwessel/gshhg/), intermediate-resolution data distributed through [basemap-data](https://pypi.org/project/basemap-data/). The HTML prototype identifies the surrounding dataset distribution as LGPL-3.0+.

## License

A license for the original application code has not been selected yet. Third-party geographic data and adapted map artwork remain subject to their respective licenses and attribution requirements. Preserve these credits when redistributing the project, and review the applicable source licenses before publishing.
