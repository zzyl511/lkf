<template>
  <div class="app-container">
    <GenericCRUD v-if="showTable" :config="otherOrderConfig" />
  </div>
</template>

<script setup>
import { createCRUDConfig } from '@/components/Generic/config/table-template'
import otherOrderApi from '@/api/oms/otherOrder'
import codeAll from '@/api/code/code'
import { loadDictData } from '@/utils/dicthelper'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getCurrentInstance, markRaw } from 'vue'
import { xlsxExport } from '@/utils/toXlsx'
import orderApi from '@/api/oms/order'

const { proxy } = getCurrentInstance()
const showTable = ref(false)
const platforms = ref([])
const shops = ref([])
const warehouses = ref([])
/* ================= 字典 ================= */
const orderTypes = ref([
  { label: '正常订单', value: 0 },
  { label: '售后订单', value: 1 },
  { label: '线下订单', value: 3 },
])
const loadDicts = async () => {
  const [pRes, sRes, wRes] = await Promise.all([
    loadDictData(codeAll.getCodePlatform, (data) =>
      data.map((i) => ({ value: i.name, label: i.name }))
    ),
    loadDictData(codeAll.getCodeShop, (data) =>
      data.map((i) => ({
        value: i.name,
        label: i.name,
        platform: i.platformId,
      }))
    ),
    loadDictData(codeAll.getAllCodeWarehouse, (data) =>
      data.map((item) => ({
        value: item.id,
        label: item.name,
      }))
    ).catch((error) => {
      console.error('加载仓库数据失败:', error)
      return []
    }),
  ])

  platforms.value = pRes
  shops.value = sRes
  warehouses.value = wRes
}

/* ================= 弹窗 Handler ================= */
const createHandler = (mode) => ({
  type: 'component',
  before: (ctx) => {
    if (mode !== 'add' && (!ctx.ids || ctx.ids.length !== 1)) {
      ElMessage.error('请选择一条数据')
      return false
    }
    return true
  },
  component: () =>
    import('./components/dialog.vue').then((m) => markRaw(m.default || m)),
  mode: 'dialog',
  props: (ctx) => {
    const titleMap = {
      add: '新增线下订单',
      edit: '编辑线下订单',
      detail: '线下订单详情',
    }

    return {
      title: titleMap[mode],
      width: '1000px',
      showFooter: mode !== 'detail',
      mode,
      show: true,
      ...(mode !== 'add' ? { formData: ctx.row } : {}),
    }
  },
})
/* ================= 审核 / 反审核 ================= */
const handlePrimary = async (context) => {
  if (!context.ids?.length) {
    ElMessage.error('请选择至少一条数据')
    return
  }
  await proxy.$modal.confirm('是否订单推送仓库？')
  await otherOrderApi.primaryByIds(context.ids)
  await context.getList()
  proxy.$modal.msgSuccess('操作成功')
}

const handlechangeWarehouse = () => {
  return {
    type: 'component',
    before: (context) => {
      if (!context.ids || context.ids.length < 1) {
        ElMessage({
          type: 'error',
          message: '请选择至少一条数据',
        })
        return false
      }
      return true
    },
    component: () =>
      import('./components/changeWarehouse.vue').then((module) =>
        markRaw(module.default || module)
      ),
    mode: 'dialog',
    props: (context) => {
      const title = '选择仓库'

      // 构建 props
      const baseProps = {
        title: title,
        width: '1000px',
        showFooter: true,
        show: true,
        editIds: context.ids,
      }

      return baseProps
    },
  }
}

const handleImportExcel = () => {
  ctx.openDialog({
    component: () =>
      import('./components/fileExcel.vue').then((m) => markRaw(m.default || m)),
    props: {
      title: '导入EXCEL',
      width: '600px',
    },
  })
}

const handleImportPDF = () => {
  ctx.openDialog({
    component: () =>
      import('./components/filePDF.vue').then((m) => markRaw(m.default || m)),
    props: {
      title: '批量PDF导入',
      width: '600px',
    },
  })
}

