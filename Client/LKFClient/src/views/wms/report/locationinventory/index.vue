<template>
  <div class="app-container location-inventory-page">
    <el-form
      v-show="showSearch"
      ref="queryRef"
      :model="queryParams"
      :inline="true"
      label-width="80px"
      class="query-form"
    >
      <el-form-item label="库位类型" prop="locTypes">
        <el-select
          v-model="queryParams.locTypes"
          multiple
          collapse-tags
          collapse-tags-tooltip
          clearable
          placeholder="全部"
          style="width: 220px"
        >
          <el-option
            v-for="item in locTypeList"
            :key="item.value"
            :label="item.name"
            :value="Number(item.value)"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="库位" prop="location">
        <el-input
          v-model="queryParams.location"
          clearable
          placeholder="请输入库位"
          style="width: 220px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="SKU" prop="sku">
        <el-input
          v-model="queryParams.sku"
          clearable
          placeholder="请输入SKU"
          style="width: 240px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" clearable placeholder="全部" style="width: 140px">
          <el-option label="空库位" :value="0" />
          <el-option label="有库存" :value="1" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="handleQuery">查询</el-button>
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
        <el-button type="warning" icon="Download" @click="handleExport">导出Excel</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList" />
    </el-row>

    <el-table
      v-loading="loading"
      :data="tableData"
      border
      stripe
      highlight-current-row
      @sort-change="handleSortChange"
    >
      <el-table-column type="selection" width="45" align="center" />
      <el-table-column label="序号" type="index" width="70" align="center" />
      <el-table-column label="库位类型" prop="kwlx" min-width="110" sortable="custom">
        <template #default="scope">
          {{ scope.row.kwlx || getLocTypeName(scope.row.locType) }}
        </template>
      </el-table-column>
      <el-table-column label="库位" prop="location" min-width="130" sortable="custom" />
      <el-table-column label="SKU" prop="sku" min-width="220" sortable="custom" />
      <el-table-column label="仓库" prop="name" min-width="140" sortable="custom" />
      <el-table-column label="货主" prop="owner" min-width="100" sortable="custom" />
      <el-table-column label="创建日期" prop="inDate" min-width="120" sortable="custom">
        <template #default="scope">
          {{ formatDate(scope.row.inDate) }}
        </template>
      </el-table-column>
      <el-table-column label="数量" prop="totalQty" min-width="90" align="right" sortable="custom">
        <template #default="scope">
          {{ scope.row.totalQty || 0 }}
        </template>
      </el-table-column>
      <el-table-column label="锁定数量" prop="lockedTrueQty" min-width="110" align="right" sortable="custom">
        <template #default="scope">
          <el-button
            v-if="Number(scope.row.lockedTrueQty || 0) > 0"
            type="primary"
            link
            @click="openLockedSummary(scope.row)"
          >
            {{ scope.row.lockedTrueQty || 0 }}
          </el-button>
          <span v-else>0</span>
        </template>
      </el-table-column>
      <el-table-column label="可用数量" prop="lockedFalseQty" min-width="110" align="right" sortable="custom">
        <template #default="scope">
          {{ scope.row.lockedFalseQty || 0 }}
        </template>
      </el-table-column>
      <el-table-column label="状态" prop="status" min-width="90" align="center" sortable="custom">
        <template #default="scope">
          <el-tag v-if="scope.row.status === 1" type="success">有库存</el-tag>
          <el-tag v-else type="info">空库位</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="移库" width="90" align="center" fixed="right">
        <template #default="scope">
          <el-button
            type="primary"
            size="small"
            :disabled="scope.row.status !== 1"
            v-hasPermi="['locationinventory:Add']"
            @click="handleMove(scope.row)"
          >
            移库
          </el-button>
        </template>
      </el-table-column>
      <el-table-column label="盘库" width="90" align="center" fixed="right">
        <template #default="scope">
          <el-button
            type="warning"
            size="small"
            v-hasPermi="['locationinventory:Edit']"
            @click="handleStocktake(scope.row)"
          >
            盘库
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination
      v-show="total > 0"
      :total="total"
      v-model:page="queryParams.page"
      v-model:limit="queryParams.rows"
      @pagination="getList"
    />

    <el-dialog v-model="moveOpen" title="移库" width="520px" append-to-body>
      <el-form ref="moveFormRef" :model="moveForm" :rules="moveRules" label-width="90px">
        <el-form-item label="库位">
          <span class="readonly-text">{{ moveForm.location }}</span>
        </el-form-item>
        <el-form-item label="SKU">
          <span class="readonly-text">{{ moveForm.sku }}</span>
        </el-form-item>
        <el-form-item label="数量">
          <span class="readonly-text">{{ moveForm.totalQty }}</span>
        </el-form-item>
        <el-form-item label="锁定数量">
          <span class="readonly-text">{{ moveForm.lockedTrueQty }}</span>
        </el-form-item>
        <el-form-item label="新库位" prop="newLocation">
          <el-select
            v-model="moveForm.newLocation"
            clearable
            filterable
            remote
            reserve-keyword
            placeholder="请输入新库位"
            :loading="moveLocationLoading"
            :remote-method="searchMoveLocations"
            style="width: 280px"
          >
            <el-option
              v-for="item in moveLocationOptions"
              :key="item.location"
              :label="item.location"
              :value="item.location"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="数量" prop="qty">
          <el-input-number
            v-model="moveForm.qty"
            :min="1"
            controls-position="right"
            style="width: 180px"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="moveOpen = false">取消</el-button>
        <el-button type="primary" @click="submitMove">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="stocktakeOpen" title="盘库" width="520px" append-to-body>
      <el-form ref="stocktakeFormRef" :model="stocktakeForm" :rules="stocktakeRules" label-width="90px">
        <el-form-item label="货主">
          <span class="readonly-text">{{ stocktakeForm.owner }}</span>
        </el-form-item>
        <el-form-item label="库位">
          <span class="readonly-text">{{ stocktakeForm.location }}</span>
        </el-form-item>
        <el-form-item label="SKU">
          <span class="readonly-text">{{ stocktakeForm.sku }}</span>
        </el-form-item>
        <el-form-item label="数量">
          <span class="readonly-text">{{ stocktakeForm.totalQty }}</span>
        </el-form-item>
        <el-form-item label="锁定数量">
          <span class="readonly-text">{{ stocktakeForm.lockedTrueQty }}</span>
        </el-form-item>
        <el-form-item label="盘库数量" prop="qty">
          <el-input-number
            v-model="stocktakeForm.qty"
            :min="0"
            controls-position="right"
            style="width: 280px"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="stocktakeOpen = false">取消</el-button>
        <el-button type="primary" :loading="stocktakeSubmitLoading" @click="submitStocktake">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="lockedSummaryOpen" title="锁定数量" width="520px" append-to-body>
      <el-table v-loading="lockedSummaryLoading" :data="lockedSummaryRows" border>
        <el-table-column label="类型" prop="typeName" min-width="160" />
        <el-table-column label="数量" prop="qty" width="120" align="right">
          <template #default="scope">
            <el-button type="primary" link @click="openLockedDetails(scope.row)">
              {{ scope.row.qty || 0 }}
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>

    <el-dialog v-model="lockedDetailOpen" title="锁定明细" width="900px" append-to-body>
      <el-table v-loading="lockedDetailLoading" :data="lockedDetailRows" border>
        <el-table-column label="类型" prop="typeName" width="100" />
        <el-table-column label="单号" prop="sysOrderNo" min-width="190" />
        <el-table-column label="明细Id" prop="orderDetailId" width="90" align="center" />
        <el-table-column label="SKU" prop="sku" min-width="180" />
        <el-table-column label="库位" prop="location" width="120" />
        <el-table-column label="数量" prop="qty" width="90" align="right" />
        <el-table-column label="明细数量" prop="detailQty" width="100" align="right" />
        <el-table-column label="仓库" prop="warehouse" width="130" />
        <el-table-column label="货主" prop="owner" width="100" />
        <el-table-column label="单据日期" prop="orderDate" width="120">
          <template #default="scope">
            {{ formatDate(scope.row.orderDate) }}
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>
  </div>
