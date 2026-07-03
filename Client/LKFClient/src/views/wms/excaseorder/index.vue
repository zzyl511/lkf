<template>
  <div class="outbound-finish-page">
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
            <el-button type="info" icon="Document" :disabled="!currentMaster" @click="openHandle">
              处理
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

      <el-table 
        v-loading="loading" 
        :data="excaseorderList" 
        border  
        @selection-change="handleSelectionChange"
        row-key="id"
      >
        <el-table-column type="selection" width="45" align="center" />
        <el-table-column label="编号" type="index" width="55" align="center" />
        <el-table-column prop="caseId" label="异常ID" width="200" align="center" />
        <el-table-column prop="owner" label="货主" width="110" align="center"/>
        <el-table-column label="说明" min-width="280" align="left" show-overflow-tooltip>
          <template #default="{ row }">
            <span>
              {{ getRemarkDisplay(row) }}
            </span>
          </template>
        </el-table-column>
        
        <el-table-column prop="status" label="状态" width="200" align="center">
          <template #default="{ row }">
            {{ getStatusText(row.status) }}
          </template>
        </el-table-column>
        <el-table-column prop="tjr" label="提交人" width="110" align="center" />
        <el-table-column prop="createDateTime" label="操作时间" width="200" align="center">
          <template #default="{ row }">
            {{ formatDateTime(row.createDateTime) }}
          </template>
        </el-table-column>

      </el-table>

      <!-- 分页组件 -->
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

<script setup name="WmsExcaseOrder">
import { computed, getCurrentInstance, markRaw, nextTick,onMounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import SearchForm from '@/components/Generic/SearchForm.vue'
import Pagination from '@/components/Pagination/index.vue'
import codeAll from '@/api/code/code'
import { loadDictData } from '@/utils/dicthelper'
import { createApiModule } from '@/api/api-template'
import dayjs from 'dayjs'
// API 模块
const apiExCaseOrder = createApiModule({
  controller: 'excaseorder',
})

const { proxy } = getCurrentInstance()

// 字典数据
const statusops = ref([])
const owners = ref([])
const cltypes = ref([])

// 列表数据
const excaseorderList = ref([])

// 加载状态
const loading = ref(false)
const exporting = ref(false)
const operating = ref(false)

// 查询参数
const showSearch = ref(true)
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
  { label: '异常ID', prop: 'caseId', component: 'input', op: 'contains', width: '180px' },
  { label: '追踪号', prop: 'trackNo', component: 'input', op: 'contains', width: '180px' },
  { label: '货主', prop: 'owner', component: 'select', dict: 'owner', op: 'equal', width: '180px',props: {filterable: true,}  },
  { label: '处理类型', prop: 'clType', component: 'select', dict: 'cltype', op: 'equal', width: '160px' },
  { label: '状态', prop: 'status', component: 'select', dict: 'statusop', op: 'equal', width: '180px' },
  { label: '提交人', prop: 'tjr', component: 'input', op: 'contains', width: '180px' },
  { label: '处理备注', prop: 'clRemark', component: 'input', op: 'contains', width: '200px' },
  { label: '操作时间', prop: 'createDateTime', component: 'daterange', op: 'between', width: '240px' },
])
// 获取合并后的说明显示
const getRemarkDisplay = (row) => {
  let result = ''
  
  // 追踪号
  if (row.trackNo) {
    result += row.trackNo
  }
  
  // 处理类型
  if (row.clType) {
    const clTypeText = getClTypeText(row.clType)
    if (result) {
      result += `-${clTypeText}`
    } else {
      result += clTypeText
    }
  }

  return result || '暂无说明'
}

// 字典数据
const dicts = computed(() => {
  const result = {
    statusop: statusops.value,
    owner: owners.value,
    cltype: cltypes.value,
  }
  console.log('dicts 计算属性:', result)
  return result
})

// 当前选中的主单
const currentMaster = computed(() => selectedMasters.value[0] || null)

// 选中的 ID 列表
const selectedIds = computed(() => selectedMasters.value.map(row => row.id).filter(Boolean))

// 页面初始化
onMounted(async () => {
  await loadDicts()
  await loadList()
})

// 加载字典数据
const loadDicts = async () => {
  try {
    console.log('开始加载字典数据...')
    
    // 加载状态字典 (type=18)
    const statusData = await loadDictData(
      () => codeAll.getDicListByType('18'),
      (data) => {
        console.log('状态字典原始数据:', data)
        if (!Array.isArray(data)) return []
        return data.map((item) => ({
          value: item.value, // 确保是字符串
          label: item.name,
        }))
        .filter(item => {
            // ❌ 过滤掉 value 为 '30' 或 '已删除' 的项
            // 根据实际情况修改过滤条件
            return item.value !== 30
          })
      }
    ).catch((error) => {
      console.error('加载状态字典失败:', error)
      return []
    })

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

    // 加载处理类型字典 (type=19)
    const cltypeData = await loadDictData(
      () => codeAll.getDicListByType('19'),
      (data) => {
        console.log('处理类型字典原始数据:', data)
        if (!Array.isArray(data)) return []
        return data.map((item) => ({
          value: item.value,
          label: item.name,
        }))
      }
    ).catch((error) => {
      console.error('加载处理类型字典失败:', error)
      return []
    })

    // 赋值
    statusops.value = statusData
    owners.value = ownersData
    cltypes.value = cltypeData

    console.log('状态字典:', statusops.value)
    console.log('货主字典:', owners.value)
    console.log('处理类型字典:', cltypes.value)

  } catch (error) {
    console.error('加载字典失败:', error)
    ElMessage.error('加载字典数据失败')
  }
}

