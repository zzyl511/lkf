<template>
  <div class="transshipment-pallet-page" v-loading="initialLoading" element-loading-text="加载中...">
    <div class="query-bar">
      <el-form v-show="showSearch" :inline="true" :model="queryParams" label-width="78px">
        <el-form-item label="系统单号">
          <el-input v-model="queryParams.sysOrderNo" placeholder="请输入系统单号" clearable @keyup.enter="handleQuery" />
        </el-form-item>
        <el-form-item label="FBAID">
          <el-input v-model="queryParams.fbaid" placeholder="请输入FBAID" clearable @keyup.enter="handleQuery" />
        </el-form-item>
        <el-form-item label="货主">
          <el-select v-model="queryParams.ownerId" placeholder="请选择货主" filterable clearable class="query-select">
            <el-option v-for="item in owners" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="仓库">
          <el-select v-model="queryParams.warehouseId" placeholder="请选择仓库" filterable clearable class="query-select">
            <el-option v-for="item in warehouses" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="SKU">
          <el-input v-model="queryParams.sku" placeholder="请输入SKU" clearable @keyup.enter="handleQuery" />
        </el-form-item>
        <el-form-item label="运输方式">
          <el-select v-model="queryParams.transport" placeholder="请选择运输方式" filterable clearable class="query-select">
            <el-option v-for="item in transportTypes" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="是否打托">
          <el-select v-model="queryParams.way" placeholder="请选择是否打托" clearable class="query-select">
            <el-option v-for="item in wayTypes" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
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
            <el-button v-if="showEdit" type="warning" icon="Edit" :disabled="selectedRows.length !== 1" @click="openEdit" v-hasPermi="[perm('Edit')]">编辑</el-button>
            <el-button type="info" icon="Document" :disabled="selectedRows.length !== 1" @click="openDetail" v-hasPermi="[perm('Details')]">详情</el-button>
            <el-button v-if="showPrimary" type="primary" icon="DArrowRight" :disabled="selectedRows.length === 0" :loading="operating" @click="handlePrimary" v-hasPermi="[perm('Primary')]">{{ primaryText }}</el-button>
            <el-button v-if="showUnPrimary" type="danger" icon="DArrowLeft" :disabled="selectedRows.length === 0" :loading="operating" @click="handleUnPrimary" v-hasPermi="[perm('UnPrimary')]">{{ returnText }}</el-button>
            <el-button v-if="showDelete" type="danger" icon="Delete" :disabled="selectedRows.length === 0" :loading="operating" @click="handleDelete" v-hasPermi="[perm('Delete')]">删除</el-button>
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
        <el-table-column type="selection" width="45" align="center" :selectable="row => row.isFirstDetail" />
        <el-table-column prop="displayIndex" label="序号" width="60" align="center" />
        <el-table-column prop="sysOrderNo" label="系统单号" width="220" align="center" />
        <el-table-column prop="orderDate" label="单据日期" width="120" align="center">
          <template #default="{ row }">{{ row.isFirstDetail ? formatDate(row.orderDate) : '' }}</template>
        </el-table-column>
        <el-table-column prop="fbaid" label="FBAID" width="150" align="center" />
        <el-table-column prop="owner" label="货主" width="100" align="center" />
        <el-table-column prop="warehouse" label="仓库" width="120" align="center">
          <template #default="{ row }">{{ row.warehouse || getDictLabel(warehouses, row.warehouseId) }}</template>
        </el-table-column>
        <el-table-column prop="transport" label="运输方式" width="130" align="center">
          <template #default="{ row }">{{ row.isFirstDetail ? getDictLabel(transportTypes, row.transport) : '' }}</template>
        </el-table-column>
        <el-table-column prop="way" label="是否打托" width="95" align="center">
          <template #default="{ row }">{{ row.isFirstDetail ? getDictLabel(wayTypes, row.way) : '' }}</template>
        </el-table-column>
        <el-table-column v-if="hasAttachmentColumn" prop="file" label="附件" width="150" align="center">
          <template #default="{ row }">
            <template v-if="row.isFirstDetail">
              <el-button
                v-for="item in fileTypes"
                :key="item.type"
                size="small"
                link
                :type="getFilePath(row, item.type) ? 'success' : 'primary'"
                @click="openUpload(row, item.type)"
              >
                {{ item.label }}:{{ getFilePath(row, item.type) ? '上传记录' : '无' }}
              </el-button>
            </template>
          </template>
        </el-table-column>
        <el-table-column prop="sku" label="SKU" min-width="180">
          <template #default="{ row }">
            <span v-if="row.isSummary" class="summary-cell">合计:{{ row.detailCount }}</span>
            <span v-else>{{ row.detail?.sku || '' }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="containerNo" label="箱号" width="140" align="center">
          <template #default="{ row }">{{ row.isSummary ? '' : row.detail?.containerNo }}</template>
        </el-table-column>
        <el-table-column prop="packageType" label="包装类型" width="110" align="center">
          <template #default="{ row }">{{ row.isSummary ? '' : row.detail?.packageType }}</template>
        </el-table-column>
        <el-table-column prop="boxVolume" label="单箱体积" width="100" align="right">
          <template #default="{ row }">{{ row.isSummary ? '' : row.detail?.boxVolume }}</template>
        </el-table-column>
        <el-table-column prop="boxWeight" label="单箱重量" width="100" align="right">
          <template #default="{ row }">{{ row.isSummary ? '' : row.detail?.boxWeight }}</template>
        </el-table-column>
        <el-table-column prop="qty" label="数量" width="90" align="right">
          <template #default="{ row }">
            <span :class="{ 'summary-cell': row.isSummary }">{{ row.isSummary ? row.qtyTotal : row.detail?.qty }}</span>
          </template>
        </el-table-column>
        <el-table-column v-if="showPalletQtyColumns" prop="palletQty" label="托数" width="90" align="center">
          <template #default="{ row }">
            <el-button v-if="row.isFirstDetail" link type="primary" @click="openPalletQtyDialog(row)" v-hasPermi="[perm('Primary')]">
              {{ row.palletQty ?? 0 }}
            </el-button>
          </template>
        </el-table-column>
        <el-table-column v-if="showPalletQtyColumns" prop="outPalletQty" label="已出托数" width="100" align="center">
          <template #default="{ row }">
            <el-button v-if="row.isFirstDetail" link type="primary" @click="openOutPalletQtyDialog(row)" v-hasPermi="[perm('Primary')]">
              {{ row.outPalletQty ?? 0 }}
            </el-button>
          </template>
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

    <el-dialog v-model="detailDialog.visible" title="转运打托详情" width="80%" append-to-body>
      <el-descriptions :column="3" border>
        <el-descriptions-item label="系统单号">{{ detailForm.sysOrderNo }}</el-descriptions-item>
        <el-descriptions-item label="单据日期">{{ formatDate(detailForm.orderDate) }}</el-descriptions-item>
        <el-descriptions-item label="FBAID">{{ detailForm.fbaid }}</el-descriptions-item>
        <el-descriptions-item label="仓库">{{ detailForm.warehouse || getDictLabel(warehouses, detailForm.warehouseId) }}</el-descriptions-item>
        <el-descriptions-item label="货主">{{ detailForm.owner }}</el-descriptions-item>
        <el-descriptions-item label="运输方式">{{ getDictLabel(transportTypes, detailForm.transport) }}</el-descriptions-item>
        <el-descriptions-item label="备注">{{ detailForm.memo }}</el-descriptions-item>
      </el-descriptions>
      <el-table :data="detailForm.details || []" border class="detail-table">
        <el-table-column prop="sku" label="SKU" min-width="180" />
        <el-table-column prop="containerNo" label="箱号" width="140" />
        <el-table-column prop="packageType" label="包装类型" width="110" />
        <el-table-column prop="boxVolume" label="单箱体积" width="100" align="right" />
        <el-table-column prop="boxWeight" label="单箱重量" width="100" align="right" />
        <el-table-column prop="qty" label="数量" width="90" align="right" />
        <el-table-column prop="packingWay" label="打托方式" min-width="160" />
      </el-table>
    </el-dialog>

    <el-dialog v-model="uploadDialog.visible" :title="uploadDialog.title" width="520px" append-to-body @closed="clearPreviewUrl">
      <el-alert v-if="uploadDialog.filePaths.length" type="success" :closable="false" class="upload-current-file">
        <template #title>
          <span>已上传：</span>
          <el-button link type="primary" @click="previewUploadFile(uploadDialog.filePaths[0])">上传记录</el-button>
        </template>
      </el-alert>
      <div v-if="uploadDialog.filePaths.length" class="upload-record-list">
        <div v-for="(path, index) in uploadDialog.filePaths" :key="path" class="upload-record-item">
          <el-button link type="primary" @click="previewUploadFile(path)">上传记录{{ index + 1 }}</el-button>
          <el-button v-if="canDeleteCurrentFile" link type="danger" :loading="uploading" @click="deleteUploadFile(path)">删除</el-button>
        </div>
      </div>
      <div v-if="uploadDialog.filePaths.length" v-loading="previewLoading" class="upload-preview-box">
        <img v-if="isImageFile(uploadDialog.previewPath)" class="upload-preview-image" :src="previewFileUrl" alt="upload preview" />
        <iframe v-else-if="isPdfFile(uploadDialog.previewPath)" class="upload-preview-frame" :src="previewFileUrl"></iframe>
        <el-empty v-else description="该文件类型不能直接预览">
          <el-button type="primary" @click="previewUploadFile(uploadDialog.previewPath)">打开文件</el-button>
        </el-empty>
      </div>
      <el-alert v-else type="info" :closable="false" title="当前未上传附件" class="upload-current-file" />
      <el-upload v-if="canUploadCurrentFile" drag multiple :auto-upload="false" :show-file-list="false" :on-change="handleFileChange">
        <el-icon class="el-icon--upload"><UploadFilled /></el-icon>
        <div class="el-upload__text">拖拽文件到这里，或点击选择</div>
      </el-upload>
      <div v-if="uploadFiles.length" class="upload-pending-list">
        <div v-for="(file, index) in uploadFiles" :key="`${file.name}-${index}`" class="upload-pending-item">
          <span>{{ file.name }}</span>
          <el-button link type="danger" @click="removePendingFile(index)">移除</el-button>
        </div>
      </div>
      <el-alert v-if="!canUploadCurrentFile" type="warning" :closable="false" title="当前权限只允许查看附件，不能继续上传" />
      <template #footer>
        <el-button @click="uploadDialog.visible = false">取消</el-button>
        <el-button v-if="canUploadCurrentFile" type="primary" :loading="uploading" @click="submitUpload">上传</el-button>
      </template>
    </el-dialog>

    <PalletForm
      v-if="formDialog.visible"
      :controller="controller"
      :mode="formDialog.mode"
      :id="formDialog.id"
      @close="formDialog.visible = false"
      @success="loadList"
    />

    <el-dialog v-model="qtyDialog.visible" :title="qtyDialog.title" width="420px" append-to-body>
      <el-form label-width="90px">
        <el-form-item :label="qtyDialog.label" required>
          <el-input v-model="qtyDialog.qty" placeholder="请输入托数" @input="qtyDialog.qty = normalizeIntInput(qtyDialog.qty)" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="qtyDialog.visible = false">取消</el-button>
        <el-button type="primary" :loading="qtyDialog.loading" @click="submitQtyDialog">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, getCurrentInstance, onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { UploadFilled } from '@element-plus/icons-vue'
import codeAll from '@/api/code/code'
import { createApiModule } from '@/api/api-template'
import request from '@/utils/request'
import { useReloadOnActivated } from '@/utils/useReloadOnActivated'
import PalletForm from './PalletForm.vue'

const props = defineProps({
  controller: { type: String, required: true },
  permission: { type: String, required: true },
  pageName: { type: String, required: true },
  primaryText: { type: String, default: '下一步' },
  returnText: { type: String, default: '退回' },
  showAdd: { type: Boolean, default: false },
  showEdit: { type: Boolean, default: false },
  showDelete: { type: Boolean, default: false },
  showPrimary: { type: Boolean, default: false },
  showUnPrimary: { type: Boolean, default: false }
})

const { proxy } = getCurrentInstance()
const api = createApiModule({ controller: props.controller })
const loading = ref(false)
const initialLoading = ref(true)
const exporting = ref(false)
const operating = ref(false)
const uploading = ref(false)
const previewLoading = ref(false)
const showSearch = ref(true)
const rows = ref([])
const total = ref(0)
const selectedRows = ref([])
const warehouses = ref([])
const owners = ref([])
const transportTypes = ref([])
const uploadFiles = ref([])
const previewFileUrl = ref('')
// 是否打托目前和新增/修改弹窗保持一致，只开放“打托”这一种业务值。
const wayTypes = ref([{ value: 10, label: '打托' }])
const detailDialog = reactive({ visible: false })
const detailForm = reactive({ details: [] })
const uploadDialog = reactive({
  // uploadDialog 保存当前正在处理的附件上下文，上传、预览、删除都从这里取单据和附件类型。
  visible: false,
  row: null,
  type: '',
  title: '',
  filePaths: [],
  previewPath: ''
})
const formDialog = reactive({
  // 手工录入和编辑共用一个弹窗，列表页只负责传入模式和主表Id。
  visible: false,
  mode: 'add',
  id: 0
})

const queryParams = ref({
  page: 1,
  rows: 20,
  filterRuleList: [],
  sort: '',
  order: '',
  sysOrderNo: '',
  fbaid: '',
  ownerId: null,
  warehouseId: null,
  sku: '',
  transport: null,
  way: null,
  memo: ''
})

// 主单字段需要按单据合并显示，OrderDate 属于主单字段，不能按 SKU 明细重复铺开。
const mergeColumns = new Set(['displayIndex', 'sysOrderNo', 'orderDate', 'fbaid', 'owner', 'warehouse', 'warehouseId', 'transport', 'way', 'file', 'memo', 'palletQty', 'outPalletQty'])

const flatRows = ref([])
const allFileTypes = [
  { type: 'fba', label: 'FBA贴', prop: 'fbaPath' },
  { type: 'tt', label: '托贴', prop: 'ttPath1' },
  { type: 'bol', label: 'BOL', prop: 'bolPath2' },
  { type: 'tdh', label: '提单', prop: 'tdhPath3' }
]
const attachmentPermMap = {
  fba: { upload: 'UploadFba', delete: 'DeleteFba' },
  tt: { upload: 'UploadTt', delete: 'DeleteTt' },
  bol: { upload: 'UploadBol', delete: 'DeleteBol' },
  tdh: { upload: 'UploadTdh', delete: 'DeleteTdh' }
}
// 结束页和 LTL 一样只展示最终结果，不再开放附件上传入口。
const hasAttachmentColumn = computed(() => props.controller !== 'TransshipmentPalletEnd')
// 打托完成页需要补齐托贴、BOL、提单，其它节点只处理 FBA 贴。
const fileTypes = computed(() => props.controller === 'TransshipmentPalletFinish' ? allFileTypes : allFileTypes.filter(item => item.type === 'fba'))
const canUploadCurrentFile = computed(() => hasAttachmentPerm('upload'))
const canDeleteCurrentFile = computed(() => hasAttachmentPerm('delete'))

// 托数和已出托数只在转运打托完成页维护，其它流程页不展示也不触发额外业务入口。
const showPalletQtyColumns = computed(() => props.controller === 'TransshipmentPalletFinish')

// qtyDialog 保存托数弹框上下文，type 区分维护主表托数和追加已出托数。
const qtyDialog = reactive({
  visible: false,
  loading: false,
  type: '',
  title: '',
  label: '',
  row: null,
  qty: ''
})

function perm(action) {
  return `${props.permission}:${action}`
}

function rebuildFlatRows() {
  flatRows.value = rows.value.flatMap((master, masterIndex) => {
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
      isSummary: true,
      detailCount,
      qtyTotal
    })
    return detailRows
  })
}

