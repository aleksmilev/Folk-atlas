import { ETHNO_CATEGORIES, loadAllRegionData, type EthnoCategoryKey } from './ethnoData'
import type { DialectEntry } from './dialectDictionary'
import type { RegionCategoryInput, RegionDataset } from './regionHelper'
import { SEARCH_MIN } from '../map/constants'
import { latin, normalize, searchIndex } from '../map/searchIndex'

type TraditionDialectWord = Pick<DialectEntry, 'dialect' | 'standard' | 'category'>

export type TraditionOccurrence = {
  regionId: string
  regionName: string
  category: EthnoCategoryKey
  categoryTitle: string
  variant_id: string
  variant_label: string
  summary: string
  differences: string[]
  dialectWords?: TraditionDialectWord[]
}

export type TraditionVariant = {
  variant_id: string
  variant_label: string
  color: string
  regions: TraditionOccurrence[]
}

export type TraditionSearchResult = {
  id: string
  name: string
  variants: TraditionVariant[]
  regionCount: number
}

type SearchAlias = {
  id: string
  name: string
  terms: string[]
  category?: EthnoCategoryKey
  variantRules?: Array<{
    id: string
    label: string
    terms?: string[]
    regionIds?: string[]
  }>
}

const aliases: SearchAlias[] = [
  {
    id: 'kukeri',
    name: 'Кукерски и маскарадни обичаи',
    terms: [
      'кукери', 'кукер', 'бабугери', 'старчевата', 'старци', 'станчинари', 'джамалари',
      'дервиши', 'джумал', 'сурвакари', 'mummers', 'kukeri', 'kuker', 'masked ritual',
    ],
    variantRules: [
      {
        id: 'pernik-surva',
        label: 'Сурва в Пернишко (13–14 януари)',
        regionIds: ['PER'],
      },
      {
        id: 'white-kuker',
        label: 'Бял кукер / Паликош',
        terms: ['бял кукер', 'паликош'],
      },
      {
        id: 'pesyatsi',
        label: 'Песяци в Широка лъка',
        terms: ['песяк', 'песяци'],
      },
      {
        id: 'brazaya',
        label: 'Бразая (зимна маскарадна игра)',
        terms: ['бразая', 'брезая'],
      },
      {
        id: 'surva-winter',
        label: 'Сурвакарски игри около Нова година',
        terms: ['сурва', 'сурвакари', 'сурваки', 'surva', 'survakari'],
      },
    ],
  },
  {
    id: 'surva',
    name: 'Сурва и сурвакарски обичаи',
    terms: ['сурва', 'сурваки', 'сурвакари', 'сурвакане', 'surva', 'survakari'],
  },
  {
    id: 'nestinarstvo',
    name: 'Нестинарство',
    terms: ['нестинарство', 'нестинари', 'nestinarstvo', 'nestinari', 'firewalking', 'fire walking'],
  },
  {
    id: 'lazaruvane',
    name: 'Лазаруване',
    terms: ['лазаруване', 'лазарки', 'лазаровден', 'lazaruvane', 'lazarovden', 'lazarus day'],
  },
  {
    id: 'koledari',
    name: 'Коледуване',
    terms: ['коледуване', 'коледари', 'коледарски буенек', 'koledari', 'koledane', 'christmas caroling'],
  },
  {
    id: 'enyovden',
    name: 'Еньовден',
    terms: ['еньовден', 'еньова буля', 'enyovden', 'herb day', 'midsummer herbs'],
  },
  {
    id: 'nikulden',
    name: 'Никулден',
    terms: ['никулден', 'nikulden', "st nicholas day", 'saint nicholas day'],
  },
  {
    id: 'gergyovden',
    name: 'Гергьовден',
    terms: ['гергьовден', 'гергьовден', 'gergyovden', "st george's day", 'saint george day'],
  },
  {
    id: 'trifon-zarezan',
    name: 'Трифон Зарезан',
    terms: ['трифон зарезан', 'зарезан', 'trifon zarezan', 'vinegrowers day'],
  },
  {
    id: 'rose-festival',
    name: 'Розобер и Празник на розата',
    terms: ['розобер', 'празник на розата', 'rose festival', 'rose picking'],
  },
  { id: 'music', name: 'Музика и песни', terms: ['music', 'songs', 'песни', 'музика'], category: 'music' },
  { id: 'dances', name: 'Народни танци', terms: ['dance', 'dances', 'folk dance', 'танци', 'хоро', 'хора'], category: 'dances' },
  { id: 'food', name: 'Традиционна храна', terms: ['food', 'cuisine', 'bread', 'traditional food', 'храна', 'ястия', 'хляб'], category: 'food' },
  { id: 'costumes', name: 'Народни носии и облекло', terms: ['costume', 'clothing', 'clothes', 'folk dress', 'носии', 'облекло', 'везба'], category: 'costumes' },
  { id: 'crafts', name: 'Занаяти и бит', terms: ['craft', 'crafts', 'handicraft', 'занаяти', 'бит'], category: 'crafts' },
  { id: 'dialect', name: 'Диалект и местни думи', terms: ['dialect', 'local words', 'говор', 'диалект'], category: 'dialect' },
]

