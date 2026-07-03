<template>
  <el-dialog v-model="visible" :title="title" width="78%" class="transshipment-dialog" append-to-body :close-on-click-modal="false" @close="close">
    <div v-loading="loading" element-loading-text="正在加载转运单...">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="90px" :disabled="readonly">
        <el-row :gutter="16">
          <el-col :span="8">
            <el-form-item label="单据日期" prop="orderDate">
              <el-date-picker v-model="form.orderDate" type="date" value-format="YYYY-MM-DD" placeholder="请选择单据日期" style="width: 100%" />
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
            <el-form-item label="ContainerNo" prop="containerNo">
              <el-input v-model="form.containerNo" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="备注">
              <el-input v-model="form.memo" type="textarea" :rows="2" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>

      <div class="entry-toolbar" v-if="!readonly">
        <el-button type="primary" icon="Plus" @click="addEntry">添加行</el-button>
      </div>

      <el-table :data="form.details" border>
        <el-table-column label="SKU" min-width="220">
          <template #header><span class="required-star">*</span>SKU</template>
          <template #default="{ row }">
            <el-input v-model="row.sku" :disabled="readonly" />
          </template>
        </el-table-column>
        <el-table-column label="包装类型" width="150">
          <template #header><span class="required-star">*</span>包装类型</template>
          <template #default="{ row }">
            <el-select v-model="row.packageType" :disabled="readonly" placeholder="请选择" style="width: 100%">
              <el-option v-for="item in packageTypes" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
          </template>
        </el-table-column>
        <el-table-column prop="boxVolume" label="单箱体积" width="120">
          <template #default="{ row }">
            <el-input
              v-model="row.boxVolume"
              :disabled="readonly"
              placeholder="请输入数字"
              @input="value => row.boxVolume = sanitizeDecimal(value)"
            />
          </template>
        </el-table-column>
        <el-table-column prop="boxWeight" label="单箱重量" width="120">
          <template #default="{ row }">
            <el-input
              v-model="row.boxWeight"
              :disabled="readonly"
              placeholder="请输入数字"
              @input="value => row.boxWeight = sanitizeDecimal(value)"
            />
          </template>
        </el-table-column>
        <el-table-column label="数量" width="110">
          <template #header><span class="required-star">*</span>数量</template>
          <template #default="{ row }">
            <el-input
              v-model="row.qty"
              :disabled="readonly"
              placeholder="请输入数字"
              @input="value => row.qty = sanitizeInteger(value)"
            />
          </template>
        </el-table-column>
        <el-table-column v-if="!readonly" label="操作" width="90" align="center">
          <template #default="{ $index }">
            <el-button type="danger" size="small" @click="removeEntry($index)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <template #footer>
      <el-button @click="close">取消</el-button>
      <el-button v-if="!readonly" type="primary" :loading="saving" @click="submit">确定</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import codeAll from '@/api/code/code'
import { createApiModule } from '@/api/api-template'

defineOptions({ name: 'TransshipmentDetail' })

const props = defineProps({
  id: { type: Number, required: true },
  controller: { type: String, default: 'Transshipment' }
})
const emit = defineEmits(['close', 'success'])

const api = createApiModule({ controller: props.controller })
const visible = ref(true)
const loading = ref(false)
const saving = ref(false)
const formRef = ref()
const warehouses = ref([])
const owners = ref([])
const packageTypes = ref([])

const readonly = true
const title = '转运单详情'

const form = reactive(createEmptyForm())
const rules = {
  orderDate: [{ required: true, message: '请选择单据日期', trigger: 'change' }],
  warehouseId: [{ required: true, message: '请选择仓库', trigger: 'change' }],
  ownerId: [{ required: true, message: '请选择货主', trigger: 'change' }],
  containerNo: [{ required: true, message: '请输入ContainerNo', trigger: 'blur' }]
}

function createEmptyEntry() {
  return {
    fbaid: '',
    sku: '',
    packageType: '',
    boxVolume: '',
    boxWeight: '',
    qty: '',
    enable: true
  }
}

function createEmptyForm() {
  return {
    id: 0,
    sysOrderNo: '',
    blNo: '',
    containerNo: '',
    invNo: '',
    invoiceNo: '',
    warehouseId: null,
    warehouse: '',
    ownerId: null,
    owner: '',
    orderDate: new Date().toISOString().slice(0, 10),
    memo: '',
    status: 10,
    apiStatus: 0,
    amount: 0,
    enable: true,
    details: [createEmptyEntry()]
  }
}

