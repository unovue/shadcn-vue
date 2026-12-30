import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'pathe'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { transform } from '.'

vi.mock('@/src/registry/api', () => ({ getRegistryIcons: async () => ({}) }))

let cwd: string

beforeAll(async () => {
  cwd = await mkdtemp(join(tmpdir(), 'shadcn-vue-font-'))
  await writeFile(join(cwd, 'with-heading.css'), `@theme inline {\n  --font-heading: 'Playfair Display Variable', serif;\n}`)
  await writeFile(join(cwd, 'without-heading.css'), '@import "tailwindcss";')
})

afterAll(() => rm(cwd, { recursive: true }))

function transformFile(filename: string, raw: string, css: string, prefix = '') {
  return transform({
    filename,
    raw,
    config: {
      style: 'reka-nova',
      typescript: true,
      tailwind: { baseColor: 'neutral', cssVariables: true, css, prefix },
      aliases: { components: '@/components', utils: '@/lib/utils' },
      resolvedPaths: { cwd, tailwindCss: join(cwd, css) },
    } as any,
  })
}

function transformTemplate(template: string, css: string, prefix = '') {
  return transformFile('CardTitle.vue', `<template>\n  ${template}\n</template>\n`, css, prefix)
}

describe('transformFont', () => {
  const title = `<h3 :class="cn('text-base cn-font-heading font-medium', props.class)" />`

  it('replaces cn-font-heading with font-heading if the CSS defines --font-heading', async () => {
    expect(await transformTemplate(title, 'with-heading.css')).toContain(`cn('text-base font-heading font-medium', props.class)`)
    expect(await transformTemplate(`<p class="cn-font-heading text-2xl" />`, 'with-heading.css')).toContain('class="font-heading text-2xl"')
  })

  it('replaces it in scripts', async () => {
    expect(await transformFile('index.ts', `export const title = cva('text-base cn-font-heading')\n`, 'with-heading.css')).toContain(`cva('text-base font-heading')`)
  })

  it('adds the Tailwind prefix', async () => {
    expect(await transformTemplate(title, 'with-heading.css', 'tw')).toContain(`cn('tw:text-base tw:font-heading tw:font-medium', props.class)`)
  })

  it.each(['without-heading.css', 'missing.css'])('removes cn-font-heading with %s', async (css) => {
    expect(await transformTemplate(title, css)).toContain(`cn('text-base font-medium', props.class)`)
    expect(await transformTemplate(`<h3 :class="cn('text-base cn-font-heading', props.class)" />`, css)).toContain(`cn('text-base', props.class)`)
  })

  it.each([
    ['with-heading.css', 'hover:font-heading text-base my-cn-font-heading'],
    ['without-heading.css', 'text-base my-cn-font-heading'],
  ])('matches whole class names with their variants with %s', async (css, expected) => {
    expect(await transformTemplate(`<p class="hover:cn-font-heading text-base my-cn-font-heading" />`, css)).toContain(`class="${expected}"`)
  })

  it.each(['with-heading.css', 'without-heading.css'])('keeps import paths with %s', async (css) => {
    const code = `import Heading from './cn-font-heading.vue'\n`
    expect(await transformFile('index.ts', code, css)).toContain(`'./cn-font-heading.vue'`)
  })
})