const variantColors = [
  '#4f7c55', '#a65c40', '#496f91', '#9a7630', '#795b91', '#3e8580',
  '#b15d74', '#65743b', '#a06435', '#5266a1', '#6c795e', '#925b49',
  '#39728c', '#9a587f', '#7b6d32', '#487b6d', '#a34d4d', '#5a6f9a',
  '#7b5d3b', '#43845f', '#995e97', '#667c2e', '#9c673d', '#4b7f99',
  '#855767', '#32644f', '#925a25', '#2e7790', '#6d4a9d', '#7c6a4e',
  '#bd5264', '#397b48',
]

function plainText(value: string): string {
  return value.replace(/\*\*(.*?)\*\*/g, '$1').replace(/\s+/g, ' ').trim()
}

function matchesAny(text: string, terms: string[]): boolean {
  const normalized = normalize(text)
  const transliterated = latin(text)
  return terms.some((term) => normalized.includes(normalize(term)) || transliterated.includes(latin(term)))
}

function slug(value: string): string {
  return latin(value).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'variant'
}

function resolveAlias(query: string): SearchAlias | undefined {
  const normalized = normalize(query)
  const transliterated = latin(query)
  const exactMatch = aliases.find((alias) =>
    alias.terms.some((term) => normalize(term) === normalized || latin(term) === transliterated),
  )
  if (exactMatch) return exactMatch
  return aliases.find((alias) =>
    alias.terms.some((term) => {
      const normalizedTerm = normalize(term)
      const latinTerm = latin(term)
      return (
        normalizedTerm.startsWith(normalized) ||
        normalized.startsWith(normalizedTerm) ||
        latinTerm.startsWith(transliterated) ||
        transliterated.startsWith(latinTerm)
      )
    }),
  )
}

function categoryTitle(key: EthnoCategoryKey): string {
  return ETHNO_CATEGORIES.find((category) => category.key === key)?.title ?? key
}

function contentFromHtml(html: string): RegionCategoryInput {
  const document = new DOMParser().parseFromString(html, 'text/html')
  const body = document.querySelector('.ethno-loaded-body') ?? document.body
  const firstStrongText = (element: Element) => element.querySelector('strong')?.textContent?.trim() ?? ''
  const allText = (element: Element) => element.textContent?.replace(/\s+/g, ' ').trim() ?? ''
  const bullets = [...body.querySelectorAll('li')].map((item) => {
    const title = firstStrongText(item)
    const fullText = allText(item)
    return {
      title: title.replace(/:$/, ''),
      text: title ? fullText.slice(fullText.indexOf(title) + title.length).replace(/^:\s*/, '') : fullText,
    }
  })

  return {
    heading: allText(body.querySelector('h4') ?? body),
    intro: allText(body.querySelector('p') ?? body),
    tags: [...body.querySelectorAll('.ethno-tags .ethno-tag')].map(allText),
    bullets,
    funFact: {
      label: firstStrongText(body.querySelector('.ethno-info-box') ?? body),
      text: allText(body.querySelector('.ethno-info-box') ?? body),
    },
    sources: [...body.querySelectorAll('.ethno-sources a')].map((link) => ({
      label: allText(link),
      url: link.getAttribute('href') ?? '',
    })),
  }
}

