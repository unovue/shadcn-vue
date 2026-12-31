<script setup lang="ts">
import type { MenuSubmenuTriggerProps } from '@vase-ui/vue/menu'

import type { HTMLAttributes } from 'vue'
import { ChevronRightIcon } from '@lucide/vue'
import { Menu } from '@vase-ui/vue/menu'
import { cn } from 'cn'

interface Props extends /* @vue-ignore */ MenuSubmenuTriggerProps {
  class?: HTMLAttributes['class']
  inset?: boolean
}

const props = defineProps<Props>()
</script>

<template>
  <Menu.SubmenuTrigger>
    <template #element="{ props: triggerProps, elementRef, state }">
      <div
        v-bind="triggerProps"
        :ref="elementRef"
        data-slot="menubar-sub-trigger"
        :data-inset="inset ? '' : undefined"
        :data-disabled="state.disabled ? '' : undefined"
        :class="cn(
          'focus:bg-accent focus:text-accent-foreground data-[state=open]:bg-accent data-[state=open]:text-accent-foreground gap-2 rounded-none px-3 py-2 text-xs font-medium uppercase tracking-wider data-inset:pl-9.5 [&_svg:not([class*=size-])]:size-3.5 flex cursor-default items-center outline-none select-none data-popup-open:bg-accent data-popup-open:text-accent-foreground',
          props.class,
        )"
      >
        <slot />
        <ChevronRightIcon class="cn-rtl-flip ml-auto size-4" />
      </div>
    </template>
  </Menu.SubmenuTrigger>
</template>
