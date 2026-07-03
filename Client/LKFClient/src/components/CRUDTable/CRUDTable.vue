<!-- CRUDTable.vue -->
<template>
  <div class="app-container" ref="tableContainer">
    <!-- 搜索区域 -->
    <el-row :gutter="10" class="mb8">
      <el-col v-for="(btn, index) in config.toolbarButtons" 
              :key="index" 
              :span="1.5">
        <!--
          工具栏按钮是否可点不在各业务页面里重复判断，统一交给 isToolbarButtonDisabled。
          业务页面只需要在按钮配置上写 requiresSelection / singleSelection。
        -->
        <el-button 
          :type="btn.type || 'primary'"
          :color="btn.color"
          :icon="btn.icon"
          :plain="btn.plain"
          :round="btn.round"
          v-hasPermi="btn.permission"
          @click="handleButtonClick(btn)"
          :disabled="isToolbarButtonDisabled(btn)"
          :loading="isButtonLoading(btn.action)"
        >
          {{ btn.text }}
        </el-button>
      </el-col>
      <right-toolbar 
       v-if="config.showRightToolbar !== false"
        v-model:showSearch="showSearch" 
        @queryTable="handleRefresh" 
        :columns="columns" 
      />
         <div v-else style="flex: 1;"></div>
    </el-row>
    <!-- 搜索表单 -->
    <SearchForm 
      :columns="config?.searchColumns"
      :show-search="showSearch"
      :loading="loading"
      :dicts="config.dicts"
      @search="handleQuery"
      @reset="handleReset"
      :disabled="!!_state.actionLock.action"
    />

    <!-- 数据表格 -->
    <el-table
      ref="tableRef"
      v-loading="loading"
      :data="tableData"
      :expand-row-keys="expands"
      highlight-current-row
      @current-change="handleCurrentChange"
      @selection-change="handleSelectionChange"
      border
      @sort-change="handleSort"
      :row-key="config.rowKey || 'id'"
      :default-expand-all="config.expand?.defaultExpanded"
      :tree-props="config.treeProps"
      :lazy="config.lazy"
      :load="config.lazy ? handleLoadTreeNode : undefined"
      :max-height="tableHeight"
      :style="{ minHeight: '300px' }"
       :row-style="handleRowStyle"
      :row-class-name="handleRowClassName"
      :class="{ 'is-locked': !!_state.actionLock.action }"
    >
      <!-- Expand 列 -->
      <el-table-column
        v-if="config.expand?.enabled"
        type="expand"
        width="60"
        :fixed="config.expand?.fixed"
      >
        <template #default="{ row, $index }">
          <slot
            v-if="$slots.expand"
            name="expand"
            :row="row"
            :index="$index"
          />
        </template>
      </el-table-column>

      <!-- 选择列 -->
      <el-table-column
        v-if="config.table?.selection"
        type="selection"
        width="55"
        align="center"
      />

      <!-- 序号列 -->
      <el-table-column
        v-if="config.table?.index !== false"
        label="序号"
        align="center"
        type="index"
        width="60"
        fixed
      >
        <template #default="scope">
          <span v-if="config.treeProps?.treeIndex">
            {{ scope.row.treeIndex }}
          </span>
          <span v-else>
            {{ (queryParams.page - 1) * queryParams.rows + scope.$index + 1 }}
          </span>
        </template>
      </el-table-column>

      <!-- 数据列 -->
      <el-table-column
        v-for="(column, index) in columns"
        :key="column.prop || index"
        :label="column.label"
        :prop="column.prop"
        :align="column.align || 'left'"
        :width="column.width"
        :sortable="column.sortable || 'custom'"
        :fixed="column.fixed"
        :show-overflow-tooltip="column.showOverflowTooltip !== false"
      >
        <template #default="scope">
          <!-- 自定义列插槽 -->
          <slot
            v-if="column.slot"
            :name="column.slot"
            :row="scope.row"
            :index="scope.$index"
          />
          
          <!-- 格式化器 -->
          <template v-else-if="column.formatter">
            {{ column.formatter(scope.row[column.prop], scope.row) }}
          </template>
          <!-- 状态标签 -->
          <template v-else-if="column.tag">
            <el-tag 
              :type="getTagType(scope.row[column.prop], column.tag)" 
              size="small"
            >
              {{ getTagText(scope.row[column.prop], column.tag) }}
            </el-tag>
          </template>
          <!-- 字典翻译 -->
          <template v-else-if="column.dict">
            {{ getDictLabel(column.dict, scope.row[column.prop]) }}
          </template>
          <!-- 默认显示 -->
          <template v-else>
            {{ formatFieldValue(scope.row[column.prop], column) }}
          </template>
        </template>
      </el-table-column>

      <!-- 操作列 -->
      <el-table-column
        v-if="config.table?.operationColumn"
        label="操作"
        align="center"
        :width="config.table.operationWidth || 200"
        class-name="small-padding fixed-width"
        :fixed="config.table.operationFixed"
      >
        <template #default="scope">
          <el-button-group>
            <el-tooltip
              v-for="(btn, index) in config.rowButtons"
              :key="index"
              :content="btn.tooltip"
              placement="top"
            >
              <el-button
                link
                :type="btn.type || 'primary'"
                :icon="btn.icon"
                :disabled="isButtonDisabled(btn, scope.row)"
                v-hasPermi="btn.permission"
                @click="handleRowButtonClick(btn, scope.row)"
                :loading="isRowButtonLoading(btn.action, scope.row)"
              >
                {{ btn.showText !== false ? btn.text : '' }}
              </el-button>
            </el-tooltip>
          </el-button-group>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页 -->
    <pagination
      v-if="showPagination"
      v-show="total > 0"
      :total="total"
      v-model:page="queryParams.page"
      v-model:limit="queryParams.rows"
      :page-sizes="config.pagination?.pageSizes || [10, 20, 50, 100]"
      @pagination="handlePagination"
      :layout="paginationLayout"
      :disabled="!!_state.actionLock.action"
    />

    <!-- 动态弹窗 -->
    <GenericDialog
      v-if="currentDialog.visible"
      :show="currentDialog.visible"
      :mode="currentDialog.mode"
      :form-data="currentDialog.data"
      :config="dialogConfig"
      @close="closeDialog"
      @success="handleDialogSuccess"
    />

    <!-- 自定义弹窗 -->
    <component
      v-if="customDialog.visible"
      :is="customDialog.component"
      v-bind="customDialog.props"
      v-on="customDialog.events"
    />

    <!-- 组件弹窗 -->
    <component
      v-if="componentDialog.visible"
      :is="componentDialog.component"
      v-bind="componentDialog.props"
      v-on="componentDialog.events"
      @close="closeComponentDialog"
      @success="handleComponentDialogSuccess"
    />

    <!-- 空状态 -->
  <!--  <el-empty
      v-if="!loading && tableData.length === 0"
      :description="emptyText"
      :image-size="emptyImageSize"
    >
      <template v-if="$slots.empty" #image>
        <slot name="empty"></slot>
      </template>
      <template v-if="$slots['empty-description']" #description>
        <slot name="empty-description"></slot>
      </template>
    </el-empty>-->
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onUnmounted, watch, nextTick,onActivated  } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import GenericDialog from '../Generic/DefaultDialog.vue'
import SearchForm from '../Generic/SearchForm.vue'
import { withLoading, withExcelDownload } from '@/utils/loading'
import dataformat from '@/utils/dataformat' 
import { useTable } from './useTable.js'
import { ButtonHandler } from './button-handlers.js'
import { ErrorHandler, CacheManager,debounce } from './table-utils.js'
import { extractTableDOM, getTableDataAsJSON, getTableAsArray } from './tableDOMExtractor'
import {  exportToExcel, extractExportData, exportToPdf,exportToPdfBlob, } from './tableExport'
// Props
const props = defineProps({
  config: {
    type: Object,
    required: true,
 //   default: () => createCRUDConfig()
  },
  autoLoad: {
    type: Boolean,
    default: true,
  },
  cacheEnabled: {
    type: Boolean,
    default: false
  },
  paginationLayout: {
    type: String,
    default: 'total, sizes, prev, pager, next, jumper'
  },
  emptyText: {
    type: String,
    default: '暂无数据'
  },
  emptyImageSize: {
    type: Number,
    default: 200
  },
  tableHeight: {
    type: Number,
    default: 0
  }
})
const { _state, _runButton } = props.config
// Emits
const emit = defineEmits([
  'button-click',
  'row-button-click',
  'dialog-success',
  'selection-change',
  'current-change',
  'sort-change',
  'error',
   'open-dialog',
   'close'
])
const tableRef = ref()
const expands=ref([])
// 组合式函数
const table = useTable(props.config)
const { 
  loading, showSearch, tableData, total, selectedRows, currentRow, ids, queryParams,
  showPagination, columns, getList, handleSearch, resetQuery, handleCurrentChange,
  handleSelectionChange, sortMethod, loadTreeNode
} = table

