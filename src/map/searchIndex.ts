import { rows } from '../data/provinces'

export type SearchItem = { id: string; name: string; terms: string[] }

const latinMap: Record<string, string> = {
  а: 'a',
  б: 'b',
  в: 'v',
  г: 'g',
  д: 'd',
  е: 'e',
  ж: 'zh',
  з: 'z',
  и: 'i',
  й: 'y',
  к: 'k',
  л: 'l',
  м: 'm',
  н: 'n',
  о: 'o',
  п: 'p',
  р: 'r',
  с: 's',
  т: 't',
  у: 'u',
  ф: 'f',
  х: 'h',
  ц: 'ts',
  ч: 'ch',
  ш: 'sh',
  щ: 'sht',
  ъ: 'a',
  ь: 'y',
  ю: 'yu',
  я: 'ya',
}

const aliases: Record<string, string[]> = {
  VTR: ['veliko tarnovo', 'veliko turnovo'],
  SFO: ['sofia province', 'sofia oblast'],
  SOF: ['sofia city', 'sofia grad'],
  KRZ: ['kardzhali', 'kurdzhali'],
  KNL: ['kyustendil', 'kiustendil'],
  TGV: ['targovishte', 'turgovishte'],
  RSE: ['ruse', 'rousse'],
  SZR: ['stara zagora'],
}

export const normalize = (v: string) =>
  v
    .toLocaleLowerCase('bg')
    .normalize('NFC')
    .replace(/[\s_–—-]+/g, ' ')
    .trim()

export const latin = (v: string) =>
  normalize(v)
    .split('')
    .map((ch) => latinMap[ch] ?? ch)
    .join('')

export const searchIndex: SearchItem[] = rows
  .map(([id, name]) => ({
    id,
    name,
    terms: [normalize(name), latin(name), ...(aliases[id] || [])],
  }))
  .sort((a, b) => a.name.localeCompare(b.name, 'bg'))

export function rankResults(query: string): SearchItem[] {
  const q = normalize(query)
  return searchIndex
    .map((item) => ({
      item,
      rank: Math.min(
        ...item.terms.map((t) => (t === q ? 0 : t.startsWith(q) ? 1 : t.includes(q) ? 2 : Infinity)),
      ),
    }))
    .filter((x) => Number.isFinite(x.rank))
    .sort((a, b) => a.rank - b.rank || a.item.name.localeCompare(b.item.name, 'bg'))
    .map((x) => x.item)
}
