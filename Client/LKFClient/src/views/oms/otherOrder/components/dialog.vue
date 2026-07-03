<template>
  <el-dialog
    :title="title"
    v-model="dialogVisible"
    width="90%"
    :style="{ minWidth: '1000px', maxWidth: '1300px' }"
    append-to-body
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <el-tabs v-model="activeTab" class="demo-tabs">
      <!-- ===== 基本信息（改成 dialog.vue 风格） ===== -->
      <el-tab-pane label="基本信息" name="basic">
        <DynamicFormGenerator
          ref="dynamicFormRef"
          :form="form"
          :mode="mode"
          :fields="dynamicFields"
          :dicts="dynamicDicts"
          :rules="dynamicRules"
          label-width="100px"
          @field-change="handleDynamicFieldChange"
        >
          <!-- 订单明细表 -->
          <el-row>
            <EntryDetailTable
              ref="entryTableRef"
              :table-data="orderEntrys"
              :columns="tableColumns"
              :mode="mode"
              :show-operation="mode !== 'detail'"
              :show-add-button="mode !== 'detail'"
              :extra-data="tableExtraData"
              @update:table-data="orderEntrys = $event"
              @cell-change="handleEntryCellChange"
              @cell-event="handleEntryCellEvent"
              @row-add="addEntryDetail"
              @row-remove="handleEntryRowRemove"
            >
              <!-- SKU 列改成普通输入框 + 手动弹出的结果表格，避免原选择框选中后无法继续编辑或复制文本 -->
              <template #sku="{ row, index }">
                <div class="sku-editor-cell">
                  <el-popover
                    :visible="activeSkuIndex === index"
                    placement="bottom-start"
                    trigger="manual"
                    :width="720"
                    popper-class="sku-table-popper"
                  >
                    <template #reference>
                      <el-input
                        v-model="row.sku"
                        class="sku-edit-input"
                        placeholder="搜索SKU"
                        clearable
                        @focus="handleSkuInputFocus(row, index)"
                        @input="(value) => handleSkuInput(value, row, index)"
                        @clear="handleSkuClear(row)"
                        @keydown.enter.prevent
                      />
                    </template>
                    <el-table
                      :data="products"
                      :highlight-current-row="true"
                      row-key="id"
                      max-height="300"
                      border
                      v-loading="skuLoading"
                      style="width: 100%"
                      @row-click="
                        (selectedRow) =>
                          handleSkuSelect(selectedRow, row, index)
                      "
                    >
                      <el-table-column
                        v-for="col in skuResultColumns"
                        :key="col.prop"
                        :label="col.label"
                        :prop="col.prop"
                        :width="col.width"
                        :align="col.align || 'center'"
                        :show-overflow-tooltip="true"
                      />
                    </el-table>
                    <Pagination
                      v-show="total > 0"
                      :total="total"
                      style="margin: 10px"
                      v-model:page="queryParams.page"
                      v-model:limit="queryParams.rows"
                      @pagination="handleSkuPaginationChange"
                    />
                  </el-popover>
                </div>
              </template>
              <template #operation-cell="{ remove }">
                <el-button type="danger" @click="remove">删除</el-button>
              </template>
            </EntryDetailTable>
          </el-row>

          <!-- 内部备注 -->
          <el-row style="margin-top: 20px">
            <el-col :span="24">
              <el-form-item label="内部备注" prop="remark">
                <el-input v-model="form.remark" type="textarea" rows="2" />
              </el-form-item>
            </el-col>
          </el-row>
        </DynamicFormGenerator>
      </el-tab-pane>
      <el-tab-pane v-if="mode !== 'detail'" label="快递PDF" name="TrackNoPath">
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
          </el-col>
        </el-row>
      </el-tab-pane>
      <el-tab-pane v-if="mode !== 'detail'" label="附件上传" name="FjPath">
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
      <el-tab-pane v-if="mode !== 'detail'" label="标签" name="LabelPath">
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
      <el-tab-pane v-if="mode !== 'detail'" label="产品贴" name="cptPath">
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
    <template #footer>
      <div class="dialog-footer">
        <el-button type="primary" @click="submitForm" :loading="submitting">
          确 定
        </el-button>
        <el-button @click="handleClose">取 消</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup name="OtherOrderEdit">
import { ref, computed, watch, nextTick, getCurrentInstance } from 'vue'
import { ElMessage } from 'element-plus'
import codeAll from '@/api/code/code'
import { loadDictData } from '@/utils/dicthelper'
import otherOrderApi from '@/api/oms/otherOrder'
import SkuSearchSelect from '@/components/Generic/SkuSearchSelect.vue'
import { focusTableColumn } from '@/utils/focusTableColumn'

const { proxy } = getCurrentInstance()
const emit = defineEmits(['close', 'success'])
const dynamicFormRef = ref(null)
/* ================= Props ================= */
const props = defineProps({
  show: Boolean,
  mode: { type: String, default: 'edit' },
  formData: { type: Object, default: () => ({}) },
  title: { type: String, default: '编辑其他订单' },
})

