<script setup lang="ts">
import type { ContextMenuPopupProps, ContextMenuPositionerProps } from '@vase-ui/vue/context-menu'
import type { HTMLAttributes } from 'vue'
import { ContextMenu } from '@vase-ui/vue/context-menu'
import { cn } from 'cn'

interface Props extends /* @vue-ignore */ ContextMenuPopupProps {
  class?: HTMLAttributes['class']
  side?: ContextMenuPositionerProps['side']
  sideOffset?: ContextMenuPositionerProps['sideOffset']
  align?: ContextMenuPositionerProps['align']
  alignOffset?: ContextMenuPositionerProps['alignOffset']
}

defineOptions({
  inheritAttrs: false,
})

const props = defineProps<Props>()

function onBeforeEnter(el: Element) {
  el.setAttribute('data-state', 'open')
}

function onBeforeLeave(el: Element) {
  el.setAttribute('data-state', 'closed')
}
</script>

<template>
  <ContextMenu.Portal>
    <ContextMenu.Positioner
      :side="side"
      :side-offset="sideOffset"
      :align="align"
      :align-offset="alignOffset"
      class="isolate z-50 outline-none"
    >
      <Transition @before-enter="onBeforeEnter" @before-leave="onBeforeLeave">
        <ContextMenu.Popup
          data-slot="context-menu-content"
          v-bind="$attrs"
          :class="cn('data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 ring-foreground/5 dark:ring-foreground/10 bg-popover text-popover-foreground min-w-48 rounded-3xl p-1.5 shadow-lg ring-1 duration-100 data-[side=inline-start]:slide-in-from-right-2 data-[side=inline-end]:slide-in-from-left-2 cn-menu-target cn-menu-translucent z-50 max-h-(--available-height) origin-(--transform-origin) overflow-x-hidden overflow-y-auto outline-none', props.class)"
        >
          <slot />
        </ContextMenu.Popup>
      </Transition>
    </ContextMenu.Positioner>
  </ContextMenu.Portal>
</template>