/* ================= CRUD 配置 ================= */
const otherOrderConfig = computed(() =>
  createCRUDConfig({
    name: '其他订单',
    code: 'otherOrder',
    rowKey: 'id',

    table: {
      selection: true,
      defaultExpandAll: true,
      treeProps: {
        children: 'children',
        checkStrictly: true,
      },
    },

    api: otherOrderApi,

    buttons: {
      add: true,
      edit: true,
      delete: true,
      export: true,
    },

    /* ================= 工具栏 ================= */
    // 工具栏按钮配置说明（给不熟前端的同事看）：
    // 1. requiresSelection: true 表示按钮依赖表格勾选，没选数据时按钮自动置灰。
    // 2. singleSelection: true 表示按钮只能操作一条数据，未选或多选时按钮自动置灰。
    // 3. 具体置灰逻辑在 components/CRUDTable/CRUDTable.vue 的 isToolbarButtonDisabled 方法里统一处理。
    // 4. 导入、导出这类不依赖 ids 的按钮不要加这两个字段，否则会变成必须勾选才能点。
    toolbarButtons: [
      {
        action: 'add',
        handler: createHandler('add'),
      },
      {
        action: 'edit',
        handler: createHandler('edit'),
      },
      {
        action: 'details',
        handler: createHandler('detail'),
      },
      {
        text: '变更仓库',
        // 这个按钮最终会把 context.ids 传给后端接口；如果没勾选，ids 为空，所以这里加 requiresSelection 让按钮提前置灰。
        requiresSelection: true,
        type: 'warning',
        icon: 'Edit',
        sort: 41,
        permission: ['Edit'],
        handler: handlechangeWarehouse(),
      },
      {
        text: '导入EXCEL',
        type: 'success',
        icon: 'Upload',
        sort: 45,
        permission: ['Import'],
        handler: {
          type: 'component',
          component: () =>
            import('./components/fileExcel.vue').then((module) =>
              markRaw(module.default || module)
            ),
          mode: 'dialog',
        },
      },
      {
        text: '批量PDF导入',
        type: 'warning',
        icon: 'Upload',
        sort: 46,
        permission: ['otherOrder:Import'],
        handler: {
          type: 'component',
          component: () =>
            import('./components/filePDF.vue').then((module) =>
              markRaw(module.default || module)
            ),
          mode: 'dialog',
        },
      },
      {
        text: '推送仓库',
        // 这个按钮最终会把 context.ids 传给后端接口；如果没勾选，ids 为空，所以这里加 requiresSelection 让按钮提前置灰。
        requiresSelection: true,
        type: 'primary',
        icon: 'DArrowRight',
        sort: 90,
        lockSelf: true,
        permission: ['otherOrder:Primary'],
        handler: { type: 'function', handler: handlePrimary },
      },
    ],
    display: {
      rowStyleRules: [
        {
          match: (row) => {
            const m = row.errorMessage
            return [row.errorMessage, row.processMessage].some(
              (v) => v && v !== 'null' && v !== 'undefined'
            )
          },
          style: {
            backgroundColor: '#FEDEE2',
          },
        },
      ],
    },
    /* ================= 表格列 ================= */
    tableColumns: [
      {
        label: '订单流水号',
        prop: 'transactionId',
        width: 220,
        search: true,
        fixed: true,
      },
      {
        label: '店铺单号',
        prop: 'onlineOrderNumber',
        width: 220,
        search: true,
      },
      {
        label: '订单日期',
        prop: 'orderTime',
        width: 110,
        component: 'date',
        searchComponent: 'daterange',
        search: true,
      },
      {
        label: '仓库',
        prop: 'warehouseId',
        width: 150,
        formComponent: 'select',
        dict: 'warehouseOptions',
        search: true,
      },
      { label: '州', prop: 'shipToState', width: 120 },

      { label: '快递单号', prop: 'trackNo', width: 150, search: true },
      { label: '快递类型', prop: 'expressType', width: 120 },
      {
        label: '订单日期',
        prop: 'orderTime',
        width: 140,
        component: 'date',
        searchComponent: 'daterange',
        search: true,
      },
      { label: '订单商品', prop: 'allGoodsDetail', width: 180, search: true },
      { label: '订单留言', prop: 'note', width: 150 },
      {
        label: '订单类型',
        prop: 'orderType',
        width: 120,
        search: true,
        formComponent: 'select',
        dict: 'orderTypeOptions',
      },
      { label: '来源', prop: 'source', width: 100, search: true },
      { label: '账号', prop: 'appname', width: 100 },
      {
        label: '平台',
        prop: 'platform',
        width: 100,
        search: true,
        formComponent: 'select',
        dict: 'platformOptions',
      },
      {
        label: '店铺',
        prop: 'shop',
        width: 150,
        search: true,
        formComponent: 'select',
        dict: 'shopOptions',
      },
      {
        label: '快递单PDF',
        prop: 'trackNoPath',
        width: 150,
        formatter: (v) => (v ? '已上传' : '未上传'),
      },
      {
        label: '标签',
        prop: 'labelPath',
        width: 100,
        formatter: (v) => (v ? '已上传' : '未上传'),
      },
      {
        label: '附件图片',
        prop: 'fjPath',
        width: 150,
        formatter: (v) => (v ? '已上传' : '未上传'),
      },
      {
        label: '产品图',
        prop: 'cptPath',
        width: 100,
        formatter: (v) => (v ? '已上传' : '未上传'),
      },
      { label: '信息', prop: 'processMessage', width: 350 },
      { label: '错误信息', prop: 'errorMessage', width: 350 },
      {
        label: '创建时间',
        prop: 'createDateTime',
        width: 180,
        component: 'datetime',
      },
    ],

    dicts: {
      platformOptions: platforms.value,
      shopOptions: shops.value,
      orderTypeOptions: orderTypes.value,
      warehouseOptions: warehouses.value,
    },
  })
)

function checkRepeat() {
  orderApi.checkRepeat().then((res) => {
    if (res.data) {
      ElMessage({
        showClose: true,
        message: '订单流水号：' + res.data + '存在重复，请先处理',
        duration: 0,
        type: 'error',
      })
    }
  })
}

onMounted(async () => {
  await loadDicts()
  //checkRepeat()
  showTable.value = true
})
</script>

<style scoped>
.app-container {
  padding: 16px;
}
</style>