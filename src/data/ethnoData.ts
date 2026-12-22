import type { RegionDataset } from './regionHelper'

export type EthnoCategoryKey =
  | 'music'
  | 'dances'
  | 'rituals'
  | 'food'
  | 'names'
  | 'costumes'
  | 'crafts'
  | 'dialect'
  | 'legends'

export type EthnoCategory = {
  key: EthnoCategoryKey
  title: string
}

export const ETHNO_CATEGORIES: EthnoCategory[] = [
  { key: 'music', title: 'Музика' },
  { key: 'dances', title: 'Танци' },
  { key: 'rituals', title: 'Обреди' },
  { key: 'food', title: 'Традиционни храни и обредни хлябове' },
  { key: 'names', title: 'Регионални наименования на обичаите' },
  { key: 'costumes', title: 'Народни носии и везба' },
  { key: 'crafts', title: 'Традиционни занаяти и бит' },
  { key: 'dialect', title: 'Местен диалект и говор' },
  { key: 'legends', title: 'Легенди, предания и свети места' },
]

type RegionChunkKey =
  | 'northWest'
  | 'northCentral'
  | 'northEast'
  | 'southWest'
  | 'southCentral'
  | 'southEast'

const REGION_TO_CHUNK: Record<string, RegionChunkKey> = {
  Монтана: 'northWest',
  Видин: 'northWest',
  Враца: 'northWest',
  Плевен: 'northWest',
  Ловеч: 'northWest',
  'Велико Търново': 'northCentral',
  Габрово: 'northCentral',
  Русе: 'northCentral',
  Разград: 'northCentral',
  Силистра: 'northCentral',
  Варна: 'northEast',
  Добрич: 'northEast',
  Шумен: 'northEast',
  Търговище: 'northEast',
  Благоевград: 'southWest',
  Кюстендил: 'southWest',
  Перник: 'southWest',
  'София област': 'southWest',
  'София град': 'southWest',
  Пазарджик: 'southCentral',
  Пловдив: 'southCentral',
  Смолян: 'southCentral',
  Кърджали: 'southCentral',
  Хасково: 'southCentral',
  Бургас: 'southEast',
  Сливен: 'southEast',
  'Стара Загора': 'southEast',
  Ямбол: 'southEast',
}

const chunkLoaders: Record<RegionChunkKey, () => Promise<Record<string, RegionDataset>>> = {
  northWest: () => import('./regions/northWest').then((m) => m.northWestRegions),
  northCentral: () => import('./regions/northCentral').then((m) => m.northCentralRegions),
  northEast: () => import('./regions/northEast').then((m) => m.northEastRegions),
  southWest: () => import('./regions/southWest').then((m) => m.southWestRegions),
  southCentral: () => import('./regions/southCentral').then((m) => m.southCentralRegions),
  southEast: () => import('./regions/southEast').then((m) => m.southEastRegions),
}

const chunkCache = new Map<RegionChunkKey, Promise<Record<string, RegionDataset>>>()
const preloadedImageUrls = new Set<string>()
let dialectModulePromise: Promise<typeof import('./dialectDictionary')> | null = null
let allRegionDataPromise: Promise<Record<string, RegionDataset>> | null = null

function preloadImages(urls: string[]): void {
  if (typeof Image === 'undefined') return
  for (const url of urls) {
    if (!url || preloadedImageUrls.has(url)) continue
    preloadedImageUrls.add(url)
    const img = new Image()
    img.decoding = 'async'
    img.src = url
  }
}

function collectRegionImageUrls(dataset: RegionDataset): string[] {
  const urls: string[] = []
  for (const item of Object.values(dataset)) {
    const src = item.content?.figure?.src
    if (src) urls.push(src)
  }
  return urls
}

/** Loads every available regional chunk for cross-region tradition search. */
export function loadAllRegionData(): Promise<Record<string, RegionDataset>> {
  if (!allRegionDataPromise) {
    allRegionDataPromise = Promise.all(
      Object.entries(chunkLoaders).map(async ([key, load]) => {
        const chunkKey = key as RegionChunkKey
        let promise = chunkCache.get(chunkKey)
        if (!promise) {
          promise = load()
          chunkCache.set(chunkKey, promise)
        }
        try {
          return await promise
        } catch (error) {
          chunkCache.delete(chunkKey)
          throw error
        }
      }),
    ).then((chunks) => Object.assign({}, ...chunks))
    allRegionDataPromise = allRegionDataPromise.catch((error: unknown) => {
      allRegionDataPromise = null
      throw error
    })
  }
  return allRegionDataPromise
}

