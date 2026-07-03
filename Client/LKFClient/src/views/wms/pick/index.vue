<template>
  <div class="app-container pick-page" v-loading="initialLoading" element-loading-text="加载拣货单数据中...">
    <el-form v-show="showSearch" :model="query" inline label-width="90px" class="query-form">
      <el-form-item label="拣货单号">
        <el-input v-model="query.pickNo" clearable placeholder="请输入拣货单号" style="width: 220px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="订单类型">
        <el-input v-model="query.orderType" clearable placeholder="请输入订单类型" style="width: 160px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="渠道">
        <el-input v-model="query.channel" clearable placeholder="请输入渠道" style="width: 160px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" :loading="loading" @click="handleQuery">查询</el-button>
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-card shadow="never" class="table-card">
      <template #header>
        <div class="toolbar">
          <div>
            <el-button type="info" icon="Document" :disabled="actionLoading || selectedRows.length !== 1" @click="openDetail" v-hasPermi="['wmspick:Details']">详情</el-button>
            <el-button type="warning" icon="DocumentCopy" :loading="printing" :disabled="actionLoading || selectedRows.length !== 1" @click="handlePdfPrint" v-hasPermi="['wmspick:Print']">打印拣货单</el-button>
            <el-button type="danger" icon="Delete" :loading="deleting" :disabled="actionLoading || selectedRows.length === 0" @click="handleDeletePick" v-hasPermi="['wmspick:Delete']">删除拣货单</el-button>
          </div>
          <div>
            <el-button circle icon="Search" @click="showSearch = !showSearch" />
            <el-button circle icon="Refresh" :loading="loading" @click="getList" />
          </div>
        </div>
      </template>

      <el-table v-loading="loading" :data="rows" border stripe @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="45" align="center" />
        <el-table-column label="序号" type="index" width="70" align="center" />
        <el-table-column prop="pickNo" label="拣货单号" min-width="180" />
        <el-table-column prop="channel" label="渠道" width="120" />
        <el-table-column prop="orderType" label="订单类型" width="120" />
        <el-table-column prop="warehouse" label="仓库" min-width="130" />
        <el-table-column prop="createDateTime" label="生成时间" min-width="170">
          <template #default="{ row }">{{ formatDateTime(row.createDateTime) }}</template>
        </el-table-column>
        <el-table-column prop="unPrintedQty" label="未打印数量" width="120" align="right" />
        <el-table-column prop="printedQty" label="已打印数量" width="120" align="right" />
        <el-table-column prop="totalQty" label="合计数" width="100" align="right" />
      </el-table>

      <pagination
        v-show="total > 0"
        v-model:page="queryParams.page"
        v-model:limit="queryParams.rows"
        :total="total"
        @pagination="getList"
      />
    </el-card>

    <el-dialog v-model="generateDialog.visible" title="生成拣货单" width="90vw" append-to-body :close-on-click-modal="false">
      <div v-loading="generateDialog.loading" element-loading-text="加载待生成数据中...">
        <el-alert
          v-if="generateOrders.length"
          type="info"
          :closable="false"
          show-icon
          title="请确认下方打托单和明细，点击生成后会直接锁定库存明细。"
          class="mb8"
        />
        <el-table :data="generateFlatRows" border :span-method="generateSpanMethod">
          <el-table-column label="系统单号" prop="sysOrderNo" min-width="210" />
          <el-table-column label="FBAID" prop="fbaid" min-width="150">
            <template #default="{ row }">{{ row.fbaid || row.fBAID }}</template>
          </el-table-column>
          <el-table-column label="仓库" prop="warehouse" min-width="130" />
          <el-table-column label="SKU" min-width="220">
            <template #default="{ row }">{{ row.detail?.sku || row.detail?.sKU || '' }}</template>
          </el-table-column>
          <el-table-column label="PCS" min-width="100" align="right">
            <template #default="{ row }">{{ row.detail?.totalPCS || 0 }}</template>
          </el-table-column>
        </el-table>
      </div>
      <template #footer>
        <el-button @click="generateDialog.visible = false">取消</el-button>
        <el-button type="primary" :loading="generateDialog.saving" :disabled="!generateOrders.length" @click="confirmGenerate">生成拣货单</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="detailDialog.visible" :title="detailTitle" width="85vw" append-to-body>
      <el-table v-loading="detailDialog.loading" :data="detailRows" border>
        <el-table-column prop="sysOrderNo" label="系统单号" min-width="210" />
        <el-table-column prop="fbaid" label="FBAID" min-width="150">
          <template #default="{ row }">{{ row.fbaid || row.fBAID }}</template>
        </el-table-column>
        <el-table-column prop="sku" label="SKU" min-width="220">
          <template #default="{ row }">{{ row.sku || row.sKU }}</template>
        </el-table-column>
        <el-table-column prop="qty" label="数量" width="100" align="right" />
        <el-table-column prop="location" label="库位" min-width="180" />
        <el-table-column prop="status" label="打印状态" width="110" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === 0 ? 'warning' : 'success'">{{ row.status === 0 ? '未打印' : '已打印' }}</el-tag>
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>
  </div>
