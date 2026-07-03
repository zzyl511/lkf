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
            <el-button type="primary" icon="Plus" @click="openAdd" v-hasPermi="[perm('Add')]">新增</el-button>
            <el-button type="warning" icon="Edit" :disabled="selectedRows.length !== 1" @click="openEdit" v-hasPermi="[perm('Edit')]">编辑</el-button>
            <el-button type="info" icon="Document" :disabled="selectedRows.length !== 1" @click="openDetail" v-hasPermi="[perm('Details')]">详情</el-button>
            <el-button type="primary" icon="DArrowRight" :disabled="selectedRows.length === 0" :loading="operating" @click="handlePrimary" v-hasPermi="[perm('Primary')]">{{ primaryText }}</el-button>
            <el-button type="danger" icon="Delete" :disabled="selectedRows.length === 0" :loading="operating" @click="handleDelete" v-hasPermi="[perm('Delete')]">删除</el-button>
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
      <el-form ref="formRef" :model="form" label-width="100px" :disabled="dialog.mode === 'detail' || dialogLoading">
        <el-row :gutter="12">
          <el-col :span="8">
            <el-form-item label="单据日期" required>
              <el-date-picker v-model="form.orderDate" type="date" value-format="YYYY-MM-DD" placeholder="请选择单据日期" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="8"><el-form-item label="FBAID" required><el-input v-model="form.fbaid" /></el-form-item></el-col>
          <el-col :span="8"><el-form-item label="仓库" required><el-select v-model="form.warehouseId" filterable clearable><el-option v-for="item in warehouses" :key="item.value" :label="item.label" :value="item.value" /></el-select></el-form-item></el-col>
          <el-col :span="8"><el-form-item label="货主" required><el-select v-model="form.ownId" filterable clearable @change="handleOwnerChange"><el-option v-for="item in owners" :key="item.value" :label="item.label" :value="String(item.value)" /></el-select></el-form-item></el-col>
          <el-col :span="8"><el-form-item label="运输方式" required><el-select v-model="form.transport" clearable><el-option v-for="item in transports" :key="item.value" :label="item.label" :value="item.value" /></el-select></el-form-item></el-col>
          <el-col :span="8"><el-form-item label="是否打托"><el-select v-model="form.way"><el-option v-for="item in ways" :key="item.value" :label="item.label" :value="item.value" /></el-select></el-form-item></el-col>
          <el-col :span="24"><el-form-item label="收货地址"><el-input v-model="form.address" type="textarea" :rows="2" /></el-form-item></el-col>
        </el-row>

        <div class="detail-toolbar" v-if="dialog.mode !== 'detail'">
          <el-button type="primary" icon="Plus" size="small" :disabled="dialogLoading" @click="addDetail">添加行</el-button>
          <el-button type="success" icon="Upload" size="small" :disabled="dialogLoading" @click="openDetailImport">明细Excel导入</el-button>
          <el-button icon="Download" size="small" :disabled="dialogLoading" @click="downloadDetailTemplate">下载模板</el-button>
          <input ref="detailImportRef" class="hidden-file-input" type="file" accept=".xls,.xlsx" @change="handleDetailImport" />
        </div>
        <el-table :data="form.details" border>
          <el-table-column label="SKU" width="260">
            <template #header>
              <span class="required-column-star">*</span>
              <span>SKU</span>
            </template>
            <template #default="{ row, $index }">
              <div class="sku-editor-cell">
                <el-popover
                  :visible="activeSkuIndex === $index"
                  placement="bottom-start"
                  trigger="manual"
                  :width="820"
                  popper-class="ltl-sku-table-popper"
                >
                  <template #reference>
                    <el-input
                      v-model="row.sku"
                      class="sku-edit-input"
                      placeholder="搜索SKU"
                      clearable
                      :disabled="dialog.mode === 'detail' || dialogLoading"
                      @focus="handleSkuInputFocus(row, $index)"
                      @input="value => handleSkuInput(value, row, $index)"
                      @clear="handleSkuClear(row)"
                      @keydown.enter.prevent
                    />
                  </template>
                  <el-table
                    :data="skuOptions"
                    :highlight-current-row="true"
                    row-key="id"
                    max-height="300"
                    border
                    v-loading="skuLoading"
                    style="width: 100%"
                    @row-click="selectedRow => handleSkuSelect(selectedRow, row, $index)"
                  >
                    <el-table-column
                      v-for="col in skuResultColumns"
                      :key="col.prop"
                      :label="col.label"
                      :prop="col.prop"
                      :width="col.width"
                      :align="col.align || 'center'"
                      :show-overflow-tooltip="true"
                    />
                  </el-table>
                </el-popover>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="FBA箱贴SKU" width="130"><template #default="{ row }"><el-input v-model="row.mskn" /></template></el-table-column>
          <el-table-column label="产品贴条形码" width="130"><template #default="{ row }"><el-input v-model="row.fnsku" /></template></el-table-column>
          <el-table-column label="L(inch)" width="90"><template #default="{ row }"><el-input-number v-model="row.l" :min="0" controls-position="right" /></template></el-table-column>
          <el-table-column label="W(inch)" width="90"><template #default="{ row }"><el-input-number v-model="row.w" :min="0" controls-position="right" /></template></el-table-column>
          <el-table-column label="H(inch)" width="90"><template #default="{ row }"><el-input-number v-model="row.h" :min="0" controls-position="right" /></template></el-table-column>
          <el-table-column label="LBS" width="95"><template #default="{ row }"><el-input-number v-model="row.lbs" :min="0" controls-position="right" @change="() => refreshTotalWeight(row)" /></template></el-table-column>
          <el-table-column label="EachPallet" width="120"><template #default="{ row }"><el-input-number v-model="row.eachPallet" :min="0" controls-position="right" /></template></el-table-column>
          <el-table-column label="TotalCTN" width="105"><template #default="{ row }"><el-input-number v-model="row.totalCTN" :min="0" controls-position="right" /></template></el-table-column>
          <el-table-column label="TotalPCS" width="105">
            <template #header>
              <span class="required-column-star">*</span>
              <span>TotalPCS</span>
            </template>
            <template #default="{ row, $index }"><el-input-number :ref="el => setTotalPCSRef(el, $index)" v-model="row.totalPCS" :min="1" controls-position="right" @change="() => refreshTotalWeight(row)" /></template>
          </el-table-column>
          <el-table-column label="TotalPLTS" width="105"><template #default="{ row }"><el-input-number v-model="row.totalPLTS" :min="0" controls-position="right" /></template></el-table-column>
          <el-table-column label="TotalWeight(lbs)" width="145"><template #default="{ row }"><el-input v-model="row.totalWeight" /></template></el-table-column>
          <el-table-column label="打托方式" min-width="180"><template #default="{ row }"><el-input v-model="row.pltstype" /></template></el-table-column>
          <el-table-column v-if="dialog.mode !== 'detail'" label="操作" width="80" align="center"><template #default="{ $index }"><el-button type="danger" size="small" @click="removeDetail($index)">删除</el-button></template></el-table-column>
        </el-table>
      </el-form>
      </div>
      <template #footer>
        <el-button :disabled="dialogLoading" @click="dialog.visible = false">取消</el-button>
        <el-button v-if="dialog.mode !== 'detail'" type="primary" :loading="saving" :disabled="dialogLoading" @click="submitForm">确定</el-button>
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

  </div>
