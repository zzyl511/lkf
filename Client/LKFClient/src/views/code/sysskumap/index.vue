<template>
    <div>
        <!-- 使用通用CRUD组件 -->
        <GenericCRUD v-if="showTable" :config="skumapConfig" />
    </div>
</template>

<script setup>

import { createCRUDConfig,createEnabledColumn  } from '@/components/Generic/config/table-template'
import { createApiModule } from '@/api/api-template'
import codeAll from '@/api/code/code'
const showTable = ref(false)
const apiSkuMap = createApiModule({
  controller: 'CodeSysSkuMap',
})

const skutype=ref([])

// 加载树形数据
const loadDicts= async() => {
  try {
   console.log('开始加载字典数据...')
    const [skutypeData] = await Promise.all([
      codeAll.getDicListByType(6).then((res) => 
        res.data.map((item) => ({
          value: item.value,
          label: item.name,
        }))
      ).catch((error) => {
        console.error('加载配送方式数据失败:', error)
        return []
      }),
    ])
    skutype.value=skutypeData
    console.log('字典数据加载完成:', {
      需方数量: skutype.value.length,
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

// 在 index.vue 中修改 remoteProductSearch 函数
const remoteProductSearch = async (query, page, pageSize) => {
  try {
    const params = {
      filterRuleList: [{
        field: 'sku',
        op: 'contains',
        value: query || '',
      }],
      page: page || 1,
      rows: pageSize || 20
    }
    
    const response = await codeAll.getCodeProduct(params)
    
    // 检查响应状态和数据
    if (response && response.status === 'ok' && response.data) {
      const rows = response.data.rows || []
      const total = response.data.total || 0
      console.error('搜索商品失败:', rows)
      // 如果 rows 是字符串数组，直接使用
      // 如果需要对象格式，进行转换
      return {
        data: rows.map(r => ({
          value: r.sku,
          label: r.sku
        })),
        total: total
      }
    }
    
    return { data: [], total: 0 }
  } catch (error) {
    console.error('搜索商品失败:', error)
    return { data: [], total: 0 }
  }
}

// 创建货柜管理的配置
const skumapConfig =computed(() => {return  createCRUDConfig({
  // 模块基本信息
  name: '信息',
  code: 'CodeSysSkuMap',
  description: '信息管理',
  icon: 'Box',
  buttons:{
    add:true,
    edit:true,
    details:true,
    delete:true,
    export:true,
  },
  // API配置
  api: apiSkuMap,

   // 搜索字段配置
   // 表格列配置
  tableColumns: [
    { 
      label: 'SKU',  prop: 'sku', required:true,search:true,
      formComponent: 'LazySelect', // 使用自定义懒加载选择器
      props: {
          filterable: true,
          clearable: true,
          placeholder: '请输入sku搜索',
          remote: true,
          api: remoteProductSearch,
          loadingText: '搜索中...',
          noMatchText: '无匹配数据',
          noDataText: '无数据',
        },
        
        onFormLoad: async (formData,mode,context) => {
           if (formData.sku) {
          const product = {value:formData.sku,label:formData.sku}
          if(mode=='edit'){
            context.field.props.initialOption=product
          }
          else if(mode=="detail")
            {context.field.displayText=formData.sku}
      }
    }
    },
    { label: '类型',  prop: 'skuType', required:true,search:true,
        formComponent:'select',dict:'skutype'
    },
    { label: '对应SKU',  prop: 'mapSku', required:true,search:true,},
    { label: '数量',  prop: 'quantity', required:true,},
    { label: '货主', prop: 'owner',visible:false },
    createEnabledColumn({label: '有效',prop: 'enable',},),
    { label: '备注',  prop: 'memo',},
  ],
  dicts:
  {
    skutype:skutype.value,
  }
})
})

</script>