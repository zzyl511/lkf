<template>
  <div>
    <el-dialog title="修改" v-model="open" width="1000px" append-to-body>
      <el-form
        :model="form"
        :rules="rules"
        ref="OtherOrderRef"
        label-width="100px"
      >
        <el-tabs v-model="activeName" class="demo-tabs">
          <el-tab-pane label="基本信息" name="first">
            <el-row>
              <el-col :span="8">
                <el-form-item label="平台" prop="platformId">
                  <el-select
                    v-model="form.platformId"
                    placeholder="请选择平台"
                    filterable
                    default-first-option
                    :reserve-keyword="false"
                  >
                    <el-option
                      v-for="item in platforms"
                      :key="item.label"
                      :label="item.label"
                      :value="item.value"
                    />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="店铺" prop="shop">
                  <el-select
                    v-model="form.shop"
                    placeholder="请选择平台"
                    filterable
                    default-first-option
                    :reserve-keyword="false"
                  >
                    <el-option
                      v-for="item in shops.filter(
                        (s) => s.platform === form.platformId
                      )"
                      :key="item.label"
                      :label="item.label"
                      :value="item.label"
                    />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="店铺单号" prop="onlineOrderNumber">
                  <el-input
                    v-model="form.onlineOrderNumber"
                    placeholder="请输入店铺单号"
                  />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-col :span="8">
                <el-form-item label="订单流水号" prop="transactionId">
                  <el-input
                    v-model="form.transactionId"
                    placeholder="请输入订单流水号"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="订单日期" prop="orderTime">
                  <el-date-picker
                    v-model="form.orderTime"
                    type="date"
                    placeholder="订单日期"
                    value-format="YYYY-MM-DD"
                    format="YYYY-MM-DD"
                    style="width: 345px"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="快递号" prop="trackNo">
                  <el-input v-model="form.trackNo" placeholder="请输入快递号" />
                </el-form-item>
              </el-col>
            </el-row>

            <el-row>
              <el-col :span="8">
                <el-form-item label="仓库" prop="warehouseId">
                  <el-select
                    v-model="form.warehouseId"
                    placeholder="请选择仓库"
                    filterable
                    default-first-option
                    :reserve-keyword="false"
                  >
                    <el-option
                      v-for="item in warehouses"
                      :key="item.value"
                      :label="item.label"
                      :value="item.value"
                    />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="快递类型" prop="expressType">
                  <el-select
                    v-model="form.expressType"
                    placeholder="请选择快递类型"
                    filterable
                    default-first-option
                    :reserve-keyword="false"
                  >
                    <el-option
                      v-for="item in expressTypes"
                      :key="item.name"
                      :label="item.name"
                      :value="item.name"
                    />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="内部备注" prop="remark">
                  <el-input v-model="form.remark" placeholder="内部备注" />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-col :span="24">
                <el-form-item label="订单留言" prop="note">
                  <el-input v-model="form.note" placeholder="请输入订单留言" />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-table
                :data="orderEntrys"
                border
                id="exportTable"
                ref="exportTableref"
              >
                <el-table-column label="SKU" key="sku" prop="sku" width="210px">
                  <template #default="scope">
                    <el-select
                      v-model="scope.row.sku"
                      placeholder="SKU"
                      filterable
                      :ref="(el) => (selectRefs[scope.$index] = el)"
                      style="width: 160px"
                      :filter-method="filterMethod"
                    >
                      <template #empty>
                        <el-table
                          max-height="300px"
                          :highlight-current-row="true"
                          @row-click="
                            (row, column, e) => rowClickOne(row, scope, e)
                          "
                          style="width: 700px; margin: 10px"
                          border
                          :data="products"
                        >
                          <el-table-column
                            label="SKU"
                            align="center"
                            key="sku"
                            prop="sku"
                            :show-overflow-tooltip="true"
                            width="400"
                          />
                          <el-table-column
                            label="单价"
                            align="center"
                            key="unitPrice"
                            prop="unitPrice"
                          >
                          </el-table-column>
                        </el-table>
                        <pagination
                          v-show="total > 0"
                          :total="total"
                          style="margin: 10px"
                          v-model:page="queryParams.page"
                          v-model:limit="queryParams.rows"
                          @pagination="getList"
                        /> </template></el-select
                  ></template>
                </el-table-column>

                <el-table-column label="数量" key="qty" prop="qty">
                  <template #default="scope">
                    <el-input-number
                      style="width: 160px"
                      :ref="(el) => (qtyRefs[scope.$index] = el)"
                      v-model="scope.row.qty"
                      controls-position="right"
                      placeholder="数量"
                      :controls="false"
                      align="right"
                      @change="
                        scope.row.price = scope.row.qty * scope.row.unitPrice
                      "
                    />
                  </template>
                </el-table-column>
                <el-table-column prop="weight" label="操作">
                  <template #header>
                    操作
                    <el-button
                      @click="addOrderEntry"
                      :icon="Plus"
                      size="small"
                      style="height: 20px; width: 20px"
                      type="danger"
                    />
                  </template>
                  <template #default="{ $index }">
                    <el-button
                      type="danger"
                      @click="orderEntrys.splice($index, 1)"
                      style="margin-left: 5px"
                      >删除</el-button
                    ></template
                  >
                </el-table-column>
              </el-table>
            </el-row>
          </el-tab-pane>
          <el-tab-pane label="快递PDF" name="TrackNoPath">
            <el-row>
              <el-col :span="24">
                <el-form-item label="快递PDF" prop="files">
                  <el-upload
                    ref="uploadRef"
                    action="https://your-server-api/upload"
                    :before-upload="beforeUploadpdf"
                    :on-success="handleSuccess"
                    :on-error="handleError"
                    :auto-upload="false"
                    :limit="1"
                    list-type="text"
                    v-model:file-list="form.files"
                    accept=".pdf"
                  >
                    <el-button type="primary">点击上传</el-button>
                    <div slot="tip" class="el-upload__tip">仅支持 PDF 文件</div>
                  </el-upload>
                </el-form-item>

                <el-dialog v-model="dialogVisible" title="图片预览">
                  <img w-full :src="previewImageUrl" alt="preview" />
                </el-dialog>
              </el-col>
            </el-row>
          </el-tab-pane>
          <el-tab-pane label="附件上传" name="FjPath">
            <el-row>
              <el-col :span="24">
                <el-form-item label="附件上传" prop="fjfiles">
                  <el-upload
                    ref="uploadRef"
                    action="https://your-server-api/upload"
                    :before-upload="beforeUpload"
                    :on-success="handleSuccess"
                    :on-error="handleError"
                    :auto-upload="false"
                    :limit="1"
                    list-type="text"
                    v-model:file-list="form.fjfiles"
                    accept=".jpg,.jpeg,.png,.gif,.pdf"
                  >
                    <el-button type="primary">点击上传</el-button>
                    <div slot="tip" class="el-upload__tip">
                      仅支持 JPG、JPEG、PNG、GIF 图片和 PDF 文件
                    </div>
                  </el-upload>
                </el-form-item>
              </el-col>
            </el-row>
          </el-tab-pane>
          <el-tab-pane label="标签" name="LabelPath">
            <el-row>
              <el-col :span="24">
                <el-form-item label="附件上传" prop="labelfiles">
                  <el-upload
                    ref="uploadRef"
                    action="https://your-server-api/upload"
                    :before-upload="beforeUpload"
                    :on-success="handleSuccess"
                    :on-error="handleError"
                    :auto-upload="false"
                    :limit="1"
                    list-type="text"
                    v-model:file-list="form.labelfiles"
                    accept=".jpg,.jpeg,.png,.gif,.pdf"
                  >
                    <el-button type="primary">点击上传</el-button>
                    <div slot="tip" class="el-upload__tip">
                      仅支持 JPG、JPEG、PNG、GIF 图片和 PDF 文件
                    </div>
                  </el-upload>
                </el-form-item>
              </el-col>
            </el-row>
          </el-tab-pane>
          <el-tab-pane label="产品贴" name="cptPath">
            <el-row>
              <el-col :span="24">
                <el-form-item label="附件上传" prop="cptfiles">
                  <el-upload
                    ref="uploadRef"
                    action="https://your-server-api/upload"
                    :before-upload="beforeUpload"
                    :on-success="handleSuccess"
                    :on-error="handleError"
                    :auto-upload="false"
                    :limit="1"
                    list-type="text"
                    v-model:file-list="form.cptfiles"
                    accept=".jpg,.jpeg,.png,.gif,.pdf"
                  >
                    <el-button type="primary">点击上传</el-button>
                    <div slot="tip" class="el-upload__tip">
                      仅支持 JPG、JPEG、PNG、GIF 图片和 PDF 文件
                    </div>
                  </el-upload>
                </el-form-item>
              </el-col>
            </el-row>
          </el-tab-pane>
        </el-tabs>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm">确 定</el-button>
          <el-button @click="open = false">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>
      <script setup name="orderEdit">
