<script setup lang="ts">
import type { AccordionItemEmits, AccordionItemProps } from '@vase-ui/vue/accordion'
import type { Component, HTMLAttributes } from 'vue'
import { Accordion } from '@vase-ui/vue/accordion'
import { cn } from 'cn'

interface Props extends /* @vue-ignore */ AccordionItemProps {
  as?: keyof HTMLElementTagNameMap | Component
  class?: HTMLAttributes['class']
}
interface Emits extends /* @vue-ignore */ AccordionItemEmits {}

const props = withDefaults(defineProps<Props>(), {
  as: 'div',
})
defineEmits<Emits>()
</script>

<template>
  <Accordion.Item>
    <template #element="{ props: itemProps, elementRef, state }">
      <component
        :is="as"
        v-bind="itemProps"
        :ref="elementRef"
        data-slot="accordion-item"
        :data-state="state.open ? 'open' : 'closed'"
        :class="cn('data-[state=open]:bg-muted/50 not-last:border-b', props.class)"
      >
        <slot :state="state" />
      </component>
    </template>
  </Accordion.Item>
</template>
