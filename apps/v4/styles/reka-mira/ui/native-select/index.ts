import type { AcceptableValue } from 'reka-ui'
import type { Ref } from 'vue'
import { createContext } from 'reka-ui'

export { default as NativeSelect } from './NativeSelect.vue'
export { default as NativeSelectOptGroup } from './NativeSelectOptGroup.vue'
export { default as NativeSelectOption } from './NativeSelectOption.vue'

export const [injectNativeSelectContext, provideNativeSelectContext] = createContext<{
  modelValue: Ref<AcceptableValue | AcceptableValue[] | undefined>
}>('NativeSelect')
