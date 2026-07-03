<template>
  <div>
    <el-dialog :title="title" v-model="dialogVisible" width="90%" :style="{ minWidth: '1000px',maxWidth:'1300px' }" append-to-body   
      :close-on-click-modal="false" @close="handleClose">
      <!-- 使用 DynamicFormGenerator 组件替代原有的 el-form -->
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
        <!-- 默认插槽用于放置表格等DynamicFormGenerator配置之外的内容 -->
        <el-row>
        <EntryDetailTable
            :table-data="EntryDetails"
            :columns="tableColumns"
            :mode="mode"
            :show-operation="mode !== 'detail'"
            :show-add-button="mode !== 'detail'"
            :extra-data="tableExtraData"
            @update:table-data="EntryDetails = $event"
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
                    @row-click="(selectedRow) => handleSkuSelect(selectedRow, row, index)"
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

            <!-- 自定义操作列插槽 -->
            <template #operation-cell="{ row, index, remove }">
              <el-button
                type="danger"
                @click="remove"
                style="margin-left: 5px"
              >删除</el-button>
            </template>
          </EntryDetailTable>
        </el-row>
        <el-row style="margin-top: 20px">
          <el-col :span="24">
            <el-form-item label="备注" key="memo" prop="memo">
              <el-input
                v-model="form.memo"
                type="textarea"
                placeholder="备注"
                rows="2"
                :readonly="mode === 'detail'"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </DynamicFormGenerator>
      <template #footer>
        <div class="dialog-footer">
           <el-link
      type="primary"
      :href="templateUrl"
      download="入库明细导入模板.xlsx"
    >
      <el-icon><Download /></el-icon>
      下载导入模板
    </el-link>
    <div style="margin-left: auto;">
          <el-button
            type="primary"
            v-if="mode !== 'detail'"
            @click="impDetails"
            :loading="submitting"
            >导入明细</el-button
          >
          <el-button
            type="primary"
            v-if="mode !== 'detail'"
            @click="submitForm"
            :loading="submitting"
            >确 定</el-button
          >
          <el-button @click="handleClose">取 消</el-button>
          </div>
        </div>
      </template>
      <FileUploader
  ref="fileUploaderRef"
  accept=".xlsx,.xls"
  :max-size="10 * 1024 * 1024"
  :upload-url="upload.url"
  @success="handleImportSuccess"
  @error="handleImportError"
/>
    </el-dialog>
  </div>
</template>

<script setup name="add">
import { ref, defineEmits, getCurrentInstance, nextTick, watch, computed, onMounted, onBeforeUnmount } from 'vue'
import { ElMessage } from 'element-plus'
import codeAll from '@/api/code/code'
import { loadDictData } from '@/utils/dicthelper'
import { createApiModule } from '@/api/api-template'
import dataformat from '@/utils/dataformat'
// 引入组件
const templateUrl=ref('/template/Inbounddetail-import-Template.xlsx')
const upload = reactive({
  title: '入库单明细导入',
  url: '/inbound/importdetails'
})
const fileUploaderRef = ref(null)
// 首先，为每个el-select创建引用
const selectRefs = ref([])
const apiinBound = createApiModule({
  controller: 'inBound',
})
const submitting = ref(false)
const props = defineProps({
  show: { type: Boolean, default: false },
  mode: { type: String, default: 'add' },
  formData: { type: Object, default: () => ({}) },
  title: {},
  rules: {},
})

const EntryDetails = ref([])
const emit = defineEmits(['getSkuList', 'close', 'success'])
const dialogVisible = ref(false)
const form = ref({})
// DynamicFormGenerator 的引用
const dynamicFormRef = ref(null)
const products = ref([])
const warehouses = ref([])
const intypes = ref([])
const total = ref(0)
const querySKU = ref('')
// 记录当前正在编辑 SKU 的明细行；为 null 时关闭弹出的 SKU 查询面板
const activeSkuIndex = ref(null)
const queryParams = ref({
  page: 1,
  rows: 10,
  sku: undefined,
  filterRuleList: undefined,
})
const filterRules = ref([])
const skuLoading = ref(false)
// SKU 查询结果表格列，保持和原选择框展示字段一致，但现在由 el-popover 内的表格承载
const skuResultColumns = [
  { label: 'SKU', prop: 'sku', width: 400 },
  { label: '箱量', prop: 'quantityPerBox' },
  { label: '箱体积', prop: 'volume' },
  { label: '箱重量', prop: 'weight' },
]
// 传递给表格的额外数据
const tableExtraData = computed(() => ({
  products: products.value,
  queryParams: queryParams.value,
  total: total.value,
  skuLoading: skuLoading.value
}))