</template>

<script setup name="LtlInput">
import { computed, getCurrentInstance, nextTick, onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { UploadFilled } from '@element-plus/icons-vue'
import SearchForm from '@/components/Generic/SearchForm.vue'
import codeAll from '@/api/code/code'
import { createLtlApi } from '@/api/oms/ltl'
import { useReloadOnActivated } from '@/utils/useReloadOnActivated'

// 当前页面对应后端 LTLController，是唯一允许新增、编辑、删除和明细导入的 LTL 页面。
const controller = 'LTL'
// permissionRoute 对应 Sys_Permission.Route，前端登录后按钮权限按“Route:KeyCode”保存。
const permissionRoute = 'ltlinput'
// pageName 用于弹窗标题、导出文件名和状态提示文案。
const pageName = '打托录入'
// primaryText 是录入数据确认按钮的文案。
const primaryText = '数据确认'
// returnText 保留给通用流转方法，录入页当前没有退回按钮。
const returnText = '退回'

const { proxy } = getCurrentInstance()
// api 是当前状态页的接口集合，避免模板里直接拼接口路径。
const api = computed(() => createLtlApi(controller))
// perm 根据菜单 Route 拼接权限编码，避免菜单拆分后按钮仍按控制器名判断导致隐藏。
const perm = action => `${permissionRoute}:${action}`

const loading = ref(false)
const initialLoading = ref(true)
const operating = ref(false)
const exporting = ref(false)
const saving = ref(false)
const uploading = ref(false)
const dialogLoading = ref(false)
const skuLoading = ref(false)
const previewLoading = ref(false)
const showSearch = ref(true)
const rows = ref([])
const total = ref(0)
const selectedRows = ref([])
const warehouses = ref([])
const owners = ref([])
const transports = ref([])
const ways = ref([{ value: 10, label: '打托' }, { value: 20, label: '不打托' }])
const uploadFiles = ref([])
const detailImportRef = ref(null)
const skuOptions = ref([])
const activeSkuIndex = ref(-1)
const totalPCSRefs = ref([])
const previewFileUrl = ref('')
// originalDetailQtyMap 记录编辑前本单各SKU数量，编辑保存校验库存时要把本单原占用加回去。
const originalDetailQtyMap = ref({})
// 编辑时只有仓库和货主没变，才允许把本单原数量加回可用库存。
const originalWarehouseId = ref(null)
const originalOwner = ref('')
let activeSkuSearchKey = ''
let lastSkuSearchKey = ''
let lastSkuSearchAt = 0
let suppressSkuFocusUntil = 0

const queryParams = ref({ page: 1, rows: 10, filterRuleList: [], sort: '', order: '' })
const reloadCurrentPage = () => {
  queryParams.value.page = 1
  // SearchForm 的筛选条件已经保存在 filterRuleList，激活刷新时只重新查，不清空条件。
  loadList()
}
const { markLoaded } = useReloadOnActivated(reloadCurrentPage)
const dialog = reactive({ visible: false, mode: 'add' })
const uploadDialog = reactive({ visible: false, row: null, type: '', title: '', filePaths: [], previewPath: '' })
const form = reactive(createEmptyForm())
const allFileTypes = [
  { type: 'fba', label: 'FBA贴', prop: 'fbaPath' },
  { type: 'tt', label: '托贴', prop: 'ttPath1' },
  { type: 'bol', label: 'BOL', prop: 'bolPath2' },
  { type: 'tdh', label: '提单', prop: 'tdhPath3' }
]
// fileTypes 是录入页可处理的附件类型，录入页只处理 FBA 贴。
const fileTypes = computed(() => allFileTypes.filter(p => p.type === 'fba'))

const searchColumns = computed(() => [
  { label: '系统单号', prop: 'sysOrderNo', component: 'input', op: 'contains', width: '180px' },
  { label: 'FBAID', prop: 'fbaid', component: 'input', op: 'contains', width: '180px' },
  { label: '货主', prop: 'ownId', component: 'select', dict: 'owner', op: 'equal', width: '160px', props: { filterable: true } },
  { label: '仓库', prop: 'warehouseId', component: 'select', dict: 'warehouse', op: 'equal', width: '160px' },
  { label: 'SKU', prop: 'sku', component: 'input', op: 'contains', width: '180px' },
  { label: '是否打托', prop: 'way', component: 'select', dict: 'way', op: 'equal', width: '140px' },
  { label: '备注', prop: 'memo', component: 'input', op: 'contains', width: '180px' }
])

const dicts = computed(() => ({ owner: owners.value, warehouse: warehouses.value, way: ways.value }))
// dialogTitle 根据弹窗模式显示新增、编辑或详情标题。
const dialogTitle = computed(() => `${dialog.mode === 'add' ? '新增' : dialog.mode === 'edit' ? '编辑' : '详情'}${pageName}`)
const attachmentPermMap = {
  fba: { upload: 'UploadFba', delete: 'DeleteFba' },
  tt: { upload: 'UploadTt', delete: 'DeleteTt' },
  bol: { upload: 'UploadBol', delete: 'DeleteBol' },
  tdh: { upload: 'UploadTdh', delete: 'DeleteTdh' }
}
const canUploadCurrentFile = computed(() => hasAttachmentPerm('upload'))
const canDeleteCurrentFile = computed(() => hasAttachmentPerm('delete'))
// masterMergeColumns 表示 SKU 前需要合并的主单字段列数；新增单据日期后要同步纳入主表合并范围。
const masterMergeColumns = 10
const skuResultColumns = [
  { label: 'SKU', prop: 'sku', width: 220 },
  { label: '库存数量', prop: 'qty', width: 100 },
  { label: '占用数量', prop: 'occQty', width: 100 },
  { label: '剩余数量', prop: 'remainQty', width: 100 },
  { label: 'L(inch)', prop: 'length', width: 90 },
  { label: 'W(inch)', prop: 'width', width: 90 },
  { label: 'H(inch)', prop: 'height', width: 90 },
  { label: 'LBS', prop: 'weight', width: 90 },
  { label: '仓库', prop: 'warehouseName', width: 120 }
]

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
  // 默认带一条明细，新增时用户可以直接录入第一行。
  return {
    id: 0,
    pickNo: '',
    fbaid: '',
    // 单据日期默认当天，和入库单、出库单新增体验保持一致。
    orderDate: new Date().toISOString().slice(0, 10),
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
    details: [createEmptyDetail()]
  }
}

