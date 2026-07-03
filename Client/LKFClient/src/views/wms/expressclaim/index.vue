<template>
  <div class="expressclaim-page">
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
            <el-button type="primary" icon="Plus" @click="openAdd">
              新增
            </el-button>
            <el-button type="warning" icon="Edit" :disabled="selectedMasters.length !== 1" @click="openEdit">
              编辑
            </el-button>
            <el-button type="info" icon="Document" :disabled="!currentMaster" @click="openDetail">
              详情
            </el-button>
            <el-button type="danger" icon="Delete" :disabled="selectedMasters.length === 0" :loading="operating" @click="handleDelete">
              删除
            </el-button>
            <el-button type="warning" icon="Edit" :disabled="selectedMasters.length !== 1" @click="openEdit">
              索赔确认
            </el-button>

            <el-button type="success" icon="Download" :loading="exporting" @click="handleExport">
              导出
            </el-button>

            <el-button
            type="primary"
            icon="Upload"
            v-hasPermi="['CodeExpressZone:Import']"
            @click="handleImport()"
            >导入EXCEL
            </el-button>
                            
          </div>

          <div class="toolbar-right">
            <el-button circle icon="Search" @click="showSearch = !showSearch" />
            <el-button circle icon="Refresh" :loading="loading" @click="loadList" />
          </div>
        </div>
      </template>

      <el-table 
        v-loading="loading" 
        :data="expressclaimList" 
        border  
        @selection-change="handleSelectionChange"
        row-key="id"
      >
        <el-table-column type="selection" width="45" align="center" />
        <el-table-column label="编号" type="index" width="55" align="center" />
        <el-table-column prop="checkClaimType" label="索赔状态" width="140" align="center" />
        <el-table-column prop="guid" label="凭证" width="120" align="center" />
        <el-table-column prop="rq" label="日期" width="110" align="center">
          <template #default="{ row }">
            {{ formatDate(row.rq) }}
          </template>
        </el-table-column>
        <el-table-column prop="owner" label="货主" width="120" align="center" />
        <el-table-column prop="trackNo" label="跟踪号" width="180" align="center" />
        <el-table-column prop="claimType" label="索赔类型" width="200" align="center" show-overflow-tooltip/>
        <el-table-column prop="itemDescription" label="产品描述" min-width="180" align="center" show-overflow-tooltip />
        <el-table-column prop="qty" label="数量" width="80" align="center" />
        <el-table-column prop="unitCost" label="单价" width="100" align="center" />
        <el-table-column prop="currencyType" label="货币种类" width="90" align="center" />
        <el-table-column prop="shippingCost" label="运费" width="110" align="center" />
        <el-table-column prop="commodity" label="货品种类" min-width="140" align="center" show-overflow-tooltip />
        <el-table-column prop="contents" label="Type of Damage to Contents" min-width="140" align="center" show-overflow-tooltip />
        <el-table-column prop="packaging" label="Type of Damage to Outer Packaging" min-width="140" align="center" show-overflow-tooltip />
        <el-table-column prop="other" label="Other (Damage to Outer Packaging)" min-width="140" align="center" show-overflow-tooltip />
        <el-table-column prop="packagingMaterials" label="Packaging Materials" min-width="140" align="center" show-overflow-tooltip />
        <el-table-column prop="otherPackaging" label="Other (Packaging Materials)" min-width="140" align="center" show-overflow-tooltip />
        <el-table-column prop="additionalComments" label="Additional Comments" min-width="140" align="center" show-overflow-tooltip />
        <el-table-column prop="customerReferenceNumber" label="Customer Reference Number" min-width="140" align="center" show-overflow-tooltip />
        <el-table-column prop="part" label="Part" min-width="140" align="center" show-overflow-tooltip />
        <el-table-column prop="model" label="Model" min-width="140" align="center" show-overflow-tooltip />
        <el-table-column prop="manufacturer" label="Manufacturer" min-width="140" align="center" show-overflow-tooltip />
        <el-table-column prop="serialNumber" label="Serial Number" min-width="140" align="center" show-overflow-tooltip />
        <el-table-column prop="tjr" label="提交人" min-width="140" align="center" show-overflow-tooltip />
        <el-table-column prop="khbm" label="KH编码" min-width="140" align="center" show-overflow-tooltip />
        <el-table-column prop="createDateTime" label="Create Time" width="160" align="center">
          <template #default="{ row }">
            {{ formatDateTime(row.createDateTime) }}
          </template>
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

    <component
      :is="detailDialog.component"
      v-if="detailDialog.visible"
      v-bind="detailDialog.props"
      @close="closeDetailDialog"
      @success="handleDialogSuccess"
    />

    <ImportDialog
        ref="uploadComponentRef"
        :dialog-title="upload.title"
        :upload-url="upload.url"
        :templateUrl="templateurl"
        :upload-tag="'expressclaim'"
        @success="handleUploadSuccess"
        @error="handleUploadError"
        @getList="getList"
    >     
    </ImportDialog>
  </div>
