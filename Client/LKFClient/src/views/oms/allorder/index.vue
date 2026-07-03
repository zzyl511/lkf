<template>
  <div class="app-container">
    <GenericCRUD v-if="showTable" :config="orderConfig" />
  </div>
</template>

<script setup>
import { createCRUDConfig } from '@/components/Generic/config/table-template'
import codeAll from '@/api/code/code'
import orderApi from '@/api/oms/order'
import { ElMessage } from 'element-plus'
import { getCurrentInstance, markRaw } from 'vue'
import { loadDictData } from '@/utils/dicthelper'
import request from '@/utils/request'
import { createApiModule } from '@/api/api-template'
const allOrderApi = createApiModule({
  controller: 'allOrder',
  customApis: {         
    getTopProducts() {
        return request({
            url: this.generateUrl('getTopProducts'),
            method: 'post',
        })
    },
}})

const { proxy } = getCurrentInstance()
const showTable = ref(false)
const platforms = ref([])
const shops = ref([])
const warehouses = ref([])
const orderstatus = ref([])
const topskus=ref([])
/* ================= 字典 ================= */
const orderTypes = ref([
  { label: '普通订单', value: 0 },
  { label: '售后订单', value: 1 },
  { label: '线下订单', value: 3 },
])
/* ================= 加载字典 ================= */
const loadDicts = async () => {
  const [pRes, sRes, wRes, oRes,dRes] = await Promise.all([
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
    loadDictData(codeAll.getCodeOrderStatus, (data) =>
      data.map((item) => ({
        value: item.value,
        label: item.label,
      }))
    ).catch((error) => {
      console.error('加载订单状态数据失败:', error)
      return []
    }),
    loadDictData(allOrderApi.getTopProducts, (data) =>
      data.map((item) => ({
        value: item.productId,
        label: item.sku,
      }))
    ).catch((error) => {
      console.error('加载仓库数据失败:', error)
      return []
    }),
  ])

  platforms.value = pRes
  shops.value = sRes
  warehouses.value = wRes
  orderstatus.value = oRes
  topskus.value=dRes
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
    title: mode === 'detail' ? '发货订单详情' : '发货订单',
    width: '1000px',
    showFooter: mode !== 'detail',
    mode,
    show: true,
    formData: ctx.row,
    editForm: ctx.row,
  }),
})

const handleUnPrimary = async (ctx) => {
  if (!ctx.ids?.length) return ElMessage.error('请选择数据')
  await proxy.$modal.confirm('是否退回待发货？')
  await shipOrderApi.unprimaryByIds(ctx.ids)
  await ctx.getList()
  proxy.$modal.msgSuccess('操作成功')
}

/* ================= CRUD 配置 ================= */
const orderConfig = computed(() =>
  createCRUDConfig({
    name: '所有订单',
    code: 'order',
    rowKey: 'id',

    table: {
      selection: true,
      defaultExpandAll: true,
      treeProps: {
        children: 'children',
        checkStrictly: true,
      },
    },

    api: {
      // 列表查询
      getList: allOrderApi.getList,
      // 根据ID获取模型
      getModelById: allOrderApi.getModelById,
    },

    buttons: {
      details: true,
      export: true,
    },
    display: {
      rowStyleRules: [
        {
          match: (row) => {
            if (row.isShop) {
              if (row.allGoodsDetail != row.realAllGoodsDetail) {
                return true
              }
              if (row.warehouseName != row.realShipWarehouse) {
                return true
              }
            }
            return false
          },
          style: {
            backgroundColor: '#FFF3CD',
          },
        },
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
        action: 'details',
        handler: createHandler('detail'),
      },
    ],
      searchColumns: [
      {
        label: '常用SKU',
        prop: 'topsellSku',
        width:'1000px',
        op: 'include',
        component: 'checkbox-group',
        options: topskus.value,
      },
       {
        label: '仓库',
        prop: 'warehouseId',
        op: 'equal',
        component: 'select',
        dict: 'warehouseOptions',
      },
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
      {
       label: '仓库',
        prop: 'warehouseName',
        width: 150,
      },
      {
        label: '真实发货仓库',
        prop: 'realShipWarehouse',
        width: 150,
        search: true,
      },
      {
        label: '发货日期',
        prop: 'wmsShipTime',
        width: 140,
        component: 'date',
        searchComponent: 'daterange',
        search: true,
      },
      { label: '快递类型', prop: 'expressType', width: 120 },
      { label: '快递号', prop: 'trackNo', width: 200, search: true },
      { label: '订单商品', prop: 'allGoodsDetail', width: 180, search: true },
      { label: '真实发货商品', prop: 'realAllGoodsDetail', width: 180 },
      {
        label: '金额',
        prop: 'amount',
        width: 80,
        align: 'right',
        search: true,
      },
      { label: '收货人姓名', prop: 'shipToName', width: 120, search: true },
      { label: '国家', prop: 'countryCode', width: 80, search: true },
      { label: '州', prop: 'shipToState', width: 80, search: true },
      { label: '城市', prop: 'shipToCity', width: 120, search: true },
      { label: '地址1', prop: 'shipToStreet', width: 200, search: true },
      { label: '地址2', prop: 'shipToStreet2', width: 120 },
      { label: '电话', prop: 'shipToPhone', width: 150 },
      { label: '邮编', prop: 'shipToZip', width: 120 },
      { label: '订单留言', prop: 'note', width: 150 },
      {
        label: '状态',
        prop: 'status',
        width: 100,
        formComponent: 'select',
        dict: 'orderStatusOptions',
        search: true,
      },
      { label: '来源', prop: 'source', width: 100, search: true },
      {
        label: '订单类型',
        prop: 'orderType',
        width: 150,
        formComponent: 'select',
        dict: 'orderTypeOptions',
        search: true,
      },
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
        label: '发货时间',
        prop: 'shipTime',
        width: 180,
        component: 'datetime',
      },
    ],

    dicts: {
      platformOptions: platforms.value,
      shopOptions: shops.value,
      orderTypeOptions: orderTypes.value,
      warehouseOptions: warehouses.value,
      orderStatusOptions: orderstatus.value,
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