import { watch } from 'vue'
import mainApi from '@/api/main'
import codeApi from '@/api/code/code'
import codeAll from '../../../../api/code/code'
import { Plus } from '@element-plus/icons-vue'
import otherOrderApi from '@/api/oms/otherOrder.js'

const props = defineProps(['show', 'editForm'])
const { proxy } = getCurrentInstance()
const emits = defineEmits(['getList'])
const orderEntrys = ref([])

const open = ref(false)
const form = ref()
const activeName = ref('first')
const warehouses = ref([])
const platforms = ref([])
const shops = ref([])

const total = ref(0)
const selectRefs = ref({})
const qtyRefs = ref({})
const products = ref([])
const expressTypes = ref([])

const queryParams = ref({
  page: 1,
  rows: 10,
  sku: undefined,
  filterRuleList: undefined,
})

function beforeUpload(file) {
  const isImage =
    file.type.startsWith('image/') || file.type === 'application/pdf'
  if (!isImage) {
    this.$message.error('只能上传图片或 PDF 文件！')
  }
  return isImage && isLt2M
}

function beforeUploadpdf(file) {
  const isImage = file.type === 'application/pdf'
  if (!isImage) {
    this.$message.error('只能上传PDF 文件！')
  }
  return isImage && isLt2M
}