// 清空展开行的方法
const clearAllExpands = () => {
  expands.value=[]
}

const dialogConfig = computed(() => ({
  dialogWidth: props.config.dialogWidth || '600px',
  labelWidth: props.config.labelWidth || '100px',
  disabled: currentDialog.mode === 'detail',
  ...props.config
}))

// 弹窗控制
const currentDialog = reactive({
  visible: false,
  mode: '',
  data: null
})

const customDialog = reactive({
  visible: false,
  component: null,
  props: {},
  events: {}
})

const componentDialog = reactive({
  visible: false,
  component: null,
  props: {},
  events: {}
})
// 状态管理
const initialized = ref(false)
const isLoading = ref(false)
const lastConfigHash = ref('')
let configWatchCleanup = null

// 计算配置哈希值
const getConfigHash = (config) => {
  if (!config) return ''
  try {
    return JSON.stringify(config)
  } catch {
    return ''
  }
}
// 安全的 getList 包装
const safeGetList = async () => {
  if (isLoading.value) {
    console.warn('表格正在加载中，跳过重复请求')
    return
  }
  isLoading.value = true
  try {
    clearAllExpands()
    await getList()
  } finally {
    isLoading.value = false
  }
}

// 初始化表格
const initializeTable = async () => {
  if (initialized.value) {
    return
  }
  
  // 记录初始配置哈希
  lastConfigHash.value = getConfigHash(props.config)
  
  if (props.autoLoad) {
    await safeGetList()
  }
  
  initialized.value = true
}
/**
 * 行样式规则（配置驱动）
 */