const CATEGORY_ARCHIVES: Partial<Record<EthnoCategoryKey, { label: string; url: string }>> = {
  music: {
    label: 'Визуален архив (Wikimedia)',
    url: 'https://commons.wikimedia.org/wiki/Category:Traditional_musical_instruments_of_Bulgaria',
  },
  dances: {
    label: 'Архив танци (Wikimedia)',
    url: 'https://commons.wikimedia.org/wiki/Category:Bulgarian_folk_dances',
  },
  rituals: {
    label: 'Архив обичаи (Wikimedia)',
    url: 'https://commons.wikimedia.org/wiki/Category:Bulgarian_folklore',
  },
  food: {
    label: 'Обредни хлябове (Wikimedia)',
    url: 'https://commons.wikimedia.org/wiki/Category:Bread_of_Bulgaria',
  },
  costumes: {
    label: 'Народни носии (Wikimedia)',
    url: 'https://commons.wikimedia.org/wiki/Category:Traditional_clothing_of_Bulgaria',
  },
}

/**
 * Preloads a region's data chunk and every subsection figure image,
 * so opening a category can reuse the already-warmed browser cache.
 */
export function prefetchRegionData(region: string): void {
  const chunkKey = REGION_TO_CHUNK[region]
  if (!chunkKey) return

  let promise = chunkCache.get(chunkKey)
  if (!promise) {
    promise = chunkLoaders[chunkKey]().catch((error: unknown) => {
      chunkCache.delete(chunkKey)
      throw error
    })
    chunkCache.set(chunkKey, promise)
  }

  void promise
    .then((dataset) => {
      const regionData = dataset[region]
      if (!regionData) return
      preloadImages(collectRegionImageUrls(regionData))
    })
    .catch(() => {
      /* Prefetch is best-effort; category open still loads on demand. */
    })
}

/** Lazily loads and returns the HTML for a province + ethnographic category. */
export async function loadCategoryHTML(
  region: string,
  categoryKey: EthnoCategoryKey,
  categoryTitle: string,
): Promise<string> {
  const chunkKey = REGION_TO_CHUNK[region]
  if (chunkKey) {
    let promise = chunkCache.get(chunkKey)
    if (!promise) {
      promise = chunkLoaders[chunkKey]()
      chunkCache.set(chunkKey, promise)
    }
    const dataset = await promise
    const item = dataset[region]?.[categoryKey]
    if (item) {
      let html = item.html

      // Inject structured dialect dictionary for every province
      if (categoryKey === 'dialect') {
        dialectModulePromise ??= import('./dialectDictionary')
        const { renderDialectDictionaryHTML } = await dialectModulePromise
        const dictHtml = renderDialectDictionaryHTML(region)
        if (dictHtml) {
          html = html.replace(
            '<p class="ethno-sources">',
            `${dictHtml}<p class="ethno-sources">`,
          )
        }
      }

      // Append Wikimedia visual archive link if not already present
      const archive = CATEGORY_ARCHIVES[categoryKey]
      if (archive && !html.includes(archive.url)) {
        html = html.replace(
          '</p>\n        </div>',
          `, <a href="${archive.url}" target="_blank" rel="noopener noreferrer">${archive.label}</a></p>\n        </div>`,
        )
        html = html.replace(
          '</p>\n      </div>',
          `, <a href="${archive.url}" target="_blank" rel="noopener noreferrer">${archive.label}</a></p>\n      </div>`,
        )
      }

      return html
    }
  }

  return `
    <div class="ethno-loaded-body">
      <h4>${categoryTitle} — област ${region}</h4>
      <p>Заредена информация за специфичните за област <strong>${region}</strong> традиции в категория „${categoryTitle}“.</p>
      <div class="ethno-info-box">
        Тук се визуализират архивните и теренните данни за област ${region}.
      </div>
    </div>
  `
}
