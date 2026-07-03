<template>
  <!--
    隐藏的 el-upload 组件
    通过 ref.open() 手动触发文件选择
  -->
  <el-upload
    ref="uploadRef"
    class="hidden-upload"
    :accept="accept"
    :multiple="multiple"
    :max-size="maxSize"
    :auto-upload="false"
    :show-file-list="false"
    :on-change="handleChange"
    :on-exceed="handleExceed"
    :http-request="handleHttpRequest"
  >
    <template #trigger />
  </el-upload>
</template>

<script setup>
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import request from '@/utils/request'
import { getToken } from '@/utils/auth'

/**
 * 组件属性
 */
const props = defineProps({
  accept: {
    type: String,
    default: ''
  },
  multiple: {
    type: Boolean,
    default: false
  },
  maxSize: {
    type: Number,
    default: 10 * 1024 * 1024 // 默认 10MB
  },
  uploadUrl: {
    type: String,
    required: true
  },
  extraData: {
    type: Object,
    default: () => ({})
  }
})

/**
 * 组件事件
 */
const emit = defineEmits([
  'change',
  'success',
  'error',
  'progress'
])

const uploadRef = ref(null)
const uploading = ref(false)

/**
 * 对外暴露的方法
 */
const open = () => {
  uploadRef.value?.$el.querySelector('input').click()
}

/**
 * 自定义上传实现
 * 使用 http-request 覆盖 el-upload 默认行为
 */
const handleHttpRequest = async ({ file }) => {
  const formData = new FormData()
  formData.append('file', file)

  // 追加额外业务参数
  Object.entries(props.extraData || {}).forEach(([key, value]) => {
    formData.append(key, value)
  })

  uploading.value = true

  try {
    const res = await request({
      url: props.uploadUrl,
      method: 'post',
      data: formData,
      onUploadProgress: (e) => {
        emit('progress', e)
      }
    })

    emit('success', res)
  } catch (err) {
    emit('error', err)
  } finally {
    uploading.value = false
  }
}

/**
 * 文件变化事件
 * 选择文件后自动提交
 */
const handleChange = (file) => {
  if (props.maxSize && file.size > props.maxSize) {
    ElMessage.error(`文件大小超过 ${props.maxSize / 1024 / 1024}MB`)
    return
  }

  // ✅ 选择文件后立即上传
  uploadRef.value?.submit()
}

/**
 * 超出文件数量限制
 */
const handleExceed = () => {
  ElMessage.warning('超出文件数量限制')
}

/**
 * 对外暴露 API
 */
defineExpose({
  open,
  submit: () => uploadRef.value?.submit(),
  clearFiles: () => uploadRef.value?.clearFiles()
})
</script>

<style scoped>
/* 隐藏上传组件 UI，仅保留功能 */
.hidden-upload {
  display: none;
}
</style>