const handleRowStyle = ({ row }) => {
  const rules = props.config.display?.rowStyleRules

  if (!Array.isArray(rules)) return {}

  for (const rule of rules) {
    if (typeof rule.match === 'function' && rule.match(row)) {
      return rule.style || {}
    }
  }

  return {}
}
/**
 * 行 class 规则
 */
const handleRowClassName = ({ row }) => {
  const rules = props.config.display?.rowClassRules

  if (!Array.isArray(rules)) return ''

  return rules
    .filter(rule => typeof rule.match === 'function' && rule.match(row))
    .map(rule => rule.className)
    .join(' ')
}
// 处理配置变化
const handleConfigChange = async (newConfig, oldConfig) => {
  // 如果表格未初始化，跳过
  if (!initialized.value) {
    return
  }
  
  // 比较配置是否真的发生了变化
  const newHash = getConfigHash(newConfig)
  const oldHash = getConfigHash(oldConfig)
  
  if (newHash === oldHash) {
    // 配置没有实质性变化，跳过
    return
  }
  
  console.log('检测到配置变化，重新加载表格数据')
  lastConfigHash.value = newHash
  
  // 重新初始化表格
  await safeGetList()
}

// 设置配置监听
const setupConfigWatcher = () => {
  // 清理之前的监听
  if (configWatchCleanup) {
    configWatchCleanup()
    configWatchCleanup = null
  }
  
  // 防抖处理配置变化
  let debounceTimer = null
  
  configWatchCleanup = watch(
    () => props.config,
    (newConfig, oldConfig) => {
      // 防抖：避免 computed 配置的频繁触发
      clearTimeout(debounceTimer)
      debounceTimer = setTimeout(() => {
        handleConfigChange(newConfig, oldConfig)
      }, 300)
    },
    { deep: true, immediate: false }
  )
}