function createEmptyDetail() {
  return { sku: '', mskn: '', fnsku: '', l: 0, w: 0, h: 0, lbs: 0, eachPallet: 0, totalCTN: 0, totalPCS: null, stockQty: null, totalPLTS: 0, totalWeight: null, pltstype: '', rowSpan: 1 }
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

function toApiPayload() {
  const owner = owners.value.find(p => String(p.value) === String(form.ownId))
  const warehouse = warehouses.value.find(p => Number(p.value) === Number(form.warehouseId))
  // 保存时把显示名称一起带回后端，列表和日志可以直接展示仓库、货主名称。
  return {
    ...form,
    fBAID: form.fbaid,
    owner: owner?.label || form.owner,
    warehouse: warehouse?.label || form.warehouse,
    details: form.details.map(d => {
      const { stockQty, ...detail } = d
      return {
        ...detail,
        sKU: d.sku,
        mSKN: d.mskn,
        fNSKU: d.fnsku,
        lBS: d.lbs,
        pLTSType: d.pltstype
      }
    })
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

async function openAdd() {
  dialog.mode = 'add'
  resetForm()
  originalDetailQtyMap.value = {}
  originalWarehouseId.value = null
  originalOwner.value = ''
  dialog.visible = true
  dialogLoading.value = true
  try {
    // 新增弹窗也等待基础下拉加载完成，避免仓库、货主还没回来时用户先操作明细。
    await loadDicts()
  } finally {
    dialogLoading.value = false
  }
}

async function openEdit() {
  await openModel('edit')
}

async function openDetail() {
  await openModel('detail')
}

async function openFinishEdit() {
  const row = selectedRows.value[0]
  if (!row) return
  finishDialog.visible = true
  finishDialogLoading.value = true
  Object.assign(finishForm, { id: row.id, transport: null, appointmentTime: '', trackNo: '', freight: null })
  try {
    // 完成页编辑只取主表物流补充字段，避免使用大编辑弹窗时误动明细。
    const [, res] = await Promise.all([loadDicts(), api.value.getModelById(row.id)])
    const data = normalizeMaster(res.data || {})
    Object.assign(finishForm, {
      id: data.id,
      transport: data.transport ?? null,
      appointmentTime: formatDateTime(data.appointmentTime),
      trackNo: data.trackNo || '',
      freight: data.freight ?? null
    })
  } finally {
    finishDialogLoading.value = false
  }
}

async function openModel(mode) {
  const row = selectedRows.value[0]
  if (!row) return
  dialog.mode = mode
  resetForm()
  dialog.visible = true
  dialogLoading.value = true
  try {
    // 修改/详情需要同时加载基础下拉和单据明细，保持和入库单弹窗一致的 loading 体验。
    const [, res] = await Promise.all([loadDicts(), api.value.getModelById(row.id)])
    const data = normalizeMaster(res.data || {})
    originalDetailQtyMap.value = buildDetailQtyMap(data.details || [])
    originalWarehouseId.value = data.warehouseId ?? data.WarehouseId
    originalOwner.value = data.owner || data.Owner || ''
    resetForm({
      ...data,
      fbaid: data.fbaid || data.fBAID,
      orderDate: formatDate(data.orderDate) || new Date().toISOString().slice(0, 10),
      ownId: resolveOwnerValue(data),
      // 详情接口没有明细时仍补一条空行，避免编辑弹窗出现空表格。
      details: data.details?.length ? data.details : [createEmptyDetail()]
    })
  } finally {
    dialogLoading.value = false
  }
}

function buildDetailQtyMap(details) {
  return (details || []).reduce((map, item) => {
    const sku = String(item.sku || item.sKU || '').trim().toLowerCase()
    if (sku) {
      map[sku] = (map[sku] || 0) + Number(item.totalPCS ?? item.TotalPCS ?? 0)
    }
    return map
  }, {})
}

function addDetail() {
  form.details.push(createEmptyDetail())
}

function removeDetail(index) {
  form.details.splice(index, 1)
}

function openDetailImport() {
  if (detailImportRef.value) {
    detailImportRef.value.value = ''
    detailImportRef.value.click()
  }
}

async function handleDetailImport(event) {
  const file = event.target.files?.[0]
  if (!file) return
  if (!/\.(xls|xlsx)$/i.test(file.name)) {
    ElMessage.warning('只能导入xls或xlsx文件')
    return
  }

  try {
    const XLSX = await import('xlsx')
    const buffer = await file.arrayBuffer()
    const workbook = XLSX.read(buffer, { type: 'array' })
    const sheet = workbook.Sheets[workbook.SheetNames[0]]
    const rows = XLSX.utils.sheet_to_json(sheet, { defval: '' })
    const details = rows.map(mapExcelRowToDetail).filter(row => row.sku)
    if (!details.length) {
      ElMessage.warning('Excel里没有可导入的SKU明细')
      return
    }
    // 明细导入以 Excel 为准覆盖当前行，避免旧手输数据和导入数据混在一起。
    form.details = details
    ElMessage.success(`导入${details.length}条明细`)
  } catch (error) {
    ElMessage.error('Excel解析失败，请检查模板格式')
  }
}

function mapExcelRowToDetail(row) {
  const get = (...keys) => {
    const key = keys.find(name => row[name] !== undefined && row[name] !== '')
    return key ? row[key] : ''
  }
  // 兼容旧 PLTS 表头和常见英文表头，方便直接用旧模板导入。
  return {
    sku: String(get('SKU', 'sku')).trim(),
    mskn: String(get('FBA箱贴SKU', 'MSKN', 'mskn')).trim(),
    fnsku: String(get('产品贴条形码', 'FNSKU', 'fnsku')).trim(),
    l: toNumber(get('L(inch)', 'L', 'l')),
    w: toNumber(get('W(inch)', 'W', 'w')),
    h: toNumber(get('H(inch)', 'H', 'h')),
    lbs: toNumber(get('LBS', 'lbs')),
    eachPallet: toNumber(get('EachPallet', 'Each Pallet', 'eachPallet')),
    totalCTN: toNumber(get('TotalCTN', '箱数', 'totalCTN')),
    totalPCS: toNumber(get('TotalPCS', 'PCS', 'totalPCS')),
    totalPLTS: toNumber(get('TotalPLTS', '托数', 'totalPLTS')),
    totalWeight: toNumber(get('TotalWeight(lbs)', 'TotalWeight', 'totalWeight')),
    pltstype: String(get('打托方式', 'PLTSType', 'pltstype')).trim(),
    rowSpan: 1
  }
}

function toNumber(value) {
  const numberValue = Number(value)
  return Number.isFinite(numberValue) ? numberValue : 0
}

async function downloadDetailTemplate() {
  const XLSX = await import('xlsx')
  const headers = [[
    'SKU',
    'FBA箱贴SKU',
    '产品贴条形码',
    'L(inch)',
    'W(inch)',
    'H(inch)',
    'LBS',
    'EachPallet',
    'TotalCTN',
    'TotalPCS',
    'TotalPLTS',
    'TotalWeight(lbs)',
    '打托方式'
  ]]
  const ws = XLSX.utils.aoa_to_sheet(headers)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'LTL明细')
  XLSX.writeFile(wb, 'LTL明细导入模板.xlsx')
}

function handleOwnerChange(value) {
  const owner = owners.value.find(p => String(p.value) === String(value))
  form.owner = owner?.label || ''
  // 货主切换后旧的SKU下拉结果不再可靠，清空后重新按新货主查询。
  skuOptions.value = []
}

function resolveOwnerValue(data) {
  const ownId = data.ownId ?? data.OwnId
  const ownerCode = data.owner ?? data.Owner
  const owner = owners.value.find(p => String(p.value) === String(ownId) || String(p.label) === String(ownId) || String(p.label) === String(ownerCode))
  // 兼容旧数据里 OwnId 存货主Code的情况，回显时统一转成货主Id。
  return owner ? String(owner.value) : (ownId ? String(ownId) : '')
}

async function searchSku(query, row) {
  if (!form.warehouseId || !form.ownId) {
    ElMessage.warning('请先选择仓库和货主')
    return
  }
  const keyword = query || ''
  const searchKey = `${form.warehouseId}|${form.ownId}|${keyword}`
  const now = Date.now()
  // 下拉展开和 remote-method 可能触发同一查询，这里拦住重复请求，避免全局拦截器提示“数据正在处理”。
  if ((skuLoading.value && activeSkuSearchKey === searchKey) || (lastSkuSearchKey === searchKey && now - lastSkuSearchAt < 500)) {
    return
  }
  activeSkuSearchKey = searchKey
  skuLoading.value = true
  try {
    // LTL SKU 下拉复用出库单库存占用接口，保证仓库、货主、可用库存口径一致。
    const res = await codeAll.getInvAndOccList({
      page: 1,
      rows: 30,
      sort: '',
      order: '',
      filterRuleList: [
        { field: 'sku', op: 'contains', value: keyword },
        { field: 'warehouseId', op: 'equal', value: form.warehouseId },
        { field: 'ownerId', op: 'equal', value: String(form.ownId) }
      ]
    })
    skuOptions.value = (res.data?.rows || []).map(normalizeSkuOption)
  } finally {
    lastSkuSearchKey = searchKey
    lastSkuSearchAt = Date.now()
    activeSkuSearchKey = ''
    skuLoading.value = false
  }
}

function normalizeSkuOption(item) {
  return {
    ...item,
    id: item.id ?? item.Id ?? item.productId ?? item.ProductId,
    productId: item.productId ?? item.ProductId,
    sku: item.sku || item.sKU || item.SKU,
    qty: item.qty ?? item.Qty ?? 0,
    occQty: item.occQty ?? item.OccQty ?? 0,
    remainQty: item.remainQty ?? item.RemainQty ?? 0,
    length: item.length ?? item.Length ?? 0,
    width: item.width ?? item.Width ?? 0,
    height: item.height ?? item.Height ?? 0,
    weight: item.weight ?? item.Weight ?? 0
  }
}

function handleSkuInputFocus(row, index) {
  if (Date.now() < suppressSkuFocusUntil) {
    return
  }
  activeSkuIndex.value = index
  // 聚焦时允许空关键字查询，和出库单一样直接展示当前仓库、货主下可用SKU。
  searchSku(row.sku || '', row)
}

function handleSkuInput(value, row, index) {
  if (Date.now() < suppressSkuFocusUntil) {
    return
  }
  row.productId = undefined
  activeSkuIndex.value = index
  searchSku(value || '', row)
}

function handleSkuClear(row) {
  row.sku = ''
  row.productId = undefined
  row.l = 0
  row.w = 0
  row.h = 0
  row.lbs = 0
  row.stockQty = null
  refreshTotalWeight(row)
}

function handleSkuSelect(product, row, index) {
  if (!product) return
  // 选中SKU后会把焦点切到TotalPCS，短时间内忽略SKU输入框触发的focus/input，避免弹层又被打开。
  suppressSkuFocusUntil = Date.now() + 300
  closeSkuPanel()
  row.sku = product.sku
  row.productId = product.productId || product.id
  // 选择SKU后自动带出产品档案里的长宽高重量，减少手工录入错误。
  row.l = toNumber(product.length)
  row.w = toNumber(product.width)
  row.h = toNumber(product.height)
  row.lbs = toNumber(product.weight)
  row.stockQty = toNumber(product.remainQty)
  // 选中 SKU 后让用户直接录入 PCS，原来的 0 清空掉更符合连续录入。
  if (toNumber(row.totalPCS) === 0) {
    row.totalPCS = null
  }
  refreshTotalWeight(row)
  nextTick(() => {
    // Element Plus popover 行点击后可能收到二次事件，这里再关一次保证下拉层消失。
    closeSkuPanel()
    // 等弹层收起和表格重绘结束后再聚焦，否则焦点可能仍留在SKU输入框上。
    setTimeout(() => focusTotalPCSInput(index), 0)
  })
}

function closeSkuPanel() {
  activeSkuIndex.value = -1
  skuOptions.value = []
}

function setTotalPCSRef(el, index) {
  if (el) {
    totalPCSRefs.value[index] = el
  }
}

function focusTotalPCSInput(index) {
  const inputNumber = totalPCSRefs.value[index]
  inputNumber?.focus?.()
  inputNumber?.$el?.querySelector?.('input')?.focus?.()
  inputNumber?.$el?.querySelector?.('input')?.select?.()
}

function refreshTotalWeight(row) {
  // LTL总重量按PCS数量和单件重量计算，避免SKU选中后还要手工二次计算。
  row.totalWeight = row.totalPCS === null || row.totalPCS === '' ? null : Number((toNumber(row.totalPCS) * toNumber(row.lbs)).toFixed(2))
}

async function submitForm() {
  // 前端先做基础必填校验，后端还会再校验一次，防止绕过页面提交。
  if (!form.orderDate) {
    ElMessage.warning('请选择单据日期')
    return
  }
  if (!form.fbaid) {
    ElMessage.warning('FBAID不能为空')
    return
  }
  if (!form.warehouseId) {
    ElMessage.warning('请选择仓库')
    return
  }
  if (!form.ownId) {
    ElMessage.warning('请选择货主')
    return
  }
  if (!form.transport) {
    ElMessage.warning('请选择运输方式')
    return
  }
  if (!form.details.length) {
    ElMessage.warning('至少需要一条明细')
    return
  }
  const invalidDetailIndex = form.details.findIndex(p => !String(p.sku || '').trim() || p.totalPCS === null || p.totalPCS === '' || Number(p.totalPCS) <= 0)
  if (invalidDetailIndex >= 0) {
    // SKU 和 PCS 是打托明细最小业务闭环：没有 SKU 无法占用库存，没有 PCS 无法计算箱数/重量。
    ElMessage.warning(`第${invalidDetailIndex + 1}行明细SKU和PCS不能为空，PCS必须大于0`)
    return
  }
  if (Number(form.details[0]?.totalPLTS || 0) <= 0) {
    ElMessage.warning('第一行TotalPLTS不能为0或者为空')
    return
  }
  const stockCheck = validateFormStock()
  if (!stockCheck.valid) {
    ElMessage.warning(stockCheck.message)
    return
  }
  saving.value = true
  try {
    const payload = toApiPayload()
    const res = dialog.mode === 'add' ? await api.value.add(payload) : await api.value.edit(payload)
    if (res.status === 'ok') {
      ElMessage.success('保存成功')
      dialog.visible = false
      await loadList()
    } else {
      ElMessage.error(res.msg || '保存失败')
    }
  } finally {
    saving.value = false
  }
}

function validateFormStock() {
  const currentOwner = owners.value.find(p => String(p.value) === String(form.ownId))?.label || form.owner || ''
  const canAddOriginalQty = dialog.mode === 'edit'
    && Number(form.warehouseId) === Number(originalWarehouseId.value)
    && String(currentOwner).toLowerCase() === String(originalOwner.value).toLowerCase()
  const stockMap = {}
  const requestMap = {}
  form.details.forEach(item => {
    const sku = String(item.sku || '').trim()
    if (!sku) return
    const key = sku.toLowerCase()
    requestMap[key] = (requestMap[key] || 0) + Number(item.totalPCS || 0)
    if (item.stockQty !== null && item.stockQty !== undefined && item.stockQty !== '') {
      stockMap[key] = Number(item.stockQty || 0)
    }
  })

  for (const key of Object.keys(requestMap)) {
    if (stockMap[key] === undefined) {
      continue
    }
    const availableQty = stockMap[key] + (canAddOriginalQty ? Number(originalDetailQtyMap.value[key] || 0) : 0)
    if (requestMap[key] > availableQty) {
      // 前端只拦截下拉已带出库存的明细；后端仍会按数据库实时库存做最终校验。
      return { valid: false, message: `${key}库存不足，可用库存${availableQty}，打托数量${requestMap[key]}` }
    }
  }
  return { valid: true, message: '' }
}

async function submitFinishInfo() {
  if (!finishForm.transport) {
    ElMessage.warning('请选择运输方式')
    return
  }
  saving.value = true
  try {
    const res = await api.value.editFinishInfo({ ...finishForm })
    if (res.status === 'ok') {
      ElMessage.success('保存成功')
      finishDialog.visible = false
      await loadList()
    } else {
      ElMessage.error(res.msg || '保存失败')
    }
  } finally {
    saving.value = false
  }
}

async function handlePrimary() {
  await changeStatus(api.value.primaryByIds, primaryText)
}

async function handleUnPrimary() {
  await changeStatus(api.value.unprimaryByIds, returnText)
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

async function handleDelete() {
  const ids = selectedRows.value.map(p => p.id)
  await ElMessageBox.confirm('确定删除选中的打托单吗？', '提示')
  operating.value = true
  try {
    const res = await api.value.delete(ids)
    if (res.status === 'ok') {
      ElMessage.success('删除成功')
      await loadList()
    } else {
      ElMessage.error(res.msg || '删除失败')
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
  if (!value) return ''
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) return value
  const pad = n => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

function formatDateTime(value) {
  if (!value) return ''
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) return value
  const pad = n => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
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

.required-column-star {
  color: #f56c6c;
  margin-right: 3px;
}
</style>
