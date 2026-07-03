<template>
  <div>
    <!-- 使用通用CRUD组件 -->
    <GenericCRUD
      ref="crudTableRef"
      v-if="showTable"
      :config="warehouseZoneConfig"
    />

    <!-- 使用新封装的UploadExcelComponent组件 -->
    <ImportDialog
      ref="uploadComponentRef"
      :dialog-title="upload.title"
      :upload-url="upload.url"
      :templateUrl="templateurl"
      :upload-tag="'wayfirOrderImport'"
      @success="handleUploadSuccess"
      @error="handleUploadError"
      @cancel="handleUploadCancel"
    >
      <!-- 使用header-form插槽自定义表单字段 -->

      <!-- 使用tip插槽自定义提示文本 -->
      <template #tip>
        <span>仅允许导入xls、xlsx格式文件。</span>
        <el-link
          type="primary"
          :underline="false"
          style="font-size: 12px; vertical-align: baseline; margin-left: 8px"
          @click="handleImportTemplate"
          >下载模板</el-link
        >
      </template>

      <!-- 使用footer插槽自定义底部按钮（保持原逻辑） -->
      <template #footer="{ uploadData, formData }">
        <div class="dialog-footer">
          <el-button type="primary" @click="handleSubmitUpload"
            >确 定</el-button
          >
          <el-button @click="handleCancelUpload">取 消</el-button>
        </div>
      </template>
    </ImportDialog>
  </div>
</template>
  
  <script setup>
import { ref, reactive, computed, onMounted, getCurrentInstance } from 'vue'
import {
  createCRUDConfig,
  createEnabledColumn,
  createSendStatusColumn,
} from '@/components/Generic/config/table-template'
import { createApiModule } from '@/api/api-template'
import codeAll from '@/api/code/code'
import { loadDictData } from '@/utils/dicthelper'
import { ElMessage } from 'element-plus'
import wayfairOrderApi from '@/api/oms/wayfairOrder'

const { proxy } = getCurrentInstance()
const showTable = ref(false)
const uploadComponentRef = ref(null)
const crudTableRef = ref(null)
// 上传配置
const upload = reactive({
  title: 'wayfair订单导入',
  url: import.meta.env.VITE_APP_BASE_API + '/WayfairOrder/Import',
})
const templateurl = '/template/wayfairOrder-Template.xlsx'
// 加载仓库选项
const loadDicts = async () => {
  try {
    console.log('开始加载字典数据...')
  } catch (error) {
    console.error('加载失败:', error)
  }
}

// API配置
const apiWayfairOrder = createApiModule({
  controller: 'WayfairOrder',
  prefix: '',
})

