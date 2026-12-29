<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { cn } from 'cn'
import { computed, useId } from 'vue'
import { provideCommandGroupContext, useCommand } from '.'

const props = defineProps<{
  class?: HTMLAttributes['class']
  heading?: string
}>()

const command = useCommand()
const id = useId()
const headingId = useId()

const isRender = computed(() => command.isGroupVisible(id))

provideCommandGroupContext({ id })
</script>

<template>
  <div
    :id="id"
    data-slot="command-group"
    role="group"
    :aria-labelledby="heading ? headingId : undefined"
    :class="cn('text-foreground **:data-[slot=command-group-heading]:text-muted-foreground overflow-hidden p-1.5 **:data-[slot=command-group-heading]:px-3 **:data-[slot=command-group-heading]:py-2 **:data-[slot=command-group-heading]:text-xs **:data-[slot=command-group-heading]:font-semibold **:data-[slot=command-group-heading]:uppercase **:data-[slot=command-group-heading]:tracking-wider', props.class)"
    :hidden="isRender ? undefined : true"
  >
    <div
      v-if="heading"
      :id="headingId"
      data-slot="command-group-heading"
      class=""
      aria-hidden="true"
    >
      {{ heading }}
    </div>
    <slot />
  </div>
</template>
