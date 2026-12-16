import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { BASES } from '../registry/bases'
import { STYLES } from '../registry/styles'

const schema = JSON.parse(
  await readFile(new URL('../public/schema.json', import.meta.url), 'utf8'),
)
const styleEnum: string[] = schema.properties.style.enum

for (const base of BASES) {
  for (const style of STYLES) {
    const id = `${base.name}-${style.name}`
    assert.ok(styleEnum.includes(id), `public/schema.json style enum is missing "${id}"`)
  }
}
