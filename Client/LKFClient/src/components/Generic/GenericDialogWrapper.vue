<template>
  <el-dialog
    v-model="visible"
    :title="dialogConfig?.title || '对话框'"
    :width="width"
    :top="top"
    :destroy-on-close="destroyOnClose"
  >
    <component
      v-if="visible && dialogConfig?.component"
      :is="dialogConfig.component"
      v-bind="mappedParams"
      @close="handleClose"
    />
    <div v-else-if="visible && !dialogConfig?.component">
      对话框组件未找到
    </div>
  </el-dialog>
</template>

<script setup>
import { computed, defineProps, defineEmits } from 'vue'
import { dialogManager } from '@/utils/dialogManager'

const props = defineProps({
  // 对话框名称
  dialogName: {
    type: String,
    required: true
  },
  // 对话框宽度
  width: {
    type: String,
    default: '80%'
  },
  // 距离顶部距离
  top: {
    type: String,
    default: '5vh'
  },
  // 是否销毁关闭
  destroyOnClose: {
    type: Boolean,
    default: true
  }
})

const emit = defineEmits(['close'])

// 获取对话框配置
const dialogConfig = computed(() => dialogManager.getDialogConfig(props.dialogName))

// 获取映射后的参数
const mappedParams = computed(() => {
  const params = dialogManager.getDialogParams(props.dialogName) || {}
  
  // 如果有自定义的参数映射器，使用它
  if (dialogConfig.value?.paramMapper && typeof dialogConfig.value.paramMapper === 'function') {
    return dialogConfig.value.paramMapper(params)
  }
  
  // 默认情况下，直接传递所有参数
  return params
})

// 控制对话框显示
const visible = computed({
  get() {
    return dialogManager.isDialogVisible(props.dialogName)
  },
  set(value) {
    if (!value) {
      dialogManager.closeDialog(props.dialogName)
      emit('close')
    }
  }
})

// 处理关闭
const handleClose = () => {
  dialogManager.closeDialog(props.dialogName)
  emit('close')
}
</script>