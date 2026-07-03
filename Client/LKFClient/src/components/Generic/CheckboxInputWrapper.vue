<!-- src/components/Generic/CheckboxInputWrapper.vue -->
<template>
  <CheckboxInput
    v-model="combinedValue"
    :checkbox-label="checkboxLabel"
    :placeholder="placeholder"
    :disabled="disabled"
    :input-style="inputStyle"
  />
</template>

<script setup>
import { computed } from 'vue'
import CheckboxInput from './CheckboxInput.vue'

const props = defineProps({
  // 映射到两个独立的 model
  checked: { type: [Number, String], default: 0 },
  memo: { type: String, default: '' },
  checkboxLabel: { type: String, default: '' },
  placeholder: { type: String, default: '' },
  disabled: { type: Boolean, default: false },
  inputStyle: { type: Object, default: () => ({}) }
})

const emit = defineEmits(['update:checked', 'update:memo'])

// 计算属性，将两个独立的值组合成对象
const combinedValue = computed({
  get: () => ({ checked: props.checked, memo: props.memo }),
  set: (val) => {
    emit('update:checked', val?.checked ?? 0)
    emit('update:memo', val?.memo ?? '')
  }
})
</script>