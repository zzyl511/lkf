<template>
  <div class="inventory-report-container">
    <!-- 查询表单 -->
    <el-form :model="queryForm" ref="queryFormRef" :inline="true" class="query-form">
      <el-form-item label="仓库：" prop="warehouseIds">
        <el-select
    v-model="queryForm.warehouseIds"
    multiple
    clearable
    collapse-tags
    placeholder="Select"
    popper-class="custom-header"
    :max-collapse-tags="1"
    style="width: 350px"
  >
    <template #header>
      <el-checkbox
        v-model="checkAll"
        :indeterminate="indeterminate"
        @change="handleCheckAll"
      >全部
      </el-checkbox>
    </template>
    <el-option
      v-for="item in warehouseOptions"
      :key="item.value"
      :label="item.label"
      :value="item.value"
    >
  </el-option>
  </el-select>
      </el-form-item>
      <el-form-item label="商品" prop="sku">
        <el-input
          v-model="queryForm.sku"
          placeholder="请输入SKU模糊查询"
          style="width: 220px;"
          clearable
          @keyup.enter="handleSearch"
        />
      </el-form-item>
          <el-form-item label="货主" prop="ownerId">
              <el-select
                v-model="queryForm.ownerId"
                filterable
                placeholder="请选择货主"
                style="width: 150px;"
                :disabled="isOwnerRole"
              >
                <el-option
                  v-for="item in owners"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="handleSearch" icon="Search">
          查询
        </el-button>
        <el-button @click="handleExport" type="success" icon="Download" v-permi="['Inventory:Export']">
          导出
        </el-button>
      </el-form-item>
    </el-form>

    <!-- 数据表格 -->
    <div class="table-container">
      <el-table
      id="exportTable"
        :data="tableData"
        border
        height="800"
        style="width: 100%"
        :row-class-name="tableRowClassName"
        :span-method="arraySpanMethod"
        :cell-style="{'vertical-align': 'middle' }"
      >
        <!-- 序号列 -->
        <el-table-column
          label="序号"
          width="80"
          prop="index"
          align="center"
        />
        
        <!-- SKU列 -->
        <el-table-column
          prop="sku"
          label="SKU"
          min-width="120"
          width="200"
          align="center"
        />
        
        <!-- 仓库列 -->
        <el-table-column
  prop="warehouse"
  label="仓库"
  min-width="120"
  align="center"
>
  <template #default="{ row }">
    <template v-if="row.warehouseId&& !row.isMain"">
      <el-link 
        type="primary" 
        :underline="false"
        @click="handleSkuLog(row.warehouseId, row.productId)"
      >
        {{ row.warehouse }}
      </el-link>
    </template>
    <template v-else>
      {{ row.warehouse }}
    </template>
  </template>
</el-table-column>
        
        <!-- 库存数量列 -->
        <el-table-column
          prop="qty"
          label="库存数量"
          min-width="120"
          align="center"
        > <template #default="{ row }">
    <template v-if="row.warehouseId&& !row.isMain">
      <el-link 
        type="primary" 
        :underline="false"
        @click="handleInventoryGroup(row.warehouseId, row.productId)"
      >
        {{ row.qty }}
      </el-link>
    </template>
    <template v-else>
      {{ row.qty }}
    </template>
  </template></el-table-column>
          <!-- 占用数量列 -->
        <el-table-column
          prop="occQty"
          label="占用数量"
          min-width="120"
          align="center"
        > <template #default="{ row }">
    <template v-if="row.warehouseId&& !row.isMain">
      <el-link 
        type="primary" 
        :underline="false"
        @click="handleInventoryOcc(row.warehouseId, row.productId)"
      >
        {{ row.occQty }}
      </el-link>
    </template>
    <template v-else>
      {{ row.occQty }}
    </template>
  </template>
      </el-table-column>
      </el-table>
    </div>
    <div>
      <!-- 在表格后面添加对话框 -->
  <InventoryGroupQty
  title="库存分组详情"
        :show="dialogQtyVisible"
        :params="dialogQtyParams"
        @close="handleQtyDialogClose"
      />
<!-- 占用数量对话框 -->
      <InventoryOccQty
        :show="dialogOccQtyVisible"
        title="占用数量详情"
        :params="dialogOccQtyParams"
        @close="handleOccQtyDialogClose"
      />

      <InventorySkuLog
      title="sku记录详情"
        :show="dialogSkuLogVisible"
        :params="dialogSkuLogParams"
        @close="handleSkuLogDialogClose"
      />

    </div>
  </div>
