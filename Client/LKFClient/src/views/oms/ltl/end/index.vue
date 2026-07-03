<template>
  <div class="ltl-page" v-loading="initialLoading" element-loading-text="加载中...">
    <SearchForm
      :columns="searchColumns"
      :show-search="showSearch"
      :loading="loading"
      :dicts="dicts"
      @search="handleSearch"
      @reset="handleReset"
    />

    <el-card shadow="never" class="table-card">
      <template #header>
        <div class="table-toolbar">
          <div class="toolbar-left">
            <el-button type="info" icon="Document" :disabled="selectedRows.length !== 1" @click="openDetail" v-hasPermi="[perm('Details')]">详情</el-button>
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
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="45" align="center" :selectable="row => row.isFirstDetail" />
        <el-table-column prop="displayIndex" label="序号" width="60" align="center" />
        <el-table-column prop="sysOrderNo" label="系统单号" width="220" align="center" />
        <el-table-column prop="orderDate" label="单据日期" width="120" align="center">
          <template #default="{ row }">{{ row.isFirstDetail ? formatDate(row.orderDate) : '' }}</template>
        </el-table-column>
        <el-table-column prop="fbaid" label="FBAID" width="150" align="center">
          <template #default="{ row }">{{ row.fbaid || row.fBAID }}</template>
        </el-table-column>
        <el-table-column prop="owner" label="货主" width="100" align="center" />
        <el-table-column prop="warehouseId" label="仓库" width="120" align="center">
          <template #default="{ row }">{{ getWarehouseText(row.warehouseId) }}</template>
        </el-table-column>
        <el-table-column prop="transport" label="运输方式" width="120" align="center">
          <template #default="{ row }">{{ getTransportText(row.transport) }}</template>
        </el-table-column>
        <el-table-column prop="way" label="是否打托" width="95" align="center">
          <template #default="{ row }">{{ getWayText(row.way) }}</template>
        </el-table-column>
        <el-table-column prop="sku" label="SKU" width="180">
          <template #default="{ row }">{{ row.isSummary ? `合计:${row.detailCount}` : row.detail?.sku || '' }}</template>
        </el-table-column>
        <el-table-column prop="mskn" label="MSKN" width="120">
          <template #default="{ row }">{{ row.detail?.mskn || row.detail?.mSKN || '' }}</template>
        </el-table-column>
        <el-table-column prop="fnsku" label="FNSKU" width="120">
          <template #default="{ row }">{{ row.detail?.fnsku || row.detail?.fNSKU || '' }}</template>
        </el-table-column>
        <el-table-column prop="l" label="L(inch)" width="85" align="right">
          <template #default="{ row }">{{ row.isSummary ? '' : row.detail?.l }}</template>
        </el-table-column>
        <el-table-column prop="w" label="W(inch)" width="85" align="right">
          <template #default="{ row }">{{ row.isSummary ? '' : row.detail?.w }}</template>
        </el-table-column>
        <el-table-column prop="h" label="H(inch)" width="85" align="right">
          <template #default="{ row }">{{ row.isSummary ? '' : row.detail?.h }}</template>
        </el-table-column>
        <el-table-column prop="lbs" label="LBS" width="85" align="right">
          <template #default="{ row }">{{ row.isSummary ? '' : row.detail?.lbs }}</template>
        </el-table-column>
        <el-table-column prop="eachPallet" label="Each Pallet" width="110" align="right">
          <template #default="{ row }">{{ row.isSummary ? '' : row.detail?.eachPallet ?? '' }}</template>
        </el-table-column>
        <el-table-column prop="totalCTN" label="TotalCTN" width="90" align="right">
          <template #default="{ row }">{{ row.isSummary ? row.totalCTN : row.detail?.totalCTN }}</template>
        </el-table-column>
        <el-table-column prop="totalPCS" label="PCS" width="80" align="right">
          <template #default="{ row }">{{ row.isSummary ? row.totalPCS : row.detail?.totalPCS }}</template>
        </el-table-column>
        <el-table-column prop="totalPLTS" label="TotalPLTS" width="90" align="right">
          <template #default="{ row }">{{ row.isSummary ? row.totalPLTS : row.detail?.totalPLTS }}</template>
        </el-table-column>
        <el-table-column prop="pltstype" label="打托方式" min-width="160">
          <template #default="{ row }">{{ row.detail?.pltstype || row.detail?.pLTSType || '' }}</template>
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

    <el-dialog v-model="dialog.visible" :title="dialogTitle" width="96vw" append-to-body :close-on-click-modal="false">
      <div v-loading="dialogLoading" element-loading-text="加载LTL打托单信息中..." class="ltl-dialog-content">
        <el-descriptions :column="3" border>
          <el-descriptions-item label="FBAID">{{ form.fbaid }}</el-descriptions-item>
          <el-descriptions-item label="仓库">{{ getWarehouseText(form.warehouseId) }}</el-descriptions-item>
          <el-descriptions-item label="货主">{{ form.owner }}</el-descriptions-item>
          <el-descriptions-item label="运输方式">{{ getTransportText(form.transport) }}</el-descriptions-item>
          <el-descriptions-item label="是否打托">{{ getWayText(form.way) }}</el-descriptions-item>
          <el-descriptions-item label="收货地址">{{ form.address }}</el-descriptions-item>
        </el-descriptions>
        <el-table :data="form.details" border class="detail-readonly-table">
          <el-table-column label="SKU" prop="sku" width="220" />
          <el-table-column label="FBA箱贴SKU" prop="mskn" width="130" />
          <el-table-column label="产品贴条形码" prop="fnsku" width="130" />
          <el-table-column label="L(inch)" prop="l" width="90" align="right" />
          <el-table-column label="W(inch)" prop="w" width="90" align="right" />
          <el-table-column label="H(inch)" prop="h" width="90" align="right" />
          <el-table-column label="LBS" prop="lbs" width="95" align="right" />
          <el-table-column label="EachPallet" prop="eachPallet" width="120" align="right" />
          <el-table-column label="TotalCTN" prop="totalCTN" width="105" align="right" />
          <el-table-column label="TotalPCS" prop="totalPCS" width="105" align="right" />
          <el-table-column label="TotalPLTS" prop="totalPLTS" width="105" align="right" />
          <el-table-column label="TotalWeight(lbs)" prop="totalWeight" width="145" align="right" />
          <el-table-column label="打托方式" prop="pltstype" min-width="180" />
        </el-table>
      </div>
      <template #footer>
        <el-button :disabled="dialogLoading" @click="dialog.visible = false">关闭</el-button>
      </template>
    </el-dialog>

  </div>