/* ================= 状态 ================= */
const dialogVisible = ref(false)
const submitting = ref(false)
const activeTab = ref('basic')
const form = ref({})
const orderEntrys = ref([])
const entryTableRef = ref(null)

/* ================= 字典 ================= */
const platforms = ref([])
const shops = ref([])
const filteredShops = ref([])
const warehouses = ref([])
const expressTypes = ref([])
/* ================= SKU ================= */
const products = ref([])
const total = ref(0)
const skuLoading = ref(false)
const querySKU = ref('')
const activeSkuIndex = ref(null)

const skuResultColumns = [
  { label: 'SKU', prop: 'sku', width: 400 },
  { label: '单价', prop: 'unitPrice' },
]

const queryParams = ref({
  page: 1,
  rows: 10,
  filterRuleList: [],
})

const tableExtraData = computed(() => ({
  products: products.value,
  total: total.value,
  loading: skuLoading.value,
}))
const handleSkuSelect = (skuData, row, index) => {
  if (skuData && skuData.id) {
    row.sku = skuData.sku
    row.productId = skuData.id
    row.unitPrice = skuData.unitPrice

    closeSkuPanel()
    nextTick(() => {
      closeSkuPanel()
      focusQtyInput(index)
    })
    // 可以在这里设置其他字段
  }
}

const closeSkuPanel = () => {
  activeSkuIndex.value = null
}

const focusQtyInput = (index) => {
  closeSkuPanel()
  nextTick(() => {
    closeSkuPanel()
    focusTableColumn(entryTableRef, index, 'qty')
  })
}

const getSkuList = () => {
  queryParams.value.filterRuleList = [
    { field: 'sku', op: 'contains', value: querySKU.value },
  ]
  codeAll.getCodeProductList(queryParams.value).then((res) => {
    products.value = res.data.rows
    total.value = res.data.total
  })
}

/* ================= 表单字段（只影响基本信息 tab） ================= */
const dynamicFields = computed(() => [
  {
    type: 'row',
    children: [
      {
        prop: 'platform',
        label: '平台',
        component: 'select',
        dict: 'platformOptions',
        span: 8,
        required: true,
      },
      {
        prop: 'shop',
        label: '店铺',
        component: 'select',
        dict: 'shopOptions',
        span: 8,
        required: true,
      },
      { prop: 'onlineOrderNumber', label: '店铺单号', span: 8, required: true },
    ],
  },
  {
    type: 'row',
    children: [
      { prop: 'transactionId', label: '订单流水号', span: 8, required: true },
      {
        prop: 'orderTime',
        label: '订单日期',
        component: 'date',
        span: 8,
        required: true,
      },
      {
        prop: 'warehouseId',
        label: '仓库',
        component: 'select',
        dict: 'warehouseOptions',
        span: 8,
        required: true,
      },
    ],
  },
  {
    type: 'row',
    children: [
      {
        prop: 'expressType',
        label: '快递类型',
        span: 8,
        component: 'select',
        dict: 'expressTypeOptions',
        required: true,
      },
      { prop: 'trackNo', label: '快递号', span: 8, required: true },
      { prop: 'note', label: '订单备注', span: 8 },
    ],
  },
])

/* ================= Dict / Rules ================= */
const dynamicDicts = computed(() => ({
  platformOptions: platforms.value,
  shopOptions: filteredShops.value,
  warehouseOptions: warehouses.value,
  expressTypeOptions: expressTypes.value,
}))

const dynamicRules = computed(() => {
  const rules = {}
  dynamicFields.value
    .flatMap((f) => f.children || [])
    .forEach((f) => {
      if (f.required) {
        rules[f.prop] = [
          { required: true, message: `${f.label}必须填写`, trigger: 'blur' },
        ]
      }
    })
  return rules
})

/* ================= 表格列（订单明细 tab） ================= */
const tableColumns = computed(() => [
  {
    prop: 'sku',
    label: 'SKU',
    width: '300px',
    fixed: 'left',
    component: SkuSearchSelect,
    required: true,
    props: (row, index) => ({
      placeholder: '搜索SKU',
      inputStyle: { width: '100%' },
      filterable: true,
      remote: true,
      data: products.value,
      pagination: {
        page: queryParams.value.page,
        rows: queryParams.value.rows,
        total: total.value,
      },
      loading: skuLoading.value,
      resultColumns: [
        { label: 'SKU', prop: 'sku', width: 400 },
        { label: '单价', prop: 'unitPrice' },
      ],
      rowData: row,
      rowIndex: index,
    }),
    events: {
      filter: (query, context) => {
        console.log('SKU搜索:', query, '行索引:', context.index)
        querySKU.value = query
        getSkuList()
      },
      'pagination-change': (pageData, context) => {
        console.log('分页变化:', pageData, '行索引:', context.index)
        queryParams.value.page = pageData.page
        queryParams.value.rows = pageData.limit
        getSkuList()
      },
      select: (selectedRow, context) => {
        console.log(
          '选择了SKU:',
          selectedRow,
          '当前行:',
          context.row,
          '行索引:',
          context.index
        )
        // 处理SKU选择
        handleSkuSelect(selectedRow, context.row, context.index)
      },
    },
  },
  {
    prop: 'qty',
    label: '数量',
    width: 140,
    elComponent: 'el-input-number',
    props: { controls: false },
    onChange: (v, row) => {
      row.price = (v || 0) * (row.unitPrice || 0)
    },
  },
  {
    prop: 'unitPrice',
    label: '单价',
    width: 200,
    elComponent: 'el-input-number',
    props: { controls: false, precision: 2 },
    onChange: (v, row) => {
      row.price = (row.qty || 0) * (v || 0)
    },
  },
  {
    prop: 'price',
    label: '金额',
    width: 200,
    elComponent: 'el-input-number',
    props: { controls: false, precision: 2, readonly: true },
  },
])