// 重置表格
const resetTable = () => {
  initialized.value = false
  lastConfigHash.value = ''
  isLoading.value = false
  
  // 重置表格数据
  tableData.value = []
  selectedRows.value = []
  currentRow.value = null
  ids.value = []
  total.value = 0
  queryParams.value = {
    page: 1,
    rows: 30,
  }
}

// 重新加载
const reloadTable = async () => {
  resetTable()
  await initializeTable()
}

// 工具实例
const errorHandler = ErrorHandler.getInstance()
const buttonHandler = new ButtonHandler()
const cacheManager = new CacheManager()

// 按钮加载状态
const buttonLoading = ref({})
const rowButtonLoading = ref({})

// 表格高度自适应
const tableContainer = ref()
const tableHeight = ref(props.tableHeight || 0)

let resizeObserver = null


// 方法
const updateTableHeight = () => {
  if (tableContainer.value) {
    const rect = tableContainer.value.getBoundingClientRect()
    const windowHeight = window.innerHeight
    tableHeight.value = windowHeight - rect.top - 120
  }
}

const isButtonLoading = (action) => {
  return buttonLoading.value[action] || false
}

const isRowButtonLoading = (action, row) => {
  const key = `${action}_${row.id}`
  return rowButtonLoading.value[key] || false
}

// 工具栏按钮是否置灰。
// 这里是按钮置灰的统一入口：业务页面不要自己去写 selectedRows.length 判断，统一通过配置字段控制。
// requiresSelection: true 代表“至少选一条才能点”，适合审核、取消审核、入库、出库、推送仓库等批量接口。
// singleSelection: true 代表“必须只选一条才能点”，适合编辑、详情这种只能打开一张单的操作。
// context 里放的是当前行、已选行、ids 等常用数据，方便以后如果某个按钮需要自定义 disabled(context) 也能扩展。
const isToolbarButtonDisabled = (btn) => {
  if (!!_state.actionLock.action) {
    return true
  }

  const context = {
    row: currentRow.value,
    rows: selectedRows.value,
    ids: ids.value,
    config: props.config,
    queryParams: queryParams.value,
  }

  if (typeof btn.disabled === 'function') {
    return btn.disabled(context)
  }

  if (btn.disabled) {
    return true
  }

  if (btn.singleSelection) {
    return ids.value.length !== 1
  }

  if (btn.requiresSelection) {
    return ids.value.length < 1
  }

  return false
}

const isButtonDisabled = (btn, row) => {
  if (typeof btn.disabled === 'function') {
    return btn.disabled(row)
  }
  return btn.disabled || false
}

const getDictLabel = (dictName, value) => {
  return cacheManager.getDictLabel(dictName, value, props.config.dicts || {})
}

const getTagType = (value, tagConfig) => {
  if (typeof tagConfig === 'function') {
    return tagConfig(value)
  }
  if (Array.isArray(tagConfig)) {
    const item = tagConfig.find(item => item.value === value)
    return item?.type || 'primary'
  }
  return 'primary'
}

const getTagText = (value, tagConfig) => {
  if (typeof tagConfig === 'function') {
    return tagConfig(value)
  }
  if (Array.isArray(tagConfig)) {
    const item = tagConfig.find(item => item.value === value)
    return item?.label || value
  }
  return value
}

const formatFieldValue = (value, column) => {
  if (value === undefined || value === null || value === '') {
    return ''
  }
  
  if (column.dict && props.config.dicts?.[column.dict]) {
    return getDictLabel(column.dict, value)
  }
  
  return dataformat.formatFieldValue(value, column)
}

