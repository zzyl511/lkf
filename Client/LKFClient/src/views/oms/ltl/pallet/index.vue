<template>
  <div class="ltl-page" v-loading="initialLoading" element-loading-text="加载中...">
    <el-form
      v-show="showSearch"
      :model="queryParams"
      :inline="true"
      label-width="auto"
      class="ltl-search-form"
    >
      <el-form-item label="系统单号">
        <el-input v-model="queryParams.sysOrderNo" clearable placeholder="请输入系统单号" style="width: 180px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="FBAID">
        <el-input v-model="queryParams.fbaid" clearable placeholder="请输入FBAID" style="width: 180px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="货主">
        <el-select v-model="queryParams.ownId" filterable clearable placeholder="请输入货主" style="width: 160px">
          <el-option v-for="item in owners" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="仓库">
        <el-select v-model="queryParams.warehouseId" clearable placeholder="请输入仓库" style="width: 160px">
          <el-option v-for="item in warehouses" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="SKU">
        <el-input v-model="queryParams.sku" clearable placeholder="请输入SKU" style="width: 180px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="是否打托">
        <el-select v-model="queryParams.way" clearable placeholder="请输入是否打托" style="width: 140px">
          <el-option v-for="item in ways" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="备注">
        <el-input v-model="queryParams.memo" clearable placeholder="请输入备注" style="width: 180px" @keyup.enter="handleQuery" />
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
            <el-button type="info" icon="Document" :disabled="selectedRows.length !== 1" @click="openDetail" v-hasPermi="[perm('Details')]">详情</el-button>
            <el-button type="warning" icon="Tickets" :disabled="selectedRows.length === 0" :loading="generatingPick" @click="handleGeneratePick" v-hasPermi="[perm('Primary')]">生成拣货单</el-button>
            <el-button type="primary" icon="DArrowRight" :disabled="selectedRows.length === 0" :loading="operating" @click="handlePrimary" v-hasPermi="[perm('Primary')]">{{ primaryText }}</el-button>
            <el-button type="danger" icon="DArrowLeft" :disabled="selectedRows.length === 0" :loading="operating" @click="handleUnPrimary" v-hasPermi="[perm('UnPrimary')]">{{ returnText }}</el-button>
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
        <el-table-column prop="pickNo" label="拣货单号" width="180" align="center" />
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
        <el-table-column prop="file" label="附件" width="150" align="center">
          <template #default="{ row }">
            <template v-if="row.isFirstDetail">
              <el-button v-for="item in fileTypes" :key="item.type" size="small" link :type="getFilePath(row, item.type) ? 'success' : 'primary'" @click="openUpload(row, item.type)">
                {{ item.label }}:{{ getFilePath(row, item.type) ? '上传记录' : '无' }}
              </el-button>
            </template>
          </template>
        </el-table-column>
        <el-table-column prop="sku" label="SKU" min-width="180">
          <template #default="{ row }">
            <span v-if="row.isSummary" class="summary-cell">合计:{{ row.detailCount }}</span>
            <span v-else>{{ row.detail?.sku || row.detail?.sKU || '' }}</span>
          </template>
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
        <el-table-column prop="stockQty" label="库存数量" width="90" align="right">
          <template #default="{ row }">{{ row.isSummary ? '' : row.detail?.stockQty }}</template>
        </el-table-column>
        <el-table-column prop="totalPLTS" label="TotalPLTS" width="90" align="right">
          <template #default="{ row }">{{ row.isSummary ? row.totalPLTS : row.detail?.totalPLTS }}</template>
        </el-table-column>
        <el-table-column prop="pltstype" label="打托方式" min-width="160">
          <template #default="{ row }">{{ row.detail?.pltstype || row.detail?.pLTSType || '' }}</template>
        </el-table-column>
        <el-table-column prop="memo" label="备注" min-width="160" show-overflow-tooltip />
        <el-table-column prop="location" label="库位" min-width="140" show-overflow-tooltip>
          <template #default="{ row }">{{ row.isSummary ? '' : row.detail?.location || '' }}</template>
        </el-table-column>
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
          <el-table-column label="库位" prop="location" min-width="140" />
        </el-table>
      </div>
      <template #footer>
        <el-button :disabled="dialogLoading" @click="dialog.visible = false">关闭</el-button>
      </template>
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
      <el-upload v-if="canUploadCurrentFile" drag multiple :auto-upload="false" :show-file-list="false" :on-change="handleFileChange" :on-remove="handleFileRemove">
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

    <el-dialog v-model="pickDialog.visible" title="生成拣货单" width="90vw" append-to-body :close-on-click-modal="false">
      <div v-loading="pickDialog.loading" element-loading-text="加载待生成拣货单数据中...">
        <el-alert
          v-if="pickOrders.length"
          type="info"
          :closable="false"
          show-icon
          title="请确认下方仓库打托单和明细，点击生成后会锁定对应库存明细。"
          class="mb8"
        />
        <el-table :data="pickFlatRows" border>
          <el-table-column label="编号" width="70" align="center">
            <template #default="{ $index }">{{ $index + 1 }}</template>
          </el-table-column>
          <el-table-column label="商品名称" min-width="260">
            <template #default="{ row }">{{ row.detail?.productName || buildFallbackProductName(row.detail?.sku || row.detail?.sKU) }}</template>
          </el-table-column>
          <el-table-column label="SKU" min-width="220">
            <template #default="{ row }">{{ row.detail?.sku || row.detail?.sKU || '' }}</template>
          </el-table-column>
          <el-table-column label="数量" min-width="100" align="right">
            <template #default="{ row }">{{ row.detail?.totalPCS || 0 }}</template>
          </el-table-column>
          <el-table-column label="库位" min-width="180">
            <template #default="{ row }">{{ row.detail?.location || '' }}</template>
          </el-table-column>
          <el-table-column label="状态" min-width="110" align="center">
            <template #default>未锁定</template>
          </el-table-column>
        </el-table>
      </div>
      <template #footer>
        <el-button :disabled="pickDialog.loading || pickDialog.saving" @click="pickDialog.visible = false">取消</el-button>
        <el-button type="primary" :loading="pickDialog.saving" :disabled="!pickOrders.length || !!generatedPick.id" @click="confirmGeneratePick">生成拣货单</el-button>
        <el-button type="warning" icon="DocumentCopy" :loading="printingPick" :disabled="!generatedPick.id" @click="printGeneratedPick">RDLC打印</el-button>
      </template>
    </el-dialog>

  </div>
