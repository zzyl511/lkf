<template>
  <GenericCRUD
    :config="crudConfig"
    :auto-load="true"
    @dialog-success="handleDialogSuccess"
  >
    <!-- 明细信息列 - 内嵌明细表格 -->
    <template #detailInfo="{ row }">
      <div class="detail-table-inner">
        <table class="mini-table" v-if="row.details && row.details.length > 0">
          <thead>
            <tr>
              <th class="col-index">#</th>
              <th class="col-sku">SKU</th>
              <th class="col-num">库存</th>
              <th class="col-num">盘库</th>
              <th class="col-num">差异</th>
              <th class="col-loc">库位</th>
              <th class="col-date">盘库日期</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(detail, idx) in row.details" :key="detail.id || idx">
              <td class="col-index">{{ idx + 1 }}</td>
              <td class="col-sku">
                <span class="sku-link" @click.stop="handleSkuClick(detail)">{{ detail.sku || '-' }}</span>
              </td>
              <td class="col-num">{{ detail.invQty ?? '-' }}</td>
              <td class="col-num">{{ detail.qty ?? '-' }}</td>
              <td class="col-num" :class="{ negative: (detail.diffQty || 0) < 0 }">
                {{ detail.diffQty ?? '-' }}
              </td>
              <td class="col-loc">{{ detail.location || '-' }}</td>
              <td class="col-date">{{ formatDate(detail.realStockDate) }}</td>
            </tr>
            <!-- 合计行 -->
            <tr class="summary-tr">
              <td class="col-index" colspan="2">合计</td>
              <td class="col-num">{{ computeTotal(row.details, 'invQty') }}</td>
              <td class="col-num">{{ computeTotal(row.details, 'qty') }}</td>
              <td class="col-num" :class="{ negative: computeTotal(row.details, 'diffQty') < 0 }">
                {{ computeTotal(row.details, 'diffQty') }}
              </td>
              <td class="col-loc" colspan="2"></td>
            </tr>
          </tbody>
        </table>
        <div v-else class="empty-detail">暂无明细</div>
      </div>
    </template>
  </GenericCRUD>
</template>

