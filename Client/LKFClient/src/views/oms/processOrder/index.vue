<template>
  <div class="app-container">
    <GenericCRUD v-if="showTable" :config="orderConfig" />
  </div>
</template>

<script setup>
import { createCRUDConfig } from '@/components/Generic/config/table-template'
import processOrderApi from '@/api/oms/processOrder'
import codeAll from '@/api/code/code'
import { ElMessage, formContextKey } from 'element-plus'
import { getCurrentInstance, markRaw } from 'vue'
import { loadDictData } from '@/utils/dicthelper'

const { proxy } = getCurrentInstance()

/* ================= 页面状�================= */
const showTable = ref(false)

/* ================= 字典 ================= */
const platforms = ref([])
const shops = ref([])
const warehouses = ref([])
const orderTypes = ref([
  { label: '线上订单', value: 0 },
  { label: '线上售后订单', value: 1 },
])
const owners = ref([])
/* ================= 加载字典 ================= */
const loadDicts = async () => {
  const [pRes, sRes, wRes, oRes] = await Promise.all([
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
    loadDictData(codeAll.getCodeWarehouse, (data) =>
      data.map((item) => ({
        value: item.id,
        label: item.name,
      }))
    ),
    loadDictData(codeAll.getEnableOwnerList, (data) =>
      data.map((item) => ({
        value: item.id,
        label: item.code,
      }))
    ),
  ])

  platforms.value = pRes
  shops.value = sRes
  warehouses.value = wRes
  owners.value = oRes
}