// 工具栏按钮点击
const handleButtonClick = async (btn) => {

  const lock = btn.lockSelf
  try {
    if(lock){
      _state.actionLock.action=btn.action
      _state.actionLock.loading=true
    }

    buttonLoading.value[btn.action] = true
    
    const context = {
      row: currentRow.value,
      rows: selectedRows.value,
      ids: ids.value,
      config: props.config,
      queryParams: queryParams.value,
      getList,
      emit,
      btn,
      openDialog,
      openComponentDialog,
    }
    
    if (btn.handler) {
      await buttonHandler.execute(btn.handler, context)
    } else {
      await executeDefaultHandler(btn.action, context)
    }
  } catch (error) {
    errorHandler.handleError(error, { action: btn.action })
  } finally {
    buttonLoading.value[btn.action] = false
    if (lock) {
      _state.actionLock.action = null
      _state.actionLock.loading = false
    }
  }
}

// 行按钮点击
const handleRowButtonClick = async (btn, row) => {
  try {
    const key = `${btn.action}_${row.id}`
    rowButtonLoading.value[key] = true
    
    currentRow.value = row
    ids.value = [row.id]
    
    const context = {
      row,
      rows: [row],
      ids: [row.id],
      config: props.config,
      queryParams: queryParams.value,
      getList,
      emit,
      btn
    }
    
    if (btn.handler) {
      await buttonHandler.execute(btn.handler, context)
    } else {
      await executeDefaultHandler(btn.action, context)
    }
  } catch (error) {
    errorHandler.handleError(error, { action: btn.action })
  } finally {
    const key = `${btn.action}_${row.id}`
    delete rowButtonLoading.value[key]
  }
}

// 默认处理器
const executeDefaultHandler = async (action, context) => {
  const defaultHandlers = {
    'add': () => openDialog('add'),
    'edit': () => {
      if (!context.row) {
        ElMessage.warning('请先选择一条数据')
        return
      }
      openDialog('edit')
    },
    'delete': () => handleDelete(),
    'details': () => {
      if (!context.row) {
        ElMessage.warning('请先选择一条数据')
        return
      }
      openDialog('detail')
    },
    'export': () => handleExport()
  }
  
  if (defaultHandlers[action]) {
    await defaultHandlers[action]()
  } else {
    emit('button-click', action, context.btn)
  }
}

// 打开弹窗
const openDialog = async (mode, defaultValues = {}) => {
  if (mode !== 'add' && !currentRow.value) {
    ElMessage.warning('请先选择一条数据')
    return
  }
  
  currentDialog.mode = mode
  
  let formData = mode === 'add' ? { ...defaultValues } : { ...currentRow.value }
  
  // 执行表单数据加载钩子
  if (props.config.onFormLoad) {
    try {
      formData = await props.config.onFormLoad(formData, mode) || formData
    } catch (error) {
      errorHandler.handleError(error, { action: 'onFormLoad', silent: true })
    }
  }
  
  // 执行字段级别的加载钩子
  for (const column of props.config.tableColumns) {
    if (column.onFormLoad) {
      try {
        const result = await column.onFormLoad(formData, mode, {
          field: column,
          row: currentRow.value
        })
        if (result && typeof result === 'object') {
          formData = { ...formData, ...result }
        }
      } catch (error) {
        console.error(`字段 ${column.prop} 的 onFormLoad 执行失败:`, error)
      }
    }
  }
  
  currentDialog.data = formData
  currentDialog.visible = true
}

// 关闭弹窗
const closeDialog = () => {
  currentDialog.visible = false
  currentDialog.mode = ''
  currentDialog.data = null
}

