<!-- PercentageInput.vue -->
<template>
  <!-- 基于 el-input-number 或 el-input，这里以 el-input 为例展示更灵活的控制 -->
  <el-input-number
    ref="inputRef"
    v-model="displayValue"
    :placeholder="placeholder"
    :disabled="disabled"
    :readonly="readonly"
    :clearable="clearable"
    :min="computedMin"
    :max="computedMax"
    :precision="precision"
    :controls="controls"
    @blur="handleBlur"
    @change="handleChange"
  >
    <!-- 固定显示 % 后缀 -->
    <template #suffix>
      <span>%</span>
    </template>
  </el-input-number>
</template>

<script setup>
import { ref, watch, computed, toRefs, nextTick } from 'vue'

const props = defineProps({
  // 核心：接收实际存储的小数值 (如 0.13)
  modelValue: {
    type: Number,
    default: null,
  },
  // 以下为兼容 el-input 的常用属性
  placeholder: String,
  disabled: Boolean,
  readonly: Boolean,
  controls:{
    type:Boolean,default:false,
  },
  clearable: {
    type: Boolean,
    default: true
  },
  // 输入类型，建议为 'number' 以限制输入
  type: {
    type: String,
    default: 'number'
  },
  // 数字步进
  step: {
    type: [Number, String],
    default: 0.00001
  },
  // 最小值（基于百分比，例如传入 0 表示 0%）
  min: {
    type: Number,
    default: Number.MIN_SAFE_INTEGER
  },
  // 最大值（基于百分比，例如传入 100 表示 100%）
  max: {
    type: Number,
    default: Number.MAX_SAFE_INTEGER
  },
  // 显示精度（小数位数）
  precision: {
    type: Number,
    default: 2,
  }
})

const emit = defineEmits(['update:modelValue', 'change', 'blur'])

// 计算属性：将外部传入的百分比限制值转换为显示值（因为min/max props是直接作用于输入框的，而我们的输入框显示的是百分比数字）
const computedMin = computed(() => props.min)
const computedMax = computed(() => props.max)

// 显示在输入框中的值（百分比字符串，如 "13.00"）
const displayValue = ref(null)

// 监听外部 modelValue 变化，用于回显（编辑时）
watch(() => props.modelValue, (newVal) => {
  if (newVal == null||newVal=='') {
    displayValue.value = null
  } else {
     const numericValue = typeof newVal === 'string' ? 
      parseFloat(newVal) : 
      newVal
    
    if (isNaN(numericValue)) {
      console.warn('PercentageInput: 无法将值转换为数字:', newVal)
      displayValue.value = null
    } else {
      // 将存储的小数转换为百分比字符串显示
      displayValue.value = (numericValue * 100).toFixed(props.precision)
    }
  }
}, { immediate: true })

// 处理输入框失焦，进行格式化并触发更新
const handleBlur = (event) => {
//  formatDisplayValue()
  emit('blur', event)
}

// 处理变化事件
const handleChange = (currentValue) => {
  if (currentValue === null || isNaN(currentValue)) {
    emit('update:modelValue', null)
  } else {
    const numericValue = typeof currentValue === 'string' ?
      parseFloat(currentValue) :
      currentValue
    
    if (isNaN(numericValue)) {
      console.warn('PercentageInput: 无法将输入值转换为数字:', currentValue)
      emit('update:modelValue', null)
    } else {
      // 将用户输入的百分比数字转换为要存储的小数
      const decimalValue = numericValue / 100
      emit('update:modelValue', decimalValue)
    }
  }
  emit('change', currentValue)
}



// 暴露方法，以便父组件可以通过 ref 调用
defineExpose({
  focus: () => {
    inputRef.value?.focus()
  }
})
</script>