<template>
  <div>
    <el-dialog :title="title" v-model="dialogVisible" width="1000px" append-to-body   
      :close-on-click-modal="false" >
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
          <el-button
            type="primary"
            v-if="mode !== 'detail'"
            @click="submitForm"
            :loading="submitting"
            >确 定</el-button
          >
          <el-button @click="handleClose">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="add">
import { ref, defineEmits, getCurrentInstance, nextTick, watch, computed } from 'vue'
import { ElMessage } from 'element-plus'
import codeAll from '@/api/code/code'
import { loadDictData } from '@/utils/dicthelper'
import { createApiModule } from '@/api/api-template'

import dataformat from '@/utils/dataformat'
// 引入组件
import DynamicFormGenerator from '@/components/Generic/DynamicFormGenerator.vue'
import EntryDetailTable from '@/components/Generic/EntryDetailTable.vue'
import SkuSearchSelect from '@/components/Generic/SkuSearchSelect.vue'

// 首先，为每个el-select创建引用
const selectRefs = ref([])
const apiinBound = createApiModule({
  controller: 'inBoundprimary',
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
const owners = ref([])
const intypes = ref([])
const total = ref(0)
const querySKU = ref('')
const queryParams = ref({
  page: 1,
  rows: 10,
  sku: undefined,
  filterRuleList: undefined,
})
const filterRules = ref([])
const skuLoading = ref(false)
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
    width: '148px',
    fixed: 'left',
    // 使用 SkuSearchSelect 组件
    component: SkuSearchSelect,
    // 组件属性配置
    props: (row, index) => ({
      placeholder: '搜索SKU',
      inputStyle: { width: '130px' },
      filterable: true,
      remote: true,
      // 传递数据
      data: products.value,
      pagination: { 
        page: queryParams.value.page, 
        rows: queryParams.value.rows, 
        total: total.value 
      },
      loading: skuLoading.value,
      resultColumns: [
        { label: 'SKU', prop: 'sku', width: 400 },
        { label: '箱量', prop: 'quantityPerBox' },
        { label: '箱重量', prop: 'weight' },
      ],
      tableWidth:600,
      // 传递当前行和索引
      rowData: row,
      rowIndex: index
    }),
    // 组件事件配置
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
        console.log('选择了SKU:', selectedRow, '当前行:', context.row, '行索引:', context.index)
        // 处理SKU选择
        handleSkuSelect(selectedRow, context.row, context.index)
      },
    },
    required: true
  },
{
    prop: 'qty',
    label: '数量',
    elComponent: 'el-input-number',
    props: {controls: false,},
    align: 'right',
    onChange: (value, row, index) => {  calculateRowTotal(value, row, index)   }
  },
  /*{
    prop: 'ctns',
    label: 'CTNS',
    elComponent: 'el-input-number',
    props: {controls: false,},
    align: 'right',
    onChange: (value, row, index) => {  calculateRowTotal(value, row, index)   }
  },
    {prop: 'volume',label: '箱体积',elComponent: 'el-input-number',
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
  // { prop: 'hyf',label: '运费',elComponent: 'el-input-number',align: 'right',
  //   props: {controls: false, precision: 2,},
  //   onChange: (value, row, index) => {  calculateRowTotal(value, row, index)}},
  // { prop: 'fob',label: 'FOB',elComponent: 'el-input-number',
  //   props: {precision: 2,controls: false,},align: 'right',
  //   onChange: (value, row, index) => {  calculateRowTotal(value, row, index)   } },
  // { prop: 'gs',label: '关税',elComponent: 'el-input-number',align: 'right',
  //   props: {controls: false, precision: 2,},
  //   onChange: (value, row, index) => {  calculateRowTotal(value, row, index)   }  },
//     { prop: 'nlf',label: '内陆费',elComponent: 'el-input-number',align: 'right',
//    props: {controls: false, precision: 2,},
//    onChange: (value, row, index) => {  calculateRowTotal(value, row, index)   }  },
  // { prop: 'dccb',label: '到仓成本',elComponent: 'el-input-number',align: 'right',type: 'display',
  // props: {controls: false, precision: 2,},isCalculated: true,},
  // { prop: 'hj',label: '合计',elComponent: 'el-input-number',align: 'right',type: 'display',
  // props: {controls: false, precision: 2,},isCalculated: true,},
])

// 计算行总计
const calculateRowTotal = (column, row, index) => {
  try {
    const qty = parseFloat(row.qty) || 0
    const fob = parseFloat(row.fob) || 0
    const hyf = parseFloat(row.hyf) || 0
    const gs = parseFloat(row.gs) || 0
    const nlf = parseFloat(row.nlf) || 0

    let dccb = fob + hyf + gs + nlf
    dccb = dccb.toFixed(2)
    row.dccb = dccb

    let hj = qty * dccb
    row.hj = hj.toFixed(2)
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
    row.zl=skuData.quantityPerBox
    // row.xtj=skuData.volume/1000000
    // 可以在这里设置其他字段
  }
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
  ownerOptions: owners.value,
  inTypeOptions: intypes.value,
}))

// 3. 字段配置
const dynamicFields = computed(() => [
  {
    type: 'row',
    children: [
        { label: '订单号',  prop: 'sysOrderNo',span:12},
        { prop: 'containerNo', label: 'ContainerNo', span:12},
    ],},
  {
    type: 'row',
    children: [
      { prop: 'orderDate',label: '单据日期',component: 'date',span: 12,required: true, },
      { prop: 'ownerId',label: '货主', component: 'select',span: 12,dict: 'ownerOptions', required: true,},
    ],
  },
  {
    type: 'row',
    children: [
      { prop: 'warehouseId',label: '仓库', component: 'select',span: 12,dict: 'warehouseOptions', required: true,},
      {prop: 'inType',label: '类型',component: 'select',span: 12, dict: 'inTypeOptions', required: true,},
    ],
  },
  {
    type: 'row',
    children: [
      {prop: 'checkTime',label: '审核时间',component: 'date',span: 12,  required: true,},
      {prop: 'checkUserName',label: '审核人',span: 12,  required: true,},
    ],
  },
])
// 加载数据
const loadDicts = async () => {
  try {
    console.log('开始加载字典数据...')
    const [warehousesData,ownerData, intypesData] = await Promise.all([
      loadDictData(codeAll.getCodeWarehouse, (data) =>
        data.map((item) => ({
          value: item.id,
          label: item.code,
        }))
      ).catch((error) => {
        console.error('加载仓库数据失败:', error)
        return []
      }),
      loadDictData(codeAll.getEnableOwnerList, data => data.map(item => ({ value: item.id, label: item.code }))).catch(() => []),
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
    owners.value = ownerData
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
  await getSkuList()
  if (props.mode === 'add') {
    form.value = {
      orderDate: `${year}-${month}-${day}`,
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
 await  loadDicts()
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
          ElMessage.error('请完善入库明细信息')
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
    } else {
      ElMessage.error(
        response.message || `${props.mode === 'add' ? '新增' : '修改'}失败`
      )
    }
  } catch (error) {
    console.error('提交失败:', error)
    ElMessage.error(error.message || `${props.mode === 'add' ? '新增' : '修改'}失败`)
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
