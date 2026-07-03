<template>
      <div>
       <el-dialog :title="title" v-model="dialogVisible" width="90%" :style="{ minWidth: '1000px',maxWidth:'1300px' }" append-to-body   
      :close-on-click-modal="false" @close="handleClose" :destroy-on-close="true">
  <GenericCRUD :config="detailConfig" />
  </el-dialog>
  </div>
</template>

<script setup>
import { createCRUDConfig } from '@/components/Generic/config/table-template'
import wmsreportApi from '@/api/wms/report'
import { ref, computed } from 'vue'
const dialogVisible = ref(false)
const platforms = ref([])
const shops = ref([])

// 定义 props
const props = defineProps({
  params: {
    type: Object,
    default: () => ({})
  },
  show: Boolean,
  title: String,
  // 是否为对话框模式
  isDialogMode: {
    type: Boolean,
    default: false
  }
})
const showTable = ref(false)
const emit = defineEmits(['close'])
const loadDicts = async () => {
  try {
    console.log('开始加载字典数据...')
    const [pRes, sRes] = await Promise.all([
      loadDictData(codeAll.getCodePlatform, (data) =>
        data.map((item) => ({
          value: item.name,
          label: item.name,
        }))
      ).catch((error) => {
        console.error('加载平台数据失败:', error)
        return []
      }),
      loadDictData(codeAll.getCodeShop,
        (data) =>
          data.map((item) => ({
            value: item.name,
            label: item.name,
            platform: item.platformId,
          }))
      ).catch((error) => {
        console.error('加载店铺数据失败:', error)
        return []
      }),
    ])
    platforms.value = pRes
    shops.value = sRes
    console.log('字典数据加载完成:', {
      平台: platforms.value.length,
      店铺: shops.value.length,
    })
  } catch (error) {
    console.error('加载失败:', error)
  }
}
watch(() => props.show, (newVal) => {
  dialogVisible.value = newVal
  if (newVal) {
  }
}, { immediate: true })
// 在组件挂载时加载数据
onMounted(async() => {
 showTable.value = true
})
const handleClose = () => {
  dialogVisible.value = false
  emit('close')
}
const detailConfig = computed(() => {
  return createCRUDConfig({
    name: '库存占用明细',
    code: 'Inventory',
    icon: 'Document',

    // ✅ 禁用新增 / 编辑 / 删除
    buttons: {
      export: true,
    },
    toolbarButtons: [
        {
        action:'close',
         handler:{
            type:'function',
            handler:() => {emit('close')},
         }}
    ],
    api: {
      getList: async (params) => {
    let filterRuleList=params.filterRuleList
        filterRuleList.push({field: 'productId',op: 'equal',value: props.params.productId})
        filterRuleList.push({field: 'warehouseId',op: 'equal',value: props.params.warehouseId})
        filterRuleList.push({field: 'categoryId',op: 'equal',value: props.params.categoryId})
        filterRuleList.push({field: 'status',op: 'equal',value: props.params.status})
        filterRuleList.push({field: 'orderType',op: 'equal',value: props.params.orderType})
        
        return await wmsreportApi.InventoryOccDetailReport(params)
      }
    },

    tableColumns: [
      { label: '订单流水号', prop: 'transactionId', width: 220, search: true,fixed:true },
    { label: '店铺单号', prop: 'onlineOrderNumber', width: 220, search: true, },
    { label: '订单日期',prop: 'orderTime', width: 110,component:'date', searchComponent: 'daterange',search:true},
    { label: '订单商品', prop: 'allGoodsDetail', width: 180, search: true },
    { label: '数量', prop: 'qty', },
    { label: '收货人姓名', prop: 'shipToName', width: 150, search: true },
    { label: '国家', prop: 'countryCode', width: 80, search: true },
    { label: '州', prop: 'shipToState', width: 70 , search: true},
    { label: '城市', prop: 'shipToCity', width: 120, search: true },
    { label: '地址1', prop: 'shipToStreet', width: 200, search: true },
    { label: '地址2', prop: 'shipToStreet2', width: 100, search: true },
    { label: '电话', prop: 'shipToPhone', width: 120, search: true },
    { label: '邮编', prop: 'shipToZip', width: 120, search: true },
      { label: '平台', prop: 'platform', width: 100, search: true,formComponent:'select',dict:'platformOptions', },
    { label: '店铺', prop: 'shop', width: 150, search: true ,formComponent:'select',dict:'shopOptions', },
    ],
      dicts:{ platformOptions: platforms.value,
  shopOptions: shops.value,}
  })
})
</script>