<template>
  <!-- Excel导入对话框组件 -->
  <el-dialog
    :title="upload.title"
    v-model="upload.open"
    :width="dialogWidth"
    append-to-body
    :close-on-click-modal="false"
    @close="handleCancel"
  >
    <!-- 顶部插槽：用于自定义表单字段 -->
    <slot name="header-form">
    </slot>

    <!-- 文件上传区域 -->
    <el-upload
      ref="uploadRef"
      :limit="1"
      :accept="fileType"
      :headers="upload.headers"
      :file-list="fileListValue"
      :action="upload.url"
      :data="uploadData"
      :disabled="upload.isUploading"
      :on-progress="handleFileUploadProgress"
      :on-success="handleFileSuccess"
      :on-change="handleFileChange"
      :on-remove="handleFileRemove"
      :on-error="handleError"
      :on-exceed="handleExceed"
      :auto-upload="false"
      :multiple="multiple"
        :show-file-list="showFileList"
        :drag="drag"
    >
      <!-- 默认插槽：上传区域的内容 -->
      <template #default>
        <el-icon class="el-icon--upload"><upload-filled /></el-icon>
        <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
      </template>
      <!-- 提示文本插槽 -->
      <template #tip>
        <div class="el-upload__tip text-center">
          <slot name="tip">
            <!-- 默认提示文本 -->
            <span>{{ uploadTipText }}</span>
            <el-link
              v-if="templateUrl"
              type="primary"
              :underline="false"
              style="font-size: 12px; vertical-align: baseline"
              @click="handleDownloadTemplate"
            >下载模板</el-link>
          </slot>
        </div>
      </template>
    </el-upload>

    <!-- 底部插槽：自定义底部内容 -->
    <slot name="footer" :uploadData="uploadData" :formData="formData">
        <div class="dialog-footer">
          <el-button type="primary" @click="handleSubmit">确 定</el-button>
          <el-button @click="handleCancel">取 消</el-button>
        </div>
    </slot>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, computed, watch, defineProps, defineEmits } from 'vue'
import { getToken } from '@/utils/auth'
import { ElMessage, ElMessageBox } from 'element-plus'
import { UploadFilled } from '@element-plus/icons-vue'

// 定义组件属性
const props = defineProps({
  // 对话框标题
  dialogTitle: {
    type: String,
    default: '数据导入'
  },
  // 对话框宽度
  dialogWidth: {
    type: String,
    default: '400px'
  },
  // 上传接口URL
  uploadUrl: {
    type: String,
    required: true
  },
 fileType: {
    type: String,
    default: '.xlsx, .xls'
  },  
  // 提示文本
  uploadTipText: {
    type: String,
    default: '仅允许导入xls、xlsx格式文件。'
  },
  // 模板文件URL
  templateUrl: {
    type: String,
    default: ''
  },
  // 其他上传参数
  extraParams: {
    type: Object,
    default: () => ({})
  },
  // 标签标识
  uploadTag: {
    type: String,
    default: 'default'
  },
  // 是否启用提交前的验证
  enablePreSubmitValidation: {
    type: Boolean,
    default: true
  },
  // 自定义验证函数
  customValidator: {
    type: Function,
    default: null
  },
   maxFileSize: {
    type: Number,
    default: 10 * 1024 * 1024 // 默认10MB
  },
  multiple: {
    type: Boolean,
    default: false
  },
  showFileList: {
    type: Boolean,
    default: true
  },
  drag: {
    type: Boolean,
    default: true
  },
  beforeUpload: {
    type: Function,
    default: null
  }
})

// 定义组件事件
const emit = defineEmits([
  'open',
  'close',
  'success',
  'error',
  'change',
  'upload-progress',
  'submit-before',
  'submit-after',
  'cancel',
  'template-download',
  'validation-error',
  'form-change'
])

// 响应式数据
const uploadRef = ref(null)
const fileListValue = ref([])
const formData = reactive({
})