async function loadDicts() {
  const [warehouseRes, ownerRes, transportRes] = await Promise.all([
    codeAll.getCodeWarehouse().catch(() => ({ data: [] })),
    codeAll.getEnableOwnerList().catch(() => ({ data: [] })),
    codeAll.getDicListByType(21).catch(() => ({ data: [] }))
  ])
  warehouses.value = (warehouseRes.data || []).map(item => ({ value: Number(item.id ?? item.Id), label: item.code || item.name || item.Code || item.Name }))
  owners.value = (ownerRes.data || []).map(item => ({ value: Number(item.id ?? item.Id), label: item.code || item.name || item.Code || item.Name }))
  transportTypes.value = (transportRes.data || []).map(normalizeDictOption)
}

function buildFilterRules() {
  const rules = []
  const pushRule = (field, op, value) => {
    if (value === '' || value === null || value === undefined) return
    rules.push({ field, op, value })
  }
  pushRule('sysOrderNo', 'contains', queryParams.value.sysOrderNo)
  pushRule('fbaidList', 'contains', queryParams.value.fbaid)
  pushRule('ownerId', 'equal', queryParams.value.ownerId)
  pushRule('warehouseId', 'equal', queryParams.value.warehouseId)
  pushRule('skuList', 'contains', queryParams.value.sku)
  pushRule('transport', 'equal', queryParams.value.transport)
  pushRule('way', 'equal', queryParams.value.way)
  pushRule('memo', 'contains', queryParams.value.memo)
  return rules
}

