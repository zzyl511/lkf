<template>
  <el-dialog v-model="visible" :title="title" width="92%" append-to-body :close-on-click-modal="false" @close="close">
    <div v-loading="loading" element-loading-text="正在加载转运打托单...">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="88px">
        <el-row :gutter="14">
          <el-col :span="8">
            <el-form-item label="单据日期" prop="orderDate">
              <el-date-picker v-model="form.orderDate" type="date" value-format="YYYY-MM-DD" placeholder="请选择单据日期" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="FBAID" prop="fbaid">
              <el-input v-model="form.fbaid" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="仓库" prop="warehouseId">
              <el-select v-model="form.warehouseId" filterable clearable placeholder="请选择仓库" style="width: 100%" @change="handleWarehouseChange">
                <el-option v-for="item in warehouses" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="货主" prop="ownerId">
              <el-select v-model="form.ownerId" filterable clearable placeholder="请选择货主" style="width: 100%" @change="handleOwnerChange">
                <el-option v-for="item in owners" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="运输方式" prop="transport">
              <el-select v-model="form.transport" filterable clearable placeholder="请选择运输方式" style="width: 100%">
                <el-option v-for="item in transportTypes" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="是否打托">
              <el-select v-model="form.way" placeholder="请选择" style="width: 100%">
                <el-option label="打托" :value="10" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="收货人地址">
              <el-input v-model="form.address" type="textarea" :rows="3" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="备注">
              <el-input v-model="form.memo" type="textarea" :rows="3" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>

      <div class="entry-toolbar">
        <el-button type="primary" icon="Plus" @click="addEntry">添加行</el-button>
      </div>

      <el-table :data="form.details" border class="pallet-entry-table">
        <el-table-column label="SKU" width="250">
          <template #header><span class="required-star">*</span>SKU</template>
          <template #default="{ row, $index }">
            <el-popover
              :visible="activeSkuIndex === $index"
              placement="bottom-start"
              trigger="manual"
              :width="760"
              popper-class="transshipment-sku-popper"
            >
              <template #reference>
                <el-input
                  v-model="row.sku"
                  placeholder="搜索SKU"
                  clearable
                  @focus="handleSkuFocus(row, $index)"
                  @input="value => handleSkuInput(value, row, $index)"
                  @clear="handleSkuClear(row)"
                  @keydown.enter.prevent
                />
              </template>
              <el-table
                :data="skuOptions"
                border
                row-key="inventoryId"
                max-height="280"
                v-loading="skuLoading"
                highlight-current-row
                @row-click="selected => handleSkuSelect(selected, row, $index)"
              >
                <el-table-column prop="sku" label="SKU" min-width="170" show-overflow-tooltip />
                <el-table-column prop="containerNo" label="ContainerNo" min-width="140" show-overflow-tooltip />
                <el-table-column prop="boxVolume" label="体积" width="80" align="right" />
                <el-table-column prop="boxWeight" label="重量" width="80" align="right" />
                <el-table-column prop="packageType" label="包装类型" width="100" />
                <el-table-column prop="availableQty" label="可用数量" width="90" align="right" />
                <el-table-column prop="inventoryId" label="批次Id" width="80" align="right" />
              </el-table>
            </el-popover>
          </template>
        </el-table-column>
        <el-table-column prop="containerNo" label="柜号" width="150">
          <template #default="{ row }"><el-input v-model="row.containerNo" readonly /></template>
        </el-table-column>
        <el-table-column label="数量" width="100">
          <template #header><span class="required-star">*</span>数量</template>
          <template #default="{ row, $index }">
            <el-input :ref="el => setQtyRef(el, $index)" v-model="row.qty" @input="value => row.qty = sanitizeInteger(value)" />
          </template>
        </el-table-column>
        <el-table-column label="箱贴" width="150">
          <template #default="{ row }"><el-input v-model="row.mskn" /></template>
        </el-table-column>
        <el-table-column label="产品贴" width="150">
          <template #default="{ row }"><el-input v-model="row.fnsku" /></template>
        </el-table-column>
        <el-table-column label="包装类型" width="130">
          <template #default="{ row }"><el-input v-model="row.packageType" readonly /></template>
        </el-table-column>
        <el-table-column label="重量" width="110">
          <template #default="{ row }"><el-input v-model="row.boxWeight" readonly /></template>
        </el-table-column>
        <el-table-column label="体积" width="110">
          <template #default="{ row }"><el-input v-model="row.boxVolume" readonly /></template>
        </el-table-column>
        <el-table-column label="可用数量" width="100" align="right">
          <template #default="{ row }">{{ row.availableQty ?? '' }}</template>
        </el-table-column>
        <el-table-column label="操作" width="90" align="center">
          <template #default="{ $index }">
            <el-button type="danger" size="small" @click="removeEntry($index)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <template #footer>
      <el-button @click="close">取消</el-button>
      <el-button type="primary" :loading="saving" @click="submit">确定</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { computed, nextTick, onMounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import codeAll from '@/api/code/code'
import { createApiModule } from '@/api/api-template'

const props = defineProps({
  controller: { type: String, required: true },
  id: { type: Number, default: 0 },
  mode: { type: String, default: 'add' }
})
const emit = defineEmits(['close', 'success'])

const api = createApiModule({ controller: props.controller })
const visible = ref(true)
const loading = ref(false)
const saving = ref(false)
const skuLoading = ref(false)
const formRef = ref()
const qtyRefs = ref([])
const warehouses = ref([])
const owners = ref([])
const transportTypes = ref([])
const skuOptions = ref([])
const activeSkuIndex = ref(-1)
let lastSkuSearchKey = ''
let lastSkuSearchAt = 0
let suppressSkuFocusUntil = 0

const title = computed(() => props.mode === 'edit' ? '编辑转运打托录入' : '新增转运打托录入')

const form = reactive(createEmptyForm())
const rules = {
  // 单据日期是转运打托的业务日期，保存前必须明确，避免后续列表和流程没有日期可展示。
  orderDate: [{ required: true, message: '请选择单据日期', trigger: 'change' }],
  fbaid: [{ required: true, message: '请输入FBAID', trigger: 'blur' }],
  warehouseId: [{ required: true, message: '请选择仓库', trigger: 'change' }],
  ownerId: [{ required: true, message: '请选择货主', trigger: 'change' }],
  transport: [{ required: true, message: '请选择运输方式', trigger: 'change' }]
}

function createEmptyEntry() {
  return {
    inventoryId: null,
    transshipmentId: null,
    transshipmentEntryId: null,
    fbaid: '',
    sku: '',
    containerNo: '',
    packageType: '',
    boxVolume: '',
    boxWeight: '',
    availableQty: null,
    qty: '',
    mskn: '',
    fnsku: '',
    packingWay: '',
    enable: true
  }
}

function createEmptyForm() {
  return {
    id: 0,
    fbaid: '',
    warehouseId: null,
    warehouse: '',
    ownerId: null,
    owner: '',
    orderDate: new Date().toISOString().slice(0, 10),
    transport: null,
    way: 10,
    address: '',
    memo: '',
    enable: true,
    details: [createEmptyEntry()]
  }
}

function normalizeOption(item) {
  return {
    value: Number(item.id ?? item.Id ?? item.value ?? item.Value),
    label: item.code || item.name || item.Code || item.Name || item.label
  }
}

function normalizeDictOption(item) {
  return {
    value: Number(item.value ?? item.Value ?? item.id ?? item.Id),
    label: item.name || item.Name || item.label || item.Label
  }
}

async function loadDicts() {
  loading.value = true
  try {
    const [warehouseRes, ownerRes, transportRes] = await Promise.all([
      codeAll.getCodeWarehouse().catch(() => ({ data: [] })),
      codeAll.getEnableOwnerList().catch(() => ({ data: [] })),
      codeAll.getDicListByType(21).catch(() => ({ data: [] }))
    ])
    warehouses.value = (warehouseRes.data || []).map(normalizeOption)
    owners.value = (ownerRes.data || []).map(normalizeOption)
    transportTypes.value = (transportRes.data || []).map(normalizeDictOption)
  } finally {
    loading.value = false
  }
}

async function loadModel() {
  if (props.mode !== 'edit' || !props.id) return
  loading.value = true
  try {
    const res = await api.getModelById(props.id)
    const data = res.data || {}
    Object.assign(form, {
      ...createEmptyForm(),
      ...data,
      fbaid: data.fbaid || data.FBAID || '',
      orderDate: data.orderDate ? String(data.orderDate).slice(0, 10) : new Date().toISOString().slice(0, 10),
      details: (data.details || []).map(item => ({
        ...createEmptyEntry(),
        ...item,
        fbaid: item.fbaid || item.FBAID || '',
        qty: item.qty === 0 ? '' : item.qty,
        availableQty: item.availableQty ?? item.AvailableQty ?? null,
        containerNo: item.containerNo || item.ContainerNo || ''
      }))
    })
    if (!form.details.length) {
      form.details.push(createEmptyEntry())
    }
  } finally {
    loading.value = false
  }
}

function handleWarehouseChange(value) {
  const item = warehouses.value.find(p => p.value === value)
  form.warehouse = item?.label || ''
  clearSkuSelection()
}

function handleOwnerChange(value) {
  const item = owners.value.find(p => p.value === value)
  form.owner = item?.label || ''
  clearSkuSelection()
}

function addEntry() {
  form.details.push(createEmptyEntry())
}

function removeEntry(index) {
  form.details.splice(index, 1)
}

function sanitizeInteger(value) {
  return String(value || '').replace(/[^\d]/g, '')
}

function clearSkuSelection() {
  skuOptions.value = []
  activeSkuIndex.value = -1
}

async function searchSku(query, index) {
  if (!form.warehouseId || !form.ownerId) {
    ElMessage.warning('请先选择仓库和货主')
    return
  }
  const keyword = query || ''
  const searchKey = `${form.warehouseId}|${form.ownerId}|${keyword}`
  const now = Date.now()
  // 聚焦和输入可能连续触发同一请求，做一个很短的防抖，避免全局重复提交提示。
  if (lastSkuSearchKey === searchKey && now - lastSkuSearchAt < 400) {
    return
  }
  activeSkuIndex.value = index
  skuLoading.value = true
  try {
    const res = await codeAll.getTransshipmentAvailableSkuList(keyword, form.warehouseId, form.ownerId, 30)
    skuOptions.value = (res.data || []).map(normalizeSkuOption)
  } finally {
    lastSkuSearchKey = searchKey
    lastSkuSearchAt = Date.now()
    skuLoading.value = false
  }
}

function normalizeSkuOption(item) {
  return {
    inventoryId: item.inventoryId ?? item.InventoryId ?? item.id ?? item.Id,
    transshipmentId: item.transshipmentId ?? item.TransshipmentId,
    transshipmentEntryId: item.transshipmentEntryId ?? item.TransshipmentEntryId,
    fbaid: item.fbaid || item.FBAID || '',
    sku: item.sku || item.Sku || item.SKU || '',
    containerNo: item.containerNo || item.ContainerNo || '',
    packageType: item.packageType || item.PackageType || '',
    boxVolume: item.boxVolume ?? item.BoxVolume ?? '',
    boxWeight: item.boxWeight ?? item.BoxWeight ?? '',
    availableQty: item.availableQty ?? item.AvailableQty ?? 0
  }
}

function handleSkuFocus(row, index) {
  if (Date.now() < suppressSkuFocusUntil) return
  searchSku(row.sku || '', index)
}

function handleSkuInput(value, row, index) {
  if (Date.now() < suppressSkuFocusUntil) return
  row.inventoryId = null
  row.transshipmentId = null
  row.transshipmentEntryId = null
  row.sku = value
  row.containerNo = ''
  row.packageType = ''
  row.boxVolume = ''
  row.boxWeight = ''
  row.availableQty = null
  searchSku(value || '', index)
}

function handleSkuClear(row) {
  Object.assign(row, createEmptyEntry())
}

function handleSkuSelect(selected, row, index) {
  if (!selected) return
  suppressSkuFocusUntil = Date.now() + 300
  Object.assign(row, {
    inventoryId: selected.inventoryId,
    transshipmentId: selected.transshipmentId,
    transshipmentEntryId: selected.transshipmentEntryId,
    fbaid: selected.fbaid || form.fbaid,
    sku: selected.sku,
    containerNo: selected.containerNo,
    packageType: selected.packageType,
    boxVolume: selected.boxVolume,
    boxWeight: selected.boxWeight,
    availableQty: selected.availableQty,
    qty: ''
  })
  if (!form.fbaid && selected.fbaid) {
    form.fbaid = selected.fbaid
  }
  closeSkuPanel()
  nextTick(() => {
    closeSkuPanel()
    setTimeout(() => focusQtyInput(index), 0)
  })
}

function closeSkuPanel() {
  activeSkuIndex.value = -1
  skuOptions.value = []
}

function setQtyRef(el, index) {
  if (el) {
    qtyRefs.value[index] = el
  }
}

function focusQtyInput(index) {
  qtyRefs.value[index]?.focus?.()
}

function validateDetails() {
  if (!form.details.length) {
    ElMessage.error('至少需要一条明细')
    return false
  }
  for (let i = 0; i < form.details.length; i++) {
    const row = form.details[i]
    if (!row.sku) {
      ElMessage.error(`第${i + 1}行SKU不能为空`)
      return false
    }
    if (!Number(row.qty)) {
      ElMessage.error(`第${i + 1}行数量必须大于0`)
      return false
    }
    if (row.availableQty !== null && row.availableQty !== undefined && Number(row.qty) > Number(row.availableQty)) {
      ElMessage.error(`第${i + 1}行数量不能大于可用数量${row.availableQty}`)
      return false
    }
  }
  return true
}

function buildPayload() {
  return {
    ...form,
    details: form.details.map((row, index) => ({
      ...row,
      fbaid: row.fbaid || form.fbaid,
      boxVolume: row.boxVolume === '' ? null : Number(row.boxVolume),
      boxWeight: row.boxWeight === '' ? null : Number(row.boxWeight),
      qty: Number(row.qty),
      sort: index + 1,
      enable: true
    }))
  }
}

async function submit() {
  await formRef.value?.validate()
  if (!validateDetails()) return

  saving.value = true
  try {
    const request = props.mode === 'edit' ? api.edit : api.add
    const res = await request(buildPayload())
    if (res.status === 'ok') {
      ElMessage.success(props.mode === 'edit' ? '修改成功' : '新增成功')
      emit('success')
      close()
    } else {
      ElMessage.error(res.msg || '保存失败')
    }
  } finally {
    saving.value = false
  }
}

function close() {
  visible.value = false
  emit('close')
}

onMounted(async () => {
  await loadDicts()
  await loadModel()
})
</script>

<style scoped>
.entry-toolbar {
  margin: 8px 0 10px;
}

.required-star {
  color: #f56c6c;
  margin-right: 2px;
}

.pallet-entry-table :deep(.el-input__wrapper) {
  width: 100%;
}
</style>

<style>
.transshipment-sku-popper {
  padding: 8px;
}
</style>
