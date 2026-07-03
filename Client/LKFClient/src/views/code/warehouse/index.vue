<template>
    <div>
        <!-- 使用通用CRUD组件 -->
        <GenericCRUD v-if="showTable" :config="warehouseConfig" />
    </div>
</template>

<script setup>

import { createCRUDConfig,createEnabledColumn  } from '@/components/Generic/config/table-template'
import { createApiModule } from '@/api/api-template'
import codeAll from '@/api/code/code'
import { readonly } from 'vue'
const showTable = ref(false)
const apiwarehouse = createApiModule({
  controller: 'codewarehouse',
})
// 创建响应式的树形数据
const express = ref([])
const express1 = ref([])
const truckTypes=ref([])
const paymentTypes=ref([])

// 加载树形数据
const loadDicts= async() => {
  try {
   console.log('开始加载字典数据...')
    const [expressDate,expressDate1,  truckTypeData, PaymentTypeData] = await Promise.all([
      codeAll.getExpressList().then((res) => 
        res.data.map((item) => ({
          value: item.id,
          label: item.accountNumber,
        }))
      ).catch((error) => {
        console.error('加载海外仓供应商数据失败:', error)
        return []
      }),
      codeAll.getExpressList().then((res) => 
        res.data.map((item) => ({
          value: item.accountNumber,
          label: item.accountNumber,
        }))
      ).catch((error) => {
        console.error('加载物流渠道数据失败:', error)
        return []
      }),
      codeAll.getDicListByType(10).then((res) => 
        res.data.map((item) => ({
          value: item.value,
          label: item.name,
        }))
      ).catch((error) => {
        console.error('加载配送方式数据失败:', error)
        return []
      }),
      codeAll.getDicListByType(13).then((res) => 
        res.data.map((item) => ({
          value: item.name,
          label: item.name,
        }))
      ).catch((error) => {
        console.error('加载支付方式数据失败:', error)
        return []
      }),
    ])
    express.value = expressDate
    express1.value = expressDate1
    truckTypes.value = truckTypeData
    paymentTypes.value = PaymentTypeData
    console.log('字典数据加载完成:', {
      供应商数量: express.value.length,
      需方数量: truckTypes.value.length,
    })
  } catch (error) {
    console.error('加载失败:', error)
  }
}
// 在组件挂载时加载数据
onMounted(async () => {
  await loadDicts()
  // 字典加载完成后才显示表格
  showTable.value = true
})
// 创建货柜管理的配置
const warehouseConfig =computed(() => {
   // 在计算属性内部访问响应式变量，确保依赖追踪

  return createCRUDConfig({
  // 模块基本信息
  name: '仓库信息',
  code: 'codewarehouse',
  description: '仓库信息管理',
  icon: 'Box',
  buttons:{
    add:true,
    edit:true,
    delete:true,
    details:true,
    export:true,
  },
  // API配置
  api: apiwarehouse,
   // 搜索字段配置
   // 表格列配置
  tableColumns: [
    { label: '代码',  prop: 'code', required:true,search:true, span:12,width:100},
    { label: '名称',  prop: 'name', required:true,search:true,width:150 },
    { label: '公司',  prop: 'company', required:true,search:true,width:150 },
    { label: '国家',  prop: 'country',search:true,  span:12},
    { label: '州',  prop: 'state',search:true,  span:12},
    { label: '城市',  prop: 'city',search:true,  span:12,width:100},
    { label: '街道',  prop: 'street',search:true,  span:12,width:250},
    { label: '邮编',  prop: 'postCode',search:true, span:12 },
    { label: '电话',  prop: 'phone',search:true,  span:12,width:150},
    { label: '邮件',  prop: 'email',search:true,  span:12,width:200},
    { label: '联系人',  prop: 'contact',search:true, span:12 ,width:100},
    { label: '所属区域',  prop: 'areas', search:true, },
    { label: '配送方式',  prop: 'truckType',search:true, span:12,
    formComponent:'select',dict:'trucktype',width:'150px', },
    { label: '送达天数',  prop: 'transportDays', search:true,span:12 },
    { 
        label: '使用账号',  
        prop: 'expressId', 
        search:true,span:12 ,
        formComponent: 'select',  // 指定使用选择器
        dict:'provider'
    },
    { label: '支付方式',  prop: 'expressPaymentType',search:true, span:12,
    formComponent:'select',dict:'paymenttype',width:'150px', },
    { label: '付款账号',  prop: 'payAccount',search:true, span:12,
    formComponent:'select',dict:'provider1',width:'150px', },
    { label: '调度',  prop: 'isDiaoDu', search:true,span:12 ,formComponent: 'switch',},
    { label: '库位',  prop: 'isLocation', search:true,span:12 ,formComponent: 'switch',},
    { label: '自营仓',  prop: 'isSelfOperated', search:true,span:12 ,formComponent: 'switch',},   
    createEnabledColumn({label: '有效',prop: 'enable',},),

    { label: '备注',  prop: 'memo', },
  ],
  dicts:{
    provider:express.value,
    provider1:express1.value,
    trucktype:truckTypes.value,
    paymenttype:paymentTypes.value
  },
})
})

</script>