<script setup lang="ts">
import type { AccordionContentProps } from 'reka-ui'
import type { HTMLAttributes } from 'vue'
import { reactiveOmit } from '@vueuse/core'
import { cn } from 'cn'
import { AccordionContent } from 'reka-ui'

const props = defineProps<AccordionContentProps & { class?: HTMLAttributes['class'] }>()

const delegatedProps = reactiveOmit(props, 'class')
</script>

<template>
  <AccordionContent
    data-slot="accordion-content"
    v-bind="delegatedProps"
    class="data-[state=open]:animate-accordion-down data-[state=closed]:animate-accordion-up px-2 text-xs/relaxed overflow-hidden"
  >
    <div
      :class="cn(
        'pt-0 pb-4 [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground [&_p:not(:last-child)]:mb-4',
        props.class,
      )"
    >
      <slot />
    </div>
  </AccordionContent>
</template>
