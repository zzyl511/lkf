<template>
  <div>
    <el-dialog
      title="excel数据导入"
      v-model="open"
      width="1000px"
      append-to-body
      :close-on-click-modal="false"
      @close="handleClose"
    >
      <el-form :model="form" :rules="rules" ref="orderRef" label-width="100px">
        <el-row>
          <el-col :span="24">
            <el-form-item label="上传Excel文件" label-width="150" prop="excel">
              <el-upload
                ref="uploadRef"
                action="/api/Order/Import"
                :auto-upload="false"
                :on-success="handleSuccess"
                :on-error="handleError"
                :before-upload="beforeUpload"
                accept=".xls,.xlsx"
                list-type="text"
                v-model:file-list="form.excel"
              >
                <el-button type="primary" :loading="loading"
                  >选择文件</el-button
                >
                <template #tip>
                  <div class="el-upload__tip">
                    仅支持 .xls 和 .xlsx 格式的文件
                    <el-button type="text" @click="downloadTemplate"
                      >下载模板</el-button
                    >
                  </div>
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
    <script setup name="otherOrderfileExcel">
import { watch } from 'vue'
import otherOrderApi from '@/api/oms/otherOrder'

const props = defineProps(['show'])
const { proxy } = getCurrentInstance()
const emit = defineEmits(['close', 'getList'])
const open = ref(false)
const form = ref()
const loading = ref(false)

watch(
  () => props.show,
  (newVal) => {
    console.log('show 变化:', newVal)
    if (newVal) {
      initForm()
      open.value = true
    } else {
      open.value = false
    }
  },
  { immediate: true },
  { deep: true }
)

function downloadTemplate() {
  // 模板文件的 URL
  const templateUrl = '/template/newOtherOrder_import_template.xlsx' // 替换为你的模板文件接口或静态文件路径

  // 创建一个隐藏的链接
  const link = document.createElement('a')
  link.href = templateUrl
  link.download = '线下订单模版.xlsx' // 设置下载的文件名
  document.body.appendChild(link)

  // 触发点击事件
  link.click()

  // 移除链接
  document.body.removeChild(link)
}

function initForm() {
  form.value = {
    excel: [],
  }
}

// 文件上传前校验
function beforeUpload(file) {
  const isExcel =
    file.type ===
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
    file.type === 'application/vnd.ms-excel'
  if (!isExcel) {
    this.$message.error('只能上传 Excel 文件！')
  }
  return isExcel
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
/** 提交按钮 */
function submitForm() {
  proxy.$refs['orderRef'].validate((valid, errors) => {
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
      form.value.excel.forEach((file) => {
        formDataToSend.append('file', file.raw) // `.raw` 是文件的原始对象
      })
      otherOrderApi
        .import(formDataToSend)
        .then((response) => {
          console.log('服务器返回数据：', response)
          proxy.$modal.msgSuccess(response.ErrorMsg)
          emit('getList')
          handleClose()
        })
        .finally(function () {
          loading.value = false
        })
    }
  })
}
const handleClose = () => {
  open.value = false
}
</script>
    
    <style scoped>
.el-upload__tip {
  font-size: 12px;
  color: #999;
}
</style>