</template>

<script setup name="LtlEnd">
import { computed, onMounted, reactive, ref } from 'vue'
import SearchForm from '@/components/Generic/SearchForm.vue'
import codeAll from '@/api/code/code'
import { createLtlApi } from '@/api/oms/ltl'
import { useReloadOnActivated } from '@/utils/useReloadOnActivated'

// 当前页面只负责打托结束状态的查询、详情和导出，对应后端 LTLEndController。
const controller = 'LTLEnd'
// permissionRoute 对应 Sys_Permission.Route，前端登录后按钮权限按“Route:KeyCode”保存。
const permissionRoute = 'ltlend'
// 页面名称用于详情标题和导出文件名。
const pageName = '打托结束'

// api 是当前状态页的接口集合，避免模板里直接拼接口路径。
const api = computed(() => createLtlApi(controller))
// perm 根据菜单 Route 拼接权限编码，避免菜单拆分后按钮仍按控制器名判断导致隐藏。
const perm = action => `${permissionRoute}:${action}`

// loading 控制列表表格的加载状态。
const loading = ref(false)
// initialLoading 覆盖首次加载字典和列表，避免页面先显示空表。
const initialLoading = ref(true)
// exporting 控制导出按钮的 loading。
const exporting = ref(false)
// dialogLoading 控制详情弹窗读取明细时的 loading。
const dialogLoading = ref(false)
// showSearch 控制搜索区域展开/收起。
const showSearch = ref(true)
// rows 保存后端返回的主从单据数据。
const rows = ref([])
// total 保存后端分页总数。
const total = ref(0)
// selectedRows 只保存主单首行，过滤掉明细行和合计行。
const selectedRows = ref([])
// warehouses 保存仓库下拉字典，用于把仓库Id显示成名称。
const warehouses = ref([])
// owners 保存货主下拉字典，用于查询筛选。
const owners = ref([])
// transports 保存运输方式字典，来源 Dict_Global.Type=21。
const transports = ref([])
// ways 保存是否打托字典，LTL 目前固定两种。
const ways = ref([{ value: 10, label: '打托' }, { value: 20, label: '不打托' }])

