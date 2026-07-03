<template>
  <div class="app-container loc-history-page">
    <el-form
      v-show="showSearch"
      ref="queryRef"
      :model="queryParams"
      :inline="true"
      label-width="70px"
      class="query-form"
    >
      <el-form-item label="仓库" prop="warehouseId">
        <el-select v-model="queryParams.warehouseId" clearable filterable placeholder="请选择仓库" style="width: 220px">
          <el-option
            v-for="item in warehouseList"
            :key="item.id"
            :label="item.code || item.name"
            :value="item.id"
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
      <el-form-item label="时间" prop="createDateTime">
        <el-date-picker
          v-model="queryParams.createDateTime"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          value-format="YYYY-MM-DD"
        />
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
      :data="logList"
      border
      stripe
      highlight-current-row
      @sort-change="handleSortChange"
    >
      <el-table-column label="序号" align="center" type="index" width="70" />
      <el-table-column label="仓库" align="center" prop="warehouseName" min-width="140" sortable="custom">
        <template #default="scope">
          {{ scope.row.warehouseName || getWarehouseName(scope.row.warehouseId) }}
        </template>
      </el-table-column>
      <el-table-column label="库位" align="center" prop="location" min-width="130" sortable="custom" />
      <el-table-column label="SKU" align="center" prop="sku" min-width="220" sortable="custom" />
      <el-table-column label="时间" align="center" prop="createDateTime" min-width="170" sortable="custom">
        <template #default="scope">
          {{ formatTime(scope.row.createDateTime) }}
        </template>
      </el-table-column>
      <el-table-column label="原数量" align="right" prop="oriQty" min-width="100" sortable="custom">
        <template #default="scope">
          {{ scope.row.oriQty ?? '' }}
        </template>
      </el-table-column>
      <el-table-column label="数量" align="right" prop="qty" min-width="90" sortable="custom" />
      <el-table-column label="备注" align="center" prop="memo" min-width="180" :show-overflow-tooltip="true" sortable="custom" />
      <el-table-column label="操作人" align="center" prop="createPerson" min-width="130" sortable="custom" />
    </el-table>

    <pagination
      v-show="total > 0"
      :total="total"
      v-model:page="queryParams.page"
      v-model:limit="queryParams.rows"
      :page-sizes="[10, 20, 50, 100, 500]"
      @pagination="getList"
    />
  </div>
</template>

<script setup name="LocInOutLog">
import dayjs from 'dayjs'
import { saveAs } from 'file-saver'
import codeAll from '@/api/code/code'
import Logs from '@/api/log/logs'

const { proxy } = getCurrentInstance()

const loading = ref(false)
const showSearch = ref(true)
const logList = ref([])
const warehouseList = ref([])
const total = ref(0)

const queryParams = ref({
  page: 1,
  rows: 20,
  sort: 'createDateTime',
  order: 'desc'
})

function formatTime(value) {
  return value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : ''
}

function getWarehouseName(warehouseId) {
  const item = warehouseList.value.find(x => x.id === warehouseId)
  return item ? (item.name || item.code) : ''
}

function buildFilterRules() {
  const rules = []

  // 仓库、库位、SKU 都直接过滤日志表字段；操作人名称由后端根据用户Id转换。
  if (queryParams.value.warehouseId) {
    rules.push({
      field: 'warehouseId',
      op: 'equal',
      value: String(queryParams.value.warehouseId)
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
  if (queryParams.value.createDateTime?.length) {
    rules.push({
      field: 'createDateTime',
      op: 'between',
      value: queryParams.value.createDateTime[0] + '至' + queryParams.value.createDateTime[1]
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

  Logs.getLocInOutList(params).then(res => {
    logList.value = res.data.rows || []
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
  handleQuery()
}

function handleSortChange({ prop, order }) {
  queryParams.value.sort = prop || 'createDateTime'
  queryParams.value.order = order === 'ascending' ? 'asc' : 'desc'
  getList()
}

function csvEscape(value) {
  const text = value === null || value === undefined ? '' : String(value)
  return `"${text.replace(/"/g, '""')}"`
}

function handleExport() {
  const headers = ['仓库', '库位', 'SKU', '时间', '原数量', '数量', '备注', '操作人']
  const rows = logList.value.map(row => [
    row.warehouseName || getWarehouseName(row.warehouseId),
    row.location,
    row.sku,
    formatTime(row.createDateTime),
    row.oriQty ?? '',
    row.qty,
    row.memo,
    row.createPerson
  ])
  const csv = [headers, ...rows].map(row => row.map(csvEscape).join(',')).join('\r\n')
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' })
  saveAs(blob, `库位历史_${dayjs().format('YYYYMMDDHHmmss')}.csv`)
}

function loadWarehouses() {
  codeAll.getCodeWarehouse().then(res => {
    warehouseList.value = res.data || []
  })
}

onMounted(() => {
  loadWarehouses()
  getList()
})
</script>

<style scoped>
.loc-history-page {
  min-width: 980px;
}

.query-form {
  margin-bottom: 8px;
}
</style>
