<script setup lang="ts">
import type { DialogBackdropProps } from '@vase-ui/vue/dialog'
import type { HTMLAttributes } from 'vue'
import { Dialog } from '@vase-ui/vue/dialog'
import { cn } from 'cn'

interface Props extends /* @vue-ignore */ DialogBackdropProps {
  class?: HTMLAttributes['class']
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
  <Transition @before-enter="onBeforeEnter" @before-leave="onBeforeLeave">
    <Dialog.Backdrop
      data-slot="sheet-overlay"
      v-bind="$attrs"
      :class="cn('bg-black/10 text-xs/relaxed supports-backdrop-filter:backdrop-blur-xs fixed inset-0 z-50 duration-100 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0', props.class)"
    >
      <slot />
    </Dialog.Backdrop>
  </Transition>
</template>