// 上传配置
const upload = reactive({
  open: false,
  title: props.dialogTitle,
  isUploading: false,
  headers: { 
    Token: getToken()
  },
  url: props.uploadUrl
})

// 计算上传数据
const uploadData = computed(() => {
  const baseData = {
    timestamp: new Date().toISOString(),
    tag: props.uploadTag
  }
  
  // 合并额外参数
  return { ...baseData, ...props.extraParams, ...formData }
})

// 监听属性变化
watch(() => props.dialogTitle, (newTitle) => {
  upload.title = newTitle
})

watch(() => props.uploadUrl, (newUrl) => {
  upload.url = newUrl
})
// 监听整个 formData 的变化
watch(
  () => formData,
  (newFormData) => {
    emit('form-change', { formData: newFormData })
  },
  { deep: true }
)
// 公共方法
const openDialog = () => {
  upload.open = true
  emit('open')
}

const closeDialog = () => {
  upload.open = false
  emit('close')
}

const resetForm = () => {
     // 清空所有表单字段
  Object.keys(formData).forEach(key => {
    formData[key] = null
  })
  fileList.value = []
  if (uploadRef.value) {
    uploadRef.value.clearFiles()
  }
}

// 文件处理相关方法
const handleFileUploadProgress = (event, file, files) => {
  upload.isUploading = true
  emit('upload-progress', { event, file, files })
}
// handleFileChange
const handleFileChange = (file, fileList) => {
  console.log('文件变更:', file.name, '状态:', file.status)
  fileListValue.value = fileList
  emit('change', { file, fileList })
}

// handleExceed
const handleExceed = (files, fileList) => {
  if (files.length > 0) {
    fileListValue.value = []  // 清空
    if (uploadRef.value) {
      uploadRef.value.clearFiles()
    }
    
    const newFile = files[0]
    fileListValue.value = [newFile]
    emit('change', { file: newFile, fileList: fileListValue.value })
  }
}

const handleFileRemove = (file, fileList) => {
  fileListValue.value = fileList
  emit('change', { file: null, fileList })
}

const handleFileSuccess = (response, file, fileList) => {
  upload.isUploading = false
   // 延迟关闭对话框，避免闪烁
  setTimeout(() => {
  if (response.status === 'ok') {
    ElMessageBox.alert('数据导入成功', '成功', { type: 'success' })
      emit('success', { response, file, fileList })
  } else {
    ElMessageBox.alert(response.msg || '导入失败', '错误', { type: 'error' })
  }
  
  // 清空文件列表
  fileListValue.value = []
  if (uploadRef.value) {
    uploadRef.value.clearFiles()
  }

  upload.open = false
  emit('close')
},300)
}
const logUploadError = (errorInfo) => {
  console.error('上传错误详情:', {
    ...errorInfo,
    component: 'FileUploadComponent',
    timestamp: new Date().toISOString()
  })
}
const handleError = (error, file, fileList) => {
  console.error('上传失败:', error)
  upload.isUploading = false
  
  let errorMessage = '文件上传失败'
  if (error.message) {
    errorMessage = error.message
  } else if (error.response?.data?.message) {
    errorMessage = error.response.data.message
  } else if (typeof error === 'string') {
    errorMessage = error
  }
  // 记录错误日志
  logUploadError({
    fileName: file?.name,
    fileSize: file?.size,
    error: errorMessage,
    errorObj: error
  })
  ElMessageBox.alert(`${file.name} ${errorMessage}`)
  
  // 清空文件
  fileListValue.value = []
  if (uploadRef.value) {
    uploadRef.value.clearFiles()
  }
  
  emit('error', { error, file, fileList })
}