// 创建仓库zone管理的配置
const warehouseZoneConfig = computed(() => {
  return createCRUDConfig({
    name: 'wayfair订单管理',
    code: 'wayfairOrder',
    description: 'wayfair订单管理',
    icon: 'Box',
    buttons: {
      add: false,
      edit: false,
      delete: true,
      details: true,
      export: true,
    },
    table: {
      selection: true,
    },
    defaultSort: {
      sort: 'id',
      order: 'desc',
    },
    pagination: { enabled: true },
    // 工具栏按钮配置说明（给不熟前端的同事看）：
    // 1. requiresSelection: true 表示按钮依赖表格勾选，没选数据时按钮自动置灰。
    // 2. singleSelection: true 表示按钮只能操作一条数据，未选或多选时按钮自动置灰。
    // 3. 具体置灰逻辑在 components/CRUDTable/CRUDTable.vue 的 isToolbarButtonDisabled 方法里统一处理。
    // 4. 导入、导出这类不依赖 ids 的按钮不要加这两个字段，否则会变成必须勾选才能点。
    toolbarButtons: [
      {
        text: '订单信息导入',
        tooltip: '订单信息导入',
        showText: false,
        type: 'primary',
        action: 'UploadOrede',
        icon: 'Upload',
        permission: ['wayfairOrder:Primary'],
        handler: {
          type: 'function',
          handler: handleImport,
        },
      },
      {
        text: '订单PDF导入',
        tooltip: '订单PDF导入',
        showText: false,
        type: 'success',
        plain: true,
        action: 'UploadPDF',
        icon: 'Upload',
        permission: ['Primary'],
        handler: createHandler('ImportPdt'),
      },
      {
        text: '发送线下订单',
        // 这个按钮最终会把 context.ids 传给后端接口；如果没勾选，ids 为空，所以这里加 requiresSelection 让按钮提前置灰。
        requiresSelection: true,
        tooltip: '发送线下订单',
        showText: false,
        type: 'danger',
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
    api: apiWayfairOrder,
    tableColumns: [
      {
        label: '订单号',
        prop: 'orderNo',
        required: true,
        search: true,
      },
      { label: '店铺', prop: 'saleChannelName', required: true, search: true },
      {
        label: '订单日期',
        prop: 'orderDate',
        component: 'date',
        required: true,
        search: false,
        searchComponent: 'daterange',
      },
      { label: 'SKU', prop: 'sku', required: true, search: true },
      { label: '数量', prop: 'qty', required: true, search: true, width: 100 },
      {
        label: '仓库',
        prop: 'warehouse',
        required: true,
        search: false,
        width: 220,
      },

      {
        label: '推送状态',
        prop: 'status',
        required: true,
        search: true,
        width: 120,
        formComponent: 'select',
        dict: 'status',
        formatter: (value) => GetStatus(value),
      },

      {
        label: '订单上传',
        prop: 'orderFileName',
        required: true,
        search: false,
        width: 120,
        formatter: (value) =>
          value != null && value != '' ? '已上传' : '未上传',
      },
      { label: 'SKU数量', prop: 'skuCount', search: false, width: 120 },
      {
        label: '创建日期',
        prop: 'createDateTime',
        search: true,
        component: 'date',
        searchComponent: 'daterange',
      },
    ],
    dicts: { status: statusMap.value },
  })
})

// 在组件挂载时加载数据
onMounted(async () => {
  await loadDicts()
  showTable.value = true
})

const statusMap = ref([
  { value: 0, label: '未发送' },
  { value: 1, label: '发送线下订单' },
])

function GetStatus(status) {
  const statusItem = statusMap.value.find((item) => item.value === status)
  return statusItem ? statusItem.label : '未知状态'
}

// Excel导入按钮处理
function handleImport() {
  if (uploadComponentRef.value) {
    // 在打开对话框前设置仓库ID到组件
    uploadComponentRef.value.openDialog()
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

    await wayfairOrderApi.importOtherOrder(context.ids)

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
const handleSubmitUpload = () => {
  if (uploadComponentRef.value) {
    // 设置仓库ID到组件的formData
    // 调用组件的提交方法
    uploadComponentRef.value.handleSubmit()
  }
}

// 处理上传取消
const handleCancelUpload = () => {
  if (uploadComponentRef.value) {
    uploadComponentRef.value.handleCancel()
  }
}

// 下载模板处理
const handleImportTemplate = () => {
  window.location.href = templateurl
}

// 上传成功处理
const handleUploadSuccess = ({ response, file, fileList }) => {
  console.log('上传成功:', response)
  // 这里可以根据需要处理上传成功后的逻辑
  // 比如刷新表格数据
  if (crudTableRef.value) {
    // 调用CRUDTable组件的刷新方法
    crudTableRef.value.handleRefresh()
  }
}

// 上传错误处理
const handleUploadError = ({ error, file, fileList }) => {
  console.error('上传失败:', error)
  // 这里可以处理上传失败后的逻辑
}

// 上传取消处理
const handleUploadCancel = () => {
  console.log('用户取消了上传')
}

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
      } else if (mode === 'ImportPdt') {
        return import('./components/ImportPdt.vue').then((module) =>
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
      }

      // 非新增模式传递数据
      if (mode !== 'add' && mode != 'ImportPdt') {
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
      }

      return baseProps
    },
  }
}
</script>
  
  <style scoped>
/* 原有的样式可以保留，或者根据需要进行调整 */
</style>