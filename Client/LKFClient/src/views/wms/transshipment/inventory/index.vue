<template>
  <div class="transshipment-inventory-page" v-loading="initialLoading" element-loading-text="加载中...">
    <div class="query-bar">
      <el-form v-show="showSearch" :inline="true" :model="queryParams" label-width="78px">
        <el-form-item label="订单号">
          <el-input v-model="queryParams.sysOrderNo" placeholder="请输入订单号" clearable @keyup.enter="handleQuery" />
        </el-form-item>
        <el-form-item label="仓库">
          <el-select v-model="queryParams.warehouseId" placeholder="请选择仓库" filterable clearable class="query-select">
            <el-option v-for="item in warehouses" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="货主">
          <el-select v-model="queryParams.ownerId" placeholder="请选择货主" filterable clearable class="query-select">
            <el-option v-for="item in owners" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="SKU">
          <el-input v-model="queryParams.sku" placeholder="请输入SKU" clearable @keyup.enter="handleQuery" />
        </el-form-item>
        <el-form-item label="箱号">
          <el-input v-model="queryParams.containerNo" placeholder="请输入箱号" clearable @keyup.enter="handleQuery" />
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
            <el-button type="primary" icon="DArrowRight" :disabled="selectedRows.length === 0" :loading="operating" @click="handleCreatePallet" v-hasPermi="['transshipmentinventory:Primary']">转运打托</el-button>
            <el-button type="success" icon="Download" :loading="exporting" @click="handleExport" v-hasPermi="['transshipmentinventory:Export']">导出</el-button>
          </div>
          <div class="toolbar-right">
            <el-button circle icon="Search" @click="showSearch = !showSearch" />
            <el-button circle icon="Refresh" :loading="loading" @click="loadList" />
          </div>
        </div>
      </template>

      <el-table v-loading="loading" :data="rows" border @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="45" align="center" />
        <el-table-column prop="sysOrderNo" label="订单号" width="210" align="center" />
        <el-table-column prop="containerNo" label="箱号" width="140" align="center" />
        <el-table-column prop="warehouse" label="仓库" width="120" align="center">
          <template #default="{ row }">{{ row.warehouse || getWarehouseText(row.warehouseId) }}</template>
        </el-table-column>
        <el-table-column prop="owner" label="货主" width="110" align="center">
          <template #default="{ row }">{{ row.owner || getOwnerText(row.ownerId) }}</template>
        </el-table-column>
        <el-table-column prop="fbaid" label="FBAID" width="150" align="center" />
        <el-table-column prop="sku" label="SKU" min-width="180" />
        <el-table-column prop="packageType" label="包装类型" width="120" align="center" />
        <el-table-column prop="boxVolume" label="单箱体积" width="110" align="right" />
        <el-table-column prop="boxWeight" label="单箱重量" width="110" align="right" />
        <el-table-column prop="originalQty" label="入库数量" width="100" align="right" />
        <el-table-column prop="qty" label="库存数量" width="100" align="right" />
        <el-table-column prop="lockedQty" label="占用数量" width="100" align="right" />
        <el-table-column label="可用数量" width="100" align="right">
          <template #default="{ row }">{{ getAvailableQty(row) }}</template>
        </el-table-column>
        <el-table-column prop="inDate" label="入库时间" width="170" align="center">
          <template #default="{ row }">{{ parseTime(row.inDate) }}</template>
        </el-table-column>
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
  </div>
</template>

<script setup name="WmsTransshipmentInventory">
import { getCurrentInstance, onMounted, ref } from 'vue'
import codeAll from '@/api/code/code'
import { createApiModule } from '@/api/api-template'
import { useReloadOnActivated } from '@/utils/useReloadOnActivated'

const { proxy } = getCurrentInstance()
// api 统一指向转运库存控制器，列表查询和生成打托录入都从这里进入。
const api = createApiModule({ controller: 'TransshipmentInventory' })
const loading = ref(false)
const initialLoading = ref(true)
const exporting = ref(false)
const operating = ref(false)
const showSearch = ref(true)
const rows = ref([])
const selectedRows = ref([])
const total = ref(0)
const warehouses = ref([])
const owners = ref([])

// 查询条件保存在组件实例里，配合 keep-alive 返回页面时可以保留用户刚才输入的筛选值。
const queryParams = ref({
  page: 1,
  rows: 20,
  filterRuleList: [],
  sort: '',
  order: '',
  sysOrderNo: '',
  warehouseId: null,
  ownerId: null,
  sku: '',
  containerNo: ''
})