function regionCategories(data: Record<string, RegionDataset>) {
  return Object.entries(data).flatMap(([regionName, dataset]) =>
    Object.entries(dataset).map(([key, item]) => {
      const content = item.content ?? contentFromHtml(item.html)
      return {
        regionName,
        category: key as EthnoCategoryKey,
        content,
      }
    }),
  )
}

function regionIdForName(name: string): string {
  return searchIndex.find((item) => normalize(item.name) === normalize(name))?.id ?? normalize(name)
}

function getMatchedLabel(content: RegionCategoryInput, terms: string[]): string {
  const candidates = [
    ...(content.bullets ?? []).map(({ title }) => title),
    ...content.tags,
    content.heading,
  ]
  return candidates.find((candidate) => matchesAny(candidate, terms)) ?? content.heading
}

function getEvidence(content: RegionCategoryInput, terms: string[]): string[] {
  return (content.bullets ?? [])
    .filter(({ title, text }) => matchesAny(`${title} ${text}`, terms))
    .map(({ title, text }) => plainText(`${title}: ${text}`))
}

function extractRegionalDialectWords(content: RegionCategoryInput): TraditionDialectWord[] {
  const words: TraditionDialectWord[] = []
  for (const bullet of content.bullets ?? []) {
    const titleWords = [...bullet.title.matchAll(/„([^“]+)“/g)].map((match) => match[1].trim())
    const titleRemainder = bullet.title
      .replace(/„[^“]+“/g, '')
      .replace(/[/\sи]+/gi, '')
      .trim()
    if (titleWords.length && !titleRemainder) {
      const meaning = bullet.text.replace(/^[\s:—–-]+/, '').trim()
      const meaningForSplitting = meaning.replace(/\s*\([^)]*\)\s*$/, '').trim()
      const meaningParts = meaningForSplitting.split(/\s*(?:,|\/|\s+и\s+)\s*/).filter(Boolean)
      const pairedMeanings =
        titleWords.length === meaningParts.length ? meaningParts : titleWords.map(() => meaning)
      titleWords.forEach((dialect, index) => {
        words.push({
          dialect,
          standard: pairedMeanings[index],
          category: bullet.title || 'Местни думи',
        })
      })
    }

    for (const match of bullet.text.matchAll(/„([^“]+)“\s*\(([^)]*)\)/g)) {
      words.push({
        dialect: match[1].trim(),
        standard: match[2].trim(),
        category: bullet.title || 'Местни думи',
      })
    }
    for (const match of bullet.text.matchAll(/„([^“]+)“\s+вместо\s+„([^“]+)“/gi)) {
      words.push({
        dialect: match[1].trim(),
        standard: match[2].trim(),
        category: bullet.title || 'Местни думи',
      })
    }
  }

  const seen = new Set<string>()
  return words.filter((word) => {
    const key = `${normalize(word.dialect)}:${normalize(word.standard)}`
    if (
      !word.dialect ||
      !word.standard ||
      (word.dialect.startsWith('-') && normalize(word.standard).startsWith('напр')) ||
      /^\d{4}(?:\s+г\.)?$/i.test(word.standard) ||
      seen.has(key)
    ) {
      return false
    }
    seen.add(key)
    return true
  })
}

function matchesDialectWord(
  word: TraditionDialectWord,
  query: string,
  exactOnly: boolean,
): boolean {
  if (exactOnly) {
    const normalizedQuery = normalize(query)
    const transliteratedQuery = latin(query)
    return [word.dialect, word.standard].some(
      (value) => normalize(value) === normalizedQuery || latin(value) === transliteratedQuery,
    )
  }
  return matchesAny(`${word.dialect} ${word.standard}`, [query])
}

