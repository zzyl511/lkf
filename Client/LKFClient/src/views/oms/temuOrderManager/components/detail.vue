<template>
  <div>
    <el-dialog
      title="修改"
      v-model="open"
      width="1000px"
      append-to-body
      :close-on-click-modal="false"
      @close="handleClose"
    >
      <el-form :model="form" :rules="rules" ref="orderRef" label-width="100px">
        <el-row>
          <el-col :span="12">
            <el-form-item label="订单编号" label-width="110" prop="orderSn">
              {{ form.orderSn }}
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item
              label="父级订单编号"
              label-width="110"
              prop="parentOrderSn"
            >
              {{ form.parentOrderSn }}</el-form-item
            >
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="SKU编号" label-width="110" prop="skuId">
              {{ form.skuId }}
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="SKU" label-width="110" prop="sku">
              {{ form.sku }}
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="商品编号" label-width="110" prop="goodsId">
              {{ form.goodsId }}
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="数量" label-width="110" prop="quantity">
              {{ form.quantity }}
            </el-form-item>
          </el-col></el-row
        >

        <el-row>
          <el-col :span="12">
            <el-form-item
              label="客户产品名称"
              label-width="110"
              prop="goodsName"
            >
              {{ form.goodsName }}
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item
              label="卖家的产品名称"
              label-width="110"
              prop="originalGoodsName"
            >
              {{ form.originalGoodsName }}
            </el-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="12">
            <el-form-item
              label="产品SKU编号"
              label-width="110"
              prop="productSkuId"
            >
              {{ form.productSkuId }}
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="洲" label-width="110" prop="regionName2">
              {{ form.regionName2 }}
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="产品编号" label-width="110" prop="productId">
              {{ form.productId }}
            </el-form-item>
          </el-col></el-row
        >
        <el-row>
          <el-table
            :data="form.details"
            border
            id="exportTable"
            ref="exportTableref"
          >
            <el-table-column label="SKU" key="sku" prop="sku" width="140px">
            </el-table-column>
            <el-table-column prop="length" label="长" width="70">
            </el-table-column>
            <el-table-column prop="width" label="宽" width="70">
            </el-table-column>
            <el-table-column prop="height" label="高" width="70">
            </el-table-column>
            <el-table-column prop="weight" label="重量" width="70">
            </el-table-column>
            <el-table-column prop="quantity" label="数量" width="70">
            </el-table-column>
            <el-table-column prop="warehouseId" label="仓库" width="140">
            </el-table-column>
            <el-table-column prop="packageSn" label="包裹编号" width="220">
            </el-table-column>
            <el-table-column prop="trackingNumber" label="快递单号" width="140">
              <template #default="scope">
                <span v-if="scope.row.FileName != ''"
                  ><el-link @click="handleLinkClick(scope.row)">{{
                    scope.row.trackingNumber
                  }}</el-link></span
                >
                <span v-else>{{ scope.row.trackingNumber }}</span>
              </template>
            </el-table-column>
          </el-table>
        </el-row>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="handleClose">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>
            <script setup name="orderEdit">
import { watch } from 'vue'
import temuOrderManagerApi from '@/api/oms/temuOrderManager'
import temuOrderApi from '@/api/oms/temuOrder'
import { blobValidate } from '@/utils/ruoyi'

const props = defineProps(['show', 'formData'])
const { proxy } = getCurrentInstance()
const emits = defineEmits(['getList'])
const orderEntrys = ref([])

const open = ref(false)
const form = ref()

const products = ref([])

const total = ref(0)

const selectRefs = ref({})
const qtyRefs = ref({})

const querySKU = ref('')
const queryTemuTokenID = ref(0)

const queryParams = ref({
  page: 1,
  rows: 10,
  sku: undefined,
  filterRuleList: undefined,
})
const filterRules = ref([])
const rules = ref({
  shipToName: [
    { required: true, message: '收货人姓名必须输入', trigger: 'blur' },
  ],
})

watch(
  () => props.show,
  (newVal) => {
    console.log('show 变化:', newVal)
    if (newVal) {
      open.value = true
      console.log('formData:', props.formData)
      form.value = { ...props.formData }
      initForm()
      queryTemuTokenID.value = props.temuTokenID
    } else {
      open.value = false
      if (proxy.$refs['orderRef'] != undefined) {
        proxy.$refs['orderRef'].resetFields()
      }
    }
  },
  { immediate: true },
  { deep: true }
)

function initForm() {
  getshippinginfo(form.value)
}

function handleLinkClick(row) {
  console.log('点击了快递单号:', row.trackingNumber)
  // 在这里添加你的逻辑，例如跳转到详情页或下载文件
  if (row.fileName) {
    temuOrderManagerApi.downloadFile(row.id).then(async (res) => {
      console.log(res, '下载文件返回结果')
      const isBlob = blobValidate(res)
      if (isBlob) {
        const blob = new Blob([res], { type: res.type })
        var filename = ''

        filename =
          row.trackingNumber + '.' + getFileExtensionFromBlobType(res.type)

        saveAs(blob, filename)
      } else {
        proxy.$modal.msgSuccess('下载异常')
      }
    })
  } else {
    this.$message.warning('没有可用的文件！')
  }
}

function getFileExtensionFromBlobType(blobType) {
  const mimeToExtensionMap = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/gif': 'gif',
    'image/webp': 'webp',
    'application/pdf': 'pdf',
    'application/zip': 'zip',
    'text/plain': 'txt',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
      'docx',
    'application/msword': 'doc',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'xlsx',
    'application/vnd.ms-excel': 'xls',
  }
  return mimeToExtensionMap[blobType] || 'unknown'
}

function getshippinginfo(row) {
  temuOrderApi
    .getshippinginfo(row.parentOrderSn, row.temuTokenID)
    .then((response) => {
      row.regionName2 = response.data.shippinginfoView.regionName2
    })
}

function warehouseChange(row) {
  row.temuTokenID = queryTemuTokenID.value
  temuOrderApi.getShippingservices(row).then((response) => {
    row.temuShippingservices = response.data.temuShippingservicesViews
  })
}

function skuChange(form) {
  temuOrderApi.getSkus(form.sku, form.quantity).then((response) => {
    form.temuProductSizeViews = response.data.temuProductSizeViews
  })
}

const handleClose = () => {
  open.value = false
  emits('close')
}
</script>
            <style lang="scss" scoped>
.custom-tree-node {
  display: flex;
  align-items: center;
}
</style>