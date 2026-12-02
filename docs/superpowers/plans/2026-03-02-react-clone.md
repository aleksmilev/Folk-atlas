# FolkAtlas React Clone Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (inline). Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Produce a Vite + React + TypeScript app that is a one-to-one behavioral and visual clone of `demo.html`.

**Architecture:** Keep the standalone HTML as the source of truth for assets and constants. Extract CSS, context SVG (neighbors/fog), and province `rows` into modules. Port camera, hover, and search logic into React components/hooks without changing timing constants, colors, ARIA, or interaction rules.

**Tech Stack:** Vite, React 19, TypeScript, CSS matching `demo.html` verbatim, no map libraries.

**Spec:** `demo.html` + `README.md` feature list (v0.6.6 prototype behavior).

## Global Constraints

- Behavior parity with `demo.html`: SEARCH_MIN=3, SEARCH_DELAY=1300, SEARCH_ZOOM=2.7, HOVER_DELAY=500, fill transition 320ms, flight 850ms (0 if reduced-motion), zoom 0.65–16, HOME/STOP unchanged.
- Preserve Bulgarian copy, ARIA roles/labels, and credit links.
- One logical commit per task below; do not squash into a single commit.
- Keep `demo.html` in the repo as the reference prototype.

## Review Focus

- Pinch + single-pointer pan must not fight each other when a second finger lands mid-drag.
- Hover highlight only after 500ms and only if pointer still over the same region and not dragging.
- Search suggestions appear only after 1.3s inactivity with ≥3 normalized chars; IME composition must not fire early.
- Camera STOP clamp keeps panning inside the fixed polygon margin (ALLOW=0.10).
- Region selection is via search flight only (direct click select disabled), matching the demo.

---

### Task 1: Vite React TypeScript scaffold

**Files:**
- Create: Vite app at repo root (`package.json`, `vite.config.ts`, `tsconfig*.json`, `index.html`, `src/main.tsx`, `src/App.tsx`, `src/vite-env.d.ts`, `.gitignore` additions)
- Keep: `demo.html`, `README.md`

**Interfaces:**
- Produces: runnable `npm run dev` / `npm run build` with placeholder App

- [ ] **Step 1:** Scaffold with `npm create vite@latest . -- --template react-ts` (non-interactive; keep existing files).
- [ ] **Step 2:** Install deps; verify `npm run build` succeeds.
- [ ] **Step 3:** Commit `chore: scaffold Vite React TypeScript app`

### Task 2: Port CSS and chrome UI shell

**Files:**
- Create: `src/styles/map.css` (exact CSS from demo)
- Create: `src/components/MapChrome.tsx` (north, controls, search shell, tip, credit — static markup)
- Modify: `src/App.tsx`, `src/main.tsx`, `index.html` (`lang="bg"`, title)

**Interfaces:**
- Produces: MapChrome props later wired by map; for now static/disabled chrome matching layout

- [ ] **Step 1:** Copy CSS verbatim into `src/styles/map.css`.
- [ ] **Step 2:** Render chrome markup 1:1 under `#map`.
- [ ] **Step 3:** Commit `feat: port map chrome UI and styles`

### Task 3: Extract map context layer assets

**Files:**
- Create: `src/data/mapContext.ts` (rect, land path, neighbor/coast borders, fog image href, neighbor labels)
- Create: `src/components/MapContext.tsx`

**Interfaces:**
- Produces: `<g id="context">` identical to demo

- [ ] **Step 1:** Script-extract context SVG pieces from `demo.html` into `mapContext.ts`.
- [ ] **Step 2:** Render `MapContext` inside SVG.
- [ ] **Step 3:** Commit `feat: extract surrounding map context and fog assets`

### Task 4: Extract province rows

**Files:**
- Create: `src/data/provinces.ts` (`ProvinceRow` type + `rows` array)
- Optional script: `scripts/extract-demo-assets.mjs` for reproducibility

**Interfaces:**
- Produces: `export type ProvinceRow = [id, name, x, y, fill, d]; export const rows: ProvinceRow[]`

- [ ] **Step 1:** Extract `rows` from demo script into TS module.
- [ ] **Step 2:** Commit `feat: extract province geometry and metadata`

### Task 5: Camera navigation

**Files:**
- Create: `src/map/constants.ts` (HOME, STOP, zoom limits)
- Create: `src/map/camera.ts` (fitSize, clampCamera, zoom math)
- Create: `src/hooks/useMapCamera.ts`
- Create: `src/components/FolkMap.tsx` (SVG + pointer/wheel/keyboard/resize/controls)

**Interfaces:**
- Produces: `viewBox` state, `zoom(f,x,y)`, `reset()`, `world(clientX,clientY)`, cancelFlight hook point

- [ ] **Step 1:** Port camera helpers with unit-testable pure functions where possible.
- [ ] **Step 2:** Wire pointer/wheel/keyboard/ResizeObserver/controls to match demo.
- [ ] **Step 3:** Commit `feat: port map camera pan zoom and limits`

### Task 6: Regions, hover, tooltip

**Files:**
- Create: `src/components/RegionsLayer.tsx`
- Create: `src/hooks/useRegionHover.ts`
- Modify: `FolkMap.tsx`

**Interfaces:**
- Consumes: `rows`, camera hide-on-interaction
- Produces: region paths + labels; selected/hovered classes; tooltip positioning

- [ ] **Step 1:** Render regions/labels from `rows`.
- [ ] **Step 2:** Port 500ms hover + tooltip; no click-to-select.
- [ ] **Step 3:** Commit `feat: render provinces with delayed hover feedback`

### Task 7: Search + flight

**Files:**
- Create: `src/map/searchIndex.ts` (normalize, latin, aliases, index, rank)
- Create: `src/components/RegionSearch.tsx`
- Create: `src/hooks/useCameraFlight.ts`
- Modify: `FolkMap.tsx` / `App.tsx`

**Interfaces:**
- Produces: delayed suggestions, chooseRegion → select + animated focusRegion

- [ ] **Step 1:** Port search index and UI behavior 1:1.
- [ ] **Step 2:** Port focusRegion flight animation.
- [ ] **Step 3:** Commit `feat: port region search and camera flight`

### Task 8: Wire app + docs

**Files:**
- Modify: `README.md` (how to run React app; keep demo note)
- Modify: `src/App.tsx` final composition
- Remove unused Vite boilerplate assets

- [ ] **Step 1:** Ensure `npm run build` and visual parity checklist against demo constants.
- [ ] **Step 2:** Update README getting-started for Vite.
- [ ] **Step 3:** Commit `docs: document React app entry and keep demo reference`