// 统一的表格列配置
const tableColumns = computed(() => [
  {
    prop: 'sku',
    label: 'SKU',
    width: '200px',
    fixed: 'left',
    // 这里不再配置 SkuSearchSelect，改由上面的 #sku 插槽渲染普通输入框和弹出表格
    required: true
  },
{
    prop: 'qty',
    label: '数量',
    elComponent: 'el-input-number',
    props: (row, index) => ({
      controls: false,
      class: 'entry-qty-input',
      'data-entry-index': index
    }),
    align: 'right',
    onChange: (value, row, index) => {  calculateRowDccbTotal(value, row, index)   }
  },
 /* {
    prop: 'ctns',
    label: 'CTNS',
    elComponent: 'el-input-number',
    props: {controls: false,},
    align: 'right',
    onChange: (value, row, index) => {  calculateRowTotal(value, row, index)   }
  },*/
 /*   {prop: 'volume',label: '箱体积',elComponent: 'el-input-number',
    props: {controls: false,min: 0,precision: 4},width: '100px',align: 'right',
  onChange: (value, row, index) => {   calculateRowTotal( row)  },},
  { prop: 'totalVolume',label: '总体积',elComponent: 'el-input-number',
    props: {controls: false,min: 0,precision: 4},align: 'right',width: '100px',type: 'display'},
   {prop: 'weight',label: '箱重量',elComponent: 'el-input-number',
    props: {controls: false,min: 0,precision: 4},width: '100px',align: 'right',
  onChange: (value, row, index) => {   calculateRowTotal( row)},},
  { prop: 'totalWeight',label: '总重量',elComponent: 'el-input-number',
    props: {controls: false,min: 0,precision: 4,readonly: true},
    align: 'right',width: '100px',type: 'display'},*/
  { prop: 'hyf',label: '运费',elComponent: 'el-input-number',align: 'right',
    props: {controls: false, precision: 2,},
    onChange: (value, row, index) => {  calculateRowTotal(value, row, index)}},
  { prop: 'fob',label: 'FOB',elComponent: 'el-input-number',
    props: {precision: 2,controls: false,},align: 'right',
    onChange: (value, row, index) => {  calculateRowTotal(value, row, index)   } },
  { prop: 'gs',label: '关税',elComponent: 'el-input-number',align: 'right',
    props: {controls: false, precision: 2,},
    onChange: (value, row, index) => {  calculateRowTotal(value, row, index)   }  },
 //    { prop: 'nlf',label: '内陆费',elComponent: 'el-input-number',align: 'right',
 //   props: {controls: false, precision: 2,},
 //   onChange: (value, row, index) => {  calculateRowTotal(value, row, index)   }  },
  { prop: 'dccb',label: '到仓成本',type:'number',align: 'right',width:'200px',
  props: {controls: false, precision: 2,},isCalculated: true,
    onChange: (value, row, index) => {  calculateRowDccbTotal(value, row, index,true)   }},
  { prop: 'hj',label: '合计',elComponent: 'el-input-number',align: 'right',type: 'display',
  props: {controls: false, precision: 2,},isCalculated: true,},
  { prop: 'realInTime',label: '真实入库日期', elComponent: 'el-date-picker',align: 'right',width:'200px', },
  
])
// 计算行总计
const calculateRowDccbTotal = (column, row, index,custom) => {
  try {
    const dccb=parseFloat(row.dccb)||0
    const qty = parseFloat(row.qty) || 0
    let hj = qty * dccb
    row.hj = hj.toFixed(2)
    row.customDccb=true
  } catch (error) {
    console.error('计算错误:', error)
    row.dccb = '0.00'
    row.hj = '0.00'
  }
}
// 计算行总计
const calculateRowTotal = (column, row, index) => {
  try {
    const fob = parseFloat(row.fob) || 0
    const hyf = parseFloat(row.hyf) || 0
    const gs = parseFloat(row.gs) || 0
    const nlf = parseFloat(row.nlf) || 0
    
    let dccb = fob + hyf + gs + nlf
    dccb = dccb.toFixed(2)
    row.dccb = dccb
    calculateRowDccbTotal(column,row,index,false)
  } catch (error) {
    console.error('计算错误:', error)
    row.dccb = '0.00'
    row.hj = '0.00'
  }
}
// SKU选择处理
const handleSkuSelect = (skuData, row, index) => {
  if (skuData && skuData.id) {
    row.sku = skuData.sku
    row.productId = skuData.id
    row.quantityPerBox=skuData.quantityPerBox
    row.volume=skuData.volume/1000000
    row.weight=skuData.weight
    // 选中 SKU 后立即关闭面板，并把焦点移到数量，方便连续录入明细
    closeSkuPanel()
    nextTick(() => {
      closeSkuPanel()
      focusQtyInput(index)
    })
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

const handleSkuPaginationChange = (pageData) => {
  queryParams.value.page = pageData.page
  queryParams.value.rows = pageData.limit
  getSkuList()
}

const handleSkuClear = (row) => {
  row.sku = ''
  row.productId = undefined
  querySKU.value = ''
  queryParams.value.page = 1
  getSkuList()
}

const closeSkuPanel = () => {
  activeSkuIndex.value = null
}

const handleDocumentMouseDown = (event) => {
  if (activeSkuIndex.value === null) return

  const target = event.target
  if (
    target?.closest?.('.sku-editor-cell') ||
    target?.closest?.('.sku-table-popper')
  ) {
    return
  }

  closeSkuPanel()
}

onMounted(() => {
  document.addEventListener('mousedown', handleDocumentMouseDown)
})

onBeforeUnmount(() => {
  document.removeEventListener('mousedown', handleDocumentMouseDown)
})

const focusQtyInput = (index) => {
  closeSkuPanel()
  nextTick(() => {
    closeSkuPanel()
    let input = document.querySelector(`.entry-qty-input[data-entry-index="${index}"] input`)
    if (!input) {
      input = document.querySelectorAll('.entry-qty-input input')[index]
    }
    if (input) {
      input.focus()
      input.select?.()
    }
  })
}

// 表格事件处理
const handleEntryCellChange = ({ column, row, prop, newValue }) => {
  console.log(`单元格 ${prop} 变化:`, newValue)
  // 原有的计算逻辑已通过列的 onChange 配置处理
}

const handleEntryCellEvent = (event) => {
  console.log('表格事件:', event)
  // 可以在这里处理其他自定义事件
}

const handleEntryRowRemove = ({ row, index }) => {
  console.log('删除行:', index)
}

// DynamicFormGenerator 字段变化事件处理
const handleDynamicFieldChange = (prop, value, field) => {
  // 可以在这里处理特定字段的变化逻辑
  console.log(`字段 ${prop} 值变为:`, value, field)
}
// --- 核心修改：定义 DynamicFormGenerator 所需的配置 ---
// 1. 表单验证规则
const dynamicRules = computed(() => {
  if (props.mode === 'detail') return {}
  
  const mergedRules = {}
  
  // 收集所有字段自带的 rules
  dynamicFields.value.forEach(row => {
    const fields = row.children || [row]
    fields.forEach(field => {
      if (field.required && !field.rules?.length) {
        field.rules = [{ required: true, message: `${field.label}必须填写`, trigger: 'blur' }]
      }
      if (field.rules?.length) {
        mergedRules[field.prop] = field.rules
      }
    })
  })
  
  // 合并 props.rules
  return { ...mergedRules, ...props.rules }
})

// 2. 字典数据
const dynamicDicts = computed(() => ({
  warehouseOptions: warehouses.value,
  inTypeOptions: intypes.value,
}))

// 3. 字段配置
const dynamicFields = computed(() => [
  {
    type: 'row',
    children: [
        { label: 'B/L NO.',  prop: 'blNo',span:12},
     { prop: 'containerNo', label: 'ContainerNo', span:12},
    ],},
    {type:'row',
    children: [
      { prop: 'orderDate',label: '单据日期',component: 'date',span: 12,required: true, },
      {prop: 'inType',label: '类型',component: 'select',span: 12, dict: 'inTypeOptions', required: true,},
      
    ],
  },
  {
    type: 'row',
    children: [
      { prop: 'warehouseId',label: '仓库', component: 'select',span: 12,dict: 'warehouseOptions', required: true,},
  //    { prop: 'realInTime',label: '入库日期', component: 'date',span: 12,required: true, },
    ],
  },
])
// 加载数据
const loadDicts = async () => {
  try {
    console.log('开始加载字典数据...')
    const [warehousesData, intypesData] = await Promise.all([
      loadDictData(codeAll.getCodeWarehouse, (data) =>
        data.map((item) => ({
          value: item.id,
          label: item.name,
        }))
      ).catch((error) => {
        console.error('加载仓库数据失败:', error)
        return []
      }),
      loadDictData(
        () => codeAll.getDicListByType('7'),
        (data) =>
          data.map((item) => ({
            value: item.value,
            label: item.name,
          }))
      ).catch((error) => {
        console.error('加载入库类型数据失败:', error)
        return []
      }),
    ])
    warehouses.value = warehousesData
    intypes.value = intypesData
    console.log('字典数据加载完成:', {
      仓库数量: warehouses.value.length,
      入库类型: intypes.value.length,
    })
  } catch (error) {
    console.error('加载失败:', error)
  }
}

async function initForm() {
  const date = new Date()
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
 // await getSkuList()
  if (props.mode === 'add') {
    form.value = {
      orderDate: `${year}-${month}-${day}`,
      realInTime: `${year}-${month}-${day}`,
    }
    EntryDetails.value = []
  } else if (props.mode === 'edit' || props.mode === 'detail') {
    // 编辑或详情模式，使用传入的数据
    let data=await apiinBound.getModelById(props.formData.id)
    form.value = { ...data.data }
    if (data.data.details) {
      EntryDetails.value = [...data.data.details]
    }
  }
 await loadDicts()
}

watch(
  () => props.show,
  (newVal) => {
    console.log('show 变化:', newVal)
    dialogVisible.value = newVal
    if (newVal) {
      nextTick(() => {
        initForm()
      })
    } else {
      if (dynamicFormRef.value) {
        dynamicFormRef.value.clearValidate()
      }
    }
  },
  { immediate: true }
)

function addEntryDetail() {
  var addEntry = {
    sku: null,
  }
  EntryDetails.value.push(addEntry)
}

// 关闭弹窗
const handleClose = () => {
  dialogVisible.value = false
  emit('close')
}

// 优化表单验证 (适配 DynamicFormGenerator)
const validateForm = () => {
  if (!dynamicFormRef.value) {
    console.error('【表单验证失败】dynamicFormRef 未获取到组件实例')
    return Promise.resolve(false)
  }

  return new Promise((resolve) => {
    dynamicFormRef.value
      .validate()
      .then((valid) => {
        if (!valid) {
          ElMessage.error('请完善表单信息')
          resolve(false)
          return
        }

        if (EntryDetails.value.length === 0) {
          ElMessage.error('请至少添加一条入库明细')
          resolve(false)
          return
        }

        const invalidDetails = EntryDetails.value.filter(
          (detail) => !detail.sku || !detail.qty || detail.qty <= 0
        )

        if (invalidDetails.length > 0) {
          ElMessage.error('请完善入库明细信息,sku不可为空,数量不能小于等于0')
          resolve(false)
          return
        }

        resolve(true)
      })
      .catch(() => {
        ElMessage.error('请完善表单信息')
        resolve(false)
      })
  })
}
const impDetails=()=>{
  fileUploaderRef.value?.open()
}
const handleImportSuccess = (res) => {
  if (res.status === 'ok' || res.code === 0) {
    const importedData = res.data

    if (!Array.isArray(importedData)) {
      ElMessage.error('导入数据格式不正确'&& res.msg)
      return
    }

    // ✅ 方式一：直接覆盖
    EntryDetails.value = importedData.map(item => ({
      sku: item.sku,
      productId: item.productId,
      qty: item.qty,
      fob: item.fob,
      hyf: item.hyf,
      gs: item.gs,
      dccb: item.dccb,
      hj: item.hj,
      customDccb:item.customDccb,
      realInTime:item.realInTime,
    }))

    ElMessage.success(`成功导入 ${importedData.length} 条明细`)
  } else {
    ElMessage.error(res.msg || '导入失败')
  }
}
const handleImportError = (err) => {
  console.error(err)
  ElMessage.error('导入明细失败')
}
/** 提交按钮 */
const submitForm = async () => {
  const isValid = await validateForm()
  if (!isValid) {
    return
  }

  try {
    if (form.value.warehouseId != null && form.value.warehouseId != '') {
      form.value.warehouse = warehouses.value.filter(
        (e) => e.value == form.value.warehouseId
      )[0].label
    }
    form.value.details = EntryDetails.value

    submitting.value = true
    let response
    if (props.mode === 'add' && apiinBound.add) {
      response = await apiinBound.add(form.value)
    } else if (props.mode === 'edit' && apiinBound.edit) {
      response = await apiinBound.edit(form.value)
    } else {
      response = { status: 'ok' }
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

function getSkuList() {
  filterRules.value = []
  filterRules.value.push({
    field: 'sku',
    op: 'contains',
    value: querySKU.value,
  })
  queryParams.value.filterRuleList = filterRules.value
  codeAll.getCodeProductList(queryParams.value).then((res) => {
    products.value = res.data.rows
    total.value = res.data.total
  })
}
</script>
<style>
.dialog-footer {
  display: flex;
  align-items: center;
}

.sku-editor-cell {
  width: 100%;
}

.sku-edit-input {
  width: 100%;
}

.sku-edit-input .el-input__inner {
  cursor: text;
  user-select: text;
}
</style>