async function loadList() {
  loading.value = true
  try {
    const params = { ...queryParams.value, filterRules: JSON.stringify(queryParams.value.filterRuleList || []) }
    const res = await api.getList(params)
    const data = res.data || {}
    rows.value = (data.rows || []).map(normalizeMaster)
    total.value = data.total || 0
    rebuildFlatRows()
  } finally {
    loading.value = false
  }
}

function normalizeMaster(item) {
  // 后端大小写可能来自 DTO 或 EF 原始字段，这里统一成列表和附件弹窗使用的字段名。
  return {
    ...item,
    fbaid: item.fbaid || item.fBAID,
    orderDate: item.orderDate || item.OrderDate,
    fbaPath: item.fbaPath || item.FBAPath || item.fBAPath,
    ttPath1: item.ttPath1 || item.TtPath1,
    bolPath2: item.bolPath2 || item.BolPath2,
    tdhPath3: item.tdhPath3 || item.TdhPath3,
    palletQty: item.palletQty ?? item.PalletQty ?? 0,
    outPalletQty: item.outPalletQty ?? item.OutPalletQty ?? 0,
    details: item.details || []
  }
}

function handleQuery() {
  queryParams.value.page = 1
  queryParams.value.filterRuleList = buildFilterRules()
  loadList()
}