async function loadDicts() {
  const [warehouseRes, ownerRes] = await Promise.all([
    codeAll.getCodeWarehouse().catch(() => ({ data: [] })),
    codeAll.getEnableOwnerList().catch(() => ({ data: [] }))
  ])
  warehouses.value = normalizeOptions(warehouseRes?.data)
  owners.value = normalizeOptions(ownerRes?.data)
}

function normalizeOptions(data) {
  const list = Array.isArray(data) ? data : (data?.data || data?.rows || [])
  return list.map(item => ({
    label: item.label || item.name || item.Name || item.code || item.Code,
    value: item.value ?? item.id ?? item.Id
  }))
}

function getWarehouseText(id) {
  return warehouses.value.find(item => String(item.value) === String(id))?.label || id || ''
}

function getOwnerText(id) {
  return owners.value.find(item => String(item.value) === String(id))?.label || id || ''
}

function getAvailableQty(row) {
  // 转运库存按数量批次保存，可用数量=当前库存-已占用，页面展示不能出现负数。
  return Math.max(Number(row.qty || 0) - Number(row.lockedQty || 0), 0)
}

function addFilter(filters, field, value, op) {
  if (value === null || value === undefined || value === '') return
  filters.push({ field, op, value: String(value) })
}

function buildFilters() {
  const filters = []
  addFilter(filters, 'SysOrderNo', queryParams.value.sysOrderNo, 'contains')
  addFilter(filters, 'WarehouseId', queryParams.value.warehouseId, 'equal')
  addFilter(filters, 'OwnerId', queryParams.value.ownerId, 'equal')
  addFilter(filters, 'Sku', queryParams.value.sku, 'contains')
  addFilter(filters, 'ContainerNo', queryParams.value.containerNo, 'contains')
  return filters
}

async function loadList() {
  loading.value = true
  try {
    const params = {
      ...queryParams.value,
      filterRules: JSON.stringify(buildFilters())
    }
    const res = await api.getList(params)
    rows.value = res.data?.rows || []
    total.value = res.data?.total || 0
  } finally {
    loading.value = false
  }
}

function handleQuery() {
  queryParams.value.page = 1
  loadList()
}

function resetQuery() {
  Object.assign(queryParams.value, {
    page: 1,
    sysOrderNo: '',
    warehouseId: null,
    ownerId: null,
    sku: '',
    containerNo: ''
  })
  loadList()
}

function handleSelectionChange(selection) {
  selectedRows.value = selection
}

async function handleCreatePallet() {
  const ids = selectedRows.value.map(row => row.id).filter(Boolean)
  if (!ids.length) {
    proxy.$modal.msgWarning('请选择要转运打托的库存')
    return
  }
  await proxy.$modal.confirm('是否确认把选中的转运库存生成打托录入单？')
  operating.value = true
  try {
    const res = await api.primaryByIds(ids)
    if (res.status === 'ok') {
      proxy.$modal.msgSuccess('生成转运打托录入单成功')
      await loadList()
    } else {
      proxy.$modal.msgError(res.msg || '生成失败')
    }
  } finally {
    operating.value = false
  }
}

async function handleExport() {
  exporting.value = true
  try {
    const XLSX = await import('xlsx')
    const exportRows = rows.value.map(row => ({
      订单号: row.sysOrderNo,
      箱号: row.containerNo,
      仓库: row.warehouse || getWarehouseText(row.warehouseId),
      货主: row.owner || getOwnerText(row.ownerId),
      FBAID: row.fbaid,
      SKU: row.sku,
      包装类型: row.packageType,
      单箱体积: row.boxVolume,
      单箱重量: row.boxWeight,
      入库数量: row.originalQty,
      库存数量: row.qty,
      占用数量: row.lockedQty,
      可用数量: getAvailableQty(row),
      入库时间: parseTime(row.inDate),
      备注: row.memo
    }))
    const worksheet = XLSX.utils.json_to_sheet(exportRows)
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, '转运库存')
    XLSX.writeFile(workbook, `转运库存_${new Date().toISOString().slice(0, 10)}.xlsx`)
  } finally {
    exporting.value = false
  }
}

const { markLoaded } = useReloadOnActivated(loadList)

onMounted(async () => {
  try {
    await loadDicts()
    await loadList()
  } finally {
    initialLoading.value = false
    markLoaded()
  }
})
</script>

<style scoped>
.transshipment-inventory-page {
  padding: 16px;
}

.query-bar {
  margin-bottom: 12px;
}

.query-select {
  width: 190px;
}

.table-card {
  border-radius: 4px;
}

.table-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.toolbar-left,
.toolbar-right {
  display: flex;
  align-items: center;
  gap: 8px;
}
</style>