const createHandler = (mode) => {
  return {
    type: 'component',
    before: (context) => {
      if (mode != 'add' && (!context.ids || context.ids.length < 1)) {
        ElMessage({
          type: 'error',
          message: '请选择至少一条数据',
        })
        return false
      }
      return true
    },
    component: () => {
      if (mode === 'add') {
        return import('./components/add.vue').then((module) =>
          markRaw(module.default || module)
        )
      } else if (mode === 'edit') {
        return import('./components/edit.vue').then((module) =>
          markRaw(module.default || module)
        )
      } else if (mode === 'detail') {
        return import('./components/detail.vue').then((module) =>
          markRaw(module.default || module)
        )
      } else {
      }
    },
    mode: 'dialog',
    props: (context) => {
      const titleMap = {
        add: '新增确认订单',
        edit: '编辑确认订单',
        detail: '确认订单详情',
      }

      const title = titleMap[mode] || '确认订单详情'

      // 这里只传当前行基础数据，完整详情交给弹窗内部自己加载，并用 loading 遮住表单。
      const baseProps = {
        title:
          mode === 'add'
            ? title
            : title + ' - ' + (context.row?.invoiceNo || context.row?.id),
        width: '1000px',
        showFooter: mode !== 'detail',
        mode: mode,
        show: true,
      }

      if (mode !== 'add') {
        return {
          ...baseProps,
          formData: context.row,
        }
      }

      return baseProps
    },
  }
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

/* ================= 业务按钮 ================= */
const handlePrimary = async (ctx) => {
  if (!ctx.ids?.length) return ElMessage.error('请选择数据')
  await proxy.$modal.confirm('是否订单推送仓库？')
  await processOrderApi.primaryByIds(ctx.ids)
  await ctx.getList()
  proxy.$modal.msgSuccess('操作成功')
}

const handleUnPrimary = async (ctx) => {
  if (!ctx.ids?.length) return ElMessage.error('请选择数据')
  await proxy.$modal.confirm('是否退回确认订单？')
  await processOrderApi.unprimaryByIds(ctx.ids)
  await ctx.getList()
  proxy.$modal.msgSuccess('操作成功')
}

const handleSign = async (ctx) => {
  if (!ctx.ids?.length) return ElMessage.error('请选择数据')
  await proxy.$modal.confirm('是否设置/取消签名？')
  await processOrderApi.Sign(ctx.ids)
  await ctx.getList()
  proxy.$modal.msgSuccess('操作成功')
}
const handleSplite = async (ctx) => {
  if (!ctx.ids?.length) return ElMessage.error('请选择数据')
  await proxy.$modal.confirm('是否拆单？')
  await processOrderApi.Splite(ctx.ids)
  await ctx.getList()
  proxy.$modal.msgSuccess('操作成功')
}

/* ================= CRUD 配置 ================= */
// 判断“同一个店铺单号是否分到了不同仓库”。
// 这里不改后端接口返回格式，而是在列表数据拿到后给行数据补一个前端专用标记。
// _sameOnlineOrderDifferentWarehouse = true 表示该店铺单号存在跨仓，下面 rowStyleRules 会把这组行标绿。
const markSameOnlineOrderDifferentWarehouse = (rows = []) => {
  const allRows = []

  // 当前页面可能是普通表格，也可能带 children 树形数据；统一摊平成一维后再分组判断。
  const collectRows = (list = []) => {
    list.forEach((row) => {
      if (!row) return
      allRows.push(row)
      if (Array.isArray(row.children) && row.children.length) {
        collectRows(row.children)
      }
    })
  }

  collectRows(rows)

  const groups = new Map()

  allRows.forEach((row) => {
    row._sameOnlineOrderDifferentWarehouse = false

    const onlineOrderNumber = String(row.onlineOrderNumber || '').trim()
    if (!onlineOrderNumber) return

    // 优先用 warehouseId 判断仓库是否相同；没有 id 时再用 warehouseName 兜底。
    const warehouseKey = String(
      row.warehouseId ?? row.warehouseName ?? ''
    ).trim()

    if (!groups.has(onlineOrderNumber)) {
      groups.set(onlineOrderNumber, {
        rows: [],
        warehouses: new Set(),
      })
    }

    const group = groups.get(onlineOrderNumber)
    group.rows.push(row)
    if (warehouseKey) {
      group.warehouses.add(warehouseKey)
    }
  })

  groups.forEach((group) => {
    if (group.warehouses.size > 1) {
      group.rows.forEach((row) => {
        row._sameOnlineOrderDifferentWarehouse = true
      })
    }
  })

  return rows
}

// 给当前页面包一层 getList：后端仍然正常分页查询，前端只负责补“跨仓同店铺单号”的行标记。
const processOrderPageApi = {
  ...processOrderApi,
  async getList(params) {
    const response = await processOrderApi.getList(params)
    const data = response?.data
    const rows = Array.isArray(data?.rows)
      ? data.rows
      : Array.isArray(data)
      ? data
      : []

    markSameOnlineOrderDifferentWarehouse(rows)

    return response
  },
}

const orderConfig = computed(() =>
  createCRUDConfig({
    name: '处理订单',
    code: 'processOrder',
    rowKey: 'id',

    table: {
      selection: true,
      defaultExpandAll: true,
      treeProps: {
        children: 'children',
        checkStrictly: true,
      },
    },

    api: processOrderPageApi,

    buttons: {
      delete: true,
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
        {
          // 同一个店铺单号如果对应了不同仓库，说明这一组订单需要人工关注，所以整组标成浅绿色。
          match: (row) => row._sameOnlineOrderDifferentWarehouse,
          style: {
            backgroundColor: '#E8F8E8',
          },
        },
      ],
    },
    /* ================= 工具栏按�================= */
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
        type: 'danger',
        icon: 'DArrowLeft',
        sort: 0,
        permission: ['UnPrimary'],
        handler: {
          type: 'function',
          handler: handleUnPrimary,
        },
      },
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
        text: '自动拆单',
        // 这个按钮最终会把 context.ids 传给后端接口；如果没勾选，ids 为空，所以这里加 requiresSelection 让按钮提前置灰。
        requiresSelection: true,
        type: 'info',
        icon: 'split',
        permission: ['ReSet'],
        handler: { type: 'function', handler: handleSplite },
      },
      {
        text: '变更仓库',
        // 这个按钮最终会把 context.ids 传给后端接口；如果没勾选，ids 为空，所以这里加 requiresSelection 让按钮提前置灰。
        requiresSelection: true,
        type: 'warning',
        icon: 'Edit',
        permission: ['Edit'],
        handler: handlechangeWarehouse(),
      },
      {
        text: '设置/取消签名',
        // 这个按钮最终会把 context.ids 传给后端接口；如果没勾选，ids 为空，所以这里加 requiresSelection 让按钮提前置灰。
        requiresSelection: true,
        type: 'info',
        icon: 'Edit',
        permission: ['UpdateStatus'],
        handler: {
          type: 'function',
          handler: handleSign,
        },
      },
      {
        text: '导入EXCEL',
        type: 'primary',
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
        text: '转待打印确认',
        // 这个按钮最终会把 context.ids 传给后端接口；如果没勾选，ids 为空，所以这里加 requiresSelection 让按钮提前置灰。
        requiresSelection: true,
        type: 'primary',
        icon: 'DArrowRight',
        permission: ['processOrder:Primary'],
        handler: {
          type: 'function',
          handler: handlePrimary,
        },
      },
      {
        text: '转待打印订单',
        // 这个按钮最终会把 context.ids 传给后端接口；如果没勾选，ids 为空，所以这里加 requiresSelection 让按钮提前置灰。
        requiresSelection: true,
        type: 'primary',
        icon: 'DArrowRight',
        permission: ['processOrder:Primary'],
        handler: {
          type: 'function',
          handler: handlePrimary,
        },
      },
    ],
    searchColumns: [
      {
        label: '货主',
        prop: 'ownId',
        op: 'equal',
        component: 'select',
        dict: 'ownerOptions',
      },
      {
        label: '仓库',
        prop: 'warehouseId',
        op: 'equal',
        component: 'select',
        dict: 'warehouseOptions',
      },
    ],
    /* ================= 表格�================= */
    tableColumns: [
      { label: '货主', prop: 'owner', fixed: true },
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
      { label: '仓库', prop: 'warehouseName', width: 150 },
      {
        label: '是否签名',
        prop: 'sign',
        formComponent: 'switch',
        width: 120,
        tag: [
          { value: true, label: '是', type: 'success' },
          { value: false, label: '否', type: 'danger' },
        ],
        search: true,
      },
      { label: '订单商品', prop: 'allGoodsDetail', width: 180, search: true },
      { label: '金额', prop: 'amount', width: 80, align: 'right' },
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

      { label: '信息', prop: 'processMessage', width: 350 },
      { label: '错误信息', prop: 'errorMessage', width: 350 },
      { label: '推送信息', prop: 'apiMessage', width: 350 },
      {
        label: '转待处理时间',
        prop: 'processTime',
        width: 180,
        component: 'datetime',
        searchComponent: 'daterange',
        search: true,
      },
    ],

    /* ================= 字典映射 ================= */
    dicts: {
      orderTypeOptions: orderTypes.value,
      warehouseOptions: warehouses.value,
      ownerOptions: owners.value,
    },
  })
)

function checkRepeat() {
  processOrderApi.checkRepeat().then((res) => {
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

/* ================= 初始�================= */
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
