<template>
  <div class="checkbox-input-wrapper">
    <el-checkbox
      v-model="checkedValue"
      :true-label="1"
      :false-label="0"
      :disabled="disabled"
      @change="handleCheckboxChange"
    >
      {{ checkboxLabel }}
    </el-checkbox>
    <el-input
      v-model="inputValue"
      :placeholder="placeholder"
      :disabled="!isChecked"
      :style="inputStyle"
      @input="handleInputChange"
      @blur="handleBlur"
    />
  </div>
</template>

<script setup>
import { computed, watch } from 'vue'

const props = defineProps({
  // 复选框标签文本
  checkboxLabel: {
    type: String,
    default: ''
  },
  // 输入框占位符
  placeholder: {
    type: String,
    default: ''
  },
  // 绑定值，格式为 { checked: 0/1, memo: '' }
  modelValue: {
    type: Object,
    default: () => ({ checked: 0, memo: '' })
  },
  // 是否禁用整个组件
  disabled: {
    type: Boolean,
    default: false
  },
  // 输入框样式
  inputStyle: {
    type: Object,
    default: () => ({})
  }
})

const emit = defineEmits(['update:modelValue', 'change', 'blur'])

// 计算属性，便于双向绑定
const checkedValue = computed({
  get: () => props.modelValue.checked,
  set: (val) => {
    const newValue = { ...props.modelValue, checked: val }
    if (val !== 1) {
      newValue.memo = '' // 取消选中时清空输入框
    }
    emit('update:modelValue', newValue)
  }
})

const inputValue = computed({
  get: () => props.modelValue.memo,
  set: (val) => {
    const newValue = { ...props.modelValue, memo: val }
    emit('update:modelValue', newValue)
  }
})

// 是否选中
const isChecked = computed(() => props.modelValue.checked === 1)

// 事件处理
const handleCheckboxChange = (val) => {
  emit('change', { checked: val, memo: props.modelValue.memo })
}

const handleInputChange = (val) => {
  emit('change', { checked: props.modelValue.checked, memo: val })
}

const handleBlur = () => {
  emit('blur', props.modelValue)
}
</script>

<style scoped>
.checkbox-input-wrapper {
  display: flex;
  align-items: center;
  width: 100%;
}

.checkbox-input-wrapper .el-checkbox {
  margin-right: 20px;
  white-space: nowrap;
}

.checkbox-input-wrapper .el-input {
  flex: 1;
  min-width: 0; /* 防止输入框溢出 */
}
</style>