// queryParams 是分页和筛选条件，格式跟项目通用 GridPager 保持一致。
const queryParams = ref({ page: 1, rows: 10, filterRuleList: [], sort: '', order: '' })
const reloadCurrentPage = () => {
  queryParams.value.page = 1
  // SearchForm 的筛选条件已经保存在 filterRuleList，激活刷新时只重新查，不清空条件。
  loadList()
}
const { markLoaded } = useReloadOnActivated(reloadCurrentPage)
// dialog 控制详情弹窗显示，结束页没有新增和编辑模式。
const dialog = reactive({ visible: false })
// form 保存详情弹窗里的主单和明细数据。
const form = reactive(createEmptyForm())
// searchColumns 描述搜索表单字段，交给通用 SearchForm 渲染。
const searchColumns = computed(() => [
  { label: '系统单号', prop: 'sysOrderNo', component: 'input', op: 'contains', width: '180px' },
  { label: 'FBAID', prop: 'fbaid', component: 'input', op: 'contains', width: '180px' },
  { label: '货主', prop: 'ownId', component: 'select', dict: 'owner', op: 'equal', width: '160px', props: { filterable: true } },
  { label: '仓库', prop: 'warehouseId', component: 'select', dict: 'warehouse', op: 'equal', width: '160px' },
  { label: 'SKU', prop: 'sku', component: 'input', op: 'contains', width: '180px' },
  { label: '是否打托', prop: 'way', component: 'select', dict: 'way', op: 'equal', width: '140px' },
  { label: '备注', prop: 'memo', component: 'input', op: 'contains', width: '180px' }
])

// dicts 是 SearchForm 用到的下拉数据集合。
const dicts = computed(() => ({ owner: owners.value, warehouse: warehouses.value, way: ways.value }))
// dialogTitle 固定为详情标题，结束页不再保留新增/编辑文案。
const dialogTitle = computed(() => `详情${pageName}`)
// masterColumnCount 表示主单字段列数；新增单据日期后要一起参与跨明细行合并。
const masterColumnCount = 9

// flatRows 把主从结构展开成表格行，并在每张主单最后追加合计行。
const flatRows = computed(() => {
  const result = []
  rows.value.forEach((master, masterIndex) => {
    const details = master.details?.length ? master.details : [null]
    const palletRows = buildPalletRows(details)
    details.forEach((detail, detailIndex) => {
      result.push({
        ...master,
        detail,
        rowKey: `${master.id}-${detailIndex}`,
        displayIndex: masterIndex + 1,
        isFirstDetail: detailIndex === 0,
        detailCount: details.filter(Boolean).length,
        rowSpan: details.length + 1,
        palletSpan: palletRows[detailIndex]?.span || 1,
        isFirstPallet: palletRows[detailIndex]?.first !== false
      })
    })
    // 每个主单追加一行合计，和旧 PLTS 的主从明细展示习惯保持一致。
    result.push({
      ...master,
      rowKey: `${master.id}-summary`,
      isSummary: true,
      isFirstDetail: false,
      detailCount: details.filter(Boolean).length,
      totalCTN: sum(details, 'totalCTN'),
      totalPCS: sum(details, 'totalPCS'),
      totalPLTS: sum(details, 'totalPLTS')
    })
  })
  return result
})

function createEmptyForm() {
  // 结束页只展示详情，明细默认为空数组，避免保留新增页的空白编辑行。
  return {
    id: 0,
    pickNo: '',
    fbaid: '',
    warehouseId: null,
    warehouse: '',
    invNo: '',
    ownId: '',
    owner: '',
    appointmentTime: '',
    trackNo: '',
    transport: null,
    address: '',
    category: 10,
    way: 10,
    memo: '',
    details: []
  }
}


