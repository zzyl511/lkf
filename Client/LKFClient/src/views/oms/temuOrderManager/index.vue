<template>
  <div>
    <!-- 使用通用CRUD组件 -->
    <GenericCRUD
      ref="crudTableRef"
      v-if="showTable"
      :config="temuOrderManagerConfig"
    />
  </div>
</template>
        
        <script setup>
import { ref, reactive, computed, onMounted, getCurrentInstance } from 'vue'
import { createCRUDConfig } from '@/components/Generic/config/table-template'
import { createApiModule } from '@/api/api-template'
import { ElMessage } from 'element-plus'
import temuOrderManagerApi from '@/api/oms/temuOrderManager'

const { proxy } = getCurrentInstance()
const showTable = ref(false)
// 上传配置

// 加载仓库选项
const loadDicts = async () => {
  try {
    console.log('开始加载字典数据...')
  } catch (error) {
    console.error('加载失败:', error)
  }
}

// API配置
const apiHomeDepotOrder = createApiModule({
  controller: 'TemuOrderManager',
  prefix: '',
})

// 创建仓库zone管理的配置
const temuOrderManagerConfig = computed(() => {
  return createCRUDConfig({
    name: 'TemuOrderManager订单管理',
    code: 'TemuOrderManager',
    description: 'TemuOrderManager订单管理',
    icon: 'Box',
    buttons: {
      add: false,
      edit: false,
      delete: true,
      details: false,
      export: true,
    },
    table: {
      selection: true,
    },
    defaultSort: {
      sort: 'id',
      order: 'desc',
    },
    pagination: { enabled: true, pageSizes: [10, 20, 50, 100] },
    // 工具栏按钮配置说明（给不熟前端的同事看）：
    // 1. requiresSelection: true 表示按钮依赖表格勾选，没选数据时按钮自动置灰。
    // 2. singleSelection: true 表示按钮只能操作一条数据，未选或多选时按钮自动置灰。
    // 3. 具体置灰逻辑在 components/CRUDTable/CRUDTable.vue 的 isToolbarButtonDisabled 方法里统一处理。
    // 4. 导入、导出这类不依赖 ids 的按钮不要加这两个字段，否则会变成必须勾选才能点。
    toolbarButtons: [
      {
        text: '详情',
        tooltip: '详情',
        showText: false,
        type: 'info ',
        action: 'Detail',
        // 编辑/详情只需要一条主键数据；singleSelection 会要求当前只能勾选一行。
        singleSelection: true,
        icon: 'Memo',
        permission: ['Details'],
        handler: createHandler('detail'),
      },
      {
        text: '获取包裹数据',
        // 这个按钮最终会把 context.ids 传给后端接口；如果没勾选，ids 为空，所以这里加 requiresSelection 让按钮提前置灰。
        requiresSelection: true,
        tooltip: '获取包裹数据',
        showText: false,
        type: 'primary',
        plain: true,
        action: 'UploadUPS',
        icon: 'ChatDotSquare',
        permission: ['Primary'],
        handler: {
          type: 'function',
          handler: async (context) => {
            await handleGetOrderInfo(context)
          },
        },
      },
      {
        text: '获取面单信息',
        // 这个按钮最终会把 context.ids 传给后端接口；如果没勾选，ids 为空，所以这里加 requiresSelection 让按钮提前置灰。
        requiresSelection: true,
        tooltip: '获取面单信息',
        showText: false,
        type: 'info',
        plain: true,
        action: 'VoidShipment',
        icon: 'Upload',
        permission: ['Primary'],
        handler: {
          type: 'function',
          handler: async (context) => {
            await handleGetShipmentDocument(context)
          },
        },
      },
      {
        text: '发送线下订单',
        // 这个按钮最终会把 context.ids 传给后端接口；如果没勾选，ids 为空，所以这里加 requiresSelection 让按钮提前置灰。
        requiresSelection: true,
        tooltip: '发送线下订单',
        showText: false,
        type: 'warning   ',
        plain: true,
        action: 'Upload',
        icon: 'download',
        permission: ['Primary'],
        handler: {
          type: 'function',
          handler: async (context) => {
            await handleImportOtherOrder(context)
          },
        },
      },
    ],
    api: apiHomeDepotOrder,
    tableColumns: [
      {
        label: '订单编号',
        prop: 'orderSn',
        required: true,
        search: true,
      },
      {
        label: '商品编号',
        prop: 'goodsId',
        required: true,
        search: true,
      },
      {
        label: 'SKU编号',
        prop: 'skuId',
        required: true,
        search: true,
      },
      {
        label: 'SKU',
        prop: 'sku',
        required: true,
        search: true,
      },
      {
        label: '数量',
        prop: 'quantity',
        required: true,
        search: true,
      },
      {
        label: '父级订单编号',
        prop: 'parentOrderSn',
        required: true,
        search: true,
        width: 220,
      },
      {
        label: '产品编号',
        prop: 'productId',
        required: true,
        search: true,
      },
      {
        label: '产品SKU编号',
        prop: 'productSkuId',
        required: true,
        search: true,
      },
      {
        label: '订单状态',
        prop: 'status',
        required: true,
        search: true,
        formComponent: 'select',
        dict: 'status',
        formatter: (value) => GetStatus(value),
      },
      {
        label: '创建日期',
        prop: 'createTime',
        required: true,
        search: true,
      },
    ],
    dicts: { status: statusMap.value },
  })
})

