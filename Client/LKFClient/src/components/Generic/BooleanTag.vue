<template>
  <el-tag
    :type="computedType"
    :effect="effect"
    :size="size"
    :closable="closable"
    :disable-transitions="disableTransitions"
    :hit="hit"
    :color="computedColor"
    @close="$emit('close')"
    @click="$emit('click', $event)"
  >
    {{ displayText }}
  </el-tag>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  // 布尔值
  value: {
    type: Boolean,
    required: true
  },
  // true 时显示的文字
  trueText: {
    type: String,
    default: '有效'
  },
  // false 时显示的文字
  falseText: {
    type: String,
    default: '无效'
  },
  // true 时的标签类型
  trueType: {
    type: String,
    default: 'success',
    validator: (value) => ['success', 'info', 'warning', 'danger', ''].includes(value)
  },
  // false 时的标签类型
  falseType: {
    type: String,
    default: 'danger',
    validator: (value) => ['success', 'info', 'warning', 'danger', ''].includes(value)
  },
  // true 时的自定义颜色
  trueColor: {
    type: String,
    default: ''
  },
  // false 时的自定义颜色
  falseColor: {
    type: String,
    default: ''
  },
  // 主题样式
  effect: {
    type: String,
    default: 'light',
    validator: (value) => ['dark', 'light', 'plain'].includes(value)
  },
  // 尺寸
  size: {
    type: String,
    default: 'default',
    validator: (value) => ['large', 'default', 'small'].includes(value)
  },
  // 是否可关闭
  closable: {
    type: Boolean,
    default: false
  },
  // 是否禁用渐变动画
  disableTransitions: {
    type: Boolean,
    default: false
  },
  // 是否有边框描边
  hit: {
    type: Boolean,
    default: false
  },
  // 是否显示为圆点而非文字
  showDot: {
    type: Boolean,
    default: false
  },
  // 圆点大小
  dotSize: {
    type: String,
    default: '8px'
  }
})

const emit = defineEmits(['close', 'click'])

// 计算显示的文字
const displayText = computed(() => {
  if (props.showDot) {
    return ''
  }
  return props.value ? props.trueText : props.falseText
})

// 计算标签类型
const computedType = computed(() => {
  return props.value ? props.trueType : props.falseType
})

// 计算自定义颜色
const computedColor = computed(() => {
  if (props.value && props.trueColor) {
    return props.trueColor
  } else if (!props.value && props.falseColor) {
    return props.falseColor
  }
  return ''
})

// 计算样式
const dotStyle = computed(() => {
  if (props.showDot) {
    const color = computedColor.value || ''
    return {
      width: props.dotSize,
      height: props.dotSize,
      borderRadius: '50%',
      backgroundColor: color || '',
      display: 'inline-block',
      verticalAlign: 'middle',
      marginRight: '4px'
    }
  }
  return {}
})
</script>

<style scoped>
.el-tag {
  cursor: default;
  transition: all 0.2s;
}

.el-tag:hover {
  opacity: 0.9;
}
</style>