<script setup>
import { computed, getCurrentInstance, onMounted, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { createCRUDConfig } from '@/components/Generic/config/table-template.js'
import codeAll from '@/api/code/code'
import { loadDictData } from '@/utils/dicthelper'
import { createApiModule } from '@/api/api-template'

const apiStock = createApiModule({ controller: 'StockTake' })
const { proxy } = getCurrentInstance()

const warehouses = ref([])
const stocktypes = ref([])

const loadDicts = async () => {
  const [warehouseData, typeData] = await Promise.all([
    loadDictData(codeAll.getCodeWarehouse, (data) =>
      data.map((item) => ({ value: item.id, label: item.code }))
    ).catch(() => []),
    loadDictData(() => codeAll.getDicListByType('8'), (data) =>
      data.map((item) => ({ value: item.value, label: item.name }))
    ).catch(() => []),
  ])
  warehouses.value = warehouseData
  stocktypes.value = typeData
}

const getWarehouseText = (row) => {
  return row.warehouseName || row.warehouse || getDictLabel(warehouses.value, row.warehouseId)
}

const getStockTypeText = (row) => {
  return row.stockTypeName || getDictLabel(stocktypes.value, row.stockType)
}

const getDictLabel = (options, value) => {
  const item = options.find((option) => String(option.value) === String(value))
  return item?.label || value || ''
}

const formatDate = (value) => {
  if (!value) return ''
  return String(value).split('T')[0].slice(0, 10)
}

// 计算合计
const computeTotal = (details, field) => {
  if (!details || details.length === 0) return 0
  return details.reduce((sum, d) => sum + Number(d[field] || 0), 0)
}

const handleSkuClick = (detail) => {
  if (!detail?.sku) {
    ElMessage.warning('SKU 为空')
    return
  }
  // 跳转或弹窗
}

const crudConfig = computed(() => {
  return createCRUDConfig({
    name: '已盘库',
    code: 'stockTake',
    showSearch: true,

    api: apiStock,

    buttons: {
      add: true,
      edit: true,
      delete: true,
      details: true,
      export: true,
    },

    toolbarButtons: [
      {
        action: 'audit',
        text: '审核',
        type: 'primary',
        icon: 'DArrowRight',
        requiresSelection: true,
        sort: 25,
        handler: async (context) => {
          const { ids, getList } = context
          try {
            await proxy.$modal.confirm('是否确认审核通过？')
            const response = await apiStock.primaryByIds(ids)
            if (response?.status === 'error') {
              ElMessage.error(response.msg || '审核失败')
              return
            }
            proxy.$modal.msgSuccess('审核成功')
            await getList()
          } catch (error) {
            if (error !== 'cancel') {
              console.error('审核失败:', error)
              ElMessage.error('审核失败')
            }
          }
        },
      },
    ],

    table: {
      selection: true,
      index: true,
      operationColumn: true,
    },

    pagination: {
      enabled: true,
      defaultRows: 15,
    },

    searchColumns: [
      { label: '仓库', prop: 'warehouseId', component: 'select', dict: 'warehouse', op: 'equal', width: '180px' },
      { label: 'SKU', prop: 'skuList', component: 'input', op: 'contains', width: '200px' },
      { label: '单据日期', prop: 'orderDate', component: 'daterange', op: 'between', width: '230px' },
      { label: '类型', prop: 'stockType', component: 'select', dict: 'stocktype', op: 'equal', width: '150px' },
      { label: '审核日期', prop: 'checkTime', component: 'daterange', op: 'between', width: '230px' },
      { label: '审核人', prop: 'checkUserName', component: 'input', op: 'contains', width: '150px' },
      { label: '盘库日期', prop: 'stockTime', component: 'daterange', op: 'between', width: '230px' },
      { label: '盘库人', prop: 'stockUserName', component: 'input', op: 'contains', width: '150px' },
      { label: '备注', prop: 'memo', component: 'input', op: 'contains', width: '200px' },
    ],

    // 表格列：主表字段 + 内嵌明细表的复合列
    tableColumns: [
      { label: '货主', prop: 'owner', width: 70, align: 'center' },
      {
        label: '日期',
        prop: 'orderDate',
        width: 95,
        align: 'center',
        formatter: (value) => formatDate(value),
      },
      {
        label: '仓库',
        prop: 'warehouseId',
        width: 80,
        align: 'center',
        formatter: (value, row) => getWarehouseText(row),
      },
      {
        label: '明细信息',
        prop: 'detailInfo',
        minWidth: 580,
        slot: 'detailInfo',
      },
      {
        label: '类型',
        prop: 'stockType',
        width: 90,
        align: 'center',
        formatter: (value, row) => getStockTypeText(row),
      },
      { label: '审核人', prop: 'checkUserName', width: 90, align: 'center' },
      { label: '盘库人', prop: 'stockUserName', width: 90, align: 'center' },
      { label: '备注', prop: 'memo', minWidth: 140, showOverflowTooltip: true },
    ],

    dicts: {
      warehouse: warehouses.value,
      stocktype: stocktypes.value,
    },

    // 行样式
    display: {
      rowClassRules: [],
    },
  })
})

onMounted(async () => {
  await loadDicts()
})
</script>

<style scoped>
/* 内嵌明细表格样式 */
.detail-table-inner {
  padding: 2px 0;
}

.mini-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
  line-height: 26px;
}

.mini-table thead th {
  background-color: #f5f7fa;
  border-bottom: 1px solid #ebeef5;
  padding: 3px 6px;
  font-weight: 500;
  color: #606266;
  white-space: nowrap;
}

.mini-table tbody td {
  padding: 2px 6px;
  border-bottom: 1px solid #f0f0f0;
  vertical-align: middle;
}

.mini-table tbody tr:last-child td {
  border-bottom: none;
}

/* 合计行 */
.summary-tr td {
  background-color: #fff7f7;
  font-weight: 600;
  color: #f56c6c;
  border-top: 2px solid #f56c6c;
}

.col-index {
  text-align: center;
  width: 35px;
}

.col-sku {
  text-align: left;
  min-width: 120px;
}

.col-num {
  text-align: right;
  width: 68px;
}

.col-loc {
  text-align: center;
  width: 72px;
}

.col-date {
  text-align: center;
  width: 82px;
}

.mini-table .negative {
  color: #f56c6c;
  font-weight: 500;
}

.sku-link {
  color: #409eff;
  cursor: pointer;
  text-decoration: underline;
  text-underline-offset: 2px;
}

.sku-link:hover {
  color: #66b1ff;
}

.empty-detail {
  color: #c0c4cc;
  text-align: center;
  padding: 4px 0;
  font-size: 12px;
}
</style>