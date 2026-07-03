<template>
  <div>
    <el-dialog
      title="批量导入PDF"
      v-model="open"
      width="1000px"
      append-to-body
      :close-on-click-modal="false"
      @close="handleClose"
    >
      <el-form :model="form" :rules="rules" ref="orderRef" label-width="100px">
        <el-row>
          <el-col :span="24">
            <el-form-item label="文件类型" label-width="150" prop="fileType">
              <el-select
                v-model="form.fileType"
                placeholder="请选择文件类型"
                style="width: 200px"
              >
                <el-option
                  label="快递单(文件名称快递类型开头)"
                  value="TrackNo"
                ></el-option>
                <el-option label="附件图(文件FJ开头)" value="Fj"></el-option>
                <el-option label="产品贴(文件Cpt开头)" value="Cpt"></el-option>
                <el-option
                  label="箱贴(文件Label开头)"
                  value="Label"
                ></el-option>
              </el-select>
            </el-form-item>
            <el-form-item
              label="按订单号匹配"
              label-width="150"
              prop="isTrackNo"
            >
              <el-radio-group v-model="form.isTrackNo">
                <el-radio :label="true">是</el-radio>
                <el-radio :label="false">否</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item label="上传PDF文件" label-width="150" prop="excel">
              <el-upload
                ref="uploadRef"
                :auto-upload="false"
                :on-success="handleSuccess"
                :on-error="handleError"
                :before-upload="beforeUpload"
                accept=".zip"
                list-type="text"
                v-model:file-list="form.filepdf"
              >
                <el-button type="primary" :loading="loading"
                  >选择文件</el-button
                >
                <template #tip>
                  <div class="el-upload__tip">仅支持上传 ZIP 文件</div>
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

function initForm() {
  form.value = {
    excel: [],
    isTrackNo: false,
  }
}

// 文件上传前校验
function beforeUpload(file) {
  const isZip = file.type === 'application/zip' || file.name.endsWith('.zip')
  if (!isZip) {
    this.$message.error('只能上传 ZIP 文件！')
  }
  return isZip // 返回 true 允许上传，返回 false 阻止上传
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
      form.value.filepdf.forEach((file) => {
        formDataToSend.append('file', file.raw) // `.raw` 是文件的原始对象
      })
      otherOrderApi
        .importPDF(formDataToSend, form.value.fileType, form.value.isTrackNo)
        .then((response) => {
          console.log('服务器返回数据：', response)
          proxy.$modal.msgSuccess('操作成功！')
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
  emit('close')
}
</script>
  
  <style scoped>
.el-upload__tip {
  font-size: 12px;
  color: #999;
}
</style>