</template>

<script setup name="WmsInventoryReport">
import { ref, reactive, onMounted,defineAsyncComponent } from 'vue'
import { ElMessage } from 'element-plus'
import codeAll from '@/api/code/code'
import reportApi from '@/api/wms/report'
import { loadDictData } from '@/utils/dicthelper'
import { xlsxExport } from '@/utils/toXlsx'
import useUserStore from '@/store/modules/user'
import { getUserProfile } from "@/api/system/user"
const userStore = useUserStore()
const state = reactive({
  user: {},
  roleGroup: {},
  postGroup: {}
})
const checkAll = ref(false)
const indeterminate = ref(false)
// 直接导入两个不同的组件
const InventoryGroupQty = defineAsyncComponent(() => 
  import('./inventoryGroup.vue').then(module => module.default || module)
)

const InventoryOccQty = defineAsyncComponent(() => 
  import('./inventoryOcc.vue').then(module => module.default || module)
)
const InventorySkuLog = defineAsyncComponent(() => 
  import('./skuLog.vue').then(module => module.default || module)
)

function getUser() {
    return getUserProfile(userStore.id).then(response => {
        state.user = response.data
        state.roleGroup = response.roleGroup
        state.postGroup = response.postGroup
    })
}
// 添加对话框相关响应式变量
const dialogQtyVisible = ref(false)
const dialogOccQtyVisible = ref(false)
const dialogSkuLogVisible=ref(false)
const dialogQtyParams = ref({})
const dialogOccQtyParams = ref({})
const dialogSkuLogParams=ref({})
const handleInventoryGroup = (warehouseId, productId) => {
 // const url = `/Report/WMSInventoryGroupReport?sku=${encodeURIComponent(sku)}&warehouseId=${warehouseId}`
 // window.open(url, '_blank')
 // 改为设置对话框参数并显示
 dialogQtyParams.value = {
    productId: productId,
    warehouseId: warehouseId,
    timestamp: Date.now(),
    source: 'inventory-report'
  }
  dialogQtyVisible.value = true
  console.log('打开库存数量对话框:', dialogQtyParams.value)
}
// 查看占用数量报表
const handleInventoryOcc = (warehouseId, productId) => {
  dialogOccQtyParams.value = {
    productId: productId,
    warehouseId: warehouseId,
    timestamp: Date.now(),
    source: 'inventory-report'
  }
  dialogOccQtyVisible.value = true
  console.log('打开占用数量对话框:', dialogOccQtyParams.value)
}

// 查看SKU日志
const handleSkuLog = (warehouseId, productId) => {
  dialogSkuLogParams.value={
       productId: productId,
    warehouseId: warehouseId,
    timestamp: Date.now(),
    source: 'inventory-report'
  }
  dialogSkuLogVisible.value=true
  console.log('打开skulog对话框:', dialogOccQtyParams.value)
}
// 对话框关闭处理
const handleQtyDialogClose = () => {
  dialogQtyVisible.value = false
  dialogQtyParams.value = {}
}
const handleOccQtyDialogClose = () => {
  dialogOccQtyVisible.value = false
  dialogOccQtyParams.value = {}
}
const handleSkuLogDialogClose = () => {
  dialogSkuLogVisible.value = false
  dialogSkuLogParams.value = {}
}

// 查询表单数据
const queryForm = reactive({
  warehouseIds: [],
  sku: ''
})

// 仓库选项
const warehouseOptions = ref([])
const owners = ref([])
// 判断是否为货主角色
const isOwnerRole = computed(() => {
    // 检查角色名称是否为"货主"
    // 根据实际情况可能需要调整角色名称的判断逻辑
        console.log('当前用户 roleName:', state.user.roleName)
    if (state.user.roleName=== '货主') {
        return true
    }
    return false
})

// 表格数据
const tableData = ref([])
// 页面加载时初始化
onMounted(async() => {
  await Promise.all([loadDicts(), getUser()])
  queryForm.ownerId=state.user.ownId
// await loadDicts()
//  loadReportData()
})
// 处理仓库选择逻辑
const handleWarehouseSelection = (newVal, oldVal) => {
  // 如果没有选择任何项，直接返回
  if (!newVal || newVal.length === 0) {
    checkAll.value = false
    indeterminate.value = false
  }else if (newVal.length === warehouseOptions.value.length) {
    checkAll.value = true
    indeterminate.value = false
  } else {
    indeterminate.value = true
  }
  
}