async function loadDicts() {
  const [warehouseRes, ownerRes, packageRes] = await Promise.all([
    codeAll.getCodeWarehouse().catch(() => ({ data: [] })),
    codeAll.getEnableOwnerList().catch(() => ({ data: [] })),
    // 包装类型固定取 Dict_Global.Type=30，后端只保存字典值。
    codeAll.getDicListByType(30).catch(() => ({ data: [] }))
  ])
  warehouses.value = (warehouseRes.data || []).map(item => ({ value: Number(item.id ?? item.Id), label: item.code || item.name || item.Code || item.Name }))
  owners.value = (ownerRes.data || []).map(item => ({ value: Number(item.id ?? item.Id), label: item.code || item.name || item.Code || item.Name }))
  packageTypes.value = (packageRes.data || []).map(item => {
    const label = item.name || item.label || item.Name || item.value || item.Value || ''
    // 转运包装类型直接保存页面显示内容，不再保存字典数值，避免 PLT 被旧数值映射成 0。
    return { value: String(label), label: String(label) }
  })
}

async function loadModel() {
  if (!props.id) return
  loading.value = true
  try {
    const res = await api.getModelById(props.id)
    const data = res.data || {}
    Object.assign(form, createEmptyForm(), {
      ...data,
      warehouseId: data.warehouseId ? Number(data.warehouseId) : null,
      ownerId: data.ownerId ? Number(data.ownerId) : null,
      orderDate: formatDate(data.orderDate) || new Date().toISOString().slice(0, 10),
      details: Array.isArray(data.details) && data.details.length ? data.details.map(normalizeEntry) : [createEmptyEntry()]
    })
  } finally {
    loading.value = false
  }
}

function normalizeEntry(item) {
  return {
    ...createEmptyEntry(),
    ...item,
    fbaid: item.fbaid || item.fBAID || item.FBAID || '',
    packageType: item.packageType || '',
    qty: formatNumberText(item.qty),
    boxVolume: formatNumberText(item.boxVolume),
    boxWeight: formatNumberText(item.boxWeight)
  }
}

function addEntry() {
  form.details.push(createEmptyEntry())
}

function removeEntry(index) {
  form.details.splice(index, 1)
  // 前端允许删到空，但保存前必须至少补一条明细，提示会更明确。
  if (form.details.length === 0) form.details.push(createEmptyEntry())
}

function handleWarehouseChange(value) {
  const item = warehouses.value.find(p => String(p.value) === String(value))
  form.warehouse = item?.label || ''
}

function handleOwnerChange(value) {
  const item = owners.value.find(p => String(p.value) === String(value))
  form.owner = item?.label || ''
}

function validateDetails() {
  if (!form.details.length) return '请至少填写一条转运明细'
  for (let i = 0; i < form.details.length; i++) {
    const row = form.details[i]
    const rowNo = i + 1
    if (!row.sku) return `第${rowNo}行SKU不能为空`
    if (!row.packageType) return `第${rowNo}行包装类型不能为空`
    if (!row.qty || Number(row.qty) <= 0) return `第${rowNo}行数量必须大于0`
  }
  return ''
}

async function submit() {
  await formRef.value?.validate()
  const detailError = validateDetails()
  if (detailError) {
    ElMessage.error(detailError)
    return
  }

  saving.value = true
  try {
    const payload = {
      ...form,
      details: form.details.map(row => ({
        ...row,
        qty: parseInt(row.qty || 0, 10),
        boxVolume: Number(row.boxVolume || 0),
        boxWeight: Number(row.boxWeight || 0)
      }))
    }
    const res = await api.edit(payload)
    if (res.status === 'ok') {
      ElMessage.success('保存成功')
      emit('success')
    } else {
      ElMessage.error(res.msg || '保存失败')
    }
  } finally {
    saving.value = false
  }
}

function formatDate(value) {
  if (!value) return ''
  return String(value).split('T')[0].slice(0, 10)
}

function sanitizeDecimal(value) {
  // 普通输入框只允许录入数字和一个小数点，避免把 Element 的数字框样式带进明细表格。
  const text = String(value ?? '').replace(/[^\d.]/g, '')
  const parts = text.split('.')
  return parts.length > 1 ? `${parts[0]}.${parts.slice(1).join('')}` : parts[0]
}

function sanitizeInteger(value) {
  // 数量业务上仍然是整数，只是界面用普通输入框保持表格样式一致。
  return String(value ?? '').replace(/\D/g, '')
}

function formatNumberText(value) {
  if (value === null || value === undefined || value === '') return ''
  const text = String(value)
  return text.includes('.') ? text.replace(/0+$/, '').replace(/\.$/, '') : text
}

function close() {
  emit('close')
}

onMounted(async () => {
  loading.value = true
  try {
    await loadDicts()
    await loadModel()
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
:global(.transshipment-dialog) {
  max-width: 1280px;
  min-width: 980px;
}

.entry-toolbar {
  margin-bottom: 10px;
}

.required-star {
  color: #f56c6c;
  margin-right: 4px;
}
</style>