function resetQuery() {
  Object.assign(queryParams.value, {
    page: 1,
    sysOrderNo: '',
    fbaid: '',
    ownerId: null,
    warehouseId: null,
    sku: '',
    transport: null,
    way: null,
    memo: '',
    filterRuleList: []
  })
  loadList()
}

function handleSelectionChange(selection) {
  selectedRows.value = selection.filter(row => row.isFirstDetail)
}

function spanMethod({ row, column }) {
  // 主表列按单据合并，明细列逐行展示，方便核对每个库存批次对应的箱号和数量。
  if (column.type === 'selection') {
    if (row.isFirstDetail) return [row.groupRowCount, 1]
    return [0, 0]
  }
  if (!mergeColumns.has(column.property)) return [1, 1]
  if (row.isFirstDetail) return [row.groupRowCount, 1]
  return [0, 0]
}

function getRowClassName({ row }) {
  return row.isSummary ? 'summary-row' : ''
}

async function openDetail() {
  const row = selectedRows.value[0]
  if (!row) return
  const res = await api.getModelById(row.id)
  Object.assign(detailForm, res.data || {}, { details: res.data?.details || [] })
  detailDialog.visible = true
}

function openAdd() {
  formDialog.mode = 'add'
  formDialog.id = 0
  formDialog.visible = true
}