// 获取列表数据
const getList = async () => {
  try {
    loading.value = true
    const response = await apiExCaseOrder.getList(queryParams.value)
    console.log('列表接口返回:', response)
    
    if (response?.data) {
      excaseorderList.value = response.data.rows || []
    } else {
      excaseorderList.value = []
    }
  } catch (error) {
    console.error('获取列表失败:', error)
    ElMessage.error('获取列表失败')
    excaseorderList.value = []
  } finally {
    loading.value = false
  }
}

// 加载列表
const loadList = async () => {
  selectedMasters.value = []
  await getList()
}

// 搜索
const handleSearch = (filterRules) => {
  queryParams.value.page = 1
  queryParams.value.filterRuleList = filterRules || []
  loadList()
}

// 重置
const handleReset = () => {
  queryParams.value.page = 1
  queryParams.value.filterRuleList = []
  loadList()
}

// 选择变化
const handleSelectionChange = (selection) => {
  const map = new Map()
  selection.forEach((row) => {
    if (row.id && !map.has(row.id)) {
      map.set(row.id, row)
    }
  })
  selectedMasters.value = Array.from(map.values())
  console.log('选中的主单:', selectedMasters.value)
}

// 获取处理类型文本
const getClTypeText = (clType) => {
  if (!clType) return ''
  const item = cltypes.value.find(item => item.value === clType)
  console.log(`查找处理类型: ${clType}, 结果:`, item)
  return item ? item.label : clType
}

// 获取状态文本
const getStatusText = (status) => {
  if (!status) return ''
  const item = statusops.value.find(item => item.value === status)
  console.log(`查找状态: ${status}, 结果:`, item)
  return item ? item.label : status
}

// 只显示日期
const formatDate = (value) => {
  if (!value) return ''
  return dayjs(value).format('YYYY-MM-DD')
}

// 显示日期+时间（到分钟）
const formatDateTime = (value) => {
  if (!value) return ''
  return dayjs(value).format('YYYY-MM-DD HH:mm')
}

// 打开新增
const openAdd = async () => {
  const module = await import('./components/add.vue')
  detailDialog.component = markRaw(module.default || module)
  detailDialog.props = {
    title: '新增异常处理',
    mode: 'add',
    show: true,
    formData: {},
  }
  detailDialog.visible = true
}

// 打开编辑
const openEdit = async () => {
  if (selectedMasters.value.length !== 1) {
    ElMessage.warning('请选择一条数据')
    return
  }

  const module = await import('./components/edit.vue')
  detailDialog.component = markRaw(module.default || module)
  detailDialog.props = {
    title: `编辑异常处理 - ${currentMaster.value.caseId || currentMaster.value.id}`,
    mode: 'edit',
    show: true,
    formData: currentMaster.value,
  }
  detailDialog.visible = true
}

// 打开详情
const openDetail = async () => {
  if (!currentMaster.value) {
    ElMessage.warning('请选择一条数据')
    return
  }

  const module = await import('./components/detail.vue')
  detailDialog.component = markRaw(module.default || module)
  detailDialog.props = {
    title: `异常处理详情 - ${currentMaster.value.caseId || currentMaster.value.id}`,
    mode: 'detail',
    show: true,
    formData: currentMaster.value,
  }
  detailDialog.visible = true
}

// 打开处理
const openHandle = async () => {
  if (!currentMaster.value) {
    ElMessage.warning('请选择一条数据')
    return
  }

  const module = await import('./components/handle.vue')
  detailDialog.component = markRaw(module.default || module)
  detailDialog.props = {
    title: `异常处理 - ${currentMaster.value.caseId || currentMaster.value.id}`,
    mode: 'handle',
    show: true,
    formData: currentMaster.value,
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
    '是否确认删除选中的异常处理单？', 
    () => apiExCaseOrder.delete(selectedIds.value), 
    '删除成功'
  )
}

// 关闭弹窗
// 关闭弹窗
const closeDetailDialog = () => {
  // 先关闭 visible
  detailDialog.visible = false
  // 使用 nextTick 延迟清除组件，确保 DOM 更新完成
  nextTick(() => {
    detailDialog.component = null
    detailDialog.props = {}
  })
}

// 弹窗成功回调
const handleDialogSuccess = async () => {
  closeDetailDialog()
  await loadList()
}

// 导出
const handleExport = async () => {
  exporting.value = true

  try {
    const XLSX = await import('xlsx')
    const exportRows = excaseorderList.value.map((row, index) => ({
      编号: index + 1,  // 使用索引+1作为编号
      异常ID: row.caseId || '',
      货主: row.owner,
      说明: `${row.trackNo}-${getClTypeText(row.clType)}` || '暂无说明',
      状态: getStatusText(row.status),
      创建日期: formatDateTime(row.createDateTime),
      提交人: row.tjr || '',
      处理备注: row.clRemark || '',
    }))

    const worksheet = XLSX.utils.json_to_sheet(exportRows)
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, '异常处理')
    XLSX.writeFile(workbook, `异常处理_${new Date().toISOString().slice(0, 10)}.xlsx`)
    ElMessage.success('导出成功')
  } catch (error) {
    console.error('导出失败:', error)
    ElMessage.error('导出失败')
  } finally {
    exporting.value = false
  }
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
</style>
