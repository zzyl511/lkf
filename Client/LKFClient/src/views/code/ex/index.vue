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
  controller: 'CodeEx',
  prefix:'',
})

// 创建响应式的树形数据
const owners = ref([])
const ownerTypes=ref([])

// 加载树形数据
const loadDicts= async() => {
  try {
   console.log('开始加载字典数据...')
    const [ownerData, ownerTypeData] = await Promise.all([
      codeAll.getEnableOwnerList().then((res) => 
        res.data.map((item) => ({
          value: item.code,
          label: item.code,
        }))
      ).catch((error) => {
        console.error('加载海外仓供应商数据失败:', error)
        return []
      }),
      codeAll.getDicListByType(17).then((res) => 
        res.data.map((item) => ({
          value: item.name,
          label: item.name,
        }))
      ).catch((error) => {
        console.error('加载配送方式数据失败:', error)
        return []
      }),
    ])
    owners.value = ownerData
    ownerTypes.value = ownerTypeData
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
  name: '异常设置',
  code: 'CodeEx',
  description: '异常信息',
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
    { label: '货主',  prop: 'owner',required:true,search:true, 
    formComponent:'select',dict:'owner',props: {filterable: true,}},
    { label: '获取类型',  prop: 'ownerType',required:true,search:true,
    formComponent:'select',dict:'ownerType'},
    { label: '获取token',  prop: 'token', required:false,search:false, },
    { label: '获取url',  prop: 'url', required:false,search:false, },
    createEnabledColumn({label: '有效',prop: 'enable',},),
    { label: '备注',  prop: 'memo', },
  ],
    dicts:{
    owner:owners.value,
    ownerType:ownerTypes.value,
  },
})
})

</script>