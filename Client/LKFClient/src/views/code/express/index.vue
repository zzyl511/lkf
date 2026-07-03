<template>
    <div>
        <!-- 使用通用CRUD组件 -->
        <GenericCRUD v-if="showTable" :config="rentConfig" />
    </div>
</template>

<script setup>

import { createCRUDConfig,createEnabledColumn  } from '@/components/Generic/config/table-template'
import { createApiModule } from '@/api/api-template'
import { loadDictData } from '@/utils/dicthelper'
import codeAll from '@/api/code/code'
const showTable = ref(false)
const apicoderent = createApiModule({
  controller: 'CodeExpress',
  prefix:'',
})

// 加载树形数据
const loadDicts = async () => {
  try {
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
const rentConfig =computed(() => {
   // 在计算属性内部访问响应式变量，确保依赖追踪

  return createCRUDConfig({
  // 模块基本信息
  name: '快递设置',
  code: 'CodeExpress',
  description: '快递信息',
  icon: 'Box',
  buttons:{
    add:true,
    edit:true,
    delete:true,
    details:true,
    export:true,
  },                  
  // API配置
  api: apicoderent,
   // 搜索字段配置
   // 表格列配置
  tableColumns: [
    { label: '快递名称',  prop: 'express', required:true,search:true, },
    { label: '账户编号',  prop: 'accountNumber', required:true,search:true, },
    { label: '账户密码',  prop: 'password', required:false,search:false, },
    { label: '账户密钥',  prop: 'tKey', required:false,search:false, },
    { label: '账户表号',  prop: 'meterNumber', required:false,search:false, },
    { label: '接口地址',  prop: 'url', required:false,search:false, defaultValue:'https://ws.fedex.com:443/web-services/'},
    { label: 'Rst账户ID',  prop: 'clientId', required:false,search:false, },
    { label: 'Rst账户密码',  prop: 'clientSecret', required:false,search:false, },
    { label: 'Rst接口地址',  prop: 'rUrl', required:false,search:false, defaultValue:'https://apis.fedex.com'},
    { label: 'Token',  prop: 'rToken', required:false,search:false, },
    { label: 'Token到期时间',  prop: 'exptime',searchComponent:'daterange', component:'date', search:true,width:100,visible:false},
    createEnabledColumn({label: '有效',prop: 'enable',},),
    { label: '备注',  prop: 'memo', },
  ],
})
})

</script>