<script setup lang="ts">
import type { AcceptableValue } from "reka-ui"
import type { HTMLAttributes } from "vue"
import { cn } from "cn"
import { computed } from "vue"
import { injectNativeSelectContext } from "."

const props = defineProps<{ value?: AcceptableValue, class?: HTMLAttributes["class"] }>()

const context = injectNativeSelectContext(null)

// Same comparison as Vue's `v-model` on a native select for primitive values.
function looseEqual(a: unknown, b: unknown) {
  if (a === b)
    return true
  if (a === null || b === null || typeof a === "object" || typeof b === "object")
    return false
  return String(a) === String(b)
}

// Vue's SSR only marks `<option>`s as selected when they are written directly inside the
// `v-model` `<select>`. Options passed through a slot need `selected` set from the model,
// otherwise the server-rendered HTML shows the first option until hydration.
const selected = computed(() => {
  if (!context || props.value === undefined)
    return undefined
  const model = context.modelValue.value
  return Array.isArray(model)
    ? model.some(item => looseEqual(item, props.value))
    : looseEqual(model, props.value)
})
</script>

<template>
  <option data-slot="native-select-option" :value="props.value" :selected="selected" :class="cn('bg-popover text-popover-foreground', props.class)">
    <slot />
  </option>
</template>