const handleCheckAll = (val) => {
  indeterminate.value = false
  if (val) {
   queryForm.warehouseIds = warehouseOptions.value.map(item => item.value)
  } else {
    queryForm.warehouseIds = []
  }
}
// 监听仓库选择变化
watch(() => queryForm.warehouseIds, (newVal, oldVal) => {
  handleWarehouseSelection(newVal, oldVal)
}, { deep: true })

const loadDicts = async () => {
  try {
    console.log('开始加载字典数据...')
    const [warehousesData, ownersData] = await Promise.all([
      loadDictData(codeAll.getCodeWarehouse, (data) =>
        data.map((item) => ({
          value: item.id,
          label: item.code,
        }))
      ).catch((error) => {
        console.error('加载仓库数据失败:', error)
        return []
      }),
      loadDictData(codeAll.getEnableOwnerList, (data) =>
        data.map((item) => ({
          value: Number(item.id),
          label: item.code,
        }))
      ).catch((error) => {
        console.error('加载货主数据失败:', error)
        return []
      }),
    ])
    warehouseOptions.value = warehousesData
    owners.value = ownersData
  } catch (error) {
    console.error('加载失败:', error)
  }
}


// 加载报表数据
const loadReportData = async () => {
  try {
   // 处理仓库ID参数
    let warehouseIdsParam = [...(queryForm.warehouseIds || [])]
    
    // 如果包含"全选"选项，则移除它
    if (warehouseIdsParam && warehouseIdsParam.includes('ALL')) {
      warehouseIdsParam = warehouseIdsParam.filter(id => id !== 'ALL')
      
      // 如果没有其他仓库ID，则传递空数组表示查询全部
  //    if (warehouseIdsParam.length === 0) {
  //      warehouseIdsParam = originalWarehouseOptions.value.map(item => item.value)
  //   }
    }
    
    if (!warehouseIdsParam.length) {
      warehouseIdsParam = warehouseOptions.value.map(item => item.value)
    }

    const params = {
      warehouseIds: warehouseIdsParam,
      sku: queryForm.sku?.trim() || undefined,
      ownerId:queryForm.ownerId,
    }
    
    console.log('查询参数:', params)
    
    const response = await reportApi.InventoryReport(params)
    
    if (response.status === 'ok' && response.code === 0) {
      tableData.value = formatTableData(response.data)
    } else {
      ElMessage.error('加载数据失败')
    }
  } catch (error) {
    console.error('加载报表数据失败:', error)
    ElMessage.error('加载报表数据失败')
  }
}

