<template>
  <div class="inbound-flat-page">
    <!-- 查询区复用 SearchForm，它会把输入条件转成后端 GridPager 的 filterRuleList。 -->
    <SearchForm :columns="searchColumns" :show-search="showSearch" :loading="loading" :dicts="dicts" @search="handleSearch" @reset="handleReset" />

    <el-card shadow="never" class="table-card">
      <template #header>
        <div class="table-toolbar">
          <div class="toolbar-left">
            <el-button type="info" icon="Document" :disabled="selectedMasters.length !== 1" @click="openDetail">
              详情
            </el-button>
            <el-button type="primary" icon="DArrowRight" :disabled="selectedMasters.length === 0" :loading="operating" @click="handleIn">
              入库
            </el-button>
            <el-button type="danger" icon="DArrowLeft" :disabled="selectedMasters.length === 0" :loading="operating" @click="handleUnprimary">
              取消审核
            </el-button>
            <el-button type="success" icon="Download" :loading="exporting" @click="handleExport">
              导出
            </el-button>
          </div>
          <div class="toolbar-right">
            <el-button circle icon="Search" @click="showSearch = !showSearch" />
            <el-button circle icon="Refresh" :loading="loading" @click="loadList" />
          </div>
        </div>
      </template>

      <!-- 不再用展开行；后端 GetList 直接返回 row.details，前端把明细铺平成多行显示。 -->
      <el-table v-loading="loading" class="inbound-flat-table" :data="flatRows" border row-key="rowKey" :span-method="spanMethod" :row-class-name="getRowClassName" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="45" align="center" :selectable="isMasterSelectable" />
        <el-table-column prop="displayIndex" label="编号" width="55" align="center" />
        <el-table-column prop="sysOrderNo" label="订单号" width="220" align="center" show-overflow-tooltip />
        <el-table-column prop="containerNo" label="ContainerNo" width="130" align="center" show-overflow-tooltip />
        <el-table-column prop="orderDate" label="日期" width="125" align="center"><template #default="{ row }">{{ formatDate(row.orderDate) }}</template></el-table-column>
         <el-table-column prop="ownerId" label="货主" width="90" align="center"><template #default="{ row }">{{ getOwnerText(row) }}</template></el-table-column>
        <el-table-column prop="warehouseId" label="仓库" width="90" align="center"><template #default="{ row }">{{ getWarehouseText(row) }}</template></el-table-column>
        <el-table-column prop="sku" label="SKU" min-width="210"><template #default="{ row }"><span v-if="row.isSummary" class="summary-cell">合计:{{ row.detailCount }}</span><el-link v-else type="primary" :underline="false" @click.stop="openLocBind(row)">{{ row.detail?.sku || '' }}</el-link></template></el-table-column>
        <el-table-column prop="qty" label="数量" width="90" align="right"><template #default="{ row }"><span :class="{ 'summary-cell': row.isSummary }">{{ row.isSummary ? row.qtyTotal : row.detail?.qty ?? '' }}</span></template></el-table-column>
        <el-table-column prop="locText" label="库位" width="140" align="center" show-overflow-tooltip><template #default="{ row }">{{ row.isSummary ? '' : row.detail?.locText || row.detail?.location || '' }}</template></el-table-column>
        <el-table-column prop="realInTime" label="入库日期" width="130" align="center"><template #default="{ row }">{{ row.isSummary ? '' : formatDate(row.detail?.realInTime || row.realInTime) }}</template></el-table-column>
        <el-table-column prop="inType" label="类型" width="110" align="center"><template #default="{ row }">{{ getInTypeText(row) }}</template></el-table-column>
        <el-table-column prop="checkTime" label="审核时间" width="115" align="center"><template #default="{ row }">{{ formatDate(row.checkTime) }}</template></el-table-column>
        <el-table-column prop="checkUserName" label="审核人" width="100" align="center" />
        <el-table-column prop="inTime" label="入库操作时间" width="115" align="center"><template #default="{ row }">{{ formatDate(row.inTime) }}</template></el-table-column>
        <el-table-column prop="inUserName" label="入库人" width="100" align="center" />
        <el-table-column prop="enable" label="有效" width="75" align="center"><template #default="{ row }"><el-tag v-if="row.enable !== undefined" :type="row.enable ? 'success' : 'danger'" size="small">{{ row.enable ? '有效' : '无效' }}</el-tag></template></el-table-column>
        <el-table-column prop="memo" label="备注" min-width="160" show-overflow-tooltip />
      </el-table>

      <pagination v-show="total > 0" v-model:page="queryParams.page" v-model:limit="queryParams.rows" :total="total" @pagination="loadList" />
    </el-card>

    <component :is="detailDialog.component" v-if="detailDialog.visible" v-bind="detailDialog.props" @close="closeDetailDialog" @success="handleDialogSuccess" />
    <LocBindDialog v-if="locDialog.visible" :show="locDialog.visible" :detail="locDialog.detail" @close="closeLocDialog" @success="handleLocSuccess" />
    <ManualLocBindDialog v-if="manualLocDialog.visible" :show="manualLocDialog.visible" :detail="manualLocDialog.detail" @close="closeManualLocDialog" @success="handleManualLocSuccess" />
  </div>