function normalizeMaster(item) {
  // 后端 C# 字段大小写和前端驼峰不完全一致，这里统一成页面使用的字段名。
  return {
    ...item,
    fbaid: item.fbaid || item.fBAID,
    orderDate: item.orderDate || item.OrderDate,
    fbaPath: item.fbaPath || item.fBAPath,
    ttPath1: item.ttPath1 || item.TtPath1,
    bolPath2: item.bolPath2 || item.BolPath2,
    tdhPath3: item.tdhPath3 || item.TdhPath3,
    details: (item.details || []).map(normalizeDetail)
  }
}

function normalizeDetail(item) {
  return {
    ...item,
    sku: item.sku || item.sKU,
    mskn: item.mskn || item.mSKN,
    fnsku: item.fnsku || item.fNSKU,
    l: item.l ?? item.L ?? 0,
    w: item.w ?? item.W ?? 0,
    h: item.h ?? item.H ?? 0,
    lbs: item.lbs ?? item.lBS ?? 0,
    stockQty: item.stockQty ?? item.StockQty ?? null,
    totalWeight: item.totalWeight ?? 0,
    pltstype: item.pltstype || item.pLTSType || ''
  }
}


function sum(list, prop) {
  // 合计时过滤空明细行，避免 Number(null) 影响显示。
  return list.filter(Boolean).reduce((acc, item) => acc + Number(item[prop] || 0), 0)
}

function spanMethod({ row, column, columnIndex }) {
  // 主表字段只在第一条明细行显示，避免一个打托单多条明细时重复显示。
  if (columnIndex < masterColumnCount) {
    return row.isFirstDetail ? [row.rowSpan, 1] : [0, 0]
  }
  if (row.isSummary) {
    // 合计行放在SKU明细最后一行，主表列继续由首行合并覆盖。
    return [1, 1]
  }
  // TotalPLTS 是托数分组字段，按字段名判断可以避免后续新增列导致合并列错位。
  if (column.property === 'totalPLTS') {
    return row.isFirstPallet ? [row.palletSpan, 1] : [0, 0]
  }
  return [1, 1]
}

function buildPalletRows(details) {
  const rows = details.map(() => ({ first: true, span: 1 }))
  let startIndex = -1
  details.forEach((detail, index) => {
    const totalPLTS = Number(detail?.totalPLTS || 0)
    if (totalPLTS > 0 || startIndex < 0) {
      startIndex = index
      rows[index] = { first: true, span: 1 }
      return
    }
    // TotalPLTS 为 0 的行跟随上一条有托数的行展示，含义和旧系统 RowSpan=9999 一致。
    rows[index] = { first: false, span: 0 }
    rows[startIndex].span += 1
  })
  return rows
}

async function loadDicts(force = false) {
  if (!force && warehouses.value.length && owners.value.length && transports.value.length) return
  // 初次进入页面先加载下拉数据，再查列表，避免列表显示仓库 ID。
  const [warehouseRes, ownerRes, transportRes] = await Promise.all([
    codeAll.getCodeWarehouse(),
    codeAll.getEnableOwnerList(),
    // LTL运输方式来自 Dict_Global.Type=21，和库位类型等其他字典分开维护。
    codeAll.getDicListByType(21).catch(() => ({ data: [] }))
  ])
  warehouses.value = (warehouseRes.data || []).map(item => ({ value: item.id, label: item.name || item.code }))
  // 货主下拉参考出库单，value 用货主Id过滤库存接口，label 用货主Code保存和展示。
  owners.value = (ownerRes.data || []).map(item => ({ value: Number(item.id ?? item.Id), label: item.code || item.Code }))
  transports.value = (transportRes.data || []).map(item => ({ value: Number(item.value ?? item.id), label: item.name || item.label }))
}

async function loadList() {
  loading.value = true
  try {
    // 后端 GridPager 使用 filterRules 字符串，这里保持和项目通用查询格式一致。
    const params = { ...queryParams.value, filterRules: JSON.stringify(queryParams.value.filterRuleList || []) }
    const res = await api.value.getList(params)
    const data = res.data || {}
    rows.value = (data.rows || []).map(normalizeMaster)
    total.value = data.total || 0
  } finally {
    loading.value = false
  }
}

