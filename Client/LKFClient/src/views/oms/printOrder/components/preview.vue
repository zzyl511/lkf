<template>
  <div>
    <el-dialog 
      :title="title" 
      v-model="dialogVisible" 
      width="90%" 
      :style="{ minWidth: '1000px', maxWidth: '1300px' }" 
      append-to-body   
      :close-on-click-modal="false" 
      @close="handleClose" 
      :destroy-on-close="true"
    >     
      <!-- 使用通用CRUD组件 -->
      <GenericCRUD ref="crudTable" :config="crudConfig" />
    </el-dialog>
  </div>
</template>

<script setup>
import { createCRUDConfig } from '@/components/Generic/config/table-template'
import printOrderApi from '@/api/oms/printOrder'
import { ref, computed, watch, getCurrentInstance } from 'vue'
import { openWindow } from '@/utils/windowMonitor'
const dialogVisible = ref(false)

const crudTable=ref()
// 定义 props
const props = defineProps({
  params: {
    type: Object,
    default: () => ({})
  },
  show: Boolean,
  title: {
    type: String,
    default: '拣货单明细'
  },
  // 是否为对话框模式
  isDialogMode: {
    type: Boolean,
    default: false
  }
})

// 定义 emits
const emit = defineEmits(['close'])

// 监听 show 变化
watch(() => props.show, (newVal) => {
  dialogVisible.value = newVal
}, { immediate: true })

// 关闭弹窗
const handleClose = () => {
  dialogVisible.value = false
  emit('close')
}
const handleExportPdf = async() => {
     const requestParams = {
            ids: props.params.ids || '',
            warehouseId: props.params.warehouseId || '',
            type: props.params.type || ''
          }
    const response=await printOrderApi.ExportPDF(requestParams)
    const blob = new Blob([response], { type: 'application/pdf' })
//    const url = URL.createObjectURL(blob)
//  window.open(url, '_blank')
    await openWindow(blob, {
    onClose: () => console.log('文本已关闭')
    })
/*    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `拣货单_${new Date().toISOString().slice(0,10)}.pdf`
    link.click()
    URL.revokeObjectURL(link.href)*/
}
const handleClientExportPdf = async() => {
crudTable.value.exportToPdf({
  fileName: '拣货单_20240101.pdf',
  orientation: 'portrait',  // 纵向
  title: '拣 货 单',
  fontSize: 11,
  headerFontSize: 18,
  margin: { top: 20, bottom: 20, left: 15, right: 15 }
})
}
const handleClientPreviewPdf = async() => {
const pdfBlob =await  crudTable.value.exportToPdfBlob({
  orientation: 'portrait',  // 纵向
  title: '拣 货 单',
  fontSize: 11,
  headerFontSize: 18,
  margin: { top: 20, bottom: 20, left: 15, right: 15 }
})
 await openWindow(pdfBlob, {
    onClose: () => console.log('文本已关闭')
    })
}
const handlePreview = () => {
const LODOP = window.getLodop ? window.getLodop() : null
  if (LODOP) {
    LODOP.PRINT_INIT('拣货单打印')
    const innerhtml=crudTable.value.getTableDOM(
        {tableAttributes:'border="1" bordercolor="Black" borderwidth="1px" style="border-collapse: collapse;"'}
    )
    LODOP.ADD_PRINT_TABLE(5, 5, "95%", "95%",innerhtml );
    LODOP.SET_PRINT_STYLEA(0, "TableHeightScope", 1);	
    LODOP.PREVIEW();
  } else {
    console.error('Lodop控件未安装或未加载')
  }
}
// 创建拣货单管理的配置
const crudConfig = computed(() => {
  return createCRUDConfig({
    // 模块基本信息
    name: '拣货单明细',
    code: 'pickList',
    description: '拣货单明细信息',
    icon: 'Box',

    // 按钮配置
    buttons: {
      export: true,
    },

    // 工具栏按钮
    toolbarButtons: [
      {
        action: 'preview',
        text:'打印预览',
        handler: { type: 'function', handler: handlePreview }
      },
            {
        action: 'exportPDF',
        text:'PDF打印',
        handler: { type: 'function', handler: handleExportPdf }
      },
      {action: 'close',handler: { type: 'function', handler: () => { emit('close') } }}
    ],

    // 分页配置
    pagination: {
      enabled: false,
    },

    // API配置
    api: {
      // 列表查询
      getList: async (params) => {
        try {
          // 从props中获取参数
          const requestParams = {
            ids: props.params.ids || '',
            warehouseId: props.params.warehouseId || '',
            type: props.params.type || ''
          }

          console.log('发送请求参数:', requestParams)

          // 调用后端接口
          const response = await printOrderApi.PickListReport(requestParams)
          return response

        } catch (error) {
          console.error('查询拣货单明细失败:', error)
          throw error
        }
      },
    },

    // 表格列配置
    tableColumns: [
      { label: '商品名称', prop: 'name', search: true, minWidth: 150 },
      { label: 'SKU', prop: 'sku', width: 140, search: true },
      { label: '数量', prop: 'qty', width: 80, align: 'center' },
      { label: '备注', prop: 'note', minWidth: 150, showOverflowTooltip: true },
      { label: '尺寸（长*宽*高）', prop: 'size', width: 150, search: true },
      { label: '系统货位', prop: 'skuArea', width: 150, search: true },
    ],
  })
})
</script>

<style scoped>
/* 可根据需要添加自定义样式 */
</style>