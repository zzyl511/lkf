<template>
  <div class="app-container ltl-record-page">
    <el-form ref="queryRef" :model="queryParams" :inline="true" label-width="70px">
      <el-form-item label="FBAID" prop="fbaid">
        <el-input
          v-model="queryParams.fbaid"
          clearable
          placeholder="请输入FBAID"
          style="width: 360px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="handleQuery">查询</el-button>
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
        <el-button type="success" icon="Download" @click="handleExport">导出Excel</el-button>
      </el-form-item>
    </el-form>

    <el-table
      v-loading="loading"
      :data="recordList"
      border
      stripe
      highlight-current-row
      @sort-change="handleSortChange"
    >
      <el-table-column label="序号" align="center" type="index" width="70" />
      <el-table-column label="系统单号" align="center" prop="sysOrderNo" min-width="220" sortable="custom" />
      <el-table-column label="FBAID" align="center" prop="fbaid" min-width="180" sortable="custom" />
      <el-table-column label="操作" align="center" prop="action" min-width="220" sortable="custom" />
      <el-table-column label="操作人" align="center" prop="trueName" min-width="140" sortable="custom" />
      <el-table-column label="操作时间" align="center" prop="createDateTime" min-width="180" sortable="custom">
        <template #default="scope">
          {{ formatTime(scope.row.createDateTime) }}
        </template>
      </el-table-column>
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

<script setup name="LtlRecordLog">
import { getCurrentInstance, onMounted, ref } from 'vue'
import dayjs from 'dayjs'
import { saveAs } from 'file-saver'
import Logs from '@/api/log/logs'

const { proxy } = getCurrentInstance()

const loading = ref(false)
const recordList = ref([])
const total = ref(0)

const queryParams = ref({
  page: 1,
  rows: 20,
  sort: 'createDateTime',
  order: 'desc',
  fbaid: ''
})

function formatTime(value) {
  return value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : ''
}

function getList() {
  loading.value = true
  const params = {
    page: queryParams.value.page,
    rows: queryParams.value.rows,
    sort: queryParams.value.sort,
    order: queryParams.value.order,
    fbaid: queryParams.value.fbaid
  }

  Logs.getLtlRecordList(params).then(res => {
    recordList.value = res.data.rows || []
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
  // 这里导出当前查询页，和日志中心现有轻量导出方式保持一致。
  const headers = ['系统单号', 'FBAID', '操作', '操作人', '操作时间']
  const rows = recordList.value.map(row => [
    row.sysOrderNo,
    row.fbaid,
    row.action,
    row.trueName,
    formatTime(row.createDateTime)
  ])
  const csv = [headers, ...rows].map(row => row.map(csvEscape).join(',')).join('\r\n')
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' })
  saveAs(blob, `打托查询_${dayjs().format('YYYYMMDDHHmmss')}.csv`)
}

onMounted(() => {
  getList()
})
</script>

<style scoped>
.ltl-record-page {
  min-width: 980px;
}
</style>