function handleSearch(filters) {
  queryParams.value.page = 1
  queryParams.value.filterRuleList = filters
  loadList()
}

function handleReset() {
  queryParams.value.page = 1
  queryParams.value.filterRuleList = []
  loadList()
}

function handleSelectionChange(selection) {
  // 表格里有明细行和合计行，批量操作只取每个主单的第一行。
  selectedRows.value = selection.filter(row => row.isFirstDetail)
}

function resetForm(data = createEmptyForm()) {
  Object.assign(form, createEmptyForm(), data)
}



async function openDetail() {
  await openModel()
}


async function openModel() {
  const row = selectedRows.value[0]
  if (!row) return
  resetForm()
  dialog.visible = true
  dialogLoading.value = true
  try {
    // 修改/详情需要同时加载基础下拉和单据明细，保持和入库单弹窗一致的 loading 体验。
    const [, res] = await Promise.all([loadDicts(), api.value.getModelById(row.id)])
    const data = normalizeMaster(res.data || {})
    resetForm({
      ...data,
      fbaid: data.fbaid || data.fBAID,
      // 结束页只读展示，详情接口没有明细时直接显示空表格。
      details: data.details || []
    })
  } finally {
    dialogLoading.value = false
  }
}










































async function handleExport() {
  exporting.value = true
  try {
    const XLSX = await import('xlsx')
    // 导出只导明细行，合计行不参与，避免 Excel 里重复统计。
    const exportRows = flatRows.value.filter(p => !p.isSummary).map(row => {
      const item = {
        系统单号: row.isFirstDetail ? row.sysOrderNo : '',
        单据日期: row.isFirstDetail ? formatDate(row.orderDate) : '',
        FBAID: row.isFirstDetail ? (row.fbaid || row.fBAID) : '',
        货主: row.isFirstDetail ? row.owner : '',
        仓库: row.isFirstDetail ? getWarehouseText(row.warehouseId) : '',
        运输方式: row.isFirstDetail ? getTransportText(row.transport) : '',
        SKU: row.detail?.sku || '',
        MSKN: row.detail?.mskn || '',
        FNSKU: row.detail?.fnsku || '',
        'L(inch)': row.detail?.l || '',
        'W(inch)': row.detail?.w || '',
        'H(inch)': row.detail?.h || '',
        LBS: row.detail?.lbs || '',
        EachPallet: row.detail?.eachPallet || '',
        TotalCTN: row.detail?.totalCTN || '',
        PCS: row.detail?.totalPCS || '',
        TotalPLTS: row.detail?.totalPLTS || '',
        'TotalWeight(lbs)': row.detail?.totalWeight || '',
        打托方式: row.detail?.pltstype || '',
        备注: row.isFirstDetail ? row.memo || '' : ''
      }
      return item
    })
    const ws = XLSX.utils.json_to_sheet(exportRows)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, pageName)
    XLSX.writeFile(wb, `${pageName}.xlsx`)
  } finally {
    exporting.value = false
  }
}

function getWarehouseText(id) {
  return warehouses.value.find(p => Number(p.value) === Number(id))?.label || id || ''
}

function getTransportText(value) {
  return transports.value.find(p => Number(p.value) === Number(value))?.label || value || ''
}

function getWayText(value) {
  return ways.value.find(p => Number(p.value) === Number(value))?.label || value || ''
}

function formatDate(value) {
  // 单据日期只展示年月日；旧数据为空时不做默认值，避免误导业务。
  if (!value) return ''
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) return value
  const pad = n => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

onMounted(async () => {
  try {
    // 初始 loading 覆盖字典和列表两个请求，避免页面先闪出空数据。
    await loadDicts()
    await loadList()
  } finally {
    initialLoading.value = false
    markLoaded()
  }
})
</script>

<style scoped>
.table-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.toolbar-left,
.toolbar-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.ltl-page :deep(.el-dialog__body) {
  overflow-x: auto;
}

.ltl-page :deep(.el-select) {
  width: 100%;
}

</style>
