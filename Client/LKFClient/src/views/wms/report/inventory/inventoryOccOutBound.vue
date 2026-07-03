<template>
  <div>
    <el-dialog :title="title" v-model="dialogVisible" width="90%" :style="{ minWidth: '1000px', maxWidth: '1300px' }" append-to-body
      :close-on-click-modal="false" @close="handleClose" :destroy-on-close="true">
      <GenericCRUD :config="detailConfig" />
    </el-dialog>
  </div>
</template>

<script setup>
import { createCRUDConfig } from '@/components/Generic/config/table-template'
import wmsreportApi from '@/api/wms/report'
import codeAll from '@/api/code/code'
import { ref, computed, watch, onMounted } from 'vue'
import { loadDictData } from '@/utils/dicthelper'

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
const outtypes = ref([])

watch(() => props.show, (newVal) => {
  dialogVisible.value = newVal
}, { immediate: true })

onMounted(async () => {
  await loadDicts()
})

const loadDicts = async () => {
  const [outtypeData] = await Promise.all([
    loadDictData(() => codeAll.getDicListByType('8'), (data) =>
      data.map((item) => ({
        value: item.value,
        label: item.name
      }))
    ).catch(() => [])
  ])

  outtypes.value = outtypeData
}

const handleClose = () => {
  dialogVisible.value = false
  emit('close')
}

const buildOccFilterRules = (params) => {
  const fixedFields = ['productid', 'warehouseid', 'categoryid', 'status']
  const rules = (params.filterRuleList || []).filter(p => !fixedFields.includes((p.field || '').toLowerCase()))

  // 这些条件来自库存汇总行，必须写进 filterRules JSON，后端才会按当前状态和仓库过滤。
  rules.push({ field: 'productId', op: 'equal', value: props.params.productId })
  rules.push({ field: 'warehouseId', op: 'equal', value: props.params.warehouseId })
  rules.push({ field: 'categoryId', op: 'equal', value: props.params.categoryId })
  rules.push({ field: 'status', op: 'equal', value: props.params.status })
  return rules
}

const detailConfig = computed(() => {
  return createCRUDConfig({
    name: '出库单占用明细',
    code: 'Inventory',
    icon: 'Document',
    buttons: {
      export: true
    },
    toolbarButtons: [
      {
        action: 'close',
        handler: {
          type: 'function',
          handler: () => emit('close')
        }
      }
    ],
    api: {
      getList: async (params) => {
        const filterRuleList = buildOccFilterRules(params)
        params.filterRuleList = filterRuleList
        params.filterRules = JSON.stringify(filterRuleList)
        return await wmsreportApi.InventoryOccDetailReport(params)
      }
    },
    tableColumns: [
      { label: '系统单号', prop: 'sysOrderNo', width: '190px' },
      { label: 'SKU', prop: 'sku', component: 'input', op: 'contains', width: '200px' },
      { label: '数量', prop: 'qty', width: '100px' },
      { label: '单据日期', prop: 'orderDate', component: 'datetime', width: '180px' },
      { label: '类型', prop: 'outType', component: 'select', dict: 'outtype', width: '160px' },
      { label: '审核日期', prop: 'checkTime', component: 'date', width: '180px' },
      { label: '审核人', prop: 'checkUserName', width: '140px' },
      { label: '出库日期', prop: 'outTime', component: 'date', width: '180px' },
      { label: '出库人', prop: 'outUserName', width: '140px' },
      { label: '备注', prop: 'memo', width: '200px' }
    ],
    dicts: { outtype: outtypes.value }
  })
})
</script>