const temuTokens = ref([])
function iniPage() {}

// 在组件挂载时加载数据
onMounted(async () => {
  iniPage()
  await loadDicts()
  showTable.value = true
})
const statusMap = ref([
  { value: 0, label: '未发送' },
  { value: 1, label: '获取订单信息' },
  { value: 2, label: '获取订单面单信息' },
  { value: 3, label: '发送线下订单' },
])

function GetStatus(status) {
  const statusItem = statusMap.value.find((item) => item.value === status)
  return statusItem ? statusItem.label : '未知状态'
}

async function handleGetShipmentDocument(context) {
  console.log('传递的数据:', context.ids)

  if (!context.ids || context.ids.length < 1) {
    ElMessage({
      type: 'error',
      message: '请选择至少一条数据',
    })
    return
  }

  try {
    await proxy.$modal.confirm('是否获取面单信息？')

    // 开始 loading
    //loading.value = true

    await temuOrderManagerApi.getShipmentDocument(context.ids)

    // 刷新列表
    if (context.getList) {
      await context.getList()
    }

    proxy.$modal.msgSuccess('操作成功')
  } catch (error) {
    if (error !== 'cancel') {
      // 用户取消不报错
      console.error('审核失败:', error)
      //ElMessage.error('审核失败')
    }
  } finally {
    // 结束 loading
    //loading.value = false
  }
}

async function handleImportOtherOrder(context) {
  console.log('传递的数据:', context.ids)

  if (!context.ids || context.ids.length < 1) {
    ElMessage({
      type: 'error',
      message: '请选择至少一条数据',
    })
    return
  }

  try {
    await proxy.$modal.confirm('是否确认导入线下订单？')

    // 开始 loading
    //loading.value = true

    await temuOrderManagerApi.importOtherOrder(context.ids)

    // 刷新列表
    if (context.getList) {
      await context.getList()
    }

    proxy.$modal.msgSuccess('操作成功')
  } catch (error) {
    if (error !== 'cancel') {
      // 用户取消不报错
      console.error('审核失败:', error)
      //ElMessage.error('审核失败')
    }
  } finally {
    // 结束 loading
    //loading.value = false
  }
}

async function handleGetOrderInfo(context) {
  console.log('传递的数据:', context.ids)

  if (!context.ids || context.ids.length < 1) {
    ElMessage({
      type: 'error',
      message: '请选择至少一条数据',
    })
    return
  }

  try {
    await proxy.$modal.confirm('是否获取包裹信息？')

    // 开始 loading
    //loading.value = true

    await temuOrderManagerApi.getOrderInfo(context.ids)

    // 刷新列表
    if (context.getList) {
      await context.getList()
    }

    proxy.$modal.msgSuccess('操作成功')
  } catch (error) {
    if (error !== 'cancel') {
      // 用户取消不报错
      console.error('审核失败:', error)
      //ElMessage.error('审核失败')
    }
  } finally {
    // 结束 loading
    //loading.value = false
  }
}
// 处理上传提交

const createHandler = (mode) => {
  return {
    type: 'component',
    before: (context) => {
      if (
        mode !== 'add' &&
        mode !== 'ImportPdt' &&
        (!context.ids || context.ids.length < 1)
      ) {
        ElMessage({
          type: 'error',
          message: '请选择一条数据',
        })
        return false
      }

      return true
    },
    component: () => {
      if (mode === 'detail') {
        return import('./components/detail.vue').then((module) =>
          markRaw(module.default || module)
        )
      }
    },
    mode: 'dialog',
    props: async (context) => {
      const titleMap = {
        detail: '订单详情',
        ImportPdt: '订单PDF导入',
      }

      const title = titleMap[mode] || '采购单详情'

      // 构建 props
      const baseProps = {
        title:
          mode === 'add'
            ? title
            : `${title} - ${context.row?.contractNo || context.row?.id}`,
        width: '1000px',
        showFooter: mode !== 'detail',
        mode: mode,
        show: true,
        temuTokenID: context.row.temuTokenID,
      }

      console.log('当前行数据:', context.row)
      // 非新增模式传递数据
      if (mode != 'Edit' && mode != 'detail') {
        try {
          // ✅ 调用 API 获取完整数据
          const response = await purchaseAll.getModelById(context.row.id)
          console.log('API 响应数据:', response.data)
          return {
            ...baseProps,
            formData: response.data,
          }
        } catch (error) {
          console.error('获取模型数据失败:', error)
          ElMessage.error('获取数据失败')
          // 回退到使用当前行数据
          return {
            ...baseProps,
            formData: context.row,
          }
        }
      } else {
        if (mode == 'Edit') {
          console.log(context.row.status)
          console.log(baseProps)
          return {
            ...baseProps,
            formData: context.row,
          }
        } else {
          // 新增模式直接使用当前行数据（可能是空的）
          return {
            ...baseProps,
            formData: context.row,
          }
        }
      }
    },
  }
}
</script>
        
        <style scoped>
/* 原有的样式可以保留，或者根据需要进行调整 */
</style>