// 上传成功回调
function handleSuccess(response, file, fileList) {
  this.$message.success('文件上传成功！')
}

// 上传失败回调
function handleError(err, file, fileList) {
  this.$message.error('文件上传失败，请重试！')
}

async function rowClickOne(row, column, e) {
  column.row.productId = row.productId
  column.row.sku = row.sku
  column.row.unitPrice = row.unitPrice
  column.row.productId = row.id

  const selectRef = selectRefs.value[column.$index]
  if (selectRef) {
    selectRef.blur()
    // 或: selectRef.handleClose();
  }
  await nextTick()
  const qtyRef = qtyRefs.value[column.$index]
  if (qtyRef) {
    console.log('找到对应的 select 组件:', selectRef)
    qtyRef.focus()
    // 或: selectRef.handleClose();
  }
}

const filterMethod = (value) => {
  querySKU.value = value
  getList()
}

function getList() {
  filterRules.value = []
  filterRules.value.push({
    field: 'sku',
    op: 'contains',
    value: querySKU.value,
  })
  queryParams.value.filterRuleList = filterRules.value
  codeApi.getCodeProductList(queryParams.value).then((res) => {
    products.value = res.data.rows
    total.value = res.data.total
  })
}

function addOrderEntry() {
  var addOrderEntry = {
    sku: null,
    qty: null,
    costPrice: null,
    amount: null,
  }
  orderEntrys.value.push(addOrderEntry)
}

