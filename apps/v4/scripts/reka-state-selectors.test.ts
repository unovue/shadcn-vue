import assert from 'node:assert/strict'
import { readdir, readFile } from 'node:fs/promises'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { compile } from 'tailwindcss'

const appRoot = fileURLToPath(new URL('../', import.meta.url))
const sourceRoots = [
  join(appRoot, 'registry/bases/reka'),
  join(appRoot, 'registry/styles'),
]
const sourceExtensions = new Set(['.css', '.ts', '.vue'])
const forbiddenStateVariant = /(?:^|[^\w-])(?:group-)?data-(?:open|closed)(?::|\/)/g
const forbiddenAttributeSelector = /\[cmdk-[\w-]+\]|(?<![\w-])data-\[disabled=true\]|(?<=cn-navigation-menu-link(?:\s*\{[^}]*|[^{}<]*))data-\[active=true\]/g

async function walkFiles(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true })
  const files: string[] = []

  for (const entry of entries) {
    const path = join(directory, entry.name)
    if (entry.isDirectory()) {
      files.push(...await walkFiles(path))
    }
    else if (entry.isFile() && sourceExtensions.has(path.slice(path.lastIndexOf('.')))) {
      files.push(path)
    }
  }

  return files
}

const offenders: string[] = []
const attributeOffenders: string[] = []

for (const sourceRoot of sourceRoots) {
  for (const file of await walkFiles(sourceRoot)) {
    const source = await readFile(file, 'utf8')
    for (const match of source.matchAll(forbiddenStateVariant)) {
      const line = source.slice(0, match.index).split('\n').length
      offenders.push(`${relative(appRoot, file)}:${line} ${match[0].trim()}`)
    }
    for (const match of source.matchAll(forbiddenAttributeSelector)) {
      const line = source.slice(0, match.index).split('\n').length
      attributeOffenders.push(`${relative(appRoot, file)}:${line} ${match[0]}`)
    }
  }
}

assert.deepEqual(
  offenders,
  [],
  `Reka components must use data-[state=open] and data-[state=closed] selectors instead of bare data-open/data-closed variants:\n${offenders.join('\n')}`,
)

assert.deepEqual(
  attributeOffenders,
  [],
  `Reka UI does not render these attributes, use data-[slot=command-group-heading], data-disabled and data-active instead:\n${attributeOffenders.join('\n')}`,
)

const compiler = await compile('@tailwind utilities;')
const css = compiler.build([
  'data-[state=open]:rotate-180',
  'data-[side=bottom]:data-[state=open]:rotate-180',
  'group-data-[state=open]/navigation-menu-trigger:rotate-180',
])

assert.equal(css.match(/data-state="open"/g)?.length, 3)
