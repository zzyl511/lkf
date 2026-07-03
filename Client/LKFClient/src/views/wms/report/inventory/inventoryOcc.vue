<template>
  <div>
    <el-dialog :title="title" v-model="dialogVisible" width="90%" :style="{ minWidth: '1000px', maxWidth: '1300px' }" append-to-body
      :close-on-click-modal="false" @close="handleClose" :destroy-on-close="true">
      <GenericCRUD :config="inventoryOccConfig">
        <template #qty="{ row }">
          <el-button type="primary" link @click="openQtyDetail(row)">
            {{ row.qty }}
          </el-button>
        </template>
      </GenericCRUD>
    </el-dialog>

    <InventoryOccOrder
      :show="dialogODVisible"
      :params="dialogODParams"
      title="销售订单占用明细"
      :is-dialog-mode="true"
      @close="handleODDialogClose"
    />
    <InventoryOccOutBound
      :show="dialogOBVisible"
      :params="dialogOBParams"
      title="出库单占用明细"
      @close="handleOBDialogClose"
    />
    <InventoryOccLtl
      :show="dialogLtlVisible"
      :params="dialogLtlParams"
      title="LTL打托单占用明细"
      @close="handleLtlDialogClose"
    />
  </div>
</template>

<script setup>
import { createCRUDConfig } from '@/components/Generic/config/table-template'
import wmsreportApi from '@/api/wms/report'
import { ref, computed, defineEmits, defineProps, watch, defineAsyncComponent } from 'vue'

const InventoryOccOrder = defineAsyncComponent(() =>
  import('./inventoryOccOrder.vue').then(module => module.default || module)
)
const InventoryOccOutBound = defineAsyncComponent(() =>
  import('./inventoryOccOutBound.vue').then(module => module.default || module)
)
const InventoryOccLtl = defineAsyncComponent(() =>
  import('./inventoryOccLtl.vue').then(module => module.default || module)
)

const props = defineProps({
  params: {
    type: Object,
    default: () => ({})
  },
  show: Boolean,
  title: String,
  // 兼容销售订单占用明细原来的弹窗模式参数，避免父组件传参报错。
  isDialogMode: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['close'])

// 当前弹窗和三个二级明细弹窗各自独立，防止关闭一个明细时把外层弹窗也带掉。
const dialogVisible = ref(false)
const dialogODVisible = ref(false)
const dialogODParams = ref({})
const dialogOBVisible = ref(false)
const dialogOBParams = ref({})
const dialogLtlVisible = ref(false)
const dialogLtlParams = ref({})

watch(() => props.show, (newVal) => {
  dialogVisible.value = newVal
}, { immediate: true })

const handleClose = () => {
  dialogVisible.value = false
  emit('close')
}

const openQtyDetail = (row) => {
  if (row.categoryId == 20) {
    dialogODParams.value = { ...row }
    dialogODVisible.value = true
  } else if (row.categoryId == 10) {
    dialogOBParams.value = { ...row }
    dialogOBVisible.value = true
  } else if (row.categoryId == 40) {
    // LTL 打托单需要回查打托主表和明细表，才能展示系统单号、拣货单号和状态。
    dialogLtlParams.value = { ...row }
    dialogLtlVisible.value = true
  }
}

const handleODDialogClose = () => {
  dialogODVisible.value = false
  dialogODParams.value = {}
}

const handleOBDialogClose = () => {
  dialogOBVisible.value = false
  dialogOBParams.value = {}
}

const handleLtlDialogClose = () => {
  dialogLtlVisible.value = false
  dialogLtlParams.value = {}
}

const inventoryOccConfig = computed(() => {
  return createCRUDConfig({
    name: '库存占用明细',
    code: 'Inventory',
    description: '库存占用明细',
    icon: 'Box',
    buttons: {
      export: true
    },
    pagination: { enabled: false },
    toolbarButtons: [
      {
        type: 'info',
        text: '关闭',
        tooltip: '关闭',
        showText: false,
        action: 'close',
        icon: 'Close',
        permission: ['*'],
        handler: {
          type: 'function',
          handler: () => emit('close')
        }
      }
    ],
    api: {
      getList: async () => {
        // 汇总弹窗只按父级库存行定位，不走通用查询条件。
        const requestParams = {
          productId: props.params.productId || '',
          warehouseId: props.params.warehouseId || ''
        }
        return await wmsreportApi.InventoryOccReport(requestParams)
      }
    },
    tableColumns: [
      { label: '商品SKU', prop: 'sku', search: true },
      { label: '数量', prop: 'qty', width: 100, slot: 'qty' },
      { label: '状态', prop: 'statusName', width: 100 },
      { label: '类型', prop: 'category', width: 120 },
      { label: '备注', prop: 'memo', search: true }
    ]
  })
})
</script>