</template>

<script setup name="LocationInventory">
import dayjs from 'dayjs'
import { saveAs } from 'file-saver'
import codeAll from '@/api/code/code'
import locationInventoryApi from '@/api/wms/locationinventory'
import { useReloadOnActivated } from '@/utils/useReloadOnActivated'

const { proxy } = getCurrentInstance()

const loading = ref(false)
const showSearch = ref(true)
const tableData = ref([])
const total = ref(0)
const locTypeList = ref([])
const moveOpen = ref(false)
const moveFormRef = ref()
const moveLocationLoading = ref(false)
const moveLocationOptions = ref([])
const stocktakeOpen = ref(false)
const stocktakeFormRef = ref()
const stocktakeSubmitLoading = ref(false)
const lockedSummaryOpen = ref(false)
const lockedSummaryLoading = ref(false)
const lockedSummaryRows = ref([])
const lockedDetailOpen = ref(false)
const lockedDetailLoading = ref(false)
const lockedDetailRows = ref([])
const lockedQueryRow = ref(null)
const moveForm = ref({
  warehouseId: null,
  warehouseName: '',
  owner: '',
  sku: '',
  location: '',
  inDate: '',
  totalQty: 0,
  lockedTrueQty: 0,
  lockedFalseQty: 0,
  newLocation: '',
  qty: null
})
const stocktakeForm = ref({
  warehouseId: null,
  warehouseName: '',
  owner: '',
  sku: '',
  location: '',
  inDate: '',
  totalQty: 0,
  lockedTrueQty: 0,
  lockedFalseQty: 0,
  qty: null
})

