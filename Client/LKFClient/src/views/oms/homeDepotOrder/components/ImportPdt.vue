<template>
  <div>
    <el-dialog
      title="上传订单PDF"
      v-model="open"
      width="1000px"
      append-to-body
      :close-on-click-modal="false"
      @close="handleClose"
    >
      <el-form
        :model="form"
        :rules="rules"
        ref="homeDepotOrderRef"
        label-width="100px"
      >
        <el-row>
          <el-col :span="24">
            <el-form-item
              label="上传Excel文件"
              label-width="150"
              prop="pdfFile"
            >
              <el-upload
                ref="uploadRef"
                :auto-upload="false"
                :on-success="handleSuccess"
                :on-error="handleError"
                :before-upload="beforeUpload"
                accept=".pdf"
                list-type="text"
                v-model:file-list="form.pdfFile"
              >
                <el-button type="primary" :loading="loading"
                  >选择文件</el-button
                >
                <template #tip>
                  <div class="el-upload__tip">仅支持 .pdf 格式的文件</div>
                </template>
              </el-upload>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm" :loading="loading"
            >确 定</el-button
          >
          <el-button @click="handleClose">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>
  
  <script setup   >
import { watch } from 'vue'
import wayfairOrderApi from '@/api/oms/homeDepotOrder'

const props = defineProps(['show'])
const { proxy } = getCurrentInstance()
const emits = defineEmits(['getList', 'close'])
const open = ref(false)
const form = ref()
const loading = ref(false)
const uploadRef = ref()

watch(
  () => props.show,
  (newVal) => {
    console.log('show 变化:', newVal)
    if (newVal) {
      initForm()
      open.value = true
    } else {
      open.value = false
      if (proxy.$refs['wayfairOrderRef'] != undefined) {
        proxy.$refs['wayfairOrderRef'].resetFields()
      }
    }
  },
  { immediate: true },
  { deep: true }
)

function initForm() {
  form.value = {
    pdfFile: [],
  }
}

function beforeUpload(file) {
  const isPDF = file.type === 'application/pdf' || file.name.endsWith('.pdf')
  if (!isPDF) {
    this.$message.error('只能上传 PDF 文件！')
  }
  return isPDF // 返回 true 允许上传，返回 false 阻止上传
}

function handleError(err, file, fileList) {
  this.$message.error('文件上传失败，请重试！')
  console.error('上传失败：', err)
  loading.value = false
}

// 上传成功回调
function handleSuccess(response, file, fileList) {
  this.$message.success('文件上传成功！')
  emits('getList')
  loading.value = false
  console.log('服务器返回数据：', response)
}

const handleClose = () => {
  open.value = false
  emits('close')
}

function submitForm() {
  proxy.$refs['homeDepotOrderRef'].validate((valid, errors) => {
    if (errors) {
      const errorField = errors[Object.keys(errors)[0]][0].field
      const tabName = fieldTabMap[errorField]
      activeName.value = tabName
    }
    if (valid) {
      loading.value = true
      console.log(form.value)

      const formDataToSend = new FormData()

      // 添加图片文件
      form.value.pdfFile.forEach((file) => {
        formDataToSend.append('file', file.raw) // `.raw` 是文件的原始对象
      })
      wayfairOrderApi
        .import(formDataToSend)
        .then((response) => {
          // if(response){}
          proxy.$modal.msgSuccess('修改成功')
          open.value = false
          emits('getList')
        })
        .finally(function () {
          loading.value = false
        })
    }
  })
}
</script>