// 格式化表格数据
const formatTableData = (apiData) => {
  const formattedData = []
  let globalIndex = 1

  // 1. 按 SKU 对所有数据进行分组
  const skuGroups = {}
  apiData.forEach(item => {
    if (!skuGroups[item.sku]) {
      skuGroups[item.sku] = []
    }
    skuGroups[item.sku].push(item)
  })

  // 2. 处理每个 SKU 组
  Object.keys(skuGroups).forEach(sku => {
    const skuItems = skuGroups[sku]
    const skuStartIndex = formattedData.length
    let skuGroupRowCount = 0
    let totalQty = 0
    let totalOccQty = 0
    let totalHwcQty = 0
    let totalHwcOccQty = 0

    // 为每个仓库创建行
    skuItems.forEach((item, index) => {
      const isFirstWarehouseInGroup = index === 0
      const row = {
        index: isFirstWarehouseInGroup ? globalIndex : '',
        sku: isFirstWarehouseInGroup ? sku : '',
        productId: item.productId,
        warehouse: item.warehousecode,
        warehouseId: item.warehouseId,
        qty: item.qty || 0,
        occQty: item.occQty || 0,
        hwcQty: item.hwcQty || 0,
        hwcOccQty: item.hwcOccQty || 0,
        isTotal: false,
        isAllTotal: false,
        rowKey: `${sku}-${item.warehouseId}-${index}`,
        isSkuGroupFirstRow: index === 0,
        skuGroupStart: skuStartIndex
      }

      formattedData.push(row)
      skuGroupRowCount++
      totalQty += item.qty || 0
      totalOccQty += item.occQty || 0
      totalHwcQty += item.hwcQty || 0
      totalHwcOccQty += item.hwcOccQty || 0
    })

    // 为 SKU 组添加合计行（如果有多个仓库）
    if (skuItems.length > 1) {
      const totalRow = {
        index: '',
        sku: '',
        warehouse: '合计',
        qty: totalQty,
        occQty: totalOccQty,
        hwcQty: totalHwcQty,
        hwcOccQty: totalHwcOccQty,
        isTotal: true,
        isAllTotal: false,
        rowKey: `${sku}-total`,
        isSkuGroupFirstRow: false,
        skuGroupStart: skuStartIndex
      }
      formattedData.push(totalRow)
      skuGroupRowCount++
    }

    // 更新 SKU 组第一行的跨行信息
    for (let i = skuStartIndex; i < formattedData.length; i++) {
      if (formattedData[i].isSkuGroupFirstRow) {
        formattedData[i].skuGroupRowCount = skuGroupRowCount
        break
      }
    }

    globalIndex++
  })

  // 3. 计算整个表格的总计（现在只统计普通包）
  let totalAllQty = 0
  let totalAllOccQty = 0
  let totalAllHwcQty = 0
  let totalAllHwcOccQty = 0

  apiData.forEach(item => {
    totalAllQty += item.qty || 0
    totalAllOccQty += item.occQty || 0
    totalAllHwcQty += item.hwcQty || 0
    totalAllHwcOccQty += item.hwcOccQty || 0
  })

  // 添加总计行
  const finalTotalRow = {
    index: '总计',
    sku: '',
    warehouse: '',
    qty: totalAllQty,
    occQty: totalAllOccQty,
    hwcQty: totalAllHwcQty,
    hwcOccQty: totalAllHwcOccQty,
    isAllTotal: true,
    isSkuGroupFirstRow: false,
    rowKey: 'total-all-data'
  }

  formattedData.push(finalTotalRow)
  return formattedData
}
// 合并单元格方法
const arraySpanMethod = ({ row, column, rowIndex, columnIndex }) => {

  // 如果是总计行
  if (row.isAllTotal) {
    if (column.property === 'index') {
      // 序号列显示"总计"，不合并
      return { rowspan: 1, colspan: 3 }
    } else if (column.property === 'sku' || column.property === 'warehouse') {
      // SKU和仓库列合并，显示为空
      return { rowspan: 0, colspan: 0 }
    }
    return {rowspan:1,colspan:1}
  }
  // 序号列合并逻辑
  if (column.property === 'index'||column.property === 'sku') {
    // 如果是SKU组的第一行
    if (row.isSkuGroupFirstRow && row.skuGroupRowCount && row.skuGroupRowCount > 1) {
      return {
        rowspan: row.skuGroupRowCount,  // 跨整个SKU组
        colspan: 1
      }
    }
    // 如果是SKU组的非第一行
    else if (!row.isSkuGroupFirstRow && row.index === '') {
      return {
        rowspan: 0,  // 隐藏单元格
        colspan: 0
      }
    }
  }

  // 默认不合并
  return { rowspan: 1, colspan: 1 }
}

// 查询按钮点击事件
const handleSearch = () => {
  loadReportData()
}

// 导出Excel
const handleExport = async () => {
/** 导出按钮操作 手动*/
xlsxExport('#exportTable', 'operation数据表')
}




// 行样式
const tableRowClassName = ({ row }) => {
  if (row.isTotal||row.isAllTotal) {
    return 'total-row'
  } else if (row.isMain) {
    return 'main-row'
  }
  return ''
}
</script>

<style scoped>
.inventory-report-container {
  padding: 20px;
/*  background-color: #f5f7fa;*/
  min-height: 100vh;
}
/*
.query-form {
  background-color: white;
  padding: 20px;
  border-radius: 4px;
  margin-bottom: 20px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.table-container {
  background-color: white;
  border-radius: 4px;
  padding: 20px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}
*/
.sub-sku-row {
  padding: 4px 0;
  border-bottom: 1px solid #ebeef5;
}

.sub-sku-row:last-child {
  border-bottom: none;
}

/* 合计行样式 */
:deep(.el-table__row.total-row) {
  background-color: #e8f4ff !important;
  font-weight: bold;
  color: #1d6dc8;
  border-top: 2px solid #c7e1ff;
}

:deep(.el-table__row.total-row .el-table__cell) {
  background-color: #e8f4ff !important;
  font-weight: bold;
  color: #1d6dc8;
}

/* 主包行样式 */
:deep(.el-table__row.main-row) {
  border-left: 3px solid #409eff;
}

.el-table {
  font-size: 14px;
}

.el-table :deep(.el-table__cell) {
  padding: 8px 0;
  vertical-align: top;  /* 确保内容顶部对齐 */
}

.el-link {
  font-size: 13px;
}
</style>