</template>

<script setup name="WmsPick">
import { computed, getCurrentInstance, onMounted, reactive, ref } from 'vue'
import { useRoute } from 'vue-router'
import pickApi from '@/api/wms/pick'
import { useReloadOnActivated } from '@/utils/useReloadOnActivated'

const { proxy } = getCurrentInstance()
const route = useRoute()

const initialLoading = ref(false)
const loading = ref(false)
// printing 控制 RDLC 打印按钮，避免 PDF 生成较慢时用户重复点击。
const printing = ref(false)
// deleting 控制删除拣货单按钮，删除会释放库存占用，不能重复提交。
const deleting = ref(false)
// actionLoading 表示当前已有打印或删除动作在执行，避免用户在 PDF 生成期间继续删除同一张拣货单。
const actionLoading = computed(() => printing.value || deleting.value)
const showSearch = ref(true)
const selectedRows = ref([])
const rows = ref([])
const total = ref(0)
const query = reactive({ pickNo: '', orderType: '', channel: '' })
const queryParams = reactive({ page: 1, rows: 20, sort: '', order: '', filterRuleList: [] })
const reloadCurrentPage = () => {
  // 拣货单查询条件保存在 query 对象里，激活刷新时走 handleQuery 重新组装 filterRuleList。
  handleQuery()
}
const { markLoaded } = useReloadOnActivated(reloadCurrentPage)

// generateIds 保存从仓库打托页带过来的 LTL 主单 Id，生成成功后清空，避免重复提交。
const generateIds = ref([])
const generateOrders = ref([])
const generateDialog = reactive({ visible: false, loading: false, saving: false })
const detailDialog = reactive({ visible: false, loading: false, row: null })
const detailRows = ref([])

const detailTitle = computed(() => detailDialog.row ? `拣货单详情 - ${detailDialog.row.pickNo}` : '拣货单详情')

const generateFlatRows = computed(() => {
  const result = []
  generateOrders.value.forEach(order => {
    const details = order.details?.length ? order.details : [null]
    details.forEach((detail, index) => {
      result.push({
        ...order,
        detail,
        rowSpan: details.length,
        isFirstDetail: index === 0
      })
    })
  })
  return result
})

function buildPager() {
  const filterRuleList = []
  if (query.pickNo) filterRuleList.push({ field: 'pickNo', op: 'contains', value: query.pickNo })
  if (query.orderType) filterRuleList.push({ field: 'orderType', op: 'contains', value: query.orderType })
  if (query.channel) filterRuleList.push({ field: 'channel', op: 'contains', value: query.channel })
  return { ...queryParams, filterRuleList }
}