const queryParams = ref({
  page: 1,
  rows: 20,
  sort: 'location',
  order: 'asc',
  locTypes: []
})
const reloadCurrentPage = () => {
  // 库位中心的查询字段直接绑定在 queryParams 上，切回顶部标签时保留条件重新查询。
  handleQuery()
}
const { markLoaded } = useReloadOnActivated(reloadCurrentPage)

const moveMaxQty = computed(() => Number(moveForm.value.lockedFalseQty || 0))
const stocktakeMinQty = computed(() => Number(stocktakeForm.value.totalQty || 0) - Number(stocktakeForm.value.lockedTrueQty || 0))
const moveRules = {
  newLocation: [{ required: true, message: '请选择新库位', trigger: 'change' }],
  qty: [
    { required: true, message: '请输入数量', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value === null || value === undefined || value === '') {
          callback(new Error('请输入数量'))
          return
        }
        if (Number(value) <= 0) {
          callback(new Error('数量必须大于0'))
          return
        }
        if (Number(value) > moveMaxQty.value) {
          callback(new Error('移库数量不能大于总数量减锁定数量'))
          return
        }
        callback()
      },
      trigger: 'change'
    }
  ]
}
const stocktakeRules = {
  qty: [
    { required: true, message: '请输入盘库数量', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value === null || value === undefined || value === '') {
          callback(new Error('请输入盘库数量'))
          return
        }
        if (Number(value) < stocktakeMinQty.value) {
          callback(new Error('盘库数量不能小于总数量减锁定数量'))
          return
        }
        callback()
      },
      trigger: 'change'
    }
  ]
}

function formatDate(value) {
  return value ? dayjs(value).format('YYYY-MM-DD') : ''
}

function getLocTypeName(locType) {
  const item = locTypeList.value.find(x => String(x.value) === String(locType))
  return item ? item.name : ''
}

