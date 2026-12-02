#!/usr/bin/env node
/** Re-extract province rows (and optionally other assets) from demo.html */
import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '..')
const text = fs.readFileSync(path.join(root, 'demo.html'), 'utf8')
const script = text.slice(text.indexOf('<script>') + 8, text.indexOf('</script>'))
const start = script.indexOf('[')
let depth = 0
let end = -1
for (let j = start; j < script.length; j++) {
  const ch = script[j]
  if (ch === '[') depth++
  else if (ch === ']') {
    depth--
    if (depth === 0) {
      end = j
      break
    }
  }
}
const rows = Function(`"use strict"; return (${script.slice(start, end + 1)})`)()
const esc = (s) => s.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${')
let body = '/** Province rows extracted from demo.html */\n'
body += 'export type ProvinceRow = [id: string, name: string, x: number, y: number, fill: string, d: string]\n\n'
body += 'export const rows: ProvinceRow[] = [\n'
for (const [id, name, x, y, fill, d] of rows) {
  body += `  ["${id}", ${JSON.stringify(name)}, ${x}, ${y}, "${fill}", \`${esc(d)}\`],\n`
}
body += ']\n'
const out = path.join(root, 'src/data/provinces.ts')
fs.writeFileSync(out, body)
console.log(`Wrote ${rows.length} provinces to ${out}`)
