<template>
  <div class="app-container">
    <GenericCRUD v-if="showTable" :config="preOrderConfig" />
  </div>
</template>

<script setup>
import { createCRUDConfig } from '@/components/Generic/config/table-template'
import { ElMessage } from 'element-plus'
import { getCurrentInstance, markRaw } from 'vue'
import { loadDictData } from '@/utils/dicthelper'
import codeAll from '@/api/code/code'
import { createApiModule } from '@/api/api-template'
import orderApi from '@/api/oms/order'

const preOrderApi = createApiModule({
  controller: 'preOrder',
})

const { proxy } = getCurrentInstance()
const showTable = ref(false)
const platforms = ref([])
const shops = ref([])

/* ================= 字典 ================= */
const orderTypes = ref([
  { label: '正常订单', value: 0 },
  { label: '售后订单', value: 1 },
])
/* ================= 加载字典 ================= */
const loadDicts = async () => {
  const [pRes, sRes] = await Promise.all([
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
  ])

  platforms.value = pRes
  shops.value = sRes
}
/* ================= 弹窗 Handler ================= */
const createHandler = (mode) => ({
  type: 'component',
  before: (ctx) => {
    if (!ctx.ids || ctx.ids.length !== 1) {
      ElMessage.error('请选择一条数据')
      return false
    }
    return true
  },
  component: () =>
    import('./components/dialog.vue').then((m) => markRaw(m.default || m)),
  mode: 'dialog',
  props: (ctx) => ({
    title: mode === 'detail' ? '预订单详情' : '预订单',
    width: '1000px',
    showFooter: mode !== 'detail',
    mode,
    show: true,
    formData: ctx.row,
  }),
})

/* ================= 审核 / 反审核 ================= */
const handlePrimary = async (context) => {
  if (!context.ids?.length) {
    ElMessage.error('请选择至少一条数据')
    return
  }
  await proxy.$modal.confirm('是否确认退回确认订单？')
  await preOrderApi.primaryByIds(context.ids)
  await context.getList()
  proxy.$modal.msgSuccess('操作成功')
}

/* ================= CRUD 配置 ================= */
const preOrderConfig = computed(() =>
  createCRUDConfig({
    name: '预订单',
    code: 'preOrder',
    rowKey: 'id',

    table: {
      selection: true,
      defaultExpandAll: true,
      treeProps: {
        children: 'children',
        checkStrictly: true,
      },
    },

    api: preOrderApi,

    buttons: {
      export: true,
    },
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
    /* ================= 工具栏 ================= */
    // 工具栏按钮配置说明（给不熟前端的同事看）：
    // 1. requiresSelection: true 表示按钮依赖表格勾选，没选数据时按钮自动置灰。
    // 2. singleSelection: true 表示按钮只能操作一条数据，未选或多选时按钮自动置灰。
    // 3. 具体置灰逻辑在 components/CRUDTable/CRUDTable.vue 的 isToolbarButtonDisabled 方法里统一处理。
    // 4. 导入、导出这类不依赖 ids 的按钮不要加这两个字段，否则会变成必须勾选才能点。
    toolbarButtons: [
      {
        text: '退回确认订单',
        // 这个按钮最终会把 context.ids 传给后端接口；如果没勾选，ids 为空，所以这里加 requiresSelection 让按钮提前置灰。
        requiresSelection: true,
        type: 'warning',
        icon: 'DArrowLeft',
        permission: ['preOrder:Primary'],
        sort: 90,
        handler: {
          type: 'function',
          handler: handlePrimary,
        },
      },
      { action: 'details', handler: createHandler('detail') },
    ],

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
      { label: '订单商品', prop: 'allGoodsDetail', width: 180, search: true },
      { label: '金额', prop: 'amount', width: 80, align: 'right' },
      { label: '收货人姓名', prop: 'shipToName', width: 150, search: true },
      { label: '国家', prop: 'countryCode', width: 80, search: true },
      { label: '州', prop: 'shipToState', width: 70, search: true },
      { label: '城市', prop: 'shipToCity', width: 120, search: true },
      { label: '地址1', prop: 'shipToStreet', width: 200, search: true },
      { label: '地址2', prop: 'shipToStreet2', width: 100, search: true },
      { label: '电话', prop: 'shipToPhone', width: 120, search: true },
      { label: '邮编', prop: 'shipToZip', width: 120, search: true },
      { label: '订单留言', prop: 'note', width: 150 },
      { label: '来源', prop: 'source', width: 120, search: true },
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
      { label: '信息', prop: 'processMessage', width: 350 },
      { label: '错误信息', prop: 'errorMessage', width: 350 },
      {
        label: '创建时间',
        prop: 'createDateTime',
        width: 180,
        component: 'datetime',
      },
      {
        label: '转预售时间',
        prop: 'preSaleTime',
        width: 180,
        component: 'datetime',
        searchComponent: 'daterange',
        search: true,
      },
    ],

    dicts: {
      platformOptions: platforms.value,
      shopOptions: shops.value,
      orderTypeOptions: orderTypes.value,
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
  checkRepeat()
  showTable.value = true
})
</script>

<style scoped>
.app-container {
  padding: 16px;
}
</style>