async function getList() {
  loading.value = true
  try {
    const res = await pickApi.getList(buildPager())
    rows.value = res.data?.rows || []
    total.value = res.data?.total || 0
  } finally {
    loading.value = false
  }
}

function handleQuery() {
  queryParams.page = 1
  getList()
}

function resetQuery() {
  query.pickNo = ''
  query.orderType = ''
  query.channel = ''
  handleQuery()
}

function handleSelectionChange(selection) {
  selectedRows.value = selection
}

async function openGenerateDialog(ids) {
  if (!ids.length) return
  generateIds.value = ids
  generateDialog.visible = true
  generateDialog.loading = true
  try {
    const res = await pickApi.getLtlGenerateInfo(ids)
    if (res.status === 'ok') {
      generateOrders.value = res.data || []
    } else {
      generateOrders.value = []
      proxy.$modal.msgError(res.msg || '加载待生成数据失败')
    }
  } finally {
    generateDialog.loading = false
  }
}

async function confirmGenerate() {
  await proxy.$modal.confirm('确定生成拣货单并锁定库存明细吗？')
  generateDialog.saving = true
  try {
    const res = await pickApi.generateLtlPick(generateIds.value)
    if (res.status === 'ok') {
      proxy.$modal.msgSuccess(`生成拣货单成功：${res.data}`)
      generateDialog.visible = false
      generateIds.value = []
      await getList()
    } else {
      proxy.$modal.msgError(res.msg || '生成拣货单失败')
    }
  } finally {
    generateDialog.saving = false
  }
}

async function openDetail() {
  const row = selectedRows.value[0]
  if (!row) return
  detailDialog.visible = true
  detailDialog.loading = true
  detailDialog.row = row
  try {
    const res = await pickApi.getModelById(row.id)
    detailRows.value = res.data?.details || []
  } finally {
    detailDialog.loading = false
  }
}

async function handlePdfPrint() {
  const row = selectedRows.value[0]
  if (!row) return
  printing.value = true
  try {
    const blob = await pickApi.exportPdf(row.id)
    const url = URL.createObjectURL(new Blob([blob], { type: 'application/pdf' }))
    window.open(url, '_blank')
    // PDF 预览页需要继续使用 blob 地址，过早释放会导致浏览器保存/下载失败。
  } finally {
    printing.value = false
  }
}

async function handleDeletePick() {
  const ids = selectedRows.value.map(p => p.id)
  if (!ids.length) return
  await proxy.$modal.confirm('确定删除选中的拣货单并释放对应库存锁定吗？')
  deleting.value = true
  try {
    // 删除拣货单会同步清理库存明细锁定和 LTL 打托单上的拣货单号，后端会在事务里统一处理。
    const res = await pickApi.deletePick(ids)
    if (res.status === 'ok') {
      proxy.$modal.msgSuccess('删除拣货单成功')
      selectedRows.value = []
      await getList()
    } else {
      proxy.$modal.msgError(res.msg || '删除拣货单失败')
    }
  } finally {
    deleting.value = false
  }
}

function generateSpanMethod({ columnIndex, row }) {
  if (columnIndex <= 2) {
    return row.isFirstDetail ? { rowspan: row.rowSpan, colspan: 1 } : { rowspan: 0, colspan: 0 }
  }
  return { rowspan: 1, colspan: 1 }
}

function formatDateTime(value) {
  if (!value) return ''
  return String(value).replace('T', ' ').slice(0, 19)
}

onMounted(async () => {
  initialLoading.value = true
  try {
    await getList()
    const ids = String(route.query.ids || '')
      .split(',')
      .map(p => Number(p))
      .filter(p => p > 0)
    if (ids.length) {
      await openGenerateDialog(ids)
    }
  } finally {
    initialLoading.value = false
    markLoaded()
  }
})
</script>

<style scoped>
.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.mb8 {
  margin-bottom: 8px;
}
</style>
