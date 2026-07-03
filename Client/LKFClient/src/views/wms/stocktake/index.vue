<template>
  <div class="outbound-finish-page">
    <!--
      查询区仍然复用项目里的 SearchForm：下面的 searchColumns 只定义“有哪些查询条件”，
      SearchForm 会把用户输入统一转换成后端 GridPager 使用的 filterRuleList。
    -->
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
            <el-button type="primary" icon="Plus" @click="openAdd" v-hasPermi="[perm('Add')]">
              新增
            </el-button>
            <el-button type="warning" icon="Edit" :disabled="selectedMasters.length !== 1" @click="openEdit" v-hasPermi="[perm('Edit')]">
              编辑
            </el-button>
            <el-button type="info" icon="Document" :disabled="!currentMaster" @click="openDetail" v-hasPermi="[perm('Details')]">
              详情
            </el-button>
            <el-button type="danger" icon="Delete" :disabled="selectedMasters.length === 0" :loading="operating" @click="handleDelete" v-hasPermi="[perm('Delete')]">
              删除
            </el-button>
            <el-button type="success" icon="Download" :loading="exporting" @click="handleExport" v-hasPermi="[perm('Export')]">
              导出
            </el-button>
            <el-button type="primary" icon="DArrowRight" :disabled="selectedMasters.length === 0" :loading="operating" @click="handleAudit" v-hasPermi="[perm('Primary')]">
              审核
            </el-button>
          </div>

          <div class="toolbar-right">
            <el-button circle icon="Search" @click="showSearch = !showSearch" />
            <el-button circle icon="Refresh" :loading="loading" @click="loadList" />
          </div>
        </div>
      </template>

      <!--
        这里没有再用 Element Plus 的“展开行”，而是把一张主单下面的 details 明细直接铺平成多行。
        这样页面看起来就像老系统报表：左侧主单字段合并，右侧 SKU/数量/单价按明细逐行显示。
        合并规则在下面 script 里的 spanMethod，行数据来源在 flatRows。
      -->
      <el-table
        v-loading="loading"
        class="finish-flat-table"
        :data="flatRows"
        border
        row-key="rowKey"
        :span-method="spanMethod"
        :row-class-name="getRowClassName"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="45" align="center" :selectable="isMasterSelectable" />
        <el-table-column prop="displayIndex" label="编号" width="55" align="center" />
        <el-table-column prop="sysOrderNo" label="订单号" width="220" align="center" />
        <el-table-column prop="owner" label="货主" width="90" align="center"/>
        <el-table-column prop="orderDate" label="日期" width="125" align="center">
          <template #default="{ row }">
            {{ formatDate(row.orderDate) }}
          </template>
        </el-table-column>
        <el-table-column prop="warehouseId" label="仓库" width="90" align="center">
          <template #default="{ row }">
            {{ getWarehouseText(row) }}
          </template>
        </el-table-column>
        <el-table-column prop="sku" label="SKU" min-width="210">
          <template #default="{ row }">
            <span v-if="row.isSummary" class="summary-cell">合计:{{ row.detailCount }}</span>
            <span
              v-else
              :class="{ 'sku-link': isLocationWarehouse(row) }"
              @click="handleSkuClick(row)"
            >
              {{ row.detail?.sku || '' }}
            </span>
          </template>
        </el-table-column>
        <!-- 仓库库存列 -->
<el-table-column prop="invQty" label="仓库库存" width="100" align="right">
  <template #default="{ row }">
    <span :class="{ 'summary-cell': row.isSummary }">
      {{ row.isSummary ? row.invQtyTotal : row.detail?.invQty ?? '' }}
    </span>
  </template>
</el-table-column>
        <el-table-column prop="qty" label="盘库数量" width="90" align="right">
          <template #default="{ row }">
            <span :class="{ 'summary-cell': row.isSummary }">
              {{ row.isSummary ? row.qtyTotal : row.detail?.qty ?? '' }}
            </span>
          </template>
        </el-table-column>
        <!-- 差异数量列 -->
