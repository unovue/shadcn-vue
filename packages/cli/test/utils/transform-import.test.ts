import { expect, it } from 'vitest'
import { transform } from '../../src/utils/transformers'

it('transform @/styles/ paths to user aliases', async () => {
  expect(
    await transform({
      filename: 'app.ts',
      raw: `import { Button } from "@/styles/reka-lyra/ui/button"
    import { Input } from "@/styles/reka-nova/ui/input"
    import type { ButtonVariants } from "@/styles/reka-lyra/ui/button"
    import { cn } from "@/lib/utils"
    `,
      config: {
        aliases: {
          components: '@/components',
          utils: '@/lib/utils',
        },
        typescript: true,
      },
    }),
  ).toMatchSnapshot()

  expect(
    await transform({
      filename: 'app.ts',
      raw: `import { Button } from "@/styles/reka-lyra/ui/button"
    import { cn } from "@/lib/utils"
    `,
      config: {
        aliases: {
          components: '~/src/components',
          utils: '~/src/utils',
          ui: '~/src/ui',
        },
        typescript: true,
      },
    }),
  ).toMatchSnapshot()
})

it('transform import', async () => {
  expect(
    await transform({
      filename: 'app.ts',
      raw: `import { Foo } from "bar"
    import { Button } from "@/registry/new-york/ui/button"
    import { Label} from "ui/label"
    import { Box } from "@/registry/new-york/box"

    import { cn } from "@/lib/utils"
    `,
      config: {
        tailwind: {
          baseColor: 'neutral',
          cssVariables: true,
        },
        aliases: {
          components: '@/components',
          utils: '@/lib/utils',
        },
        typescript: true,
      },
    }),
  ).toMatchSnapshot()

  expect(
    await transform({
      filename: 'app.ts',
      raw: `import { Foo } from "bar"
      import { Button } from "@/registry/new-york/ui/button"
      import { Label} from "ui/label"
      import { Box } from "@/registry/new-york/box"

      import { cn, foo } from "@/lib/utils"
      import { bar } from "@/lib/utils/bar"
      `,
      config: {
        aliases: {
          components: '~/src/components',
          utils: '~/lib',
        },
        typescript: true,
      },
    }),
  ).toMatchSnapshot()

  expect(
    await transform({
      filename: 'app.ts',
      raw: `import { Foo } from "bar"
      import { Button } from "@/registry/new-york/ui/button"
      import { Label} from "ui/label"
      import { Box } from "@/registry/new-york/box"

    import { cn } from "@/lib/utils"
    import { bar } from "@/lib/utils/bar"
    `,
      config: {
        aliases: {
          components: '~/src/components',
          utils: '~/src/utils',
        },
        typescript: true,
      },
    }),
  ).toMatchSnapshot()

  expect(
    await transform({
      filename: 'app.ts',
      raw: `import { Foo } from "bar"
      import { Button } from "@/registry/new-york/ui/button"
      import { Label} from "ui/label"
      import { Box } from "@/registry/new-york/box"

    import { cn } from "@/lib/utils"
    import { bar } from "@/lib/utils/bar"
    `,
      config: {
        aliases: {
          components: '~/src/components',
          utils: '~/src/utils',
          ui: '~/src/ui',
        },
        typescript: true,
      },
    }),
  ).toMatchSnapshot()

  expect(
    await transform({
      filename: 'app.ts',
      raw: `import { Foo } from "bar"
      import { Button } from "@/registry/new-york/ui/button"
      import { Label} from "ui/label"
      import { Box } from "@/registry/new-york/box"

    import { cn } from "@/lib/utils"
    import { bar } from "@/lib/utils/bar"
    `,
      config: {
        aliases: {
          components: '~/src/components',
          utils: '~/src/utils',
          ui: '~/src/ui',
        },
        typescript: true,
      },
    }),
  ).toMatchSnapshot()

  expect(
    await transform({
      filename: 'app.ts',
      raw: `import { Foo } from "bar"
      import { Button } from "@/components/ui/button"
      import { Label} from "ui/label"
      import { Box } from "@/registry/new-york/box"

    import { cn } from "@/lib/utils"
    `,
      config: {
        tailwind: {
          baseColor: 'neutral',
          cssVariables: true,
        },
        aliases: {
          components: '@custom-alias/components',
          utils: '@custom-alias/lib/utils',
        },
        typescript: true,
      },
    }),
  ).toMatchSnapshot()

  expect(
    await transform({
      filename: 'app.ts',
      raw: `import { Foo } from "bar"
      import { Button } from "@/components/ui/button"
      import { Label} from "ui/label"
      import { Box } from "@/registry/new-york/box"
      import Layout from "@/registry/blocks/layout/Layout.vue"


    import { cn } from "@/lib/utils"
    `,
      config: {
        tailwind: {
          baseColor: 'neutral',
          cssVariables: true,
        },
        aliases: {
          components: '@custom-alias/components',
          utils: '@custom-alias/lib/utils',
        },
        typescript: true,
      },
    }),
  ).toMatchSnapshot()

  expect(
    await transform({
      filename: 'app.ts',
      raw: `import { Foo } from "bar"
      import { Button } from "@/components/ui/button"
      import { Label} from "ui/label"
      import { Box } from "@/registry/new-york/box"

      import { cn } from "@/lib/utils"
      `,
      config: {
        tailwind: {
          baseColor: 'neutral',
          cssVariables: true,
        },
        aliases: {
          components: '@/components',
          utils: '~/utils/cn',
        },
        typescript: true,
      },
    }),
  ).toMatchSnapshot()
})

