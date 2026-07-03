<template>
  <div class="transshipment-page">
    <div class="query-bar">
      <el-form v-show="showSearch" :inline="true" :model="queryParams" label-width="78px">
        <el-form-item label="订单号">
          <el-input v-model="queryParams.sysOrderNo" placeholder="请输入订单号" clearable @keyup.enter="handleQuery" />
        </el-form-item>
        <el-form-item label="仓库">
          <el-select v-model="queryParams.warehouseId" placeholder="请输入仓库" filterable clearable class="query-select">
            <el-option v-for="item in warehouses" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="货主">
          <el-select v-model="queryParams.ownerId" placeholder="请输入货主" filterable clearable class="query-select">
            <el-option v-for="item in owners" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="SKU">
          <el-input v-model="queryParams.sku" placeholder="请输入SKU" clearable @keyup.enter="handleQuery" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="queryParams.memo" placeholder="请输入备注" clearable @keyup.enter="handleQuery" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="Search" :loading="loading" @click="handleQuery">搜索</el-button>
          <el-button icon="Refresh" @click="resetQuery">清空</el-button>
        </el-form-item>
      </el-form>
    </div>

    <el-card shadow="never" class="table-card">
      <template #header>
        <div class="table-toolbar">
          <div class="toolbar-left">
            <el-button v-if="showAdd" type="primary" icon="Plus" @click="openAdd" v-hasPermi="[perm('Add')]">新增</el-button>
            <el-button v-if="showEdit" type="warning" icon="Edit" :disabled="selectedMasters.length !== 1" @click="openEdit" v-hasPermi="[perm('Edit')]">编辑</el-button>
            <el-button type="info" icon="Document" :disabled="!currentMaster" @click="openDetail" v-hasPermi="[perm('Details')]">详情</el-button>
            <el-button v-if="showPrimary" type="primary" icon="DArrowRight" :disabled="selectedMasters.length === 0" :loading="operating" @click="handlePrimary" v-hasPermi="[perm('Primary')]">审核</el-button>
            <el-button v-if="showIn" type="primary" icon="DArrowRight" :disabled="selectedMasters.length === 0" :loading="operating" @click="handleIn" v-hasPermi="[perm('Primary')]">入库</el-button>
            <el-button v-if="showUnPrimary" type="danger" icon="DArrowLeft" :disabled="selectedMasters.length === 0" :loading="operating" @click="handleUnPrimary" v-hasPermi="[perm('UnPrimary')]">取消审核</el-button>
            <el-button v-if="showDelete" type="danger" icon="Delete" :disabled="selectedMasters.length === 0" :loading="operating" @click="handleDelete" v-hasPermi="[perm('Delete')]">删除</el-button>
            <el-button type="success" icon="Download" :loading="exporting" @click="handleExport" v-hasPermi="[perm('Export')]">导出</el-button>
          </div>
          <div class="toolbar-right">
            <el-button circle icon="Search" @click="showSearch = !showSearch" />
            <el-button circle icon="Refresh" :loading="loading" @click="loadList" />
          </div>
        </div>
      </template>

      <el-table
        v-loading="loading"
        :data="flatRows"
        border
        row-key="rowKey"
        :span-method="spanMethod"
        :row-class-name="getRowClassName"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="45" align="center" :selectable="isMasterSelectable" />
        <el-table-column prop="displayIndex" label="编号" width="60" align="center" />
        <el-table-column prop="sysOrderNo" label="订单号" width="220" align="center" />
        <el-table-column prop="containerNo" label="箱号" width="140" align="center" />
        <el-table-column prop="orderDate" label="日期" width="125" align="center">
          <template #default="{ row }">{{ formatDate(row.orderDate) }}</template>
        </el-table-column>
        <el-table-column prop="ownerId" label="货主" width="90" align="center">
          <template #default="{ row }">{{ getOwnerText(row) }}</template>
        </el-table-column>
        <el-table-column prop="warehouseId" label="仓库" width="110" align="center">
          <template #default="{ row }">{{ getWarehouseText(row) }}</template>
        </el-table-column>
        <el-table-column prop="sku" label="SKU" min-width="180">
          <template #default="{ row }">
            <span v-if="!row.isSummary">{{ getDetailValue(row, 'sku') }}</span>
            <span v-else class="summary-cell">合计:{{ row.detailCount }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="packageType" label="包装类型" width="120" align="center">
          <template #default="{ row }">
            <span v-if="!row.isSummary">{{ getPackageTypeText(row.detail) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="boxVolume" label="单箱体积" width="110" align="right">
          <template #default="{ row }">
            <span v-if="!row.isSummary">{{ getDetailValue(row, 'boxVolume') }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="boxWeight" label="单箱重量" width="110" align="right">
          <template #default="{ row }">
            <span v-if="!row.isSummary">{{ getDetailValue(row, 'boxWeight') }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="qty" label="数量" width="90" align="right">
          <template #default="{ row }">
            <span :class="{ 'summary-cell': row.isSummary }">{{ row.isSummary ? row.qtyTotal : getDetailValue(row, 'qty') }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="checkUserName" label="审核人" width="110" align="center" />
        <el-table-column prop="memo" label="备注" min-width="160" show-overflow-tooltip />
      </el-table>

      <pagination
        v-show="total > 0"
        v-model:page="queryParams.page"
        v-model:limit="queryParams.rows"
        :total="total"
        @pagination="loadList"
      />
    </el-card>

    <component
      :is="dialog.component"
      v-if="dialog.visible && dialog.component"
      :id="dialog.id"
      :controller="controller"
      @close="closeDialog"
      @success="handleDialogSuccess"
    />
  </div>
</template>

<script setup>
import { computed, getCurrentInstance, markRaw, onMounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import codeAll from '@/api/code/code'
import { createApiModule } from '@/api/api-template'
import { useReloadOnActivated } from '@/utils/useReloadOnActivated'

const props = defineProps({
  controller: { type: String, required: true },
  permission: { type: String, required: true },
  sheetName: { type: String, required: true },
  showAdd: { type: Boolean, default: false },
  showEdit: { type: Boolean, default: false },
  showDelete: { type: Boolean, default: false },
  showPrimary: { type: Boolean, default: false },
  showIn: { type: Boolean, default: false },
  showUnPrimary: { type: Boolean, default: false }
})

const { proxy } = getCurrentInstance()
const api = createApiModule({ controller: props.controller })
const loading = ref(false)
const exporting = ref(false)
const operating = ref(false)
const showSearch = ref(true)
const warehouses = ref([])
const owners = ref([])
const packageTypes = ref([])
const total = ref(0)
const masterRows = ref([])
const selectedMasters = ref([])
const dialog = reactive({ visible: false, id: 0, component: null })

const queryParams = ref({
  page: 1,
  rows: 10,
  filterRuleList: [],
  sort: '',
  order: '',
  sysOrderNo: '',
  fbaid: '',
  warehouseId: null,
  ownerId: null,
  sku: '',
  memo: ''
})

const currentMaster = computed(() => selectedMasters.value[0] || null)
const selectedIds = computed(() => selectedMasters.value.map(row => row.id).filter(Boolean))

const mergedMasterProps = new Set([
  'displayIndex',
  'sysOrderNo',
  'containerNo',
  'orderDate',
  'ownerId',
  'warehouseId',
  'checkUserName',
  'memo'
])

const flatRows = computed(() => {
  return masterRows.value.flatMap((master, masterIndex) => {
    const details = Array.isArray(master.details) && master.details.length ? master.details : [{}]
    const detailCount = Array.isArray(master.details) ? master.details.length : 0
    const qtyTotal = details.reduce((sum, detail) => sum + Number(detail?.qty || 0), 0)
    const groupRowCount = details.length + 1
    const detailRows = details.map((detail, detailIndex) => ({
      ...master,
      detail,
      displayIndex: masterIndex + 1,
      rowKey: `${master.id}-${detail.id || detailIndex}`,
      detailIndex,
      groupRowCount,
      isFirstDetail: detailIndex === 0,
      isSummary: false
    }))

    detailRows.push({
      ...master,
      detail: {},
      displayIndex: masterIndex + 1,
      rowKey: `${master.id}-summary`,
      detailIndex: details.length,
      groupRowCount,
      isFirstDetail: false,
      isSummary: true,
      detailCount,
      qtyTotal
    })
    return detailRows
  })
})

function perm(action) {
  return `${props.permission}:${action}`
}

async function loadDicts() {
  const [warehouseRes, ownerRes, packageRes] = await Promise.all([
    codeAll.getCodeWarehouse().catch(() => ({ data: [] })),
    codeAll.getEnableOwnerList().catch(() => ({ data: [] })),
    // 明细包装类型来自 Dict_Global.Type=30，列表和弹窗共用同一份字典。
    codeAll.getDicListByType(30).catch(() => ({ data: [] }))
  ])
  warehouses.value = (warehouseRes.data || []).map(item => ({ value: Number(item.id ?? item.Id), label: item.code || item.name || item.Code || item.Name }))
  owners.value = (ownerRes.data || []).map(item => ({ value: Number(item.id ?? item.Id), label: item.code || item.name || item.Code || item.Name }))
  packageTypes.value = (packageRes.data || []).map(item => {
    const label = item.name || item.label || item.Name || item.value || item.Value || ''
    // 包装类型列表展示和弹窗保存保持一致：都用显示内容作为实际保存值。
    return { value: String(label), label: String(label) }
  })
}

async function loadList() {
  loading.value = true
  try {
    const params = { ...queryParams.value, filterRules: JSON.stringify(queryParams.value.filterRuleList || []) }
    const res = await api.getList(params)
    const data = res.data || {}
    masterRows.value = data.rows || []
    total.value = data.total || 0
  } finally {
    loading.value = false
  }
}

function buildFilterRules() {
  const rules = []
  const pushRule = (field, op, value) => {
    if (value === '' || value === null || value === undefined) return
    rules.push({ field, op, value })
  }
  pushRule('sysOrderNo', 'contains', queryParams.value.sysOrderNo)
  pushRule('fbaidList', 'contains', queryParams.value.fbaid)
  pushRule('warehouseId', 'equal', queryParams.value.warehouseId)
  pushRule('ownerId', 'equal', queryParams.value.ownerId)
  pushRule('skuList', 'contains', queryParams.value.sku)
  pushRule('memo', 'contains', queryParams.value.memo)
  return rules
}

function handleQuery() {
  queryParams.value.page = 1
  queryParams.value.filterRuleList = buildFilterRules()
  loadList()
}

function resetQuery() {
  Object.assign(queryParams.value, {
    sysOrderNo: '',
    fbaid: '',
    warehouseId: null,
    ownerId: null,
    sku: '',
    memo: '',
    filterRuleList: [],
    page: 1
  })
  loadList()
}

function handleSelectionChange(selection) {
  selectedMasters.value = selection.filter(row => row.isFirstDetail)
}

function isMasterSelectable(row) {
  return row.isFirstDetail
}

function spanMethod({ row, column }) {
  // 明细和合计都属于同一张转运单，选择框只保留主行一个，避免一张单据出现多个勾选框。
  if (column.type === 'selection') {
    if (row.isFirstDetail) return [row.groupRowCount, 1]
    return [0, 0]
  }
  const prop = column.property
  if (!mergedMasterProps.has(prop)) return [1, 1]
  if (row.isFirstDetail) return [row.groupRowCount, 1]
  return [0, 0]
}

function getRowClassName({ row }) {
  return row.isSummary ? 'summary-row' : ''
}

async function openAdd() {
  const module = await import('./add.vue')
  // 新增、编辑、详情拆成独立组件，后续单页改字段时不会影响另外两个页面。
  dialog.id = 0
  dialog.component = markRaw(module.default || module)
  dialog.visible = true
}

async function openEdit() {
  if (!currentMaster.value) return
  const module = await import('./edit.vue')
  dialog.id = currentMaster.value.id
  dialog.component = markRaw(module.default || module)
  dialog.visible = true
}

async function openDetail() {
  if (!currentMaster.value) return
  const module = await import('./detail.vue')
  dialog.id = currentMaster.value.id
  dialog.component = markRaw(module.default || module)
  dialog.visible = true
}

function closeDialog() {
  dialog.visible = false
  dialog.component = null
}

async function handleDialogSuccess() {
  closeDialog()
  await loadList()
}

async function runBatchAction(confirmText, request, successText) {
  if (!selectedIds.value.length) {
    ElMessage.warning('请选择要操作的数据')
    return
  }
  await proxy.$modal.confirm(confirmText)
  operating.value = true
  try {
    const res = await request()
    if (res.status === 'ok') {
      ElMessage.success(successText)
      await loadList()
    } else {
      ElMessage.error(res.msg || '操作失败')
    }
  } finally {
    operating.value = false
  }
}

function handlePrimary() {
  runBatchAction('是否确认审核选中的转运单？', () => api.primaryByIds(selectedIds.value), '审核成功')
}

function handleIn() {
  // 已审核页面的 Primary 动作表示“入库”，和入库单已审核页保持同一套按钮权限和接口命名。
  runBatchAction('是否确认入库选中的转运单？', () => api.primaryByIds(selectedIds.value), '入库成功')
}

function handleUnPrimary() {
  runBatchAction('是否确认取消审核选中的转运单？', () => api.unprimaryByIds(selectedIds.value), '取消审核成功')
}

function handleDelete() {
  runBatchAction('是否确认删除选中的转运单？', () => api.delete(selectedIds.value), '删除成功')
}

async function handleExport() {
  exporting.value = true
  try {
    const XLSX = await import('xlsx')
    const exportRows = flatRows.value.map(row => ({
      编号: row.isFirstDetail ? row.displayIndex : '',
      订单号: row.isFirstDetail ? row.sysOrderNo || '' : '',
      箱号: row.isFirstDetail ? row.containerNo || '' : '',
      日期: row.isFirstDetail ? formatDate(row.orderDate) : '',
      货主: row.isFirstDetail ? getOwnerText(row) : '',
      仓库: row.isFirstDetail ? getWarehouseText(row) : '',
      SKU: row.isSummary ? '' : getDetailValue(row, 'sku'),
      包装类型: row.isSummary ? '' : getPackageTypeText(row.detail),
      单箱体积: row.isSummary ? '' : getDetailValue(row, 'boxVolume'),
      单箱重量: row.isSummary ? '' : getDetailValue(row, 'boxWeight'),
      数量: row.isSummary ? row.qtyTotal : getDetailValue(row, 'qty'),
      审核人: row.isFirstDetail ? row.checkUserName || '' : '',
      备注: row.isFirstDetail ? row.memo || '' : ''
    }))
    const worksheet = XLSX.utils.json_to_sheet(exportRows)
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, props.sheetName)
    XLSX.writeFile(workbook, `${props.sheetName}_${new Date().toISOString().slice(0, 10)}.xlsx`)
  } finally {
    exporting.value = false
  }
}

function getDetailValue(row, prop) {
  if (!row.detail) return ''
  if (prop === 'fbaid') return row.detail.fbaid || row.detail.fBAID || row.detail.FBAID || ''
  return row.detail[prop] ?? ''
}

function getPackageTypeText(detail) {
  const value = detail?.packageType
  const item = packageTypes.value.find(option => String(option.value) === String(value))
  return item?.label || value || ''
}

function getDictLabel(options, value) {
  const item = options.find(option => String(option.value) === String(value))
  return item?.label || value || ''
}

function getWarehouseText(row) {
  return row.warehouse || getDictLabel(warehouses.value, row.warehouseId)
}

function getOwnerText(row) {
  return row.owner || getDictLabel(owners.value, row.ownerId)
}

function formatDate(value) {
  if (!value) return ''
  return String(value).split('T')[0].slice(0, 10)
}

const { markLoaded } = useReloadOnActivated(handleQuery)

onMounted(async () => {
  loading.value = true
  try {
    await loadDicts()
    await loadList()
  } finally {
    loading.value = false
    markLoaded()
  }
})
</script>

<style scoped>
.query-bar {
  padding: 18px 16px 4px;
  background: #fff;
}

.query-select {
  width: 190px;
}

.table-card {
  margin: 12px 16px;
}

.table-toolbar {
  display: flex;
  justify-content: space-between;
  gap: 12px;
}

.toolbar-left,
.toolbar-right {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.summary-cell {
  color: #ff4d4f;
  font-weight: 600;
}

:deep(.summary-row) {
  background: #fff3f3;
}
</style>