function openEdit() {
  const row = selectedRows.value[0]
  if (!row) return
  formDialog.mode = 'edit'
  formDialog.id = row.id
  formDialog.visible = true
}

async function runBatchAction(confirmText, request, successText) {
  const ids = selectedRows.value.map(row => row.id)
  if (!ids.length) {
    ElMessage.warning('请选择要操作的数据')
    return
  }
  await proxy.$modal.confirm(confirmText)
  operating.value = true
  try {
    const res = await request(ids)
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
  runBatchAction(`是否确认${props.primaryText}选中的${props.pageName}？`, ids => api.primaryByIds(ids), `${props.primaryText}成功`)
}

function handleUnPrimary() {
  runBatchAction(`是否确认${props.returnText}选中的${props.pageName}？`, ids => api.unprimaryByIds(ids), `${props.returnText}成功`)
}

function handleDelete() {
  runBatchAction(`是否确认删除选中的${props.pageName}？`, ids => api.delete(ids), '删除成功')
}

async function handleExport() {
  exporting.value = true
  try {
    const XLSX = await import('xlsx')
    const exportRows = flatRows.value.map(row => ({
      序号: row.isFirstDetail ? row.displayIndex : '',
      系统单号: row.isFirstDetail ? row.sysOrderNo : '',
      单据日期: row.isFirstDetail ? formatDate(row.orderDate) : '',
      FBAID: row.isFirstDetail ? row.fbaid : '',
      货主: row.isFirstDetail ? row.owner : '',
      仓库: row.isFirstDetail ? (row.warehouse || getDictLabel(warehouses.value, row.warehouseId)) : '',
      运输方式: row.isFirstDetail ? getDictLabel(transportTypes.value, row.transport) : '',
      是否打托: row.isFirstDetail ? getDictLabel(wayTypes.value, row.way) : '',
      SKU: row.isSummary ? '' : row.detail?.sku,
      箱号: row.isSummary ? '' : row.detail?.containerNo,
      包装类型: row.isSummary ? '' : row.detail?.packageType,
      数量: row.isSummary ? row.qtyTotal : row.detail?.qty,
      备注: row.isFirstDetail ? row.memo : ''
    }))
    const worksheet = XLSX.utils.json_to_sheet(exportRows)
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, props.pageName)
    XLSX.writeFile(workbook, `${props.pageName}_${new Date().toISOString().slice(0, 10)}.xlsx`)
  } finally {
    exporting.value = false
  }
}

