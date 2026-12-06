<script setup lang="ts">
import type { HTMLAttributes } from "vue"
import { reactiveOmit } from "@vueuse/core"
import { cn } from "cn"
import { useForwardProps } from "reka-ui"
import { computed, inject, useAttrs } from "vue"
import { useVueOTPContext } from "vue-input-otp"

const props = defineProps<{ index: number, class?: HTMLAttributes["class"] }>()

const delegatedProps = reactiveOmit(props, "class")

const forwarded = useForwardProps(delegatedProps)

const context = useVueOTPContext()
const attrs = useAttrs()
const rootAriaInvalid = inject<{ value: unknown } | null>("inputOTPAriaInvalid", null)

const slot = computed(() => context?.value.slots[props.index])
const ariaInvalid = computed(() => attrs["aria-invalid"] ?? rootAriaInvalid?.value)
</script>

<template>
  <div
    v-bind="forwarded"
    data-slot="input-otp-slot"
    :data-active="slot?.isActive"
    :aria-invalid="ariaInvalid"
    :class="cn('cn-input-otp-slot relative flex items-center justify-center data-[active=true]:z-10', props.class)"
  >
    {{ slot?.char }}
    <div v-if="slot?.hasFakeCaret" class="cn-input-otp-caret pointer-events-none absolute inset-0 flex items-center justify-center">
      <div class="cn-input-otp-caret-line" />
    </div>
  </div>
</template>