<el-table-column prop="diffQty" label="差异数量" width="100" align="right">
  <template #default="{ row }">
    <span :class="{ 'summary-cell': row.isSummary }">
      {{ row.isSummary ? row.diffQtyTotal : row.detail?.diffQty ?? '' }}
    </span>
  </template>
</el-table-column>
        <el-table-column prop="checkUserName" label="审核人" width="110" align="center" />
        <el-table-column prop="stockUserName" label="盘库人" width="110" align="center" />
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
      :is="detailDialog.component"
      v-if="detailDialog.visible"
      v-bind="detailDialog.props"
      @close="closeDetailDialog"
      @success="handleDialogSuccess"
    />
  </div>
</template>

<script setup name="WmsStocktake">
import { computed, getCurrentInstance, markRaw, onMounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import SearchForm from '@/components/Generic/SearchForm.vue'
import codeAll from '@/api/code/code'
import { loadDictData } from '@/utils/dicthelper'
import { createApiModule } from '@/api/api-template'
import { useReloadOnActivated } from '@/utils/useReloadOnActivated'

const permission="stocktake"
// 封装成函数
const perm = (action) => `${permission}:${action}`
// 当前页面访问后端接口的统一入口。
const apiStock = createApiModule({
  controller: 'StockTake',
})
// proxy 用来调用项目全局挂载的方法，比如 $modal.confirm、$modal.msgSuccess。
// 这些方法不是 Vue 标准 API，是项目封装在全局实例上的工具。
const { proxy } = getCurrentInstance()

// 仓库下拉字典，后端只返回 warehouseId 时，用它把编号翻译成仓库名称。
const warehouses = ref([])

//const stocktypes = ref([])

// 表格加载状态；查询、翻页、刷新时置为 true，避免用户误以为页面卡住。
const loading = ref(false)

// 导出按钮加载状态；导出 xlsx 是异步加载依赖，单独控制按钮 loading。
const exporting = ref(false)

// 审核、删除、盘库、取消审核这类批量操作共用的 loading，防止用户连续点击重复提交。
const operating = ref(false)

// 是否显示查询条件区域，右上角放大镜按钮会切换这个值。
const showSearch = ref(true)

// 后端分页参数，对应后端 GridPager。
// page/rows 是主单分页，不是 SKU 明细分页；一张主单有多条 SKU 时，前端铺平后实际显示行数会更多。
// filterRuleList 由 SearchForm 生成，后端根据字段名、操作符和输入值拼查询条件。
const queryParams = ref({
  page: 1,
  rows: 10,
  filterRuleList: [],
  sort: '',
  order: '',
})
const reloadCurrentPage = () => {
  queryParams.value.page = 1
  // SearchForm 的筛选条件已经保存在 filterRuleList，顶部标签切回时按当前条件重新查询。
  loadList()
}
const { markLoaded } = useReloadOnActivated(reloadCurrentPage)

// 后端返回的主单总数，用于分页组件显示总条数。
const total = ref(0)

// 主单列表。每个主单会额外挂上 details，用来生成图2那种多行明细。
const masterRows = ref([])

// 表格勾选的主单。明细被铺平成多行后，只允许勾选每个主单的第一行，避免重复选中同一张单。
const selectedMasters = ref([])

// 详情弹窗状态。组件用动态 import 加载，保持和原来的“详情”弹窗一致。
const detailDialog = reactive({
  visible: false,
  component: null,
  props: {},
})

// 查询字段配置。SearchForm 会根据这些配置生成输入框、日期范围、下拉框。
const searchColumns = computed(() => [
  { label: '订单号', prop: 'sysOrderNo', component: 'input', op: 'contains', width: '180px' },
  { label: '仓库', prop: 'warehouseId', component: 'select', dict: 'warehouse', op: 'equal', width: '180px' },
  { label: 'SKU', prop: 'skuList', component: 'input', op: 'contains', width: '200px' },
  { label: '单据日期', prop: 'orderDate', component: 'daterange', op: 'between', width: '240px' },
  //{ label: '类型', prop: 'stockType', component: 'select', dict: 'stocktype', op: 'equal', width: '160px' },
  { label: '审核日期', prop: 'checkTime', component: 'daterange', op: 'between', width: '240px' },
  { label: '审核人', prop: 'checkUserName', component: 'input', op: 'contains', width: '160px' },
  { label: '盘库日期', prop: 'stockTime', component: 'daterange', op: 'between', width: '240px' },
  { label: '盘库人', prop: 'stockUserName', component: 'input', op: 'contains', width: '160px' },
  { label: '备注', prop: 'memo', component: 'input', op: 'contains', width: '200px' },
])

// SearchForm 的下拉数据统一从这里传入，key 要和 searchColumns 里的 dict 对应。
const dicts = computed(() => ({
  warehouse: warehouses.value,
//  stocktype: stocktypes.value,
}))

// 当前选中的主单。详情/编辑弹窗只使用第一张被选中的单据。
const currentMaster = computed(() => selectedMasters.value[0] || null)

// 批量接口只需要主单 id 数组，例如审核、删除、盘库、取消审核。
const selectedIds = computed(() => selectedMasters.value.map(row => row.id).filter(Boolean))

// 合并单元格的主表字段。这里面的字段只在每张单的第一条明细行显示，其余明细行合并隐藏。
const mergedMasterProps = new Set([
  'displayIndex',
  'sysOrderNo',
  'owner',
  'orderDate',
  'warehouseId',
  //'stockType',
  'checkUserName',
  'stockUserName',
  'status',
  'enable',
  'memo',
])

// 把后端返回的“主单 + details 数组”转换成表格真正渲染的行。
// 例如 1 张单有 3 条 SKU，这里会生成 3 条明细行 + 1 条合计行。
// groupRowCount 告诉 spanMethod 这一组一共有几行，方便把编号、日期、仓库等主单字段纵向合并。
const flatRows = computed(() => {
  return masterRows.value.flatMap((master, masterIndex) => {
    // 后端如果没有返回 details，也补一条空明细，保证主单至少能显示一行。
    const details = Array.isArray(master.details) && master.details.length > 0 ? master.details : [{}]
    // detailCount 是“SKU 明细条数”，显示在合计:n 里；qtyTotal 是数量合计。
    const detailCount = Array.isArray(master.details) ? master.details.length : 0
    const qtyTotal = details.reduce((sum, detail) => sum + Number(detail?.qty || 0), 0)
    const invQtyTotal = details.reduce((sum, detail) => sum + Number(detail?.invQty || 0), 0)
const diffQtyTotal = details.reduce((sum, detail) => sum + Number(detail?.diffQty || 0), 0)
    // 明细行数量 + 1 条合计行，就是主单字段需要合并的总行数。
    const totalGroupRows = details.length + 1

    // 每一条 SKU 明细都复制一份主单字段，表格合并时仍然能读到仓库、日期、状态等信息。
    const detailRows = details.map((detail, detailIndex) => ({
      ...master,
      detail,
      detailIndex,
      groupRowCount: totalGroupRows,
      isFirstDetail: detailIndex === 0,
      isSummary: false,
      detailCount,
      qtyTotal,
       invQtyTotal,   // 新增
  diffQtyTotal,  // 新增
      displayIndex: (queryParams.value.page - 1) * queryParams.value.rows + masterIndex + 1,
      rowKey: `${master.id || masterIndex}-${detail.id || detailIndex}`,
    }))

    return [
      ...detailRows,
      // 每张主单最后追加一条合计行，只显示合计:n 和数量合计，样式也只给这一行加。
      {
        ...master,
        detail: {},
        detailIndex: details.length,
        groupRowCount: totalGroupRows,
        isFirstDetail: false,
        isSummary: true,
        detailCount,
        qtyTotal,
         invQtyTotal,   // 新增
  diffQtyTotal,  // 新增
        displayIndex: (queryParams.value.page - 1) * queryParams.value.rows + masterIndex + 1,
        rowKey: `${master.id || masterIndex}-summary`,
      },
    ]
  })
})

// 页面初始化时先加载字典，再加载列表；这样首屏仓库、类型能直接显示中文。
onMounted(async () => {
  try {
    await loadDicts()
    await loadList()
  } finally {
    markLoaded()
  }
})

// 加载仓库和盘库类型字典。这里失败不阻断列表显示，只是对应字段会退回显示原始值。
const loadDicts = async () => {
  const [warehouseData] = await Promise.all([
    loadDictData(codeAll.getCodeWarehouse, (data) =>
      data.map((item) => ({
        value: item.id,
        label: item.code,
        isLocation: item.isLocation,
      }))
    ).catch(() => []),
    
  ])

  warehouses.value = warehouseData
//  stocktypes.value = typeData
}

// 加载主单列表。新后端会直接带 details；保留旧接口兜底，避免前后端没同时发布时页面报错。
const loadList = async () => {
  loading.value = true
  selectedMasters.value = []

  try {
    const response = await apiStock.getList({
      page: queryParams.value.page,
      rows: queryParams.value.rows,
      filterRuleList: queryParams.value.filterRuleList,
      sort: queryParams.value.sort,
      order: queryParams.value.order,
    })

    const result = response?.data || {}
    const rows = result.rows || []
    total.value = result.total || 0

    const rowsWithDetails = await Promise.all(
      rows.map(async (row) => {
        // 后端现在会在 GetList 里直接带出 details，前端优先使用它，避免每行再请求一次详情接口。
        // 如果部署时后端还没更新，这里保留 fetchDetails 作为兼容兜底，不会影响旧接口运行。
        const details = Array.isArray(row.details) ? row.details : await fetchDetails(row.id)
        return {
          ...row,
          details,
        }
      })
    )

    masterRows.value = rowsWithDetails
  } catch (error) {
    console.error('加载已盘库列表失败:', error)
    ElMessage.error('加载已盘库列表失败')
  } finally {
    loading.value = false
  }
}

// 按主单 id 获取明细。单张明细加载失败时返回空数组，避免整个列表因为一张单失败而白屏。
const fetchDetails = async (id) => {
  if (!id) {
    return []
  }

  try {
    const response = await apiStock.getModelById(id)
    return response?.data?.details || []
  } catch (error) {
    console.error(`加载盘库明细失败，单据ID：${id}`, error)
    return []
  }
}

// SearchForm 点击查询时会给出 filterRuleList；这里重置到第一页重新取数。
const handleSearch = (filterRules) => {
  queryParams.value.page = 1
  queryParams.value.filterRuleList = filterRules || []
  loadList()
}

// 清空查询条件后重新查第一页。
const handleReset = () => {
  queryParams.value.page = 1
  queryParams.value.filterRuleList = []
  loadList()
}

// 只允许每张主单的第一条铺平行被勾选，避免一个主单多条明细导致选择重复。
const isMasterSelectable = (row) => row.isFirstDetail

// 勾选变化时按主单 id 去重，详情按钮和后续批量操作都只拿主单数据。
const handleSelectionChange = (selection) => {
  const map = new Map()
  selection.forEach((row) => {
    if (row.id && !map.has(row.id)) {
      map.set(row.id, row)
    }
  })
  selectedMasters.value = Array.from(map.values())
}

// Element Plus 表格合并方法。主表字段合并，SKU/数量/单价/金额这些明细字段不合并。
const spanMethod = ({ row, column }) => {
  if (column.type === 'selection') {
    return row.isFirstDetail ? [row.groupRowCount, 1] : [0, 0]
  }

  if (!mergedMasterProps.has(column.property)) {
    return [1, 1]
  }

  return row.isFirstDetail ? [row.groupRowCount, 1] : [0, 0]
}

// 只给合计行增加样式类，普通 SKU 明细行不再跟随 el-table 的隔行变色。
const getRowClassName = ({ row }) => {
  return row.isSummary ? 'summary-row' : ''
}

// 打开新增弹窗。这里动态加载 add.vue，只有点击按钮时才下载这块代码，首屏更轻。
const openAdd = async () => {
  const module = await import('./components/add.vue')
  detailDialog.component = markRaw(module.default || module)
  detailDialog.props = {
    title: '新增盘库单',
    mode: 'add',
    show: true,
    formData: {},
  }
  detailDialog.visible = true
}

// 打开编辑弹窗。编辑必须只选一张主单，因为 edit.vue 需要明确的一条 formData。
const openEdit = async () => {
  if (selectedMasters.value.length !== 1) {
    ElMessage.warning('请选择一条数据')
    return
  }

  const module = await import('./components/edit.vue')
  detailDialog.component = markRaw(module.default || module)
  detailDialog.props = {
    title: `编辑盘库单 - ${currentMaster.value.fph || currentMaster.value.id}`,
    mode: 'edit',
    show: true,
    formData: currentMaster.value,
  }
  detailDialog.visible = true
}

// 打开详情弹窗。详情组件只读展示，不在当前列表页里直接修改数据。
const openDetail = async () => {
  if (!currentMaster.value) {
    ElMessage.warning('请选择一条数据')
    return
  }

  const module = await import('./components/detail.vue')
  detailDialog.component = markRaw(module.default || module)
  detailDialog.props = {
    title: `盘库单详情 - ${currentMaster.value.fph || currentMaster.value.id}`,
    mode: 'detail',
    show: true,
    formData: currentMaster.value,
  }
  detailDialog.visible = true
}

// 批量操作的公共方法：先检查勾选，再弹确认框，然后调用传进来的后端接口。
// 这样审核、删除、盘库、取消审核不用重复写同一套 loading/提示/刷新逻辑。
const runBatchAction = async (message, action, successMessage) => {
  if (selectedIds.value.length < 1) {
    ElMessage.warning('请选择至少一条数据')
    return
  }

  try {
    await proxy.$modal.confirm(message)
    operating.value = true
    const response = await action()
    if (response?.status === 'error') {
      ElMessage.error(response.msg || '操作失败')
      return
    }
    proxy.$modal.msgSuccess(successMessage)
    await loadList()
  } catch (error) {
    if (error !== 'cancel') {
      console.error(`${successMessage}失败:`, error)
      ElMessage.error(`${successMessage}失败`)
    }
  } finally {
    operating.value = false
  }
}

// 盘库单页面的“审核”按钮，调用后端批量审核接口。
const handleAudit = async () => {
  await runBatchAction('是否确认审核通过？', () => apiStock.primaryByIds(selectedIds.value), '审核成功')
}

// 盘库单页面的“删除”按钮，删除成功后重新加载当前查询结果。
const handleDelete = async () => {
  await runBatchAction('是否确认删除选中的盘库单？', () => apiStock.delete(selectedIds.value), '删除成功')
}

// 关闭详情弹窗，并清掉动态组件引用，防止下次打开时残留旧状态。
const closeDetailDialog = () => {
  detailDialog.visible = false
  detailDialog.component = null
  detailDialog.props = {}
}

// 新增/编辑弹窗保存成功后会触发 success，列表页关闭弹窗并重新查询，保证看到最新数据。
const handleDialogSuccess = async () => {
  closeDetailDialog()
  await loadList()
}
const isLocationWarehouse = (row) => {
  const warehouse = warehouses.value.find(item => String(item.value) === String(row.warehouseId))
  return warehouse?.isLocation === true
}

const openStocktakeDetail = async (row) => {
  const module = await import('./components/detail.vue')
  detailDialog.component = markRaw(module.default || module)
  detailDialog.props = {
    title: `盘库单详情 - ${row.fph || row.id}`,
    mode: 'detail',
    show: true,
    formData: row,
  }
  detailDialog.visible = true
}

// 只有启用库位管理的仓库，SKU 才作为入口打开详情查看库位明细。
const handleSkuClick = async (row) => {
  const sku = row.detail?.sku
  if (!sku) {
    ElMessage.warning('SKU 为空')
    return
  }
  if (!isLocationWarehouse(row)) {
    return
  }
  await openStocktakeDetail(row)
}
// 导出当前查询页的铺平数据。主表字段只在第一条明细行写值，导出的 Excel 看起来更接近图2。
const handleExport = async () => {
  exporting.value = true

  try {
    const XLSX = await import('xlsx')
    const exportRows = flatRows.value.map((row) => ({
      编号: row.isFirstDetail ? row.displayIndex : '',
      订单号: row.isFirstDetail ? row.sysOrderNo || '' : '',
      货主:row.isFirstDetail?row.owner:'',
      日期: row.isFirstDetail ? formatDate(row.orderDate) : '',
      仓库: row.isFirstDetail ? getWarehouseText(row) : '',
      SKU: row.isSummary ? `合计:${row.detailCount}` : row.detail?.sku || '',
    仓库库存: row.isSummary ? row.invQtyTotal : row.detail?.invQty ?? '',   // 新增
  盘库数量: row.isSummary ? row.qtyTotal : row.detail?.qty ?? '',
  差异数量: row.isSummary ? row.diffQtyTotal : row.detail?.diffQty ?? '', // 新增
      盘库日期: row.isSummary ? '' : formatDate(row.detail?.realStockDate || row.stockTime),
      审核人: row.isFirstDetail ? row.checkUserName || '' : '',
      盘库人: row.isFirstDetail ? row.stockUserName || '' : '',
      状态: row.isFirstDetail ? row.status || '' : '',
      备注: row.isFirstDetail ? row.memo || '' : '',
    }))

    const worksheet = XLSX.utils.json_to_sheet(exportRows)
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, '已盘库')
    XLSX.writeFile(workbook, `已盘库_${new Date().toISOString().slice(0, 10)}.xlsx`)
  } catch (error) {
    console.error('导出失败:', error)
    ElMessage.error('导出失败')
  } finally {
    exporting.value = false
  }
}

