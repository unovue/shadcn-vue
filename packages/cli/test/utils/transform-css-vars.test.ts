import { expect, it } from 'vitest'

import { transform } from '../../src/utils/transformers'
import stone from '../fixtures/colors/stone.json'
import zinc from '../fixtures/colors/zinc.json'

it('transform css vars', async () => {
  expect(
    await transform({
      filename: 'app.vue',
      raw: `<script setup lang="ts"></script>
<template>
<div class="bg-background hover:bg-muted text-primary-foreground sm:focus:text-accent-foreground">foo</div>
</template>"`,
      config: {
        typescript: true,
        tailwind: {
          baseColor: 'stone',
          cssVariables: true,
        },
        aliases: {
          components: '@/components',
          utils: '@/lib/utils',
        },
      },
      baseColor: stone,
    }),
  ).toMatchSnapshot()

  expect(
    await transform({
      filename: 'app.vue',
      raw: `<script setup lang="ts"></script>
<template>
<div class="bg-background hover:bg-muted text-primary-foreground sm:focus:text-accent-foreground">foo</div>
</template>"`,
      config: {
        typescript: true,
        tailwind: {
          baseColor: 'stone',
          cssVariables: false,
        },
        aliases: {
          components: '@/components',
          utils: '@/lib/utils',
        },
      },
      baseColor: stone,
    }),
  ).toMatchSnapshot()

  expect(
    await transform({
      filename: 'app.vue',
      raw: `<script setup lang="ts"></script>
<template>
<div :class="cn('bg-background hover:bg-muted', true && 'text-primary-foreground sm:focus:text-accent-foreground')">foo</div>
</template>"`,
      config: {
        typescript: true,
        tailwind: {
          baseColor: 'stone',
          cssVariables: false,
        },
        aliases: {
          components: '@/components',
          utils: '@/lib/utils',
        },
      },
      baseColor: stone,
    }),
  ).toMatchSnapshot()

  expect(
    await transform({
      filename: 'app.vue',
      raw: `<script setup lang="ts"></script>
<template>
<div :class="cn('bg-background border border-input')">foo</div>
</template>"`,
      config: {
        typescript: true,
        tailwind: {
          baseColor: 'stone',
          cssVariables: false,
        },
        aliases: {
          components: '@/components',
          utils: '@/lib/utils',
        },
      },
      baseColor: stone,
    }),
  ).toMatchSnapshot()
})

it('preserves quoted class attributes when transforming css vars', async () => {
  const result = await transform({
    filename: 'app.vue',
    raw: `<script setup lang="ts"></script>
<template>
<div class="hover:text-foreground">foo</div>
</template>"`,
    config: {
      typescript: true,
      tailwind: {
        baseColor: 'zinc',
        cssVariables: false,
      },
      aliases: {
        components: '@/components',
        utils: '@/lib/utils',
      },
    },
    baseColor: zinc,
  })

  expect(result).toContain('class="hover:text-zinc-950 dark:hover:text-zinc-50"')
  expect(result).not.toContain('class=hover:text-zinc-950')
})

it('escapes attribute quotes when transforming css vars', async () => {
  const result = await transform({
    filename: 'app.vue',
    raw: `<script setup lang="ts"></script>
<template>
<div class="before:content-[&quot;hello&quot;] hover:text-foreground">foo</div>
</template>"`,
    config: {
      typescript: true,
      tailwind: {
        baseColor: 'zinc',
        cssVariables: false,
      },
      aliases: {
        components: '@/components',
        utils: '@/lib/utils',
      },
    },
    baseColor: zinc,
  })

  expect(result).toContain('class="before:content-[&quot;hello&quot;] hover:text-zinc-950 dark:hover:text-zinc-50"')
})