function getDictLabel(options, value) {
  const item = options.find(option => String(option.value) === String(value))
  return item?.label || value || ''
}

function formatDate(value) {
  // 列表只展示年月日；接口可能返回 Date 字符串或已经格式化的文本，这里统一兜底处理。
  if (!value) return ''
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) return value
  const pad = n => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

function uploadFile(data) {
  // 上传接口按当前页面控制器走，权限仍然复用 LTL 的 UploadFba/UploadTt 等 KeyCode。
  return request({
    url: `/${props.controller}/Upload`,
    method: 'post',
    data,
    headers: { 'Content-Type': 'multipart/form-data' }
  })
}

function previewFile(params) {
  // 预览返回 Blob，前端统一生成 objectURL，图片和 PDF 都能直接在弹窗里看。
  return request({
    url: `/${props.controller}/PreviewFile`,
    method: 'get',
    params,
    responseType: 'blob'
  })
}

function deleteFile(data) {
  return request({
    url: `/${props.controller}/DeleteFile`,
    method: 'post',
    data
  })
}

// 保存主表托数，旧系统该值直接维护在打托主表上。
function savePalletQty(data) {
  return request({
    url: `/${props.controller}/SavePalletQty`,
    method: 'post',
    data
  })
}

// 追加已出托数，新系统按明细表记录每次出托数量，列表再汇总展示。
function addOutPalletQty(data) {
  return request({
    url: `/${props.controller}/AddOutPalletQty`,
    method: 'post',
    data
  })
}

