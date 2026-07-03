<template>
  <div
    class="outbound-finish-page"
    v-loading="initialLoading"
    element-loading-text="加载中..."
  >
    <!-- 查询区按 Rrx 页面写法直接绑定 queryParams，切换标签回来时表单值跟着页面缓存保留。 -->
    <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="auto">
      <el-form-item label="订单号" prop="sysOrderNo">
        <el-input v-model="queryParams.sysOrderNo" placeholder="请输入订单号" clearable style="width: 180px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="货主" prop="ownerId">
        <el-select v-model="queryParams.ownerId" placeholder="请输入货主" clearable filterable style="width: 180px">
          <el-option v-for="item in owners" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="仓库" prop="warehouseId">
        <el-select v-model="queryParams.warehouseId" placeholder="请输入仓库" clearable filterable style="width: 180px">
          <el-option v-for="item in warehouses" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="SKU" prop="skuList">
        <el-input v-model="queryParams.skuList" placeholder="请输入SKU" clearable style="width: 200px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="单据日期" prop="orderDate">
        <el-date-picker v-model="queryParams.orderDate" type="daterange" range-separator="至" start-placeholder="开始时间" end-placeholder="结束时间" value-format="YYYY-MM-DD" style="width: 240px" />
      </el-form-item>
      <el-form-item label="类型" prop="outType">
        <el-select v-model="queryParams.outType" placeholder="请输入类型" clearable style="width: 160px">
          <el-option v-for="item in outtypes" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="审核日期" prop="checkTime">
        <el-date-picker v-model="queryParams.checkTime" type="daterange" range-separator="至" start-placeholder="开始时间" end-placeholder="结束时间" value-format="YYYY-MM-DD" style="width: 240px" />
      </el-form-item>
      <el-form-item label="审核人" prop="checkUserName">
        <el-input v-model="queryParams.checkUserName" placeholder="请输入审核人" clearable style="width: 160px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="出库日期" prop="outTime">
        <el-date-picker v-model="queryParams.outTime" type="daterange" range-separator="至" start-placeholder="开始时间" end-placeholder="结束时间" value-format="YYYY-MM-DD" style="width: 240px" />
      </el-form-item>
      <el-form-item label="出库人" prop="outUserName">
        <el-input v-model="queryParams.outUserName" placeholder="请输入出库人" clearable style="width: 160px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="备注" prop="memo">
        <el-input v-model="queryParams.memo" placeholder="请输入备注" clearable style="width: 200px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" :loading="loading" @click="handleQuery">搜索</el-button>
        <el-button icon="Refresh" @click="resetQuery">清空</el-button>
      </el-form-item>
    </el-form>

    <el-card shadow="never" class="table-card">
      <template #header>
        <div class="table-toolbar">
          <div class="toolbar-left">
            <el-button type="primary" icon="Plus" :loading="dialogOpening === 'add'" @click="openAdd">
              新增
            </el-button>
            <el-button type="warning" icon="Edit" :disabled="selectedMasters.length !== 1" :loading="dialogOpening === 'edit'" @click="openEdit">
              编辑
            </el-button>
            <el-button type="info" icon="Document" :disabled="!currentMaster" @click="openDetail">
              详情
            </el-button>
            <el-button type="primary" icon="DArrowRight" :disabled="selectedMasters.length === 0" :loading="operating" @click="handleAudit">
              审核
            </el-button>
            <el-button type="danger" icon="Delete" :disabled="selectedMasters.length === 0" :loading="operating" @click="handleDelete">
              删除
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

      <!--
        这里没有再用 Element Plus 的“展开行”，而是把一张主单下面的 details 明细直接铺平成多行。
        这样页面看起来就像老系统报表：左侧主单字段合并，右侧 SKU/数量按明细逐行显示。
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
        <el-table-column prop="orderDate" label="日期" width="125" align="center">
          <template #default="{ row }">
            {{ formatDate(row.orderDate) }}
          </template>
        </el-table-column>
        <el-table-column prop="ownerId" label="货主" width="90" align="center">
          <template #default="{ row }">
            {{ getOwnerText(row) }}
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
            <span v-else>{{ row.detail?.sku || '' }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="qty" label="数量" width="90" align="right">
          <template #default="{ row }">
            <span :class="{ 'summary-cell': row.isSummary }">
              {{ row.isSummary ? row.qtyTotal : row.detail?.qty ?? '' }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="realOutDate" label="出库日期" width="130" align="center">
          <template #default="{ row }">
            <span v-if="!row.isSummary">
              {{ formatDate(row.detail?.realOutDate || row.outTime) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="outType" label="类型" width="110" align="center">
          <template #default="{ row }">
            {{ getOutTypeText(row) }}
          </template>
        </el-table-column>
        <el-table-column prop="checkUserName" label="审核人" width="110" align="center" />
        <el-table-column prop="outUserName" label="出库人" width="110" align="center" />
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

<script setup name="outbound">
import { computed, getCurrentInstance, markRaw, onMounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import codeAll from '@/api/code/code'
import { loadDictData } from '@/utils/dicthelper'
import { createApiModule } from '@/api/api-template'
import { useReloadOnActivated } from '@/utils/useReloadOnActivated'

// 当前页面访问后端接口的统一入口。
// createApiModule 会按 controller 名字拼出 GetList、GetModel、审核、删除等通用接口。
// 变量名沿用之前的 apiOutbound，不影响实际请求；真正决定访问哪个控制器的是 controller。
const apiOutbound = createApiModule({
  controller: 'OutBound',
})
// proxy 用来调用项目全局挂载的方法，比如 $modal.confirm、$modal.msgSuccess。
// 这些方法不是 Vue 标准 API，是项目封装在全局实例上的工具。
const { proxy } = getCurrentInstance()

// 仓库下拉字典，后端只返回 warehouseId 时，用它把编号翻译成仓库名称。
const warehouses = ref([])

// 货主下拉字典，列表查询和主表显示都共用这一份数据。
const owners = ref([])

// 出库类型字典，主表 outType 字段显示时用它转成中文名称。
const outtypes = ref([])

// 表格加载状态；查询、翻页、刷新时置为 true，避免用户误以为页面卡住。
const loading = ref(true)

// 首屏初始化要等仓库、货主、类型和列表都加载完，避免先闪出“暂无数据”。
const initialLoading = ref(true)

// 导出按钮加载状态；导出 xlsx 是异步加载依赖，单独控制按钮 loading。
const exporting = ref(false)

// 审核、删除、出库、取消审核这类批量操作共用的 loading，防止用户连续点击重复提交。
const operating = ref(false)

// 打开新增/编辑弹窗时的动态组件加载状态，给按钮一个即时 loading 反馈。
const dialogOpening = ref('')

// 是否显示查询条件区域，右上角放大镜按钮会切换这个值。
const showSearch = ref(true)

// 查询表单引用，清空按钮按 Rrx 写法直接重置当前页面表单。
const queryRef = ref(null)

// 后端分页参数，对应后端 GridPager。
// page/rows 是主单分页，不是 SKU 明细分页；一张主单有多条 SKU 时，前端铺平后实际显示行数会更多。
// filterRuleList 由当前页面按查询字段生成，后端根据字段名、操作符和输入值拼查询条件。
const queryParams = ref({
  page: 1,
  rows: 10,
  filterRuleList: [],
  sort: '',
  order: '',
  sysOrderNo: undefined,
  ownerId: undefined,
  warehouseId: undefined,
  skuList: undefined,
  orderDate: undefined,
  outType: undefined,
  checkTime: undefined,
  checkUserName: undefined,
  outTime: undefined,
  outUserName: undefined,
  memo: undefined,
})
const reloadCurrentPage = () => {
  // 出库单查询条件直接绑定在 queryParams 上，激活刷新走 handleQuery 才能重新生成 filterRuleList。
  handleQuery()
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

// 当前选中的主单。详情/编辑弹窗只使用第一张被选中的单据。
const currentMaster = computed(() => selectedMasters.value[0] || null)

// 批量接口只需要主单 id 数组，例如审核、删除、出库、取消审核。
const selectedIds = computed(() => selectedMasters.value.map(row => row.id).filter(Boolean))

// 合并单元格的主表字段。这里面的字段只在每张单的第一条明细行显示，其余明细行合并隐藏。
const mergedMasterProps = new Set([
  'displayIndex',
  'sysOrderNo',
  'orderDate',
  'ownerId',
  'warehouseId',
  'outType',
  'checkUserName',
  'outUserName',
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
        displayIndex: (queryParams.value.page - 1) * queryParams.value.rows + masterIndex + 1,
        rowKey: `${master.id || masterIndex}-summary`,
      },
    ]
  })
})

// 页面初始化时先加载字典，再加载列表；这样首屏仓库、类型能直接显示中文。
onMounted(async () => {
  initialLoading.value = true
  try {
    await loadDicts()
    await loadList()
  } finally {
    initialLoading.value = false
    markLoaded()
  }
})

// 加载仓库和出库类型字典。这里失败不阻断列表显示，只是对应字段会退回显示原始值。
const loadDicts = async () => {
  const [warehouseData, ownerData, outtypeData] = await Promise.all([
    loadDictData(codeAll.getCodeWarehouse, (data) =>
      data.map((item) => ({
        value: item.id,
        label: item.code,
      }))
    ).catch(() => []),
    loadDictData(codeAll.getEnableOwnerList, (data) =>
      data.map((item) => ({
        value: Number(item.id),
        label: item.code,
      }))
    ).catch(() => []),
    loadDictData(() => codeAll.getDicListByType('8'), (data) =>
      data.map((item) => ({
        value: item.value,
        label: item.name,
      }))
    ).catch(() => []),
  ])

  warehouses.value = warehouseData
  owners.value = ownerData
  outtypes.value = outtypeData
}

// 加载主单列表。新后端会直接带 details；保留旧接口兜底，避免前后端没同时发布时页面报错。
const loadList = async () => {
  loading.value = true
  selectedMasters.value = []

  try {
    const response = await apiOutbound.getList({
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
    console.error('加载已出库列表失败:', error)
    ElMessage.error('加载已出库列表失败')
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
    const response = await apiOutbound.getModelById(id)
    return response?.data?.details || []
  } catch (error) {
    console.error(`加载出库明细失败，单据ID：${id}`, error)
    return []
  }
}

// 出库单查询条件按 Rrx 页面写法在当前页面组装，避免子组件重建时丢失输入值。
const buildFilterRules = () => {
  const rules = []
  const addRule = (field, op, value) => {
    if (value === '' || value === null || value === undefined) {
      return
    }
    if (Array.isArray(value) && value.length === 0) {
      return
    }
    rules.push({ field, op, value })
  }

  addRule('sysOrderNo', 'contains', queryParams.value.sysOrderNo)
  addRule('ownerId', 'equal', queryParams.value.ownerId)
  addRule('warehouseId', 'equal', queryParams.value.warehouseId)
  addRule('skuList', 'contains', queryParams.value.skuList)
  // 日期范围继续使用后端 GridPager 约定的“开始至结束”格式。
  if (Array.isArray(queryParams.value.orderDate) && queryParams.value.orderDate.length === 2) {
    addRule('orderDate', 'between', `${queryParams.value.orderDate[0]}至${queryParams.value.orderDate[1]}`)
  }
  addRule('outType', 'equal', queryParams.value.outType)
  if (Array.isArray(queryParams.value.checkTime) && queryParams.value.checkTime.length === 2) {
    addRule('checkTime', 'between', `${queryParams.value.checkTime[0]}至${queryParams.value.checkTime[1]}`)
  }
  addRule('checkUserName', 'contains', queryParams.value.checkUserName)
  if (Array.isArray(queryParams.value.outTime) && queryParams.value.outTime.length === 2) {
    addRule('outTime', 'between', `${queryParams.value.outTime[0]}至${queryParams.value.outTime[1]}`)
  }
  addRule('outUserName', 'contains', queryParams.value.outUserName)
  addRule('memo', 'contains', queryParams.value.memo)
  return rules
}

// 搜索时只重置页码，不重置表单字段；这样切换标签回来仍能看到用户输入的查询条件。
const handleQuery = () => {
  queryParams.value.page = 1
  queryParams.value.filterRuleList = buildFilterRules()
  loadList()
}

// 清空查询条件后重新查第一页，写法和 Rrx 页面保持一致。
const resetQuery = () => {
  proxy.resetForm('queryRef')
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

// Element Plus 表格合并方法。主表字段合并，SKU/数量这些明细字段不合并。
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
  dialogOpening.value = 'add'
  try {
    const module = await import('./components/add.vue')
    detailDialog.component = markRaw(module.default || module)
    detailDialog.props = {
      title: '新增出库单',
      mode: 'add',
      show: true,
      formData: {},
    }
    detailDialog.visible = true
  } finally {
    dialogOpening.value = ''
  }
}

// 打开编辑弹窗。编辑必须只选一张主单，因为 edit.vue 需要明确的一条 formData。
const openEdit = async () => {
  if (selectedMasters.value.length !== 1) {
    ElMessage.warning('请选择一条数据')
    return
  }

  dialogOpening.value = 'edit'
  try {
    const module = await import('./components/edit.vue')
    detailDialog.component = markRaw(module.default || module)
    detailDialog.props = {
      title: `编辑出库单 - ${currentMaster.value.fph || currentMaster.value.id}`,
      mode: 'edit',
      show: true,
      formData: currentMaster.value,
    }
    detailDialog.visible = true
  } finally {
    dialogOpening.value = ''
  }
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
    title: `出库单详情 - ${currentMaster.value.fph || currentMaster.value.id}`,
    mode: 'detail',
    show: true,
    formData: currentMaster.value,
  }
  detailDialog.visible = true
}

// 批量操作的公共方法：先检查勾选，再弹确认框，然后调用传进来的后端接口。
// 这样审核、删除、出库、取消审核不用重复写同一套 loading/提示/刷新逻辑。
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

// 出库单页面的“审核”按钮，调用后端批量审核接口。
const handleAudit = async () => {
  await runBatchAction('是否确认审核通过？', () => apiOutbound.primaryByIds(selectedIds.value), '审核成功')
}

// 出库单页面的“删除”按钮，删除成功后重新加载当前查询结果。
const handleDelete = async () => {
  await runBatchAction('是否确认删除选中的出库单？', () => apiOutbound.delete(selectedIds.value), '删除成功')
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
// 导出当前查询页的铺平数据。主表字段只在第一条明细行写值，导出的 Excel 看起来更接近图2。
const handleExport = async () => {
  exporting.value = true

  try {
    const XLSX = await import('xlsx')
    const exportRows = flatRows.value.map((row) => ({
      编号: row.isFirstDetail ? row.displayIndex : '',
      订单号: row.isFirstDetail ? row.sysOrderNo || '' : '',
      日期: row.isFirstDetail ? formatDate(row.orderDate) : '',
      仓库: row.isFirstDetail ? getWarehouseText(row) : '',
      SKU: row.isSummary ? `合计:${row.detailCount}` : row.detail?.sku || '',
      数量: row.isSummary ? row.qtyTotal : row.detail?.qty ?? '',
      出库日期: row.isSummary ? '' : formatDate(row.detail?.realOutDate || row.outTime),
      类型: row.isFirstDetail ? getOutTypeText(row) : '',
      审核人: row.isFirstDetail ? row.checkUserName || '' : '',
      出库人: row.isFirstDetail ? row.outUserName || '' : '',
      状态: row.isFirstDetail ? row.status || '' : '',
      备注: row.isFirstDetail ? row.memo || '' : '',
    }))

    const worksheet = XLSX.utils.json_to_sheet(exportRows)
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, '已出库')
    XLSX.writeFile(workbook, `已出库_${new Date().toISOString().slice(0, 10)}.xlsx`)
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

// 货主显示优先使用后端返回文本；取不到时用 ownerId 到字典里翻译。
const getOwnerText = (row) => {
  return row.owner || getDictLabel(owners.value, row.ownerId)
}

// 出库类型显示优先使用后端给的名称，取不到再通过 outType 到字典里翻译。
const getOutTypeText = (row) => {
  return row.outTypeName || getDictLabel(outtypes.value, row.outType)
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
</style>