</template>

<script setup name="WmsInboundPrimary">
import { computed, markRaw, onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import SearchForm from '@/components/Generic/SearchForm.vue'
import codeAll from '@/api/code/code'
import { loadDictData } from '@/utils/dicthelper'
import { createApiModule } from '@/api/api-template'
import { useReloadOnActivated } from '@/utils/useReloadOnActivated'
import LocBindDialog from './components/locBind.vue'
import ManualLocBindDialog from './components/manualLocBind.vue'

// 当前页面对应后端 inBoundprimaryController；GetList 会返回 rows，并且每个 row 带 details 明细数组。
const apiInBound = createApiModule({ controller: 'inBoundprimary' })

const warehouses = ref([])
const owners = ref([])
const intypes = ref([])
const loading = ref(true)
const operating = ref(false)
const exporting = ref(false)
const showSearch = ref(true)
const queryParams = ref({ page: 1, rows: 10, filterRuleList: [], sort: '', order: '' })
const reloadCurrentPage = () => {
  queryParams.value.page = 1
  // 已审核页使用 SearchForm，激活刷新时复用当前 filterRuleList，避免清空用户筛选条件。
  loadList()
}
const { markLoaded } = useReloadOnActivated(reloadCurrentPage)
const total = ref(0)
const masterRows = ref([])
const selectedMasters = ref([])
const detailDialog = reactive({ visible: false, component: null, props: {} })

// SKU 点击后打开库位绑定弹窗，detail 保存当前入库明细快照。
const locDialog = reactive({ visible: false, detail: {} })
const manualLocDialog = reactive({ visible: false, detail: {} })

const searchColumns = computed(() => [
  { label: '订单号', prop: 'sysOrderNo', component: 'input', op: 'contains', width: '180px' },
  { label: 'ContainerNo', prop: 'containerNo', component: 'input', op: 'contains', width: '180px' },
  { label: '货主', prop: 'ownerId', component: 'select', dict: 'owner', op: 'equal', width: '180px',props: {filterable: true,} },
  { label: '仓库', prop: 'warehouseId', component: 'select', dict: 'warehouse', op: 'equal', width: '180px' },
  { label: 'SKU', prop: 'skuList', component: 'input', op: 'contains', width: '200px' },
  { label: '单据日期', prop: 'orderDate', component: 'daterange', op: 'between', width: '240px' },
  { label: '类型', prop: 'inType', component: 'select', dict: 'intype', op: 'equal', width: '160px' },
  { label: '审核时间', prop: 'checkTime', component: 'daterange', op: 'between', width: '240px' },
  { label: '审核人', prop: 'checkUserName', component: 'input', op: 'contains', width: '160px' },
  { label: '备注', prop: 'memo', component: 'input', op: 'contains', width: '200px' },
])

const dicts = computed(() => ({ warehouse: warehouses.value, owner: owners.value , intype: intypes.value }))
const currentMaster = computed(() => selectedMasters.value[0] || null)
const selectedIds = computed(() => selectedMasters.value.map(row => row.id).filter(Boolean))
const mergedMasterProps = new Set(['displayIndex', 'sysOrderNo', 'containerNo', 'orderDate', 'ownerId','warehouseId', 'inType', 'checkTime', 'checkUserName', 'inTime', 'inUserName', 'enable', 'memo'])

// 把一张主单的 details 铺平成多行，并追加一条合计行。
const flatRows = computed(() => masterRows.value.flatMap((master, masterIndex) => {
  const details = Array.isArray(master.details) && master.details.length > 0 ? master.details : [{}]
  const detailCount = Array.isArray(master.details) ? master.details.length : 0
  const qtyTotal = details.reduce((sum, detail) => sum + Number(detail?.qty || 0), 0)
  const totalGroupRows = details.length + 1
  const displayIndex = (queryParams.value.page - 1) * queryParams.value.rows + masterIndex + 1
  const detailRows = details.map((detail, detailIndex) => ({ ...master, detail, detailIndex, groupRowCount: totalGroupRows, isFirstDetail: detailIndex === 0, isSummary: false, detailCount, qtyTotal, displayIndex, rowKey: (master.id || masterIndex) + '-' + (detail.id || detailIndex) }))
  return [...detailRows, { ...master, detail: {}, detailIndex: details.length, groupRowCount: totalGroupRows, isFirstDetail: false, isSummary: true, detailCount, qtyTotal, displayIndex, rowKey: (master.id || masterIndex) + '-summary' }]
}))

onMounted(async () => {
  try {
    await loadDicts()
    await loadList()
  } finally {
    markLoaded()
  }
})

const loadDicts = async () => {
  const [warehouseData, ownerData,intypeData] = await Promise.all([
    loadDictData(codeAll.getCodeWarehouse, data => data.map(item => ({ value: item.id, label: item.code, isLocation: item.isLocation }))).catch(() => []),
    loadDictData(codeAll.getEnableOwnerList, data => data.map(item => ({ value: item.id, label: item.code }))).catch(() => []),
    loadDictData(() => codeAll.getDicListByType('7'), data => data.map(item => ({ value: item.value, label: item.name }))).catch(() => []),
  ])
  warehouses.value = warehouseData
  owners.value = ownerData
  intypes.value = intypeData
}

const loadList = async () => {
  loading.value = true
  selectedMasters.value = []
  try {
    const response = await apiInBound.getList({ page: queryParams.value.page, rows: queryParams.value.rows, filterRuleList: queryParams.value.filterRuleList, sort: queryParams.value.sort, order: queryParams.value.order })
    const result = response?.data || {}
    const rows = result.rows || []
    total.value = result.total || 0
    masterRows.value = await Promise.all(rows.map(async row => ({ ...row, details: Array.isArray(row.details) ? row.details : await fetchDetails(row.id) })))
  } catch (error) {
    console.error('加载入库单已审核列表失败:', error)
    ElMessage.error('加载入库单已审核列表失败')
  } finally {
    loading.value = false
  }
}

const fetchDetails = async (id) => {
  if (!id) return []
  try {
    const response = await apiInBound.getModelById(id)
    return response?.data?.details || []
  } catch (error) {
    console.error('加载入库明细失败，单据ID：' + id, error)
    return []
  }
}

const handleSearch = (filterRules) => { queryParams.value.page = 1; queryParams.value.filterRuleList = filterRules || []; loadList() }
const handleReset = () => { queryParams.value.page = 1; queryParams.value.filterRuleList = []; loadList() }
const isMasterSelectable = row => row.isFirstDetail
const handleSelectionChange = (selection) => { const map = new Map(); selection.forEach(row => { if (row.id && !map.has(row.id)) map.set(row.id, row) }); selectedMasters.value = Array.from(map.values()) }
const spanMethod = ({ row, column }) => { if (column.type === 'selection') return row.isFirstDetail ? [row.groupRowCount, 1] : [0, 0]; if (!mergedMasterProps.has(column.property)) return [1, 1]; return row.isFirstDetail ? [row.groupRowCount, 1] : [0, 0] }
const getRowClassName = ({ row }) => row.isSummary ? 'summary-row' : ''

const openDetail = async () => {
  if (selectedMasters.value.length !== 1) { ElMessage.warning('请选择一条数据'); return }
  const module = await import('./components/detail.vue')
  detailDialog.component = markRaw(module.default || module)
  detailDialog.props = { title: '入库单详情 - ' + (currentMaster.value.fph || currentMaster.value.id), mode: 'detail', show: true, formData: currentMaster.value }
  detailDialog.visible = true
}

const runBatchAction = async (message, action, successMessage) => {
  if (selectedIds.value.length < 1) { ElMessage.warning('请选择至少一条数据'); return }
  try {
    await ElMessageBox.confirm(message, '提示', { type: 'warning' })
    operating.value = true
    const response = await action()
    if (response?.status === 'error') { ElMessage.error(response.msg || '操作失败'); return }
    ElMessage.success(successMessage)
    await loadList()
  } catch (error) {
    if (error !== 'cancel') {
      console.error(successMessage + '失败:', error)
      // 请求拦截器已经展示了后端业务错误提示，这里不再追加“入库成功失败”这类泛化提示。
      if (!error?.message) { ElMessage.error(successMessage + '失败') }
    }
  } finally {
    operating.value = false
  }
}

const handleIn = async () => {
  await runBatchAction('是否确认入库选中的入库单？', () => apiInBound.primaryByIds(selectedIds.value), '入库成功')
}

const handleUnprimary = async () => {
  await runBatchAction('是否确认取消审核选中的入库单？', () => apiInBound.unprimaryByIds(selectedIds.value), '取消审核成功')
}

const closeDetailDialog = () => { detailDialog.visible = false; detailDialog.component = null; detailDialog.props = {} }
const handleDialogSuccess = async () => { closeDetailDialog(); await loadList() }

// 明细 SKU 可点击绑定库位；合计行没有 detail.id，不允许打开。
const openLocBind = (row) => {
  if (!row?.detail?.id) { ElMessage.warning('入库明细不存在'); return }
  const warehouse = warehouses.value.find(item => String(item.value) === String(row.warehouseId))
  const detail = { ...row.detail, warehouseId: row.warehouseId, warehouse: row.warehouse, warehouseName: warehouse?.label }
  if (warehouse?.isLocation) {
    locDialog.detail = detail
    locDialog.visible = true
  } else {
    manualLocDialog.detail = detail
    manualLocDialog.visible = true
  }
}
const closeLocDialog = () => { locDialog.visible = false; locDialog.detail = {} }
const closeManualLocDialog = () => { manualLocDialog.visible = false; manualLocDialog.detail = {} }

// 保存库位成功后刷新列表，让库位列展示后端最新汇总的 LocText/Location。
const handleLocSuccess = async () => { closeLocDialog(); await loadList() }
const handleManualLocSuccess = async () => { closeManualLocDialog(); await loadList() }

const handleExport = async () => {
  exporting.value = true
  try {
    const XLSX = await import('xlsx')
    const exportRows = flatRows.value.map(row => (
      { 编号: row.isFirstDetail ? row.displayIndex : '', 
      '订单号': row.isFirstDetail ? row.sysOrderNo || '' : '', 
      ContainerNo: row.isFirstDetail ? row.containerNo || '' : '', 
      日期: row.isFirstDetail ? formatDate(row.orderDate) : '', 
      仓库: row.isFirstDetail ? getWarehouseText(row) : '', 
      SKU: row.isSummary ? '合计:' + row.detailCount : row.detail?.sku || '', 
      数量: row.isSummary ? row.qtyTotal : row.detail?.qty ?? '', 
      库位: row.isSummary ? '' : row.detail?.locText || row.detail?.location || '',
      入库日期: row.isSummary ? '' : formatDate(row.detail?.realInTime || row.realInTime), 
      类型: row.isFirstDetail ? getInTypeText(row) : '', 
      审核时间: row.isFirstDetail ? formatDate(row.checkTime) : '', 
      审核人: row.isFirstDetail ? row.checkUserName : '', 
      入库操作时间: row.isFirstDetail ? formatDate(row.inTime) : '', 
      入库人: row.isFirstDetail ? row.inUserName || '' : '', 
      备注: row.isFirstDetail ? row.memo || '' : '' }))
    const worksheet = XLSX.utils.json_to_sheet(exportRows)
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, '入库单已审核')
    XLSX.writeFile(workbook, '入库单已审核_' + new Date().toISOString().slice(0, 10) + '.xlsx')
  } catch (error) { console.error('导出失败:', error); ElMessage.error('导出失败') } finally { exporting.value = false }
}

const formatDate = value => value ? String(value).split('T')[0].slice(0, 10) : ''
const getDictLabel = (options, value) => { const item = options.find(option => String(option.value) === String(value)); return item?.label || value || '' }
const getWarehouseText = row => row.warehouseName || row.warehouse || getDictLabel(warehouses.value, row.warehouseId)
const getOwnerText = row => row.owner ||  getDictLabel(owners.value, row.ownerId)
const getInTypeText = row => row.inTypeName || getDictLabel(intypes.value, row.inType)
</script>

<style scoped>
.inbound-flat-page { padding: 12px 20px; }
.table-card { margin-top: 10px; }
.table-toolbar { display: flex; align-items: center; justify-content: space-between; }
.toolbar-left, .toolbar-right { display: flex; align-items: center; gap: 10px; }
.inbound-flat-table :deep(.el-table__cell) { padding: 0; }
.inbound-flat-table :deep(.cell) { min-height: 28px; line-height: 28px; }
.summary-cell { color: #f56c6c; font-weight: 600; }
.inbound-flat-table :deep(.summary-row) { background: #fff7f7; }
</style>