/* ================= 初始化 ================= */
const loadDicts = async () => {
  const [pRes, sRes, wRes, eRes] = await Promise.all([
    loadDictData(codeAll.getCodePlatform, (d) =>
      d.map((i) => ({ value: i.name, label: i.name, id: i.id }))
    ),
    loadDictData(codeAll.getCodeShop, (d) =>
      d.map((i) => ({ value: i.name, label: i.name, platform: i.platformId }))
    ),
    loadDictData(codeAll.getCodeWarehouse, (d) =>
      d.map((i) => ({ value: i.id, label: i.name }))
    ),
    loadDictData(
      () => codeAll.getDicListByType(11),
      (d) => d.map((i) => ({ value: i.name, label: i.name }))
    ),
  ])
  platforms.value = pRes
  shops.value = sRes
  warehouses.value = wRes
  expressTypes.value = eRes
}

const initForm = async () => {
  await loadDicts()

  if (props.mode === 'add') {
    form.value = {}
    orderEntrys.value = []
  } else {
    const res = await otherOrderApi.getModelById(props.formData.id)
    form.value = { ...res.data.oMSOrderDTO }
    orderEntrys.value = res.data.oMSOrderDTO.list || []
  }
}

/* ================= 弹窗控制 ================= */
watch(
  () => props.show,
  (v) => {
    dialogVisible.value = v
    if (v) nextTick(initForm)
  },
  { immediate: true }
)
watch(
  () => form.value.platform,
  (platform) => {
    if (!platform) {
      filteredShops.value = shops.value
      form.value.shop = '' // 清空已选店铺
      return
    }
    // ✅ 通过平台名称找平台 id
    const platformItem = platforms.value.find((p) => p.value === platform)

    if (!platformItem) {
      filteredShops.value = []
      form.value.shop = ''
      return
    }

    const platformId = platformItem.id

    // ✅ 用 platformId 过滤店铺
    filteredShops.value = shops.value.filter(
      (shop) => shop.platform === platformId
    )

    // 清空不合法的店铺
    if (
      form.value.shop &&
      !filteredShops.value.find((s) => s.value === form.value.shop)
    ) {
      form.value.shop = ''
    }
  },
  { immediate: true }
)
const handleClose = () => {
  dialogVisible.value = false
  emit('close')
}

/* ================= 提交 ================= */
const submitForm = async () => {
  const valid = await dynamicFormRef.value.validate()
  if (!valid) {
    ElMessage.error('请完善表单信息')
    return
  }

  if (!orderEntrys.value.length) {
    ElMessage.error('请至少添加一条商品')
    return
  }

  try {
    form.value.list = orderEntrys.value
    form.value.warehouseName = warehouses.value.find(
      (w) => w.value === form.value.warehouseId
    )?.label
    submitting.value = true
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
    let response
    if (props.mode === 'add') {
      response = await otherOrderApi.add(formDataToSend)
    } else {
      response = await otherOrderApi.edit(formDataToSend)
    }

    if (response.status === 'ok' || response.code === 0) {
      ElMessage.success(`${props.mode === 'add' ? '新增' : '修改'}成功`)
      emit('success')
      handleClose()
    }
  } catch (error) {
    console.error('提交失败:', error)
  } finally {
    submitting.value = false
  }
}

const handleSkuInputFocus = (row, index) => {
  activeSkuIndex.value = index
  querySKU.value = row.sku || ''
  queryParams.value.page = 1
  getSkuList()
}

const handleSkuInput = (value, row, index) => {
  // 用户手动改 SKU 后，原先选中的 productId 已经不可靠，需要清掉后按输入值重新查
  row.productId = undefined
  activeSkuIndex.value = index
  querySKU.value = value
  queryParams.value.page = 1
  getSkuList()
}

const handleSkuClear = (row) => {
  row.sku = ''
  row.productId = undefined
  querySKU.value = ''
  queryParams.value.page = 1
  getSkuList()
}

/* ================= 事件占位 ================= */
const handleDynamicFieldChange = () => {}
const addEntryDetail = () => {
  orderEntrys.value.push({ sku: null })
}
const handleEntryRowRemove = () => {}
const handleEntryCellChange = () => {}
const handleEntryCellEvent = () => {}
</script>

<style scoped>
.dialog-footer {
  display: flex;
  justify-content: flex-end;
}
</style>