function buildFilterRules() {
  const rules = []

  // 后端视图字段是 LocType，LinqHelper 支持大小写忽略，这里按前端常用 camelCase 传递。
  if (queryParams.value.locTypes?.length) {
    rules.push({
      field: 'locType',
      op: 'include',
      value: queryParams.value.locTypes.join(',')
    })
  }
  if (queryParams.value.location) {
    rules.push({
      field: 'location',
      op: 'contains',
      value: queryParams.value.location
    })
  }
  if (queryParams.value.sku) {
    rules.push({
      field: 'sku',
      op: 'contains',
      value: queryParams.value.sku
    })
  }
  if (queryParams.value.status !== undefined && queryParams.value.status !== null && queryParams.value.status !== '') {
    rules.push({
      field: 'status',
      op: 'equal',
      value: String(queryParams.value.status)
    })
  }

  return rules
}

function getList() {
  loading.value = true
  const params = {
    page: queryParams.value.page,
    rows: queryParams.value.rows,
    sort: queryParams.value.sort,
    order: queryParams.value.order,
    filterRuleList: buildFilterRules()
  }

  return locationInventoryApi.getList(params).then(res => {
    tableData.value = res.data.rows || []
    total.value = res.data.total || 0
  }).finally(() => {
    loading.value = false
  })
}

function handleQuery() {
  queryParams.value.page = 1
  getList()
}

function resetQuery() {
  proxy.resetForm('queryRef')
  queryParams.value.status = ''
  handleQuery()
}

function handleSortChange({ prop, order }) {
  queryParams.value.sort = prop || 'location'
  queryParams.value.order = order === 'descending' ? 'desc' : 'asc'
  getList()
}

function csvEscape(value) {
  const text = value === null || value === undefined ? '' : String(value)
  return `"${text.replace(/"/g, '""')}"`
}

function handleExport() {
  const headers = ['库位类型', '库位', 'SKU', '仓库', '货主', '创建日期', '数量', '锁定数量', '可用数量', '状态']
  const rows = tableData.value.map(row => [
    row.kwlx || getLocTypeName(row.locType),
    row.location,
    row.sku,
    row.name,
    row.owner,
    formatDate(row.inDate),
    row.totalQty || 0,
    row.lockedTrueQty || 0,
    row.lockedFalseQty || 0,
    row.status === 1 ? '有库存' : '空库位'
  ])
  const csv = [headers, ...rows].map(row => row.map(csvEscape).join(',')).join('\r\n')
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' })
  saveAs(blob, `库位中心_${dayjs().format('YYYYMMDDHHmmss')}.csv`)
}

function handleMove(row) {
  // 视图Id只是行号，移库时用仓库、SKU、库位、货主、入库日期等业务字段定位库存明细。
  const movableQty = Number(row.lockedFalseQty || 0)
  if (!row.sku || movableQty <= 0) {
    proxy.$modal.msgWarning('当前行没有可移库数量')
    return
  }

  moveForm.value = {
    warehouseId: row.warehouseId,
    warehouseName: row.name,
    owner: row.owner,
    sku: row.sku,
    location: row.location,
    inDate: row.inDate,
    totalQty: Number(row.totalQty || 0),
    lockedTrueQty: Number(row.lockedTrueQty || 0),
    lockedFalseQty: movableQty,
    newLocation: '',
    qty: null
  }
  moveLocationOptions.value = row.location ? [{ location: row.location }] : []
  moveOpen.value = true
}

function handleStocktake(row) {
  // 盘库入口先保留当前行数据，后续接盘库接口时直接使用。
  if (!row.sku) {
    proxy.$modal.msgWarning('空库位不能盘库')
    return
  }

  stocktakeForm.value = {
    warehouseId: row.warehouseId,
    warehouseName: row.name,
    owner: row.owner,
    sku: row.sku,
    location: row.location,
    inDate: row.inDate,
    totalQty: Number(row.totalQty || 0),
    lockedTrueQty: Number(row.lockedTrueQty || 0),
    lockedFalseQty: Number(row.lockedFalseQty || 0),
    qty: null
  }
  stocktakeOpen.value = true
}

