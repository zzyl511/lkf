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
    <!-- 动态表单 -->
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
          :table-data="orderEntrys"
          :columns="tableColumns"
          :mode="mode"
          :extra-data="tableExtraData"
          @update:table-data="orderEntrys = $event"
          @cell-change="handleEntryCellChange"
            @cell-event="handleEntryCellEvent"
            @row-add="addEntryDetail"
          @row-remove="handleEntryRowRemove"
        >
          <template #operation-cell="{ remove }">
            <el-button type="danger" @click="remove">删除</el-button>
          </template>
        </EntryDetailTable>
      </el-row>

      <!-- 内部备注 -->
      <el-row style="margin-top: 20px">
        <el-col :span="24">
          <el-form-item label="内部备注" prop="remark">
            <el-input
              v-model="form.remark"
              type="textarea"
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
        >
          确 定
        </el-button>
        <el-button @click="handleClose">取 消</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup name="OrderEditDialog">
import { ref, computed, watch, nextTick, getCurrentInstance } from 'vue'
import { ElMessage } from 'element-plus'
import codeAll from '@/api/code/code'
import { loadDictData } from '@/utils/dicthelper'
import { createApiModule } from '@/api/api-template'
const preOrderApi = createApiModule({
  controller: 'preOrder',
})
const { proxy } = getCurrentInstance()
const emit = defineEmits(['close', 'success'])
const dynamicFormRef = ref(null)
const props = defineProps({
  show: Boolean,
  mode: { type: String, default: 'add' },
  formData: { type: Object, default: () => ({}) },
  title: String,
})
/* ================= 基础状态 ================= */
const dialogVisible = ref(false)
const submitting = ref(false)
const form = ref({})
const orderEntrys = ref([])

/* ================= 字典数据 ================= */
const platforms = ref([])
const shops = ref([])

const orderTypes = ref([
  { label: '正常订单', value: 0 },
  { label: '售后订单', value: 1 },
])

/* ================= SKU 搜索 ================= */
const products = ref([])
const total = ref(0)
const skuLoading = ref(false)
const querySKU = ref('')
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


/* ================= 动态表单字段 ================= */
const dynamicFields = computed(() => [
  {
    type: 'row',
    children: [
      { prop: 'platform', label: '平台', component: 'select', dict: 'platformOptions', required: true, span: 8 },
      { prop: 'shop', label: '店铺', component: 'select', dict: 'shopOptions', required: true, span: 8 },
      { prop: 'onlineOrderNumber', label: '店铺单号', required: true, span: 8 },
    ],
  },
  {
    type: 'row',
    children: [
      { prop: 'transactionId', label: '订单流水号', span: 8 },
      { prop: 'orderTime', label: '订单日期', component: 'date', span: 8 },
      { prop: 'countryCode', label: '国家', span: 8 },
    ],
  },
  {
    type: 'row',
    children: [
      { prop: 'shipToName', label: '收货人姓名', required: true, span: 8 },
      { prop: 'shipToState', label: '州', span: 8 },
      { prop: 'shipToCity', label: '城市', required: true, span: 8 },
    ],
  },
  {
    type: 'row',
    children: [
      { prop: 'shipToStreet', label: '地址1', required: true, span: 8 },
      { prop: 'shipToStreet2', label: '地址2', span: 8 },
      { prop: 'shipToZip', label: '邮编', required: true, span: 8 },
    ],
  },
  {
    type: 'row',
    children: [
            { prop: 'shipToPhone', label: '电话', span: 8, type: 'display' },
      { prop: 'note', label: '订单备注', span: 16, type: 'display' },
      { prop: 'amount', label: '金额', span: 8 },
      { prop: 'orderType', label: '订单类型', component: 'select', dict: 'orderTypeOptions', required: true, span: 8 },
    ],
  },
])

/* ================= Dict / Rules ================= */
const dynamicDicts = computed(() => ({
  platformOptions: platforms.value,
  shopOptions: shops.value,
  orderTypeOptions: orderTypes.value,
}))

const dynamicRules = computed(() => {
  const rules = {}
  dynamicFields.value.flatMap(f => f.children || []).forEach(f => {
    if (f.required) {
      rules[f.prop] = [{ required: true, message: `${f.label}必须填写`, trigger: 'blur' }]
    }
  })
  return rules
})

/* ================= 表格列 ================= */
const tableColumns = computed(() => [
  {
    prop: 'sku',
    label: 'SKU',
    width: '300px',
  },
  {
    prop: 'qty',
    label: '数量',
    elComponent: 'el-input-number',
    width:140,
    props: { controls: false },
    onChange: (v, row) => {
      row.price = (v || 0) * (row.unitPrice || 0)
    },
  },
  {
    prop: 'unitPrice',
    label: '单价',width:200,
    elComponent: 'el-input-number',
    props: { controls: false, precision: 2 },
    onChange: (v, row) => {
      row.price = (row.qty || 0) * (v || 0)
    },
  },
  {
    prop: 'price',
    label: '金额',width:200,
    elComponent: 'el-input-number',
    props: { controls: false, precision: 2, readonly: true },
  },
])
const loadDicts = async () => {
  try {
    console.log('开始加载字典数据...')
    const [pRes, sRes] = await Promise.all([
      loadDictData(codeAll.getCodePlatform, (data) =>
        data.map((item) => ({
          value: item.name,
          label: item.name,
        }))
      ).catch((error) => {
        console.error('加载平台数据失败:', error)
        return []
      }),
      loadDictData(codeAll.getCodeShop,
        (data) =>
          data.map((item) => ({
            value: item.name,
            label: item.name,
            platform: item.platformId,
          }))
      ).catch((error) => {
        console.error('加载店铺数据失败:', error)
        return []
      }),
    ])
    platforms.value = pRes
    shops.value = sRes
    console.log('字典数据加载完成:', {
      平台: platforms.value.length,
      店铺: shops.value.length,
    })
  } catch (error) {
    console.error('加载失败:', error)
  }
}

/* ================= 初始化 ================= */
const initForm = async () => {

    await loadDicts()

  if (props.mode === 'add') {
    form.value = {}
    orderEntrys.value = []
  } else {
     let data=await preOrderApi.getModelById(props.formData.id)
    form.value = { ...data.data.oMSOrderDTO }
    orderEntrys.value = data.data.oMSOrderDTO.list || []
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

    submitting.value = true
    let response
    if (props.mode === 'add' && apiorder.add) {
      response = await apiorder.add(form.value)
    } else if (props.mode === 'edit' && apiorder.edit) {
      response = await apiorder.edit(form.value)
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

/* ================= 事件占位 ================= */
const handleDynamicFieldChange = () => {}

function addEntryDetail() {
  var addEntry = {
    sku: null,
  }
  orderEntrys.value.push(addEntry)
}
const handleEntryRowRemove = () => {}
// 表格事件处理
const handleEntryCellChange = ({ column, row, prop, newValue }) => {
}

const handleEntryCellEvent = (event) => {
}
</script>

<style scoped>
.dialog-footer {
  display: flex;
  justify-content: flex-end;
}
</style>