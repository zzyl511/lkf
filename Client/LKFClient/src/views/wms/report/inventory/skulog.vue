<template>
  <div class="inventory-group-container">
  <el-dialog :title="title" v-model="dialogVisible" width="90%" :style="{ minWidth: '1000px',maxWidth:'1300px' }" append-to-body   
      :close-on-click-modal="false" @close="handleClose" :destroy-on-close="true">
        <!-- 使用通用CRUD组件 -->
        <GenericCRUD v-if="showTable" :config="inBoundConfig" />
        </el-dialog>
    </div>
</template>

<script setup>

import { createCRUDConfig,createEnabledColumn  } from '@/components/Generic/config/table-template'
import wmsreportApi from '@/api/wms/report'
import { ref, computed, onMounted, defineEmits, defineProps, getCurrentInstance } from 'vue'
import { formatter } from 'element-plus'
import codeAll from '@/api/code/code'
import { loadDictData} from '@/utils/dicthelper'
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

const warehouses = ref([])
const showTable = ref(false)
// 定义 emits
const emit = defineEmits(['close'])
const loadDicts= async() => {
  try {
    console.log('开始加载字典数据...')
    
    // 并行执行所有字典数据加载
    const [warehousesData,intypesData] = await Promise.all([
      // 产品数据
      loadDictData(codeAll.getCodeWarehouse, (data) => 
        data.map(item => ({
          value: item.id,
          label: item.name,  
        }))   
      ).catch(error => {
        console.error('加载产品数据失败:', error)
        return []
      }),
    ]) 
    // 将数据赋值给对应的响应式变量
    warehouses.value = warehousesData
    
    console.log('字典数据加载完成:', {
      仓库数量: warehouses.value.length,
    })
    
  } catch (error) {
    console.error('加载失败:', error)
  }
}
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
onMounted(async() => {
 await loadDicts()
 showTable.value = true
})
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
const handleClose = () => {
  dialogVisible.value = false
  emit('close')
}
// 创建入库单管理的配置
const inBoundConfig =computed(() => {return   createCRUDConfig({
  // 模块基本信息
  name: '库存明细信息',
  code: 'Inventory',
  description: '库存明细',
  icon: 'Box',
  buttons:{
    export:true,
  },
  // API配置
   api: {
      // 列表查询 - 直接定义方法
      getList: async (params) => {
        try {
          // 1. 从URL解析参数
 //     const urlParams = parseUrlQueryParams();
        let filterRuleList=params.filterRuleList
        filterRuleList.push({field: 'productId',op: 'equal',value: props.params.productId})
        filterRuleList.push({field: 'warehouseId',op: 'equal',value: props.params.warehouseId})
 //       const urlParams={productId: props.params.productId || '',
 //           warehouseId: props.params.warehouseId || ''}             
          // 2. 合并参数：URL参数优先级更高
     //     const finalParams = { ...params, ...urlParams };
          
   //       console.log('发送请求参数:', urlParams);
          
          // 3. 调用后端接口
          const response = await wmsreportApi.SkuLogReport(params)          
          return response
          
        } catch (error) {
          console.error('查询入库明细失败:', error);
          throw error;
        }
      },
   },
    toolbarButtons: [
        {
        action:'close',
         handler:{
            type:'function',
            handler:() => {emit('close')},
         }}
    ],
   // 搜索字段配置
   // 表格列配置
  tableColumns: [
     { label: '仓库',  prop: 'warehouseId',search:true,formComponent:'select',dict:'warehouse'},
     { label: 'SKU',  prop: 'sku',search:true ,width:200},
     { label: '原库存',  prop: 'invQty'},
    { label: '出入数量',  prop: 'qty'},
    { label: '现库存',  prop: 'currentQty',},
    { label: '类型',  prop: 'otype',},
    { label: '单据id',prop: 'orderId',search:true},
    { label: '操作时间',  prop: 'createDateTime', searchComponent:'daterange', component:'datetime',search:true},
    { label: '备注',prop: 'memo',search:true},
  ],
  dicts:{warehouse:warehouses.value}
})
})

</script>