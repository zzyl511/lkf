<template>
  <el-upload
    class="image-uploader"
    :class="{
      'is-disabled': disabled,
      'is-detail': mode === 'detail'
    }"
    :file-list="fileList"
    :show-file-list="false"
    :accept="accept"
    :before-upload="beforeUpload"
    :http-request="customUpload"
    :disabled="disabled"
  >
    <div
      class="preview-box"
      :style="boxStyle"
    >
    <!-- 清除按钮 -->
  <el-icon
    v-if="showClear"
    class="clear-icon"
    @click.stop="clear"
  >
    <Close />
  </el-icon>
      <!-- 图片 -->
      <img
        v-if="previewUrl"
        :src="previewUrl"
        class="preview-image"
      />

      <!-- 占位 -->
      <el-icon v-else class="upload-icon"><Plus /></el-icon>

      <!-- 提示文字 -->
      <div class="upload-tip">点击或拖拽上传</div>
    </div>
  </el-upload>
</template>

<script setup>
import { ref, watch, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'

/* ==================== props ==================== */
const props = defineProps({
  modelValue: {
    type: Array,
    default: () => []
  },
  mode: {
    type: String,
    default: 'edit' // add | edit | detail
  },
  accept: {
    type: String,
    default: '.jpg,.jpeg,.png,.gif'
  },
  clearable: {
  type: Boolean,
  default: true
},
  width: {
    type: Number,
    default: 160
  },
  height: {
    type: Number,
    default: 160
  },
  maxSizeMB: {
    type: Number,
    default: 5
  },
  disabled: {
    type: Boolean,
    default: false
  }
})

/* ==================== emit ==================== */
const emit = defineEmits(['update:modelValue', 'change'])

/* ==================== state ==================== */
const fileList = ref([])

/* ==================== 同步外部 v-model ==================== */
watch(
  () => props.modelValue,
  (val) => {
    if (Array.isArray(val)) {
      fileList.value = val
    } else if (val) {
      fileList.value = [val]
    } else {
      fileList.value = []
    }
  },
  { immediate: true }
)
const showClear = computed(() => {
  return (
    props.clearable &&
    !props.disabled &&
    fileList.value.length > 0
  )
})
/* ==================== 预览 ==================== */
const previewUrl = computed(() => {
  const f = fileList.value?.[0]
  if (!f) return ''
  if (typeof f === 'string') return f
  if (f instanceof File || f instanceof Blob) {
    return URL.createObjectURL(f)
  }
  return ''
})

/* ==================== 上传前校验 ==================== */
const beforeUpload = (rawFile) => {
  if (!rawFile?.type?.startsWith('image/')) {
    ElMessage.error('只能上传图片')
    return false
  }
  if (rawFile.size / 1024 / 1024 > props.maxSizeMB) {
    ElMessage.error(`图片不能超过 ${props.maxSizeMB}MB`)
    return false
  }
  return true
}

/* ==================== 自定义上传 ==================== */
const customUpload = ({ file }) => {
  fileList.value = [file]
  emit('update:modelValue', [file])
  emit('change', [file])
}
const clear = () => {
  fileList.value = []
  emit('update:modelValue', [])
  emit('change', [])
}
/* ==================== 样式 ==================== */
const boxStyle = computed(() => ({
  width: `${props.width}px`,
  height: `${props.height}px`
}))
</script>

<style scoped>
.image-uploader {
  display: inline-block;
}

.preview-box {
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  position: relative;
  box-sizing: border-box;
  overflow: hidden;
}

/* ===== 图片 ===== */
.preview-image {
  flex: 1;
  width: 100%;
  height: 100%;
  object-fit: contain;
  min-height: 0;
}

/* ===== 占位 ===== */
.upload-icon {
  font-size: 28px;
  color: #8c939d;
}

/* ===== tip ===== */
.upload-tip {
  font-size: 12px;
  color: #999;
  height: 22px;
  line-height: 22px;
  flex-shrink: 0;
  margin-top: 4px;
}

/* ===== 禁用 / 详情 ===== */
.is-disabled .preview-box,
.is-detail .preview-box {
  cursor: not-allowed;
  opacity: 0.6;
}
.clear-icon {
  position: absolute;
  top: 4px;
  right: 4px;
  font-size: 14px;
  color: #999;
  background: #fff;
  border-radius: 50%;
  cursor: pointer;
  z-index: 2;
}

.clear-icon:hover {
  color: #f56c6c;
}
</style>