function buildLockedQuery(row, outType) {
  return {
    warehouseId: row.warehouseId,
    owner: row.owner,
    sku: row.sku,
    location: row.location,
    inDate: row.inDate,
    outType
  }
}

function openLockedSummary(row) {
  if (!row.sku || Number(row.lockedTrueQty || 0) <= 0) {
    return
  }

  lockedQueryRow.value = row
  lockedSummaryRows.value = []
  lockedSummaryOpen.value = true
  lockedSummaryLoading.value = true
  // 锁定来源由 WMS_InventoryDetail.OutType 区分，一级弹窗只按来源类型聚合数量。
  locationInventoryApi.getLockedSummary(buildLockedQuery(row)).then(res => {
    lockedSummaryRows.value = res.data || []
  }).finally(() => {
    lockedSummaryLoading.value = false
  })
}

function openLockedDetails(summaryRow) {
  if (!lockedQueryRow.value) {
    return
  }

  lockedDetailRows.value = []
  lockedDetailOpen.value = true
  lockedDetailLoading.value = true
  // 二级弹窗继续带上来源类型，后端按 OutId/OutDetailId 聚合到具体业务明细。
  locationInventoryApi.getLockedDetails(buildLockedQuery(lockedQueryRow.value, summaryRow.outType)).then(res => {
    lockedDetailRows.value = res.data || []
  }).finally(() => {
    lockedDetailLoading.value = false
  })
}

function searchMoveLocations(query) {
  if (!query) {
    moveLocationOptions.value = []
    return
  }

  moveLocationLoading.value = true
  codeAll.getCodeLocationList(query, moveForm.value.warehouseId, 30).then(res => {
    moveLocationOptions.value = res.data || []
  }).finally(() => {
    moveLocationLoading.value = false
  })
}

function submitMove() {
  moveFormRef.value?.validate(valid => {
    if (!valid) {
      return
    }
    if (moveForm.value.newLocation === moveForm.value.location) {
      proxy.$modal.msgWarning('新库位不能和原库位一致')
      return
    }
    if (Number(moveForm.value.qty || 0) > moveMaxQty.value) {
      proxy.$modal.msgWarning('移库数量不能大于可用数量')
      return
    }

    // 后端保存时传这些字段，不传视图Id：warehouseId、sku、location、owner、inDate、newLocation、qty。
    locationInventoryApi.move(moveForm.value).then(res => {
      proxy.$modal.msgSuccess(res.msg || '移库成功')
      moveOpen.value = false
      getList()
    })
  })
}

function submitStocktake() {
  stocktakeFormRef.value?.validate(valid => {
    if (!valid) {
      return
    }

    stocktakeSubmitLoading.value = true
    // 视图Id只是页面序号，后端会按这些业务字段重新查当前库位库存并生成已审核盘库单。
    locationInventoryApi.stocktake(stocktakeForm.value).then(res => {
      proxy.$modal.msgSuccess(res.msg || '盘库单生成成功')
      stocktakeOpen.value = false
      getList()
    }).finally(() => {
      stocktakeSubmitLoading.value = false
    })
  })
}

function loadLocTypes() {
  codeAll.getDicListByType(16).then(res => {
    locTypeList.value = res.data || []
  })
}

onMounted(async () => {
  loadLocTypes()
  try {
    await getList()
  } finally {
    markLoaded()
  }
})
</script>

<style scoped>
.location-inventory-page {
  min-width: 980px;
}

.query-form {
  margin-bottom: 8px;
}

.readonly-text {
  color: #005bb5;
  font-weight: 600;
}
</style>
