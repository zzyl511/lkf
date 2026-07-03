<template>
  <el-dialog :title="title" v-model="dialogVisible" width="90%" :style="{ minWidth: '1000px', maxWidth: '1300px' }" append-to-body
    :close-on-click-modal="false" @close="handleClose">
    <el-table v-loading="loading" :data="rows" border>
      <el-table-column label="序号" type="index" width="70" align="center" />
      <el-table-column label="系统单号" prop="sysOrderNo" min-width="190" />
      <el-table-column label="拣货单号" prop="pickNo" min-width="170" />
      <el-table-column label="FBAID" prop="fbaid" min-width="140" />
      <el-table-column label="状态" prop="statusName" width="110" />
      <el-table-column label="SKU" prop="sku" min-width="180" />
      <el-table-column label="数量" prop="qty" width="90" align="right" />
      <el-table-column label="明细数量" prop="detailQty" width="100" align="right" />
      <el-table-column label="仓库" prop="warehouse" width="130" />
      <el-table-column label="货主" prop="owner" width="100" />
      <el-table-column label="备注" prop="memo" min-width="180" />
    </el-table>
    <pagination
      v-show="total > 0"
      v-model:page="queryParams.page"
      v-model:limit="queryParams.rows"
      :total="total"
      @pagination="loadList"
    />
  </el-dialog>
</template>

<script setup>
import { ref, watch } from 'vue'
import wmsreportApi from '@/api/wms/report'

const props = defineProps({
  params: {
    type: Object,
    default: () => ({})
  },
  show: Boolean,
  title: String
})

const emit = defineEmits(['close'])

const dialogVisible = ref(false)
const loading = ref(false)
const rows = ref([])
const total = ref(0)
// 分页参数和后端 GridPager 保持一致，方便复用库存占用明细接口。
const queryParams = ref({
  page: 1,
  rows: 20,
  sort: '',
  order: '',
  filterRules: '[]'
})

watch(() => props.show, (newVal) => {
  dialogVisible.value = newVal
  if (newVal) {
    queryParams.value.page = 1
    loadList()
  }
}, { immediate: true })

const handleClose = () => {
  dialogVisible.value = false
  emit('close')
}

const buildFilterRules = () => {
  // LTL 明细查询必须带上汇总行的业务维度，避免同 SKU 跨仓库或跨状态串数据。
  return [
    { field: 'productId', op: 'equal', value: props.params.productId },
    { field: 'warehouseId', op: 'equal', value: props.params.warehouseId },
    { field: 'categoryId', op: 'equal', value: props.params.categoryId },
    { field: 'status', op: 'equal', value: props.params.status }
  ]
}

const loadList = async () => {
  loading.value = true
  try {
    const rules = buildFilterRules()
    const res = await wmsreportApi.InventoryOccDetailReport({
      ...queryParams.value,
      filterRuleList: rules,
      filterRules: JSON.stringify(rules)
    })
    const data = res.data || {}
    rows.value = data.rows || []
    total.value = data.total || 0
  } finally {
    loading.value = false
  }
}
</script>