// 弹窗操作成功
const handleDialogSuccess = () => {
  closeDialog()
  safeGetList()
  emit('dialog-success')
}
// 打开组件弹窗
const openComponentDialog = (options) => {
  const { 
    component, 
    props = {}, 
    events = {},
    config = {}  // 接收额外配置
  } = options
  const { onSuccess, onError } = config
  console.log('打开组件弹窗，组件:', component)
  
  // 处理 props
  const dialogProps = {
    ...props,
    visible: true
  }

  // 处理事件
  const dialogEvents = { ...events }

  componentDialog.component = component
  componentDialog.props = dialogProps
  componentDialog.events = dialogEvents
  componentDialog.visible = true
}

// 关闭组件弹窗
const closeComponentDialog = () => {
  componentDialog.visible = false
  componentDialog.component = null
  componentDialog.props = {}
  componentDialog.events = {}
}

// 组件弹窗操作成功
const handleComponentDialogSuccess = async (result) => {
  console.log('组件弹窗操作成功:', result)
  closeComponentDialog()
  safeGetList() // 刷新列表
  emit('dialog-success', result)
}

// 删除
const handleDelete = async () => {
  if (ids.value.length === 0) {
    ElMessage.warning('请先选择要删除的数据')
    return
  }
  
  try {
    await ElMessageBox.confirm(
      `是否确认删除选中的${ids.value.length}条数据？`,
      '警告',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
        dangerouslyUseHTMLString: true
      }
    )
    
    if (props.config.api.delete) {
      await props.config.api.delete(ids.value)
    }
    
    ElMessage.success('删除成功')
    emit('dialog-success')
    await safeGetList()
    currentRow.value = null
    ids.value = []
    selectedRows.value = []
  } catch (error) {
    errorHandler.handleError(error, { action: 'delete' })
  }
}
const  handleExportPdf=async(options = {}) => {
  const { headerRow, bodyRows } = extractExportData({
    columns: columns.value,
    tableData: tableData.value,
    getDictLabel,
    getTagText,
    formatFieldValue
  })

  await exportToPdf({
    fileName: `${props.config.module?.name || '数据'}表_${new Date().toISOString().slice(0, 10)}.pdf`,
    title: props.config.module?.name || '数据报表',
    headerRow,
    bodyRows,
    ...options
  })
  }
   /**
   * 生成 PDF 的 Blob 数据（可配合窗口监控模块使用）
   */
 const handleExportPdfBlob= async (options = {}) => {
    const { headerRow, bodyRows } = extractExportData({
      columns: columns.value,
      tableData: tableData.value,
      getDictLabel,
      getTagText,
      formatFieldValue
    })

    return exportToPdfBlob({
      title: props.config.module?.name || '数据报表',
      headerRow,
      bodyRows,
      ...options
    })
  }

// 导出
const handleExport = async () => {
  try {
    if (props.config.api.export) {
      await withExcelDownload(
        () => props.config.api.export(queryParams.value),
        `${props.config.module?.name || '数据'}导出.xlsx`,
        '正在导出数据，请稍候...',
        { 
          showSuccess: true, 
          successMsg: '导出成功',
          showError: true
        }
      )
    } else {
      await withLoading(
        () => exportToExcelLocal(),
        '正在生成Excel文件...',
        { 
          showSuccess: true, 
          successMsg: '导出成功',
          showError: true
        }
      )
    }
  } catch (error) {
    errorHandler.handleError(error, { action: 'export' })
  }
}
// 前端导出
const exportToExcelLocal = async () => {
  const { headerRow, bodyRows } = extractExportData({
    columns: columns.value,
    tableData: tableData.value,
    getDictLabel,
    getTagText,
    formatFieldValue
  })

  await exportToExcel({
    fileName: `${props.config.module?.name || '数据'}表.xlsx`,
    headerRow,
    bodyRows
  })
}

// 分页处理
const handlePagination = (pagination) => {
  queryParams.value.page = pagination.page
  queryParams.value.rows = pagination.limit
  safeGetList()
}

// 刷新
const handleRefresh = () => {
  safeGetList()
}

// 搜索
const handleQuery = debounce((filterRules) => {
  handleSearch(filterRules)
}, 300)

// 重置
const handleReset = () => {
  resetQuery()
}