// 格式化日期，兼容后端返回的 YYYY-MM-DD、带 T 的时间字符串，以及空值。
const formatDate = (value) => {
  if (!value) {
    return ''
  }

  return String(value).split('T')[0].slice(0, 10)
}

// 从字典里按 value 找 label。value 可能是数字也可能是字符串，所以统一转字符串比较。
const getDictLabel = (options, value) => {
  const item = options.find((option) => String(option.value) === String(value))
  return item?.label || value || ''
}

// 仓库显示优先使用后端给的名称，取不到再通过 warehouseId 到字典里翻译。
const getWarehouseText = (row) => {
  return row.warehouseName || row.warehouse || getDictLabel(warehouses.value, row.warehouseId)
}


const getStockTypeText = (row) => {
  return row.stockTypeName || getDictLabel(stocktypes.value, row.stockType)
}
</script>

<style scoped>
.outbound-finish-page {
  padding: 12px 20px;
}

.table-card {
  margin-top: 10px;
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
  gap: 10px;
}

/* 表格做成老系统报表样式：单元格高度压紧一点，明细行更像连续清单。 */
.finish-flat-table :deep(.el-table__cell) {
  padding: 0;
}

.finish-flat-table :deep(.cell) {
  min-height: 28px;
  line-height: 28px;
}

/* 只有合计行文字标红；普通 SKU 明细保持 Element Plus 默认颜色。 */
.summary-cell {
  color: #f56c6c;
  font-weight: 600;
}

/* 只给合计行淡红底色，不给 SKU 明细做隔行变色。 */
.finish-flat-table :deep(.summary-row) {
  background: #fff7f7;
}
.sku-link {
  color: #409eff;
  cursor: pointer;
  text-decoration: underline;
  text-underline-offset: 2px;
}

.sku-link:hover {
  color: #66b1ff;
}
</style>