</template>

<script setup>
import { computed, getCurrentInstance, markRaw, nextTick, onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import SearchForm from '@/components/Generic/SearchForm.vue'
import Pagination from '@/components/Pagination/index.vue'
import apiexpressclaim from '@/api/wms/expressclaim'
import dayjs from 'dayjs'
import { loadDictData } from '@/utils/dicthelper'
import codeAll from '@/api/code/code'

const uploadComponentRef = ref(null)
const upload = reactive({
  title: '索赔导入',
  url: import.meta.env.VITE_APP_BASE_API + '/ExpressClaim/Import'
})
const templateurl="/template/ExpressClaim-import-Template.xlsx"

const { proxy } = getCurrentInstance()

// 字典数据
const owners = ref([])
const cltypes = ref([])

// 列表数据
const expressclaimList = ref([])
const total = ref(0)

// 加载状态
const loading = ref(false)
const exporting = ref(false)
const operating = ref(false)

// 查询参数
const showSearch = ref(false)
const queryParams = ref({
  page: 1,
  rows: 10,
  filterRuleList: [],
  sort: '',
  order: '',
})

// 选中数据
const selectedMasters = ref([])

// 弹窗
const detailDialog = reactive({
  visible: false,
  component: null,
  props: {},
})

// 查询字段配置
const searchColumns = computed(() => [
  { label: '索赔状态', prop: 'checkClaimType', component: 'select', dict: 'checkClaimTypes', op: 'equal', width: '160px' },
  { label: '跟踪号', prop: 'trackNo', component: 'input', op: 'contains', width: '180px' },
  { label: '货主', prop: 'owner', component: 'select', dict: 'owner', op: 'equal', width: '180px',props: {filterable: true,}  },
  { label: '日期', prop: 'rq', component: 'daterange', op: 'between', width: '240px' },
  { label: '操作时间', prop: 'createDateTime', component: 'daterange', op: 'between', width: '240px' },
])

// 当前选中的主单
const currentMaster = computed(() => selectedMasters.value[0] || null)

// 选中的 ID 列表
const selectedIds = computed(() => selectedMasters.value.map(row => row.id).filter(Boolean))

// 字典数据
const dicts = computed(() => {
  const result = {
    owner: owners.value,
    checkClaimTypes: cltypes.value,
  }
  console.log('dicts 计算属性:', result)
  return result
})

// 页面初始化
onMounted(async () => {
  await loadDicts()
  await loadList()
})

// 加载字典数据
const loadDicts = async () => {
  try {
    console.log('开始加载字典数据...')
    
    // 加载货主字典
    const ownersData = await loadDictData(
      codeAll.getEnableOwnerList,
      (data) => {
        console.log('货主字典原始数据:', data)
        if (!Array.isArray(data)) return []
        return data.map((item) => ({
          value: item.code,
          label: item.code,
        }))
      }
    ).catch((error) => {
      console.error('加载货主字典失败:', error)
      return []
    })

    // 加载处理类型字典 (type=23)
    const cltypeData = await loadDictData(
      () => codeAll.getDicListByType('23'),
      (data) => {
        console.log('处理类型字典原始数据:', data)
        if (!Array.isArray(data)) return []
        return data.map((item) => ({
          value: item.name,
          label: item.name,
        }))
      }
    ).catch((error) => {
      console.error('加载处理类型字典失败:', error)
      return []
    })

    // 赋值
    owners.value = ownersData
    cltypes.value = cltypeData

    console.log('货主字典:', owners.value)
    console.log('处理类型字典:', cltypes.value)

  } catch (error) {
    console.error('加载字典失败:', error)
    ElMessage.error('加载字典数据失败')
  }
}
// 加载列表
const loadList = async () => {
  loading.value = true
  try {
    const response = await apiexpressclaim.getList(queryParams.value)
    if (response && response.data) {
      expressclaimList.value = response.data.rows || []
    } else if (response && response.rows) {
      expressclaimList.value = response.rows || []
    } else {
      expressclaimList.value = response || []
    }
  } catch (error) {
    console.error('加载列表失败:', error)
    ElMessage.error('加载列表失败')
  } finally {
    loading.value = false
  }
}

// 搜索
const handleSearch = (filterRules) => {
  queryParams.value.filterRuleList = filterRules || []
  queryParams.value.page = 1
  loadList()
}

// 重置
const handleReset = () => {
  queryParams.value.filterRuleList = []
  queryParams.value.page = 1
  loadList()
}

// 选择变化
const handleSelectionChange = (selection) => {
  selectedMasters.value = selection
}

// 打开新增
const openAdd = async () => {
  const comp = await import('./components/add.vue')
  detailDialog.component = markRaw(comp.default)
  detailDialog.props = {
    open: true,
    title: '新增索赔受理',
    mode: 'add',
  }
  detailDialog.visible = true
}

// 打开编辑
const openEdit = async () => {
  if (!currentMaster.value) {
    ElMessage.warning('请选择一条记录')
    return
  }
  const comp = await import('./components/edit.vue')
  detailDialog.component = markRaw(comp.default)
  detailDialog.props = {
    open: true,
    title: '编辑索赔受理',
    mode: 'edit',
    id: currentMaster.value.id,
  }
  detailDialog.visible = true
}

// 打开详情
const openDetail = async () => {
  if (!currentMaster.value) {
    ElMessage.warning('请选择一条记录')
    return
  }
  const comp = await import('./components/detail.vue')
  detailDialog.component = markRaw(comp.default)
  detailDialog.props = {
    open: true,
    title: '索赔受理详情',
    mode: 'detail',
    id: currentMaster.value.id,
  }
  detailDialog.visible = true
}

// 批量操作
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

// 删除
const handleDelete = async () => {
  await runBatchAction(
    '是否确认删除选中的索赔受理单？', 
    () => apiexpressclaim.delete(selectedIds.value), 
    '删除成功'
  )
}

// 关闭弹窗
const closeDetailDialog = () => {
  detailDialog.visible = false
  detailDialog.component = null
  detailDialog.props = {}
}

// 弹窗操作成功后刷新列表
const handleDialogSuccess = () => {
  closeDetailDialog()
  loadList()
}

// 导出
const handleExport = async () => {
  exporting.value = true

  try {
    const XLSX = await import('xlsx')
    const exportRows = expressclaimList.value.map((row, index) => ({
      跟踪号: row.trackNo || '',
      货主: row.owner,
      日期: formatDate(row.rq),
      索赔类型:row.claimType,
      产品描述:row.itemDescription,
      数量:row.qty,
      单价:row.unitCost,
      货币种类:row.currencyType,
      运费:row.shippingCost,
      货品种类:row.commodity,
      Contents:row.contents,
      Packaging:row.packaging,
      Other:row.other,
      PackagingMaterials:row.packagingMaterials,
      OtherPackaging:row.otherPackaging,
      AdditionalComments:row.additionalComments,
      CustomerReferenceNumber:row.customerReferenceNumber,
      Part:row.part,
      Model:row.model	,
      Manufacturer:row.manufacturer,
      SerialNumber:row.serialNumber,
    }))

    const worksheet = XLSX.utils.json_to_sheet(exportRows)
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, '索赔受理')
    XLSX.writeFile(workbook, `索赔受理_${new Date().toISOString().slice(0, 10)}.xlsx`)
    ElMessage.success('导出成功')
  } catch (error) {
    console.error('导出失败:', error)
    ElMessage.error('导出失败')
  } finally {
    exporting.value = false
  }
}

function handleImport() {
  if (uploadComponentRef.value) {
    uploadComponentRef.value.openDialog()
  }
}
function handleUploadSuccess()
{
    closeDetailDialog()
    loadList()
}

// 格式化日期
const formatDate = (date) => {
  if (!date) return '-'
  return dayjs(date).format('YYYY-MM-DD')
}

const formatDateTime = (dateTime) => {
  if (!dateTime) return '-'
  return dayjs(dateTime).format('YYYY-MM-DD HH:mm:ss')
}


</script>

<style scoped>
.expressclaim-page {
  padding: 0;
}

.table-card {
  margin-top: 10px;
}

.table-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.toolbar-left {
  display: flex;
  gap: 8px;
}

.toolbar-right {
  display: flex;
  gap: 8px;
}
</style>