// 排序
const handleSort = (e) => {
  sortMethod(e)
  emit('sort-change', { 
    prop: e.prop, 
    order: e.order === 'ascending' ? 'asc' : (e.order === 'descending' ? 'desc' : null) 
  })
}

// 树形节点懒加载
const handleLoadTreeNode = async (row, treeNode, resolve) => {
  return loadTreeNode(row, treeNode, resolve)
}

// 暴露方法
defineExpose({
  getList: safeGetList,
  clearAllExpands,
handleRefresh: () => {
    if (props.autoLoad) {
      safeGetList()
    }
  },
  handleReset: () => {
    resetQuery()
    if (props.autoLoad) {
      safeGetList()
    }
  },
  reload: reloadTable,
  reset: resetTable,

  getSelectedRows: () => selectedRows.value,
  getCurrentRow: () => currentRow.value,
  getTableData: () => tableData.value,
  getQueryParams: () => queryParams.value,
  setQueryParams: (params) => {
    Object.assign(queryParams.value, params)
  },
  clearSelection: () => {
    selectedRows.value = []
    currentRow.value = null
    ids.value = []
  },
 /**
   * 获取 el-table 完整的 DOM 结构
   * @param {Object} options - 配置选项
   * @returns {string|Object}
   */
  getTableDOM: (options = {}) => {
    return extractTableDOM(tableRef, options)
  },

  /**
   * 获取表格数据的 JSON 格式
   */
  getTableDataAsJSON: () => {
    return getTableDataAsJSON(tableRef)
  },

  /**
   * 获取表格的纯文本数据（二维数组）
   */
  getTableAsArray: () => {
    return getTableAsArray(tableRef)
  },
   exportToPdf:(options={})=>handleExportPdf(options),
  exportToPdfBlob: (options = {}) =>handleExportPdfBlob(options),
  exportToExcel: () => exportToExcelLocal(),
})

// 生命周期
onMounted(() => {
    if (tableContainer.value && !props.tableHeight) {
    resizeObserver = new ResizeObserver(() => {
      updateTableHeight()
    })
    resizeObserver.observe(tableContainer.value)
  }
// 延迟初始化，确保DOM已渲染
  nextTick(async () => {
    await initializeTable()
    setupConfigWatcher()
  })
  if (!props.tableHeight) {
    nextTick(() => {
      updateTableHeight()
    })
  }
})
onActivated(async () => {
  await safeGetList()
})
onUnmounted(() => {
  if (configWatchCleanup) {
    configWatchCleanup()
  }
     if (resizeObserver) {
    resizeObserver.disconnect()
  }
  cacheManager.clearCache()
})

// 监听
watch(
  selectedRows,
  (newVal) => {
    emit('selection-change', newVal)
  },
  { deep: true, immediate: false }  // 添加 immediate: false
)

watch(
  currentRow,
  (newVal) => {
    emit('current-change', newVal)
  },
  { immediate: false }  // 添加 immediate: false
)
// 监听 props.autoLoad 的变化
watch(
  () => props.autoLoad,
  (newVal) => {
    if (newVal && !initialized.value) {
      initializeTable()
    }
  },
  { immediate: false }
)
</script>

<style scoped>
.app-container {
  padding: 20px;
  background-color: #fff;
  border-radius: 4px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  min-height: 500px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.mb8 {
  margin-bottom: 8px;
}

.el-table {
  margin-top: 20px;
  flex: 1;
}

:deep(.el-table__row) {
  transition: background-color 0.3s ease;
}

:deep(.el-table__row--current) {
  background-color: #f0f9ff !important;
}

:deep(.el-table__row:hover) {
  background-color: #f5f7fa;
}

:deep(.small-padding) .cell {
  padding: 8px 0;
}

:deep(.fixed-width) {
  width: 120px;
  min-width: 120px;
}

:deep(.el-table__empty-block) {
  min-height: 200px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.is-locked {
  pointer-events: none;
  opacity: 0.75;
}
</style>