const handleDownloadTemplate = () => {
  if (props.templateUrl) {
    if (props.templateUrl.startsWith('http')) {
      window.open(props.templateUrl, '_blank')
    } else {
      window.location.href = props.templateUrl
    }
  }
  emit('template-download')
}
// 在 validateForm 中添加
const validateFileSize = (file) => {
  if (props.maxFileSize && file.size > props.maxFileSize) {
    const error = `文件大小不能超过 ${(props.maxFileSize / 1024 / 1024).toFixed(2)}MB`
    ElMessage.error(error)
    return false
  }
  return true
}
// 建议修改为：
const getFileExtension = (fileName) => {
  const parts = fileName.split('.')
  if (parts.length === 1) {
    return ''  // 没有扩展名
  }
  return '.' + parts.pop().toLowerCase()
}
// 表单验证
const validateForm = () => {
  // 如果有自定义验证函数，优先使用
 if (props.customValidator && typeof props.customValidator === 'function') {
    try {
    const result = props.customValidator({formData, fileList:fileListValue.value})
    if (result !== true) {
      emit('validation-error', { error: result, formData, fileList: fileListValue.value })
      return false
    }
  } catch (error) {
    console.error('自定义验证函数执行失败:', error)
    emit('validation-error', { error: '验证函数执行出错', formData, fileList: fileListValue.value })
    return false
  }
  }
  
  // 默认验证：检查是否有文件
  if (fileListValue.value.length === 0) {
    const error = '请选择要上传的文件'
    ElMessage.error(error)
    emit('validation-error', { error, formData, fileList: fileListValue.value })
    return false
  }
  
  const file = fileListValue.value[0]

  if (!validateFileSize(file)) {
  return false
}

  const fileName = file.name.toLowerCase()

  if (!props.fileType || props.fileType.trim() === '') {
    return true  // 不限制文件类型
  }
  
  const allowedExtensions = props.fileType.split(',').map(ext => ext.trim()).filter(Boolean)
  if (allowedExtensions.length === 0) {
    return true  // 没有有效的扩展名限制
  }
  
const fileExtension = getFileExtension(fileName)
if (fileExtension === '') {
  const error = '文件缺少扩展名'
  ElMessage.error(error)
  emit('validation-error', { error, formData, fileList: fileListValue.value })
  return false
}
if (!allowedExtensions.includes(fileExtension)) {
  const error = `请选择后缀为 ${allowedExtensions.join(' 或 ')} 的文件`
  ElMessage.error(error)
  emit('validation-error', { error, formData, fileList: fileListValue.value })
  return false
}
  
  return true
}

// 提交处理
const handleSubmit =async  () => {
  emit('submit-before', { formData, fileList: fileListValue.value })
  
  if (props.enablePreSubmitValidation && !validateForm()) {
    return
  }
  // 调用上传前钩子
  if (props.beforeUpload && typeof props.beforeUpload === 'function') {
    try {
      const result = await props.beforeUpload({formData, fileList: fileListValue.value})
      if (result === false) {
        return // 阻止上传
      }
    } catch (error) {
      console.error('beforeUpload执行失败:', error)
      return
    }
  }
  if (uploadRef.value) {
    uploadRef.value.submit()
  }
  
  emit('submit-after', { formData, fileList: fileListValue.value })
}

const handleCancel = () => {
  upload.isUploading = false
  fileListValue.value = []
  upload.open = false
  
  if (uploadRef.value) {
    uploadRef.value.clearFiles()
  }
  
  emit('cancel')
  emit('close')
}

// 暴露给父组件的方法
defineExpose({
  openDialog,
  closeDialog,
  resetForm,
  handleCancel,
  handleSubmit,
  getUploadData: () => uploadData.value,
  getCurrentFile: () => fileList.value[0],
  getFormData: () => formData,
  setFormField: (field, value) => {
    formData[field] = value
  },
  clearFiles: () => {
    fileListValue.value = []
    if (uploadRef.value) {
      uploadRef.value.clearFiles()
    }
  }
})
</script>

<style scoped>
.upload-excel-dialog {
  .dialog-footer {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
    margin-top: 20px;
  }
  
  .el-upload__tip {
    margin-top: 10px;
    text-align: center;
  }
}
</style>