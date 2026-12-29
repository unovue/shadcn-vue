<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { cn } from 'cn'
import { onBeforeUnmount, onMounted, useTemplateRef, watch } from 'vue'
import { SCROLL_KEYS, useMessageScrollerContext } from './useMessageScroller'

const props = withDefaults(defineProps<{
  class?: HTMLAttributes['class']
  preserveScrollOnPrepend?: boolean
}>(), {
  preserveScrollOnPrepend: true,
})

const {
  autoscrolling,
  handleResize,
  scrollableAttr,
  setPreserveScrollOnPrepend,
  setViewportElement,
  syncAfterScroll,
  userScrollIntent,
} = useMessageScrollerContext()

const viewportEl = useTemplateRef<HTMLElement>('viewport')

watch(() => props.preserveScrollOnPrepend, setPreserveScrollOnPrepend, { immediate: true })

const SCROLL_END_KEYS = new Set(['ArrowDown', 'End', 'PageDown'])

function onKeyDown(event: KeyboardEvent) {
  if (!SCROLL_KEYS.has(event.key))
    return
  const towardEnd = event.key === ' ' ? !event.shiftKey : SCROLL_END_KEYS.has(event.key)
  userScrollIntent(towardEnd ? 'end' : 'start')
}

function onWheel(event: WheelEvent) {
  if (event.deltaY === 0)
    userScrollIntent()
  else
    userScrollIntent(event.deltaY > 0 ? 'end' : 'start')
}

let lastTouchY: number | null = null

// Also runs when a finger lifts: the next move may come from another finger,
// which must not be compared with the position of the one that left.
function trackTouch(event: TouchEvent) {
  lastTouchY = event.touches[0]?.clientY ?? null
}

function onTouchMove(event: TouchEvent) {
  const touchY = event.touches[0]?.clientY ?? null
  if (touchY === null || lastTouchY === null || touchY === lastTouchY)
    userScrollIntent()
  else
    userScrollIntent(touchY < lastTouchY ? 'end' : 'start')
  lastTouchY = touchY
}

let resizeObserver: ResizeObserver | null = null
let resizeFrame = 0

onMounted(() => {
  const viewport = viewportEl.value
  setViewportElement(viewport)
  if (!viewport || typeof ResizeObserver === 'undefined')
    return
  resizeObserver = new ResizeObserver(() => {
    window.cancelAnimationFrame(resizeFrame)
    resizeFrame = window.requestAnimationFrame(handleResize)
  })
  resizeObserver.observe(viewport)
})

onBeforeUnmount(() => {
  window.cancelAnimationFrame(resizeFrame)
  resizeObserver?.disconnect()
  resizeObserver = null
  setViewportElement(null)
})
</script>

<template>
  <div
    ref="viewport"
    data-slot="message-scroller-viewport"
    role="region"
    aria-label="Messages"
    :tabindex="0"
    :data-scrollable="scrollableAttr"
    :data-autoscrolling="autoscrolling ? '' : undefined"
    :class="cn(
      'size-full min-h-0 min-w-0 scroll-fade-b scrollbar-thin scrollbar-gutter-stable overflow-y-auto overscroll-contain contain-content data-autoscrolling:scrollbar-thumb-transparent data-autoscrolling:scrollbar-track-transparent',
      props.class,
    )"
    @scroll="syncAfterScroll()"
    @wheel="onWheel"
    @touchstart="trackTouch"
    @touchmove="onTouchMove"
    @touchend="trackTouch"
    @touchcancel="trackTouch"
    @keydown="onKeyDown"
  >
    <slot />
  </div>
</template>
