import { resolve } from 'pathe'
import { expect, it } from 'vitest'
import { transform } from '../../src/utils/transformers'
import { applyPrefixesCss } from '../../src/utils/transformers/transform-tw-prefix'

it('transform tailwind prefix', async () => {
  expect(
    await transform({
      filename: 'test.ts',
      raw: `import { cva } from "class-variance-authority" 
      export { default as Button } from "./Button.vue"
      export type { ButtonType } from "./Button.vue"
      
      export const testVariants = cva(
        'bg-background hover:bg-muted text-primary-foreground sm:focus:text-accent-foreground',
        {
          variants: {
            variant: {
              default: 'bg-primary text-primary-foreground hover:bg-primary/90',
            },
            size: {
              default: 'h-10 px-4 py-2',
            },
          },
          defaultVariants: {
            variant: 'default',
          },
        },
      )`,
      config: {
        tailwind: {
          baseColor: 'stone',
          prefix: 'tw-',
        },
        aliases: {
          components: '@/components',
          utils: '@/lib/utils',
        },
        typescript: true,
      },
      baseColor: 'stone',
    }),
  ).toMatchSnapshot()

  expect(
    await transform({
      filename: 'app.vue',
      raw: `<template>
        <div class="bg-background hover:bg-muted text-primary-foreground sm:focus:text-accent-foreground">
          foo
        </div>
      </template>
      `,
      config: {
        tailwind: {
          baseColor: 'stone',
          prefix: 'tw-',
        },
        aliases: {
          components: '@/components',
          utils: '@/lib/utils',
        },
      },
      baseColor: 'stone',
    }),
  ).toMatchSnapshot()

  expect(
    await transform({
      filename: 'app.vue',
      raw: `<template>
        <div class="bg-background hover:bg-muted text-primary-foreground sm:focus:text-accent-foreground">
          foo
        </div>
      </template>
      `,
      config: {
        tailwind: {
          baseColor: 'stone',
          cssVariables: false,
          prefix: 'tw-',
        },
        aliases: {
          components: '@/components',
          utils: '@/lib/utils',
        },
      },
      baseColor: 'stone',
    }),
  ).toMatchSnapshot()

  expect(
    await transform({
      filename: 'app.vue',
      raw: `<template>
      <div 
        id="testing" v-bind="props" @click="handleSomething" :data-test="true"
        class="mt-4"
        :class="cn('bg-background hover:bg-muted', true && 'text-primary-foreground sm:focus:text-accent-foreground')"
        :class="cn(buttonVariants({ variant, size }), props.class)"
        :class="
          cn(
            buttonVariants({ variant: 'outline' }),
            props.class,
            'bg-background'
          )
        "
        :class="
          cn(
            'flex',
            orientation === 'horizontal' ? '-ml-4' : '-mt-4 flex-col',
            props.class,
          )"
      >
        foo
      </div>
    </template>
    `,
      config: {
        tailwind: {
          baseColor: 'stone',
          cssVariables: false,
          prefix: 'tw-',
        },
        aliases: {
          components: '@/components',
          utils: '@/lib/utils',
        },
      },
      baseColor: 'stone',
    }),
  ).toMatchSnapshot()

  expect(
    applyPrefixesCss(
      '@tailwind base;\n@tailwind components;\n@tailwind utilities;\n \n@layer base {\n  :root {\n    --background: 0 0% 100%;\n    --foreground: 224 71.4% 4.1%;\n \n    --muted: 220 14.3% 95.9%;\n    --muted-foreground: 220 8.9% 46.1%;\n \n    --popover: 0 0% 100%;\n    --popover-foreground: 224 71.4% 4.1%;\n \n    --card: 0 0% 100%;\n    --card-foreground: 224 71.4% 4.1%;\n \n    --border: 220 13% 91%;\n    --input: 220 13% 91%;\n \n    --primary: 220.9 39.3% 11%;\n    --primary-foreground: 210 20% 98%;\n \n    --secondary: 220 14.3% 95.9%;\n    --secondary-foreground: 220.9 39.3% 11%;\n \n    --accent: 220 14.3% 95.9%;\n    --accent-foreground: 220.9 39.3% 11%;\n \n    --destructive: 0 84.2% 60.2%;\n    --destructive-foreground: 210 20% 98%;\n \n    --ring: 217.9 10.6% 64.9%;\n \n    --radius: 0.5rem;\n  }\n \n  .dark {\n    --background: 224 71.4% 4.1%;\n    --foreground: 210 20% 98%;\n \n    --muted: 215 27.9% 16.9%;\n    --muted-foreground: 217.9 10.6% 64.9%;\n \n    --popover: 224 71.4% 4.1%;\n    --popover-foreground: 210 20% 98%;\n \n    --card: 224 71.4% 4.1%;\n    --card-foreground: 210 20% 98%;\n \n    --border: 215 27.9% 16.9%;\n    --input: 215 27.9% 16.9%;\n \n    --primary: 210 20% 98%;\n    --primary-foreground: 220.9 39.3% 11%;\n \n    --secondary: 215 27.9% 16.9%;\n    --secondary-foreground: 210 20% 98%;\n \n    --accent: 215 27.9% 16.9%;\n    --accent-foreground: 210 20% 98%;\n \n    --destructive: 0 62.8% 30.6%;\n    --destructive-foreground: 0 85.7% 97.3%;\n \n    --ring: 215 27.9% 16.9%;\n  }\n}\n \n@layer base {\n  * {\n    @apply border-border;\n  }\n  body {\n    @apply bg-background text-foreground;\n  }\n}',
      'tw-',
    ),
  ).toMatchSnapshot()

  expect(
    applyPrefixesCss(
      '@tailwind base;\n@tailwind components;\n@tailwind utilities;\n \n@layer base {\n  :root {\n    --background: 0 0% 100%;\n    --foreground: 224 71.4% 4.1%;\n \n    --muted: 220 14.3% 95.9%;\n    --muted-foreground: 220 8.9% 46.1%;\n \n    --popover: 0 0% 100%;\n    --popover-foreground: 224 71.4% 4.1%;\n \n    --card: 0 0% 100%;\n    --card-foreground: 224 71.4% 4.1%;\n \n    --border: 220 13% 91%;\n    --input: 220 13% 91%;\n \n    --primary: 220.9 39.3% 11%;\n    --primary-foreground: 210 20% 98%;\n \n    --secondary: 220 14.3% 95.9%;\n    --secondary-foreground: 220.9 39.3% 11%;\n \n    --accent: 220 14.3% 95.9%;\n    --accent-foreground: 220.9 39.3% 11%;\n \n    --destructive: 0 84.2% 60.2%;\n    --destructive-foreground: 210 20% 98%;\n \n    --ring: 217.9 10.6% 64.9%;\n \n    --radius: 0.5rem;\n  }\n \n  .dark {\n    --background: 224 71.4% 4.1%;\n    --foreground: 210 20% 98%;\n \n    --muted: 215 27.9% 16.9%;\n    --muted-foreground: 217.9 10.6% 64.9%;\n \n    --popover: 224 71.4% 4.1%;\n    --popover-foreground: 210 20% 98%;\n \n    --card: 224 71.4% 4.1%;\n    --card-foreground: 210 20% 98%;\n \n    --border: 215 27.9% 16.9%;\n    --input: 215 27.9% 16.9%;\n \n    --primary: 210 20% 98%;\n    --primary-foreground: 220.9 39.3% 11%;\n \n    --secondary: 215 27.9% 16.9%;\n    --secondary-foreground: 210 20% 98%;\n \n    --accent: 215 27.9% 16.9%;\n    --accent-foreground: 210 20% 98%;\n \n    --destructive: 0 62.8% 30.6%;\n    --destructive-foreground: 0 85.7% 97.3%;\n \n    --ring: 215 27.9% 16.9%;\n  }\n}\n \n@layer base {\n  * {\n    @apply border-border;\n  }\n  body {\n    @apply bg-background text-foreground;\n  }\n}',
      'tw-',
    ),
  ).toMatchSnapshot()
})