function normalizeIntInput(value) {
  // 托数和已出托数只能录入非负整数，前端先过滤字符，后端仍会再次校验。
  return String(value ?? '').replace(/[^\d]/g, '')
}

function openPalletQtyDialog(row) {
  qtyDialog.visible = true
  qtyDialog.type = 'pallet'
  qtyDialog.title = '维护托数'
  qtyDialog.label = '托数'
  qtyDialog.row = row
  qtyDialog.qty = String(row.palletQty ?? 0)
}

function openOutPalletQtyDialog(row) {
  qtyDialog.visible = true
  qtyDialog.type = 'outPallet'
  qtyDialog.title = '新增已出托数'
  qtyDialog.label = '本次出托数'
  qtyDialog.row = row
  qtyDialog.qty = ''
}

async function submitQtyDialog() {
  const qty = Number(qtyDialog.qty || 0)
  if (!qtyDialog.row) return
  if (qtyDialog.type === 'outPallet' && qty <= 0) {
    ElMessage.warning('本次出托数必须大于0')
    return
  }

  qtyDialog.loading = true
  try {
    const requestFn = qtyDialog.type === 'pallet' ? savePalletQty : addOutPalletQty
    const res = await requestFn({ id: qtyDialog.row.id, qty })
    if (res.status === 'ok') {
      ElMessage.success('保存成功')
      qtyDialog.visible = false
      await loadList()
    } else {
      ElMessage.error(res.msg || '保存失败')
    }
  } finally {
    qtyDialog.loading = false
  }
}

function openUpload(row, type) {
  const fileType = allFileTypes.find(item => item.type === type)
  uploadDialog.visible = true
  uploadDialog.row = row
  uploadDialog.type = type
  uploadDialog.title = `查看/上传${fileType?.label || '附件'}`
  uploadDialog.filePaths = getFilePaths(row, type)
  uploadDialog.previewPath = uploadDialog.filePaths[0] || ''
  uploadFiles.value = []
  if (uploadDialog.previewPath) {
    loadPreviewFile(uploadDialog.previewPath)
  } else {
    clearPreviewUrl()
  }
}

function getFilePath(row, type) {
  return getFilePaths(row, type).join('|')
}

function getFilePaths(row, type) {
  const map = {
    fba: row.fbaPath || row.FBAPath || row.fBAPath,
    tt: row.ttPath1 || row.TtPath1,
    bol: row.bolPath2 || row.BolPath2,
    tdh: row.tdhPath3 || row.TdhPath3
  }
  return splitFilePaths(map[type])
}

function splitFilePaths(value) {
  return value ? String(value).split('|').map(item => item.trim()).filter(Boolean) : []
}

function hasAttachmentPerm(action) {
  const opt = attachmentPermMap[uploadDialog.type]?.[action]
  if (!opt) return false
  // 权限 KeyCode 和 LTL 保持一致，只是前缀用当前转运页面的 Route。
  return proxy?.$auth?.hasPermiOr?.([perm(opt), `${props.permission.toLowerCase()}:${opt}`]) === true
}

async function loadPreviewFile(filePath) {
  if (!filePath || !uploadDialog.row) return
  previewLoading.value = true
  try {
    const blob = await previewFile({ id: uploadDialog.row.id, fileType: uploadDialog.type, filePath })
    clearPreviewUrl()
    previewFileUrl.value = URL.createObjectURL(blob)
    uploadDialog.previewPath = filePath
  } catch {
    clearPreviewUrl()
  } finally {
    previewLoading.value = false
  }
}

function clearPreviewUrl() {
  if (previewFileUrl.value) {
    URL.revokeObjectURL(previewFileUrl.value)
  }
  previewFileUrl.value = ''
}

