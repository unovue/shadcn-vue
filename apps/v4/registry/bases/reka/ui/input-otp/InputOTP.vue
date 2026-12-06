<script setup lang="ts">
import type { HTMLAttributes } from "vue"
import type { OTPInputEmits, OTPInputProps } from "vue-input-otp"
import { reactiveOmit } from "@vueuse/core"
import { cn } from "cn"
import { useForwardPropsEmits } from "reka-ui"
import { computed, provide, useAttrs } from "vue"
import { OTPInput } from "vue-input-otp"

const props = defineProps<OTPInputProps & { class?: HTMLAttributes["class"] }>()

const emits = defineEmits<OTPInputEmits>()
const attrs = useAttrs()

const delegatedProps = reactiveOmit(props, "class")

const forwarded = useForwardPropsEmits(delegatedProps, emits)

provide("inputOTPAriaInvalid", computed(() => attrs["aria-invalid"]))
</script>

<template>
  <OTPInput
    v-slot="slotProps"
    v-bind="forwarded"
    :container-class="cn('cn-input-otp flex items-center has-disabled:opacity-50', props.class)"
    data-slot="input-otp"
    :spellcheck="false"
    class="cn-input-otp-input disabled:cursor-not-allowed"
  >
    <slot v-bind="slotProps" />
  </OTPInput>
</template>