const querySKU = ref('')
const filterRules = ref([])
const rules = ref({
  platformId: [{ required: true, message: '平台必须输入', trigger: 'blur' }],
  shop: [{ required: true, message: '店铺必须输入', trigger: 'blur' }],
  shipToZip: [{ required: true, message: '邮编必须输入', trigger: 'blur' }],
  onlineOrderNumber: [
    { required: true, message: '店铺单号必须输入', trigger: 'blur' },
  ],
  shipToCity: [{ required: true, message: '城市必须输入', trigger: 'blur' }],
  orderType: [{ required: true, message: '订单类型必须选择', trigger: 'blur' }],
  transactionId: [
    { required: true, message: '流水单号必须输入', trigger: 'blur' },
  ],
  orderTime: [{ required: true, message: '订单日期必须输入', trigger: 'blur' }],
  trackNo: [{ required: true, message: '订单号必须输入', trigger: 'blur' }],
  warehouseId: [{ required: true, message: '请选择仓库', trigger: 'blur' }],
  expressType: [{ required: true, message: '请选择快递类型', trigger: 'blur' }],
})

watch(
  () => props.show,
  async (newVal) => {
    console.log('show 变化:', newVal)
    if (newVal) {
      await initForm()
      open.value = true

      form.value = { ...props.editForm.oMSOrderDTO }
      form.value.platformId = platforms.value.find(
        (p) => p.label === props.editForm.oMSOrderDTO.platform
      )?.value
      form.value.files = []
      form.value.labelfiles = []
      form.value.fjfiles = []

      orderEntrys.value = props.editForm.oMSOrderDTO.list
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

async function initForm() {
  getList()
  form.value = {
    platform: '',
    platformId: '',
    files: [],
    labelfiles: [],
    fjfiles: [],
  }

  await codeAll.getCodePlatform().then((response) => {
    platforms.value = response.data.map((item) => ({
      value: item.id,
      label: item.name,
    }))
  })

  codeAll.getCodeShop().then((response) => {
    shops.value = response.data.map((item) => ({
      value: item.id,
      label: item.name,
      platform: item.platformId,
    }))
  })
  codeAll.getDicListByType(11).then((res) => {
    expressTypes.value = res.data
  })

  codeAll.getCodeWarehouse().then((response) => {
    warehouses.value = response.data.map((item) => ({
      value: item.id,
      label: item.code,
    }))
  })
}

/** 提交按钮 */
function submitForm() {
  form.value.list = orderEntrys.value

  form.value.platform = platforms.value.find(
    (p) => p.value === form.value.platformId
  )?.label

  form.value.warehouseName = warehouses.value.find(
    (w) => w.value === form.value.warehouseId
  )?.label

  // 创建 FormData
  const formDataToSend = new FormData()

  // 添加普通字段
  Object.keys(form.value).forEach((key) => {
    if (key !== 'files' && key !== 'list') {
      formDataToSend.append(key, form.value[key])
    }
  })

  // 添加图片文件
  if (form.value.list && form.value.list.length > 0) {
    formDataToSend.append('ListStr', JSON.stringify(form.value.list))
  }

  if (Array.isArray(form.value.files) && form.value.files.length > 0) {
    // 添加图片文件
    form.value.files.forEach((file) => {
      formDataToSend.append('Files', file.raw) // `.raw` 是文件的原始对象
    })
  }
  if (
    Array.isArray(form.value.labelfiles) &&
    form.value.labelfiles.length > 0
  ) {
    form.value.labelfiles.forEach((file) => {
      formDataToSend.append('Labelfiles', file.raw) // `.raw` 是文件的原始对象
    })
  }
  if (Array.isArray(form.value.fjfiles) && form.value.fjfiles.length > 0) {
    form.value.fjfiles.forEach((file) => {
      formDataToSend.append('Fjfiles', file.raw) // `.raw` 是文件的原始对象
    })
  }
  if (Array.isArray(form.value.cptfiles) && form.value.cptfiles.length > 0) {
    form.value.cptfiles.forEach((file) => {
      formDataToSend.append('Cptfiles', file.raw) // `.raw` 是文件的原始对象
    })
  }
  proxy.$refs['OtherOrderRef'].validate((valid) => {
    if (valid) {
      otherOrderApi.edit(formDataToSend).then((response) => {
        proxy.$modal.msgSuccess('新增成功')
        open.value = false
        emits('getList')
      })
    }
  })
}
</script>
      <style lang="scss" scoped>
.custom-tree-node {
  display: flex;
  align-items: center;
}
</style>