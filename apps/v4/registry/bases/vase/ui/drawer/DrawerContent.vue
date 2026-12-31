<script lang="ts" setup>
import type { DrawerPopupProps } from "@vase-ui/vue/drawer"
import type { HTMLAttributes } from "vue"
import { Drawer } from "@vase-ui/vue/drawer"
import { cn } from "cn"
import DrawerOverlay from "./DrawerOverlay.vue"

interface Props extends /* @vue-ignore */ DrawerPopupProps {
  class?: HTMLAttributes["class"]
}

defineOptions({
  inheritAttrs: false,
})

const props = defineProps<Props>()

function onBeforeEnter(el: Element) {
  el.setAttribute("data-state", "open")
}

function onBeforeLeave(el: Element) {
  el.setAttribute("data-state", "closed")
}
</script>

<template>
  <Drawer.Portal>
    <DrawerOverlay />
    <Drawer.Viewport class="fixed inset-0 z-50">
      <Transition appear @before-enter="onBeforeEnter" @before-leave="onBeforeLeave">
        <Drawer.Popup
          data-slot="drawer-content"
          v-bind="$attrs"
          :class="cn(
            'cn-drawer-content group/drawer-content fixed z-50 outline-none',
            'will-change-transform transform-[translate3d(var(--drawer-swipe-movement-x,0px),var(--drawer-swipe-movement-y,0px),0)]',
            'transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] data-swiping:duration-0 data-swiping:select-none',
            'data-[state=open]:animate-in data-[state=closed]:animate-out',
            'data-[swipe-direction=down]:data-[state=open]:slide-in-from-bottom data-[swipe-direction=down]:data-[state=closed]:slide-out-to-bottom',
            'data-[swipe-direction=up]:data-[state=open]:slide-in-from-top data-[swipe-direction=up]:data-[state=closed]:slide-out-to-top',
            'data-[swipe-direction=left]:data-[state=open]:slide-in-from-left data-[swipe-direction=left]:data-[state=closed]:slide-out-to-left',
            'data-[swipe-direction=right]:data-[state=open]:slide-in-from-right data-[swipe-direction=right]:data-[state=closed]:slide-out-to-right',
            props.class,
          )"
        >
          <div data-slot="drawer-handle" class="cn-drawer-handle mx-auto hidden shrink-0 group-data-[swipe-direction=down]/drawer-content:block" />
          <Drawer.Content class="flex min-h-0 flex-1 flex-col">
            <slot />
          </Drawer.Content>
        </Drawer.Popup>
      </Transition>
    </Drawer.Viewport>
  </Drawer.Portal>
</template>