it('does not prefix values compared in cn() conditions', async () => {
  const raw = `<script setup lang="ts">
import { computed } from 'vue'
import { cn } from '@/lib/utils'

const props = defineProps<{ size?: 'sm' | 'md', position?: 'popper' | 'item-aligned', isActive?: boolean }>()
const contentClass = computed(() => cn('relative', props.position === 'popper' && 'translate-y-1'))
const labelClass = computed(() => cn('relative', (props.size ?? 'sm') === 'sm' && 'text-xs'))
</script>

<template>
  <a
    :class="cn(
      'flex h-7',
      size === 'sm' && 'text-xs',
      size !== 'sm' && 'text-sm',
      (size ?? 'sm') === 'sm' && 'font-medium',
      isActive || 'opacity-50',
      contentClass ?? 'static',
    )"
  >
    <slot />
  </a>
</template>
`
  const config = {
    tailwind: {
      baseColor: 'stone',
      prefix: 'tw-',
    },
    aliases: {
      components: '@/components',
      utils: '@/lib/utils',
    },
  }

  const v3 = await transform({ filename: 'app.vue', raw, config })
  expect(v3).toContain(`props.position === "popper" && 'tw-translate-y-1'`)
  expect(v3).toContain(`size === 'sm' && 'tw-text-xs'`)
  expect(v3).toContain(`size !== 'sm' && 'tw-text-sm'`)
  expect(v3).toContain(`(props.size ?? "sm") === "sm" && 'tw-text-xs'`)
  expect(v3).toContain(`(size ?? 'sm') === 'sm' && 'tw-font-medium'`)
  expect(v3).toContain(`isActive || 'tw-opacity-50'`)
  expect(v3).toContain(`contentClass ?? 'tw-static'`)

  const v4 = await transform({
    filename: 'app.vue',
    raw,
    config: {
      ...config,
      tailwind: { ...config.tailwind, prefix: 'tw' },
      resolvedPaths: { cwd: resolve(__dirname, '../fixtures/frameworks/vite') },
    },
  })
  expect(v4).toContain(`props.position === "popper" && 'tw:translate-y-1'`)
  expect(v4).toContain(`size === 'sm' && 'tw:text-xs'`)
  expect(v4).toContain(`size !== 'sm' && 'tw:text-sm'`)
  expect(v4).toContain(`(props.size ?? "sm") === "sm" && 'tw:text-xs'`)
  expect(v4).toContain(`(size ?? 'sm') === 'sm' && 'tw:font-medium'`)
  expect(v4).toContain(`isActive || 'tw:opacity-50'`)
  expect(v4).toContain(`contentClass ?? 'tw:static'`)
})

it('keeps & in the static classes that get a prefix', async () => {
  const result = await transform({
    filename: 'app.vue',
    raw: `<template>
  <div class="[&_svg]:size-4 [&>span]:hidden" />
</template>
`,
    config: {
      tailwind: {
        baseColor: 'stone',
        prefix: 'tw-',
      },
      aliases: {
        components: '@/components',
        utils: '@/lib/utils',
      },
      typescript: true,
    },
    baseColor: 'stone',
  })

  expect(result).toContain('class="[&_svg]:tw-size-4 [&>span]:tw-hidden"')
})