it.each([
  {
    name: 'default aliases',
    isRemote: false,
    aliases: {
      components: '@/components',
      utils: '@/lib/utils',
      ui: '@/components/ui',
    },
  },
  {
    name: 'custom aliases',
    isRemote: false,
    aliases: {
      components: '~/src/components',
      utils: '~/src/utils',
      ui: '~/src/ui',
    },
  },
  {
    name: 'remote registry',
    isRemote: true,
    aliases: {
      components: '@/components',
      utils: '@/lib/utils',
      ui: '@/components/ui',
    },
  },
])('leaves the cn package import untouched: $name', async ({ aliases, isRemote }) => {
  const result = await transform({
    filename: 'Button.vue',
    raw: `<script setup lang="ts">
import { cn } from "cn"
import { buttonVariants } from "@/registry/new-york-v4/ui/button"
</script>
`,
    config: {
      aliases,
      typescript: true,
    },
    isRemote,
  })

  expect(result).toContain(`import { cn } from "cn"`)
  expect(result).not.toContain('utils')
})

it.each([
  {
    name: 'default aliases',
    aliases: {
      components: '@/components',
      utils: '@/lib/utils',
      ui: '@/components/ui',
      lib: '@/lib',
    },
  },
  {
    name: 'custom aliases',
    aliases: {
      components: '~/src/components',
      utils: '~/src/utils',
      ui: '~/src/ui',
      lib: '~/src/lib',
    },
  },
])('transforms dynamic imports, import types and re-exports: $name', async ({ aliases }) => {
  const result = await transform({
    filename: 'app.ts',
    raw: `export { Button } from "@/registry/new-york-v4/ui/button"
export * from "@/registry/new-york-v4/lib/format"
export { cn } from "@/lib/utils"
export const Chart = defineAsyncComponent(() => import("@/registry/new-york-v4/ui/chart"))
export type ChartProps = import("@/registry/new-york-v4/ui/chart").ChartProps
const { cn: merge } = await import("@/lib/utils")
const vue = await import("vue")
const path = join("@/registry/new-york-v4/ui/chart")
`,
    config: {
      aliases,
      typescript: true,
    },
  })

  // Rewritten paths get single quotes, the others keep theirs.
  expect(result.replace(/"/g, '\'')).toBe(`export { Button } from '${aliases.ui}/button'
export * from '${aliases.lib}/format'
export { cn } from '${aliases.utils}'
export const Chart = defineAsyncComponent(() => import('${aliases.ui}/chart'))
export type ChartProps = import('${aliases.ui}/chart').ChartProps
const { cn: merge } = await import('${aliases.utils}')
const vue = await import('vue')
const path = join('@/registry/new-york-v4/ui/chart')
`)
})

it('transforms dynamic imports in a vue file of a remote registry', async () => {
  const result = await transform({
    filename: 'Dashboard.vue',
    raw: `<script setup lang="ts">
import { defineAsyncComponent } from "vue"

const Map = defineAsyncComponent(() => import("@/components/Map.vue"))
</script>

<template>
  <Map />
</template>
`,
    config: {
      aliases: {
        components: '~/src/components',
        utils: '~/src/utils',
      },
      typescript: true,
    },
    isRemote: true,
  })

  expect(result).toContain(`import('~/src/components/Map.vue')`)
})

it.each([
  'import { cn } from "@/lib/utils"',
  'import { cn as merge } from "@/lib/utils"',
  'import { "cn" as merge } from "@/lib/utils"',
  'import * as utils from "@/lib/utils"',
  'export { cn } from "@/lib/utils"',
  'export * from "@/lib/utils"',
  'export * as utils from "@/lib/utils"',
  'const { cn } = await import("@/lib/utils")',
  'const { "cn": merge } = await import("@/lib/utils")',
  'const { valueUpdater, ...rest } = await import("@/lib/utils")',
  'const cn = (await import("@/lib/utils")).cn',
  'import("@/lib/utils").then(({ cn }) => cn("p-4"))',
  'import("@/lib/utils").then(utils => utils.cn("p-4"))',
  'type Cn = typeof import("@/lib/utils").cn',
  'type Utils = typeof import("@/lib/utils")',
])('uses the utils alias for a remote registry: %s', async (raw) => {
  const result = await transform({
    filename: 'app.ts',
    raw,
    config: {
      aliases: {
        components: '~/src/components',
        utils: '~/src/helpers/cn',
        lib: '~/src/lib',
      },
      typescript: true,
    },
    isRemote: true,
  })

  expect(result.trim()).toBe(raw.replace('"@/lib/utils"', '\'~/src/helpers/cn\''))
})

it('uses the utils alias for the utils of a registry style', async () => {
  const result = await transform({
    filename: 'app.ts',
    raw: `import { cn } from "@/registry/new-york-v4/lib/utils"
export { cn } from "@/registry/new-york-v4/lib/utils"
export { format } from "@/registry/new-york-v4/lib/utils/format"
`,
    config: {
      aliases: {
        components: '~/src/components',
        utils: '~/src/helpers/cn',
        lib: '~/src/lib',
      },
      typescript: true,
    },
  })

  expect(result).toBe(`import { cn } from '~/src/helpers/cn'
export { cn } from '~/src/helpers/cn'
export { format } from '~/src/lib/utils/format'
`)
})

it.each([
  'import { valueUpdater } from "@/lib/utils"',
  'const { valueUpdater } = await import("@/lib/utils")',
  'const updater = (await import("@/lib/utils")).valueUpdater',
  'import("@/lib/utils").then(({ valueUpdater }) => valueUpdater)',
  'type Updater = typeof import("@/lib/utils").valueUpdater',
  'const { cn } = await import("@/lib/utils/cn")',
])('keeps the lib alias when cn is not taken from utils: %s', async (raw) => {
  const result = await transform({
    filename: 'app.ts',
    raw,
    config: {
      aliases: {
        components: '~/src/components',
        utils: '~/src/helpers/cn',
        lib: '~/src/lib',
      },
      typescript: true,
    },
    isRemote: true,
  })

  expect(result.trim()).toBe(raw.replace(/"@\/(.*?)"/, '\'~/src/$1\''))
})
