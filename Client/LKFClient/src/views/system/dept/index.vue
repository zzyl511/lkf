<template>
    <div>
        <!-- 使用通用CRUD组件 -->
        <GenericCRUD :config="orgConfig" 
        @dialog-success="handleDialogSuccess" />
    </div>
</template>

<script setup>

import { createCRUDConfig,createEnabledColumn  } from '@/components/Generic/config/table-template'
import { createApiModule } from '@/api/api-template'
import codeAll from '@/api/code/code'
import { loadDictData, dictMappers } from '@/utils/dicthelper'

const apiorg = createApiModule({
  controller: 'Codeorg',
})

// 创建响应式的树形数据
const OrgTreeData = ref([])
// 加载树形数据
const loadOrgTree = async() => {
 try {
    console.log('开始加载类目树数据...')
    
    // 使用 loadDictData 函数加载数据
    // 第一个参数是 API 函数，第二个参数是格式化回调函数
    const treeData = await loadDictData(
      () => codeAll.getCodeOrgTree(),  // API 函数
      (data) => {
        // 使用 dictMappers.tree 映射器格式化树形数据
        return dictMappers.tree(data)
      }
    )
    
    // 将结果赋值给响应式变量
    OrgTreeData.value = treeData
    console.log('树形数据加载完成:', treeData.length, '个节点')
    
  } catch (error) {
    console.error('加载类目树失败:', error)
    // loadDictData 内部已经处理了错误并返回空数组
    // 这里可以添加额外的错误处理逻辑
  }
}
// 在组件挂载时加载数据
onMounted(() => {
  loadOrgTree()
})
// 处理弹窗操作成功事件
const handleDialogSuccess = () => {
  console.log('弹窗操作成功，重新加载树形数据...')
  // 重新加载树形数据
  loadOrgTree()
}
// 创建部门管理的配置
const orgConfig =computed(() => { return createCRUDConfig({
  // 模块基本信息
  name: '部门',
  code: 'Codeorg',
  description: '部门管理',
  icon: 'Box',
  buttons:{
    add:true,
    edit:true,
    delete:true,
    details:true,
    export:true,
  },
  
  // 关键配置：启用树形表格
    rowKey: 'id', // 必须指定，用于标识节点的唯一键
    treeProps: { 
      children: 'children', // 指定子节点字段名，默认为'children'
      hasChildren: 'hasChildren' // 可选：指定是否有子节点的字段
    },
    lazy: false, // 重要：设置为 false，因为数据已完整返回
  // API配置
  api: {
      ...apiorg, // 其他API方法
    },
   // 搜索字段配置
   // 表格列配置
  tableColumns: [
    { label: '部门名称',  prop: 'name', required:true,},
    { label: '部门传真',  prop: 'fax', },
    { label: '部门联系人',  prop: 'contactUser', },
    { label: '部门手机',  prop: 'phone', },
    { label: '部门电话',  prop: 'contactPhone', },
    { label: '上级部门',  prop: 'parentId',
       formComponent: 'tree-select',  // 指定使用树形选择器
      props: {  // 传递给 el-tree-select 的属性
        filterable: true,
        clearable: true,
        defaultValue:0,
        checkStrictly: true, 
        // 树的配置属性
        props: {
          label: 'label',  // 显示字段
          value: 'value',    // 值字段
          children: 'children'  // 子节点字段
        },
         // 选项数据，可以是数组或函数
        data:  OrgTreeData.value || [],
      },
      options:OrgTreeData.value || [],
    },
    { label: '备注',  prop: 'memo',},
            createEnabledColumn({label: '有效',prop: 'enable',},),
  ],
    
})
})
</script>