</template>

<script>
// keep-alive 按组件 name 匹配缓存；组件名要和 Sys_Permission.EnglishName 生成的路由 name 保持一致。
export default { name: 'ltlpallet' }
</script>

<script setup>
import { computed, getCurrentInstance, nextTick, onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { UploadFilled } from '@element-plus/icons-vue'
import codeAll from '@/api/code/code'
import { createLtlApi } from '@/api/oms/ltl'
import { useReloadOnActivated } from '@/utils/useReloadOnActivated'

// 当前页面对应后端 LTLPallet，只保留仓库打托状态需要的列表、详情、FBA贴、库位展示和流转能力。
const controller = 'LTLPallet'
// permissionRoute 对应 Sys_Permission.Route，前端登录后按钮权限按“Route:KeyCode”保存。
const permissionRoute = 'ltlpallet'
// pageName 用于详情标题、导出文件名和状态提示文案。
const pageName = '仓库打托'
// primaryText 是向打托完成状态流转的按钮文案。
const primaryText = '转打托完成'
// returnText 是退回打托确认状态的按钮文案。
const returnText = '退回打托确认'

const { proxy } = getCurrentInstance()
// api 是当前状态页的接口集合，避免模板里直接拼接口路径。
const api = computed(() => createLtlApi(controller))
// perm 根据菜单 Route 拼接权限编码，避免菜单拆分后按钮仍按控制器名判断导致隐藏。
const perm = action => `${permissionRoute}:${action}`
// showLocationColumn 标记仓库打托页需要展示手动库位。
const showLocationColumn = true

const loading = ref(false)
const initialLoading = ref(true)
// markLoaded 配合 keep-alive 激活刷新，页面首次加载后再次点开顶部标签会自动执行查询。
const { markLoaded } = useReloadOnActivated(handleQuery)
const operating = ref(false)
const generatingPick = ref(false)
// printingPick 控制 RDLC 打印按钮的 loading，避免 PDF 生成较慢时重复点击提交。
const printingPick = ref(false)
const exporting = ref(false)
const uploading = ref(false)
const dialogLoading = ref(false)
const previewLoading = ref(false)
const showSearch = ref(true)
const rows = ref([])
const total = ref(0)
const selectedRows = ref([])
const pickOrders = ref([])
const warehouses = ref([])
const owners = ref([])
const transports = ref([])
const ways = ref([{ value: 10, label: '打托' }, { value: 20, label: '不打托' }])
const uploadFiles = ref([])
const previewFileUrl = ref('')

// queryParams 同时保存分页和查询框值，写法保持和 Rrx 页面一致；顶部标签切回来时可直接恢复筛选条件。
const queryParams = ref({
  page: 1,
  rows: 10,
  filterRuleList: [],
  sort: '',
  order: '',
  sysOrderNo: '',
  fbaid: '',
  ownId: null,
  warehouseId: null,
  sku: '',
  way: null,
  memo: ''
})
// dialog 控制只读详情弹窗。
const dialog = reactive({ visible: false })
const uploadDialog = reactive({ visible: false, row: null, type: '', title: '', filePaths: [], previewPath: '' })
// pickDialog 是旧系统“生成拣货单页面”的弹窗版，生成和打印都留在仓库打托当前页面完成。
const pickDialog = reactive({ visible: false, loading: false, saving: false })
const generatedPick = reactive({ id: 0, pickNo: '' })
const form = reactive(createEmptyForm())
const allFileTypes = [
  { type: 'fba', label: 'FBA贴', prop: 'fbaPath' },
  { type: 'tt', label: '托贴', prop: 'ttPath1' },
  { type: 'bol', label: 'BOL', prop: 'bolPath2' },
  { type: 'tdh', label: '提单', prop: 'tdhPath3' }
]
// fileTypes 是当前页可处理的附件类型，仓库打托页只处理 FBA 贴。
const fileTypes = computed(() => allFileTypes.filter(p => p.type === 'fba'))

// dialogTitle 固定为详情标题，本页没有新增和编辑弹窗。
const dialogTitle = computed(() => `详情${pageName}`)
const attachmentPermMap = {
  fba: { upload: 'UploadFba', delete: 'DeleteFba' },
  tt: { upload: 'UploadTt', delete: 'DeleteTt' },
  bol: { upload: 'UploadBol', delete: 'DeleteBol' },
  tdh: { upload: 'UploadTdh', delete: 'DeleteTdh' }
}
const canUploadCurrentFile = computed(() => hasAttachmentPerm('upload'))
const canDeleteCurrentFile = computed(() => hasAttachmentPerm('delete'))
// masterMergeColumns 表示 SKU 前需要合并的主单字段列数；仓库打托页额外包含拣货单号和单据日期。
const masterMergeColumns = 11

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

const pickFlatRows = computed(() => {
  const result = []
  pickOrders.value.forEach(order => {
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

function createEmptyForm() {
  // 默认带一条明细，新增时用户可以直接录入第一行。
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
  return list.filter(Boolean).reduce((acc, item) => acc + Number(item[prop] || 0), 0)
}

function spanMethod({ row, column, columnIndex }) {
  // 主表字段只在第一条明细行显示，避免一个打托单多条明细时重复显示。
  if (columnIndex < masterMergeColumns) {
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
  warehouses.value = (warehouseRes.data || []).map(item => ({
    value: item.id,
    label: item.name || item.code,
    // 生成拣货单只允许库位仓库，前端保留该字段用于按钮操作前提示。
    isLocation: item.isLocation === true || item.IsLocation === true
  }))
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

function buildFilterRules() {
  // 后端仍然使用 GridPager.filterRuleList，这里只把有值的查询框转换成过滤条件。
  const rules = []
  const pushRule = (field, op, value) => {
    if (value === '' || value === null || value === undefined) return
    rules.push({ field, op, value })
  }
  pushRule('sysOrderNo', 'contains', queryParams.value.sysOrderNo)
  pushRule('fbaid', 'contains', queryParams.value.fbaid)
  pushRule('ownId', 'equal', queryParams.value.ownId)
  pushRule('warehouseId', 'equal', queryParams.value.warehouseId)
  pushRule('sku', 'contains', queryParams.value.sku)
  pushRule('way', 'equal', queryParams.value.way)
  pushRule('memo', 'contains', queryParams.value.memo)
  return rules
}

function handleQuery() {
  queryParams.value.page = 1
  queryParams.value.filterRuleList = buildFilterRules()
  loadList()
}

function resetQuery() {
  // 只清空查询字段，分页、排序字段仍按列表组件原有结构保留。
  Object.assign(queryParams.value, {
    sysOrderNo: '',
    fbaid: '',
    ownId: null,
    warehouseId: null,
    sku: '',
    way: null,
    memo: ''
  })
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
      // 详情接口没有明细时仍补一条空行，避免编辑弹窗出现空表格。
      details: data.details || []
    })
  } finally {
    dialogLoading.value = false
  }
}






















async function handlePrimary() {
  await changeStatus(api.value.primaryByIds, primaryText)
}

async function handleUnPrimary() {
  await changeStatus(api.value.unprimaryByIds, returnText)
}

async function handleGeneratePick() {
  const ids = selectedRows.value.map(p => p.id)
  if (!ids.length) return
  const invalidWarehouseRows = selectedRows.value.filter(row => !isLocationWarehouse(row.warehouseId))
  if (invalidWarehouseRows.length) {
    // 前端先按仓库配置拦一层，后端仍会再次校验，避免不同会话或并发数据绕过规则。
    ElMessage.error('只有启用库位的仓库才可以生成拣货单')
    return
  }
  const pickedRows = selectedRows.value.filter(row => row.pickNo)
  if (pickedRows.length) {
    ElMessage.error(`${pickedRows.map(row => row.sysOrderNo || row.id).join(',')}已经生成过拣货单`)
    return
  }

  pickDialog.visible = true
  pickDialog.loading = true
  generatedPick.id = 0
  generatedPick.pickNo = ''
  try {
    // 先加载预览数据，用户确认后才真正写WMS_Pick并锁定库存。
    const res = await api.value.getPickGenerateInfo(ids)
    if (res.status === 'ok') {
      pickOrders.value = (res.data || []).map(normalizeMaster)
    } else {
      pickOrders.value = []
      ElMessage.error(res.msg || '加载待生成拣货单数据失败')
    }
  } finally {
    pickDialog.loading = false
  }
}

async function confirmGeneratePick() {
  if (!pickOrders.value.length) return
  await ElMessageBox.confirm('确定生成拣货单并锁定库存明细吗？', '提示')
  pickDialog.saving = true
  try {
    const ids = pickOrders.value.map(p => p.id)
    const res = await api.value.generatePick(ids)
    if (res.status === 'ok') {
      const data = res.data || {}
      generatedPick.id = Number(data.id || 0)
      generatedPick.pickNo = data.pickNo || data || ''
      ElMessage.success(`生成拣货单成功：${generatedPick.pickNo}`)
      await loadList()
    } else {
      ElMessage.error(res.msg || '生成拣货单失败')
    }
  } finally {
    pickDialog.saving = false
  }
}

async function printGeneratedPick() {
  if (!generatedPick.id) return
  printingPick.value = true
  try {
    const blob = await api.value.exportPickPdf(generatedPick.id)
    const url = URL.createObjectURL(new Blob([blob], { type: 'application/pdf' }))
    window.open(url, '_blank')
    // PDF 预览页需要继续使用 blob 地址，过早释放会导致浏览器保存/下载失败。
  } finally {
    printingPick.value = false
  }
}

async function changeStatus(fn, text) {
  const ids = selectedRows.value.map(p => p.id)
  await ElMessageBox.confirm(`确定${text}选中的打托单吗？`, '提示')
  operating.value = true
  try {
    // 状态流转统一走这里，按钮文案由不同页面传入。
    const res = await fn(ids)
    if (res.status === 'ok') {
      ElMessage.success(`${text}成功`)
      await loadList()
    } else {
      ElMessage.error(res.msg || `${text}失败`)
    }
  } finally {
    operating.value = false
  }
}


function openUpload(row, type) {
  uploadDialog.row = row
  uploadDialog.type = type
  uploadDialog.filePaths = getFilePaths(row, type)
  uploadDialog.previewPath = uploadDialog.filePaths[0] || ''
  // LTL打托单只保留FBA贴入口，同一个单据允许多次上传，路径用“|”保存在原字段里兼容旧数据。
  uploadDialog.title = `查看/上传${fileTypes.value.find(p => p.type === type)?.label || ''}`
  uploadFiles.value = []
  uploadDialog.visible = true
  loadPreviewFile(uploadDialog.previewPath)
}

function getFilePath(row, type) {
  return getFilePaths(row, type).join('|')
}

function getFilePaths(row, type) {
  const map = {
    fba: row?.fbaPath || row?.fBAPath,
    tt: row?.ttPath1 || row?.TtPath1,
    bol: row?.bolPath2 || row?.BolPath2,
    tdh: row?.tdhPath3 || row?.TdhPath3
  }
  return splitFilePaths(map[type])
}

function splitFilePaths(value) {
  if (!value) return []
  return String(value).split('|').map(p => p.trim()).filter(Boolean)
}

function hasAttachmentPerm(action) {
  const opt = attachmentPermMap[uploadDialog.type]?.[action]
  if (!opt) return false
  // 登录接口返回按钮权限时使用页面Route，后端校验使用Url；这里两种前缀都兼容。
  const routePrefix = (uploadDialog.row?.route || permissionRoute || '').toString().toLowerCase()
  return proxy?.$auth?.hasPermiOr?.([`${permissionRoute}:${opt}`, `${routePrefix}:${opt}`]) === true
}

async function loadPreviewFile(filePath) {
  clearPreviewUrl()
  uploadDialog.previewPath = filePath || ''
  if (!uploadDialog.row?.id || !uploadDialog.type || !uploadDialog.previewPath) return
  previewLoading.value = true
  try {
    // 预览文件必须走系统 request，才能带 Token 通过后端权限校验。
    const blob = await api.value.previewFile({ id: uploadDialog.row.id, fileType: uploadDialog.type, filePath: uploadDialog.previewPath })
    previewFileUrl.value = URL.createObjectURL(blob)
  } catch (e) {
    ElMessage.error('附件预览加载失败')
  } finally {
    previewLoading.value = false
  }
}

function clearPreviewUrl() {
  if (previewFileUrl.value) {
    URL.revokeObjectURL(previewFileUrl.value)
    previewFileUrl.value = ''
  }
}

async function previewUploadFile(filePath) {
  if (!uploadDialog.row?.id || !uploadDialog.type) return
  if (filePath && filePath !== uploadDialog.previewPath) {
    await loadPreviewFile(filePath)
  } else if (!previewFileUrl.value) {
    await loadPreviewFile(filePath || uploadDialog.previewPath)
  }
  if (!previewFileUrl.value) return
  window.open(previewFileUrl.value, '_blank')
}

function isImageFile(filePath) {
  return /\.(png|jpg|jpeg|gif|bmp|webp)$/i.test(filePath || '')
}

function isPdfFile(filePath) {
  return /\.pdf$/i.test(filePath || '')
}

function setFilePath(row, type, value) {
  const map = {
    fba: 'fbaPath',
    tt: 'ttPath1',
    bol: 'bolPath2',
    tdh: 'tdhPath3'
  }
  if (row && map[type]) {
    row[map[type]] = value
  }
  const master = rows.value.find(item => Number(item.id) === Number(row?.id))
  if (master && map[type]) {
    // flatRows 里的行是计算出来的临时对象，上传后同步原始列表，附件列才能立即显示“上传记录”。
    master[map[type]] = value
  }
}

function handleFileChange(file) {
  if (file?.raw) {
    uploadFiles.value.push(file.raw)
  }
}

function handleFileRemove(file) {
  uploadFiles.value = uploadFiles.value.filter(p => p !== file?.raw)
}

function removePendingFile(index) {
  // el-upload 文件列表被隐藏了，这里提供一个可见的待上传列表，方便选择错文件时移除。
  uploadFiles.value.splice(index, 1)
}

async function submitUpload() {
  if (!uploadFiles.value.length) {
    ElMessage.warning('请选择文件')
    return
  }
  uploading.value = true
  try {
    const uploadedPaths = []
    for (const file of uploadFiles.value) {
      // 后端接口一次保存一个文件，前端循环上传可复用原权限校验和日志记录。
      const data = new FormData()
      data.append('id', uploadDialog.row.id)
      data.append('fileType', uploadDialog.type)
      data.append('file', file)
      const res = await api.value.upload(data)
      if (res.status !== 'ok') {
        ElMessage.error(res.msg || '上传失败')
        return
      }
      uploadedPaths.push(res.data)
    }
    ElMessage.success('上传成功')
    uploadDialog.filePaths = [...getFilePaths(uploadDialog.row, uploadDialog.type), ...uploadedPaths].filter((p, index, arr) => arr.indexOf(p) === index)
    setFilePath(uploadDialog.row, uploadDialog.type, uploadDialog.filePaths.join('|'))
    uploadFiles.value = []
    clearPreviewUrl()
    await loadPreviewFile(uploadedPaths[uploadedPaths.length - 1] || uploadDialog.filePaths[0])
    await loadList()
  } finally {
    uploading.value = false
  }
}

async function deleteUploadFile(filePath) {
  if (!uploadDialog.row?.id || !uploadDialog.type) return
  await ElMessageBox.confirm('确定删除这个附件吗？', '提示', { type: 'warning' })
  uploading.value = true
  try {
    const res = await api.value.deleteFile({ id: uploadDialog.row.id, fileType: uploadDialog.type, filePath })
    if (res.status === 'ok') {
      ElMessage.success('删除成功')
      uploadDialog.filePaths = uploadDialog.filePaths.filter(p => p !== filePath)
      setFilePath(uploadDialog.row, uploadDialog.type, uploadDialog.filePaths.join('|'))
      clearPreviewUrl()
      await loadPreviewFile(uploadDialog.filePaths[0])
      await loadList()
    } else {
      ElMessage.error(res.msg || '删除失败')
    }
  } finally {
    uploading.value = false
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
        拣货单号: row.isFirstDetail ? row.pickNo || '' : '',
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
        StockQty: row.detail?.stockQty ?? '',
        TotalPLTS: row.detail?.totalPLTS || '',
        'TotalWeight(lbs)': row.detail?.totalWeight || '',
        打托方式: row.detail?.pltstype || '',
        备注: row.isFirstDetail ? row.memo || '' : ''
      }
      if (showLocationColumn) {
        // 库位只属于仓库打托页面，其他LTL页面导出不带这列。
        item.库位 = row.detail?.location || ''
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

function isLocationWarehouse(id) {
  const warehouse = warehouses.value.find(p => Number(p.value) === Number(id))
  return warehouse?.isLocation === true
}

function getTransportText(value) {
  return transports.value.find(p => Number(p.value) === Number(value))?.label || value || ''
}

function getWayText(value) {
  return ways.value.find(p => Number(p.value) === Number(value))?.label || value || ''
}

function buildFallbackProductName(sku) {
  if (!sku) return ''
  const value = String(sku)
  const index = value.lastIndexOf('-')
  // 商品资料没有名称时，按旧系统“分包+SKU前缀”的展示方式兜底。
  return index > 0 ? `分包${value.substring(0, index)}` : `分包${value}`
}

function formatDate(value) {
  // 单据日期只展示年月日；老数据没有 OrderDate 时保持空白。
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

.detail-toolbar {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 4px 0 10px;
}

.hidden-file-input {
  display: none;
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
  margin-bottom: 12px;
  border: 1px solid #ebeef5;
  border-radius: 4px;
  min-height: 120px;
  overflow: hidden;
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

.ltl-page :deep(.el-dialog__body) {
  overflow-x: auto;
}

.ltl-page :deep(.el-select) {
  width: 100%;
}

.sku-option-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.sku-option-main {
  font-weight: 500;
}

.sku-option-size {
  color: #909399;
  font-size: 12px;
  white-space: nowrap;
}

.summary-cell {
  color: #f56c6c;
  font-weight: 600;
}
</style>
