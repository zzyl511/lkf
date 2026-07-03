<template>
  <div>
  <el-dialog :title="title" v-model="dialogVisible" width="90%" :style="{ minWidth: '1000px',maxWidth:'1300px' }" append-to-body   
      :close-on-click-modal="false" @close="handleClose" :destroy-on-close="true">
             <!-- 使用通用CRUD组件 -->
        <GenericCRUD :config="inBoundConfig" />
        </el-dialog>
    </div>
</template>

<script setup>

import { createCRUDConfig,createEnabledColumn  } from '@/components/Generic/config/table-template'
import wmsreportApi from '@/api/wms/report'
import { ref, computed, onMounted, defineEmits, defineProps, getCurrentInstance } from 'vue'
import { formatter } from 'element-plus'
const dialogVisible = ref(false)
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

// 定义 emits
const emit = defineEmits(['close'])

// 获取组件实例
const { proxy } = getCurrentInstance()
// 1. 定义 loading 变量
const loading = ref(false)
watch(() => props.show, (newVal) => {
  dialogVisible.value = newVal
  if (newVal) {
  }
}, { immediate: true })
// 在组件挂载时加载数据
onMounted(() => {
//  loadDicts()
})
const handleClose = () => {
  dialogVisible.value = false
  emit('close')
}
// 定义解析URL参数的函数
/*const parseUrlQueryParams = () => {
  if (typeof window === 'undefined') return {};
  
  const params = {};
  const searchParams = new URLSearchParams(window.location.search);
  
  for (const [key, value] of searchParams.entries()) {
    try {
      params[key] = decodeURIComponent(value);
    } catch (e) {
      params[key] = value;
    }
  }
  console.log('从URL解析的参数:', params);
  return params;
};*/
// 创建入库单管理的配置
const inBoundConfig =computed(() => {return   createCRUDConfig({
  // 模块基本信息
  name: '入库明细信息',
  code: 'Inventory',
  description: '入库明细',
  icon: 'Box',
  buttons:{
    export:true,
  },
  toolbarButtons: [
        {
          type:'info',
        text: '关闭', 
        tooltip: '关闭', 
        showText: false, 
        action:'close',
         icon:'Close',
         permission:['*'],
         handler:{
            type:'function',
            handler:() => {emit('close')},
         }}
    ],
  // API配置
   api: {
      // 列表查询 - 直接定义方法
      getList: async (params) => {
        try {
          // 1. 从URL解析参数
 //     const urlParams = parseUrlQueryParams();
        const urlParams={productId: props.params.productId || '',
            warehouseId: props.params.warehouseId || ''}             
          // 2. 合并参数：URL参数优先级更高
     //     const finalParams = { ...params, ...urlParams };
          
          console.log('发送请求参数:', urlParams);
          
          // 3. 调用后端接口
          const response = await wmsreportApi.InventoryGroupReport(urlParams)          
          return response
          
        } catch (error) {
          console.error('查询入库明细失败:', error);
          throw error;
        }
      },
   },
   // 搜索字段配置
   // 表格列配置
  tableColumns: [
     { label: '商品SKU',  prop: 'sku',search:true},
    { label: '入库时间',  prop: 'inDate', searchComponent:'daterange', component:'date',search:true},
    { label: '数量',  prop: 'hs'},
    { label: '到仓成本',  prop: 'dccb'},
    { label: '备注',prop: 'memo',search:true},
  ],
})
})

</script>