<template>
  <div>
    <!-- 使用通用CRUD组件 -->
    <GenericCRUD v-if="showTable" :config="userConfig" />
  </div>
</template>

<script setup>
import { createCRUDConfig, createEnabledColumn } from '@/components/Generic/config/table-template'
import userAll from '@/api/system/userapi'
import { ElMessage,ElMessageBox} from 'element-plus'
import { onMounted, ref, computed } from 'vue'
import codeAll from '@/api/code/code'
import { loadDictData, dictMappers } from '@/utils/dicthelper'

const showTable = ref(false)
const orgList = ref()
const ownerList=ref([])
const apiUser=userAll
// 加载字典数据
const loadDicts = async () => {
  try {
    console.log('开始加载字典数据...')
    
   // 并行执行所有字典数据加载
    const [treeData,ownerData] = await Promise.all([
      
    // 使用 loadDictData 函数加载数据
    // 第一个参数是 API 函数，第二个参数是格式化回调函数
     loadDictData(
      () => codeAll.getCodeOrgTree(),  // API 函数
      (data) => {
        // 使用 dictMappers.tree 映射器格式化树形数据
        return dictMappers.tree(data)
      }),
      codeAll.getEnableOwnerList().then((res) => 
        res.data.map((item) => ({
          value: item.code,
          label: item.code,
        }))
      ).catch((error) => {
        console.error('加载支付方式数据失败:', error)
        return []
      }),
    ])
    
    // 将数据赋值给对应的响应式变量
    orgList.value=treeData
    ownerList.value=ownerData
    console.log('字典数据加载完成:', {
      部门数量: orgList.value.length,
    })
    
  } catch (error) {
    console.error('加载失败:', error)
  }

}

onMounted(async () => {
  await loadDicts()
  showTable.value = true
})

// 创建处理程序 - 用于弹窗
const createHandler = (mode) => {
  return {
    type: 'component',
    before: (context) => {
      if (mode !== 'add' && (!context.ids || context.ids.length < 1)) {
        ElMessage({ 
          type: 'error', 
          message: '请选择一条数据'
        })
        return false
      }
      return true
    },
    component: () => {
      if (mode === 'add') {
       return import('./components/add.vue').then(module => 
          markRaw(module.default || module))
      } else if (mode === 'roles') {
        return import('./components/roles.vue').then(module => 
          markRaw(module.default || module))
      } else {     
      }
    },
   
    mode: 'dialog',
    props: async (context) => {
      const titleMap = {
        'add': '新增用户',
        'edit': '编辑用户',
        'detail': '用户详情',
        'roles': '分配角色'
      }
      
      const title = titleMap[mode] || '详情'
      
      // 基础props
      const baseProps = {
        title: title,
        width: '700px',
        showFooter: mode !== 'detail',
        mode: mode === 'roles' ? 'roles' : mode,
        show: true
      }
      
      // 对于新增模式
      if (mode === 'add') {
        return {
          ...baseProps,
          codeOrgList: orgList.value
        }
      }
      
      // 对于分配角色模式
      if (mode === 'roles') {
        return {
          ...baseProps,
          userId: context.row?.id || 0
        }
      }
      
      // 对于编辑和详情模式，需要获取完整数据
      if (mode === 'edit' || mode === 'detail') {
        try {
          const response = await apiUser.getModelById(context.row.id)
          return {
            ...baseProps,
            formData: response.data,
            codeOrgList: orgList.value
          }
        } catch (error) {
          console.error('获取用户数据失败:', error)
          ElMessage.error('获取数据失败')
          return {
            ...baseProps,
            formData: context.row,
            codeOrgList: orgList.value
          }
        }
      }
      
      return baseProps
    }
  }
}

// 重置密码处理程序
const handleResetPwd = async (context) => {
  if (!context.row) {
    ElMessage({ 
      type: 'error', 
      message: '请选择一条数据'
    })
    return
  }
  
  try {
    const { value } = await ElMessageBox.prompt(
      `请输入${context.row.userName}的新密码`,
      '重置密码',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        inputPattern: /^.{3,20}$/,
        inputErrorMessage: '用户密码长度必须介于3和20之间',
        customClass: 'btn-cancle-right',
        inputValidator: (value) => {
          if (/<|>|"|'|\||\\/.test(value)) {
            return "不能包含非法字符：< > \" ' \\\ |"
          }
        }
      }
    )
    
    // 调用API重置密码
    await apiUser.updateUserPwd(context.row.id, value)
    ElMessage.success(`修改成功，新密码是：${value}`)
    
  } catch (error) {
    if (error !== 'cancel') {
      console.error('重置密码失败:', error)
    }
  }
}

// 创建用户管理的配置
const userConfig = computed(() => {
  return createCRUDConfig({
    // 模块基本信息
    name: '用户管理',
    code: 'User',
    description: '用户基础信息管理',
    icon: 'User',
    
    // API配置
    api: apiUser,
    
    // 表格配置
    table: {
      selection: true,
      index: true
    },
    
    // 分页配置
    pagination: { enabled: true },
    
    // 默认排序
    defaultSort: {
      sort: 'trueName',
      order: 'desc'
    },
     buttons:{
      add:true,
      edit:true,
    delete:true,
    details:true,
    export:true,
  },
    // 工具栏按钮
    toolbarButtons: [
      {
        action: 'add',
        handler: createHandler('add')
      },
 /*     {
        action: 'edit',
        handler: createHandler('edit')
      },
      {
        action: 'details',
        handler: createHandler('detail')
      },*/
      {
        text: '分配角色',
        icon: 'User',
        type: 'success',
        color: '#626aef',
        action: 'roles',
        permission: ['user:Allot'],
        handler: createHandler('roles')
      },
      {
        text: '重置密码',
        icon: 'Key',
        type: 'primary',
        action: 'resetPwd',
        permission: ['user:ReSet'],
        handler: {
          type: 'function',
          handler: handleResetPwd
        }
      },
    ],
    
    
    // 表格列配置
    tableColumns: [
      { label: '用户名', prop: 'userName', width: 120, search: true },
      { label: '真实姓名', prop: 'trueName', width: 120, search: true },
      { label: '手机号码', prop: 'mobileNumber', width: 120 },
      { label: '货主',  prop: 'owner',search:true, span:12,
    formComponent:'select',dict:'owners',width:'150px', },
      { label: '拥有的角色', prop: 'roleNames', width: 200,visible:false },
      { label: '创建时间', prop: 'createDateTime', width: 180 ,visible:false},
      createEnabledColumn({ label: '是否启用', prop: 'enable', width: 100, search: true }),
      { label: '备注', prop: 'memo', width: 180 ,},
    ],
      dicts:{
        owners:ownerList.value,
      },
  })
})
</script>

<style scoped>
/* 可以保留原有的样式 */
.btn-cancle-right {
  .el-message-box__btns {
    .el-button:nth-child(1) {
      float: right;
    }
    .el-button:nth-child(2) {
      margin-right: 70px;
      position: absolute;
    }
  }
}
</style>