async function previewUploadFile(filePath) {
  if (!filePath) return
  await loadPreviewFile(filePath)
  if (previewFileUrl.value && !isImageFile(filePath) && !isPdfFile(filePath)) {
    window.open(previewFileUrl.value, '_blank')
  }
}

function isImageFile(filePath) {
  return /\.(png|jpg|jpeg|gif|bmp|webp)$/i.test(filePath || '')
}

function isPdfFile(filePath) {
  return /\.pdf$/i.test(filePath || '')
}

function setFilePath(row, type, value) {
  const target = rows.value.find(item => item.id === row.id) || row
  const prop = allFileTypes.find(item => item.type === type)?.prop
  if (!prop) return
  target[prop] = value
  row[prop] = value
  uploadDialog.filePaths = splitFilePaths(value)
  rebuildFlatRows()
}

function handleFileChange(file) {
  if (file?.raw) {
    uploadFiles.value.push(file.raw)
  }
}

function removePendingFile(index) {
  uploadFiles.value.splice(index, 1)
}

async function submitUpload() {
  if (!uploadDialog.row || !uploadFiles.value.length) {
    ElMessage.warning('请选择要上传的文件')
    return
  }
  uploading.value = true
  try {
    for (const file of uploadFiles.value) {
      const formData = new FormData()
      formData.append('Id', uploadDialog.row.id)
      formData.append('FileType', uploadDialog.type)
      formData.append('file', file)
      const res = await uploadFile(formData)
      if (res.status !== 'ok') {
        ElMessage.error(res.msg || '上传失败')
        return
      }
      const paths = [...uploadDialog.filePaths, res.data].filter(Boolean)
      setFilePath(uploadDialog.row, uploadDialog.type, paths.join('|'))
    }
    uploadFiles.value = []
    ElMessage.success('上传成功')
    await loadPreviewFile(uploadDialog.filePaths[0])
  } finally {
    uploading.value = false
  }
}

async function deleteUploadFile(filePath) {
  if (!uploadDialog.row || !filePath) return
  await ElMessageBox.confirm('确认删除当前附件吗？', '提示', { type: 'warning' })
  uploading.value = true
  try {
    const res = await deleteFile({ id: uploadDialog.row.id, fileType: uploadDialog.type, filePath })
    if (res.status !== 'ok') {
      ElMessage.error(res.msg || '删除失败')
      return
    }
    const paths = uploadDialog.filePaths.filter(path => path !== filePath)
    setFilePath(uploadDialog.row, uploadDialog.type, paths.join('|'))
    ElMessage.success('删除成功')
    if (paths.length) {
      await loadPreviewFile(paths[0])
    } else {
      clearPreviewUrl()
      uploadDialog.previewPath = ''
    }
  } finally {
    uploading.value = false
  }
}

function normalizeDictOption(item) {
  return {
    value: Number(item.value ?? item.Value ?? item.id ?? item.Id),
    label: item.name || item.Name || item.label || item.Label
  }
}

const { markLoaded } = useReloadOnActivated(handleQuery)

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
.query-bar {
  padding: 18px 16px 4px;
  background: #fff;
}

.query-select {
  width: 180px;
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

.detail-table {
  margin-top: 12px;
}

.summary-cell {
  color: #ff4d4f;
  font-weight: 600;
}

:deep(.summary-row) {
  background: #fff3f3;
}

.upload-current-file {
  margin-bottom: 12px;
}

.upload-record-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 12px;
  margin-bottom: 12px;
}

.upload-record-item {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
}

.upload-preview-box {
  min-height: 120px;
  margin-bottom: 12px;
  overflow: hidden;
  border: 1px solid #ebeef5;
  border-radius: 4px;
}

.upload-preview-image {
  display: block;
  max-width: 100%;
  max-height: 360px;
  margin: 0 auto;
  object-fit: contain;
}

.upload-preview-frame {
  width: 100%;
  height: 360px;
  border: 0;
}

.upload-pending-list {
  margin-top: 10px;
}

.upload-pending-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 4px 0;
}
</style>
