import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const source = await readFile(
  new URL('../components/Customizer.vue', import.meta.url),
  'utf8',
)
const card = source.match(/<Card\s[^>]*\bclass="([^"]*)"/)

assert.ok(card, 'The customizer must render a card with theme-aware classes')

const classes = card[1]!.split(/\s+/)

assert.ok(
  classes.includes('bg-card/90'),
  'The customizer must use the active card background',
)
assert.ok(
  !classes.includes('dark'),
  'The customizer must inherit the site color mode on its first render',
)