function findDialectWords(
  entries: DialectEntry[],
  regionalWords: TraditionDialectWord[],
  regionName: string,
  query: string,
  broadDialectSearch: boolean,
  exactOnly: boolean,
): TraditionDialectWord[] {
  const dictionaryWords = entries
    .filter(
      (entry) =>
        entry.regions.includes(regionName) &&
        (broadDialectSearch ||
          matchesDialectWord(entry, query, exactOnly)),
    )
    .map(({ dialect, standard, category }) => ({ dialect, standard, category }))
  const localWords = broadDialectSearch
    ? regionalWords
    : regionalWords.filter((word) => matchesDialectWord(word, query, exactOnly))

  const seen = new Set<string>()
  return [...dictionaryWords, ...localWords].filter((word) => {
    const key = `${normalize(word.dialect)}:${normalize(word.standard)}`
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

function getDialectMeaningCandidates(
  query: string,
  entries: DialectEntry[],
  regionalWords: TraditionDialectWord[],
  exactOnly: boolean,
): string[] {
  const matchesValue = (value: string) =>
    exactOnly
      ? normalize(value) === normalize(query) || latin(value) === latin(query)
      : matchesAny(value, [query])
  const dictionaryDialectMatches = entries.filter((entry) => matchesValue(entry.dialect))
  const dictionaryStandardMatches = entries.filter((entry) => matchesValue(entry.standard))
  const dictionaryMeanings = new Map<string, string>()
  for (const candidate of [...dictionaryDialectMatches, ...dictionaryStandardMatches]) {
    dictionaryMeanings.set(normalize(candidate.standard), candidate.standard)
  }
  if (
    dictionaryDialectMatches.length &&
    new Set(dictionaryDialectMatches.map((entry) => normalize(entry.standard))).size === 1 &&
    dictionaryStandardMatches.every(
      (entry) => normalize(entry.standard) === normalize(dictionaryDialectMatches[0].standard),
    )
  ) {
    return [dictionaryDialectMatches[0].standard]
  }
  if (dictionaryMeanings.size) return [...dictionaryMeanings.values()]

  const sourceDialectMatches = regionalWords.filter((word) => matchesValue(word.dialect))
  const sourceMatches = sourceDialectMatches.length
    ? sourceDialectMatches
    : regionalWords.filter((word) => matchesValue(word.standard))
  const meanings = new Map<string, string>()
  for (const candidate of sourceMatches) {
    meanings.set(normalize(candidate.standard), candidate.standard)
  }
  return [...meanings.values()]
}

function getDialectMeaning(
  query: string,
  regionWords: TraditionDialectWord[],
  meaningCandidates: string[],
  exactOnly: boolean,
): string {
  if (meaningCandidates.length === 1) return meaningCandidates[0]

  const matchesValue = (value: string) =>
    exactOnly
      ? normalize(value) === normalize(query) || latin(value) === latin(query)
      : matchesAny(value, [query])
  const localMatches = regionWords.filter((word) => matchesValue(word.dialect))
  const matchingWords = localMatches.length
    ? localMatches
    : regionWords.filter((word) => matchesValue(word.standard))
  return matchingWords[0]?.standard ?? meaningCandidates[0] ?? ''
}

function makeOccurrence(
  regionName: string,
  category: EthnoCategoryKey,
  content: RegionCategoryInput,
  terms: string[],
  alias: SearchAlias | undefined,
  eventId: string,
  dialectWords: TraditionDialectWord[] = [],
  dialectMeaning = '',
): TraditionOccurrence {
  const label = getMatchedLabel(content, terms)
  const evidence = getEvidence(content, terms)
  const regionId = regionIdForName(regionName)
  const contentText = [
    content.heading,
    content.intro,
    ...content.tags,
    ...(content.bullets ?? []).flatMap(({ title, text }) => [title, text]),
  ].join(' ')
  const variantRule = alias?.variantRules?.find(
    (rule) =>
      rule.regionIds?.includes(regionId) ||
      (rule.terms !== undefined && matchesAny(contentText, rule.terms)),
  )
  const dialectVariant = dialectWords[0]
  const broadDialectSearch = alias?.category === 'dialect'
  const variantLabel =
    broadDialectSearch
      ? alias?.name ?? 'Диалектни думи'
      : dialectMeaning
        ? dialectMeaning
        : dialectVariant
          ? `${dialectVariant.dialect} — ${dialectVariant.standard}`
        : variantRule?.label ??
          (alias?.category ? evidence[0]?.split(':', 1)[0] ?? label : alias?.name ?? label)
  const variantId = variantRule
    ? `${eventId}-${variantRule.id}`
    : dialectVariant && !broadDialectSearch
      ? `${eventId}-${slug(dialectMeaning || dialectVariant.standard)}`
    : alias?.category
      ? `${eventId}-${slug(variantLabel)}`
      : `${eventId}-shared`
  return {
    regionId,
    regionName,
    category,
    categoryTitle: categoryTitle(category),
    variant_id: variantId,
    variant_label: variantLabel,
    summary: plainText(content.intro),
    differences: evidence,
    ...(dialectWords.length ? { dialectWords } : {}),
  }
}

function categoryMatchScore(
  category: EthnoCategoryKey,
  content: RegionCategoryInput,
  alias: SearchAlias | undefined,
  query: string,
): number {
  if (alias?.category) return category === alias.category
    ? 0
    : Number.POSITIVE_INFINITY
  const terms = alias?.terms ?? [query]
  if ((content.bullets ?? []).some(({ title }) => matchesAny(title, terms))) return 0
  if (content.tags.some((tag) => matchesAny(tag, terms))) return 1
  if (matchesAny(content.heading, terms)) return 2
  if ((content.bullets ?? []).some(({ text }) => matchesAny(text, terms))) return 3
  if ([content.intro, content.extraParagraph ?? '', content.funFact.text].some((text) => matchesAny(text, terms))) {
    return 4
  }
  return Number.POSITIVE_INFINITY
}

function buildResults(
  data: Record<string, RegionDataset>,
  query: string,
  alias: SearchAlias | undefined,
  dialectEntries: DialectEntry[] = [],
  exactDialectMatch = false,
): TraditionSearchResult[] {
  const eventId = alias?.id ?? slug(query)
  const eventName = alias?.name
  const terms = alias?.terms ?? [query]
  const occurrencesByRegion = new Map<string, { occurrence: TraditionOccurrence; score: number }>()
  const broadDialectSearch = alias?.category === 'dialect'
  const categories = regionCategories(data)
  const dialectContentByRegion = new Map(
    categories
      .filter(({ category }) => category === 'dialect')
      .map(({ regionName, content }) => [regionName, content]),
  )
  const regionalDialectWordsByRegion = new Map(
    [...dialectContentByRegion].map(([regionName, content]) => [
      regionName,
      extractRegionalDialectWords(content),
    ]),
  )
  const allRegionalDialectWords = [...regionalDialectWordsByRegion.values()].flat()
  const dialectWordsByRegion = new Map(
    Object.keys(data).map((regionName) => [
      regionName,
      findDialectWords(
        dialectEntries,
        regionalDialectWordsByRegion.get(regionName) ?? [],
        regionName,
        query,
        broadDialectSearch,
        exactDialectMatch,
      ),
    ]),
  )
  const meaningCandidates = broadDialectSearch
    ? []
    : getDialectMeaningCandidates(
        query,
        dialectEntries,
        allRegionalDialectWords,
        exactDialectMatch,
      )

  for (const { regionName, category, content } of categories) {
    const dialectWords = category === 'dialect' ? dialectWordsByRegion.get(regionName) ?? [] : []
    const score = exactDialectMatch
      ? category === 'dialect' && dialectWords.length
        ? 0
        : Number.POSITIVE_INFINITY
      : categoryMatchScore(category, content, alias, query)
    if (!Number.isFinite(score)) continue
    const occurrence = makeOccurrence(
      regionName,
      category,
      content,
      terms,
      alias,
      eventId,
      dialectWords,
      dialectWords.length && !broadDialectSearch
        ? getDialectMeaning(query, dialectWords, meaningCandidates, exactDialectMatch)
        : '',
    )
    const current = occurrencesByRegion.get(occurrence.regionId)
    if (
      !current ||
      score < current.score ||
      (score === current.score && categoryPriority(category) < categoryPriority(current.occurrence.category))
    ) {
      occurrencesByRegion.set(occurrence.regionId, { occurrence, score })
    }
  }

  if (!broadDialectSearch) {
    for (const regionName of Object.keys(data)) {
      const dialectWords = dialectWordsByRegion.get(regionName) ?? []
      if (!dialectWords.length) continue

      const regionId = regionIdForName(regionName)
      const dialectContent = dialectContentByRegion.get(regionName)
      if (!dialectContent) continue

      const occurrence = makeOccurrence(
        regionName,
        'dialect',
        dialectContent,
        [query],
        undefined,
        eventId,
        dialectWords,
        getDialectMeaning(query, dialectWords, meaningCandidates, exactDialectMatch),
      )
      occurrencesByRegion.set(regionId, { occurrence, score: -1 })
    }
  }

  const occurrences = [...occurrencesByRegion.values()].map(({ occurrence }) => occurrence)
  if (!occurrences.length) return []

  const grouped = new Map<string, TraditionOccurrence[]>()
  for (const occurrence of occurrences) {
    const group = grouped.get(occurrence.variant_id) ?? []
    group.push(occurrence)
    grouped.set(occurrence.variant_id, group)
  }

  const variantIds = [...grouped.keys()].sort()
  const labelCounts = new Map<string, number>()
  for (const regions of grouped.values()) {
    const label = regions[0].variant_label
    labelCounts.set(label, (labelCounts.get(label) ?? 0) + 1)
  }
  const variants = variantIds.map((variantId, index) => {
    const regions = grouped.get(variantId)!
    const firstRegion = regions[0]
    return {
      variant_id: variantId,
      variant_label:
        (labelCounts.get(firstRegion.variant_label) ?? 0) > 1
          ? `${firstRegion.variant_label} (${firstRegion.regionName})`
          : firstRegion.variant_label,
      color: variantColors[index % variantColors.length],
      regions: regions.sort((a, b) => a.regionName.localeCompare(b.regionName, 'bg')),
    }
  })

  return [
    {
      id: eventId,
      name: eventName ?? occurrences[0].variant_label,
      variants,
      regionCount: occurrences.length,
    },
  ]
}

function categoryPriority(category: EthnoCategoryKey): number {
  const order: EthnoCategoryKey[] = [
    'rituals', 'dances', 'food', 'costumes', 'music', 'crafts', 'names', 'legends', 'dialect',
  ]
  return order.indexOf(category)
}

export async function searchTraditions(query: string): Promise<TraditionSearchResult[]> {
  const normalizedQuery = normalize(query)
  if (!normalizedQuery) return []
  const transliteratedQuery = latin(query)
  const exactDialectMatch = [...normalizedQuery].length < SEARCH_MIN
  const alias = exactDialectMatch ? undefined : resolveAlias(query)
  const dialectEntries =
    alias?.category === 'dialect' || !alias || exactDialectMatch
      ? (await import('./dialectDictionary')).DIALECT_DICTIONARY
      : []

  if (!exactDialectMatch) {
    const isProvinceQuery = searchIndex.some((item) =>
      item.terms.some(
        (term) => normalize(term).startsWith(normalizedQuery) || latin(term).startsWith(transliteratedQuery),
      ),
    )
    if (isProvinceQuery) return []
  }

  const data = await loadAllRegionData()
  if (exactDialectMatch) {
    const regionalWords = regionCategories(data)
      .filter(({ category }) => category === 'dialect')
      .flatMap(({ content }) => extractRegionalDialectWords(content))
    const hasExactDialectMatch =
      dialectEntries.some((entry) =>
        [entry.dialect, entry.standard].some(
          (value) => normalize(value) === normalizedQuery || latin(value) === transliteratedQuery,
        ),
      ) ||
      regionalWords.some((word) =>
        [word.dialect, word.standard].some(
          (value) => normalize(value) === normalizedQuery || latin(value) === transliteratedQuery,
        ),
      )
    if (!hasExactDialectMatch) return []
  }
  return buildResults(data, query, alias, dialectEntries, exactDialectMatch)
}
