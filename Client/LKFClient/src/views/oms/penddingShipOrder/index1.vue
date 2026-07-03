<template>
  <div class="app-container">
    <el-row :gutter="20">
      <splitpanes
        :horizontal="appStore.device === 'mobile'"
        class="default-theme"
      >
        <pane size="84">
          <el-col>
            <el-row :gutter="10" class="mb8">
              <el-col :span="1.5">
                <el-button
                  type="danger"
                  icon="DArrowLeft"
                  v-hasPermi="['penddingShipOrder:UnPrimary']"
                  @click="UnPrimary()"
                  >退回待获取快递号</el-button
                >
              </el-col>

              <el-col :span="1.5">
                <el-button
                  type="warning"
                  icon="Edit"
                  v-hasPermi="['penddingShipOrder:Edit']"
                  @click="openModel('edit')"
                  >修改</el-button
                >
              </el-col>

              <el-col :span="1.5">
                <el-button
                  type="info"
                  icon="Memo"
                  v-hasPermi="['penddingShipOrder:Details']"
                  @click="openModel('detail')"
                  >详情</el-button
                >
              </el-col>

              <el-col :span="1.5">
                <el-button
                  type="success"
                  icon="Download"
                  v-hasPermi="['penddingShipOrder:Export']"
                  @click="downloadExcel()"
                  >导出EXCEL
                </el-button>
              </el-col>

              <el-col :span="1.5">
                <el-button
                  type="primary"
                  icon="DArrowRight"
                  v-hasPermi="['penddingShipOrder:Primary']"
                  @click="Primary()"
                  >转发货
                </el-button>
              </el-col>

              <right-toolbar
                v-model:showSearch="showSearch"
                @queryTable="getList"
                :columns="columns"
              ></right-toolbar>
            </el-row>
            <el-form
              :model="queryParams"
              ref="queryRef"
              :inline="true"
              v-show="showSearch"
            >
              <el-form-item label="平台" prop="companyName">
                <el-input
                  v-model="queryParams.companyName"
                  placeholder="请输入平台"
                  clearable
                  style="width: 240px"
                  @keyup.enter="handleQuery"
                />
              </el-form-item>
              <el-form-item label="店铺" prop="supplierName">
                <el-input
                  v-model="queryParams.supplierName"
                  placeholder="请输入店铺"
                  clearable
                  style="width: 240px"
                  @keyup.enter="handleQuery"
                />
              </el-form-item>

              <el-form-item label="订单流水号" prop="purchaseUserName">
                <el-input
                  v-model="queryParams.purchaseUserName"
                  placeholder="请输入订单流水号"
                  clearable
                  style="width: 240px"
                  @keyup.enter="handleQuery"
                />
              </el-form-item>

              <el-form-item label="店铺单号" prop="purchaseUserName">
                <el-input
                  v-model="queryParams.purchaseUserName"
                  placeholder="请输入店铺单号"
                  clearable
                  style="width: 240px"
                  @keyup.enter="handleQuery"
                />
              </el-form-item>
              <el-form-item label="订单商品" prop="purchaseUserName">
                <el-input
                  v-model="queryParams.purchaseUserName"
                  placeholder="请输入订单商品"
                  clearable
                  style="width: 240px"
                  @keyup.enter="handleQuery"
                />
              </el-form-item>
              <el-form-item label="金额" prop="purchaseUserName">
                <el-input
                  v-model="queryParams.purchaseUserName"
                  placeholder="请输入金额"
                  clearable
                  style="width: 240px"
                  @keyup.enter="handleQuery"
                />
              </el-form-item>
              <el-form-item label="收货人姓名" prop="purchaseUserName">
                <el-input
                  v-model="queryParams.purchaseUserName"
                  placeholder="请输入收货人姓名"
                  clearable
                  style="width: 240px"
                  @keyup.enter="handleQuery"
                />
              </el-form-item>

              <el-form-item label="收货人国家" prop="purchaseUserName">
                <el-input
                  v-model="queryParams.purchaseUserName"
                  placeholder="请输入收货人国家"
                  clearable
                  style="width: 240px"
                  @keyup.enter="handleQuery"
                />
              </el-form-item>
              <el-form-item label="收货人州" prop="purchaseUserName">
                <el-input
                  v-model="queryParams.purchaseUserName"
                  placeholder="请输入收货人州"
                  clearable
                  style="width: 240px"
                  @keyup.enter="handleQuery"
                />
              </el-form-item>
              <el-form-item label="收货人城市" prop="purchaseUserName">
                <el-input
                  v-model="queryParams.purchaseUserName"
                  placeholder="请输入收货人城市"
                  clearable
                  style="width: 240px"
                  @keyup.enter="handleQuery"
                />
              </el-form-item>
              <el-form-item label="收货人地址1" prop="purchaseUserName">
                <el-input
                  v-model="queryParams.purchaseUserName"
                  placeholder="请输入收货人地址1"
                  clearable
                  style="width: 240px"
                  @keyup.enter="handleQuery"
                />
              </el-form-item>
              <el-form-item label="收货人地址2" prop="purchaseUserName">
                <el-input
                  v-model="queryParams.purchaseUserName"
                  placeholder="请输入收货人地址2"
                  clearable
                  style="width: 240px"
                  @keyup.enter="handleQuery"
                />
              </el-form-item>
              <el-form-item label="收货人电话" prop="purchaseUserName">
                <el-input
                  v-model="queryParams.purchaseUserName"
                  placeholder="请输入收货人电话"
                  clearable
                  style="width: 240px"
                  @keyup.enter="handleQuery"
                />
              </el-form-item>
              <el-form-item label="收货人邮编" prop="purchaseUserName">
                <el-input
                  v-model="queryParams.purchaseUserName"
                  placeholder="请输入收货人邮编"
                  clearable
                  style="width: 240px"
                  @keyup.enter="handleQuery"
                />
              </el-form-item>
              <el-form-item label="日期" prop="createTime">
                <el-date-picker
                  v-model="queryParams.createTime"
                  type="daterange"
                  range-separator="至"
                  start-placeholder="开始时间"
                  end-placeholder="结束时间"
                  value-format="YYYY-MM-DD"
                  format="YYYY-MM-DD"
                  style="width: 220px"
                />
              </el-form-item>

              <el-form-item>
                <el-button type="primary" icon="Search" @click="handleQuery"
                  >搜索</el-button
                >
                <el-button icon="Refresh" @click="resetQuery">清空</el-button>
              </el-form-item>
            </el-form>

            <el-table
              v-loading="loading"
              :data="productList"
              highlight-current-row
              :tree-props="treeProps"
              row-key="id"
              id="exportTable"
              default-expand-all
              @current-change="handleCurrentChange"
              @selection-change="handleSelectionChange"
              border
            >
              <el-table-column type="selection" width="55" />
              <el-table-column
                label="序号"
                align="center"
                type="index"
                width="60"
              />
              <el-table-column
                label="来源"
                align="center"
                width="80"
                key="source"
                prop="source"
                :show-overflow-tooltip="true"
              />
              <el-table-column
                label="订单类型"
                align="center"
                key="orderType"
                prop="orderType"
                width="100"
              >
                <template #default="scope">
                  <span>{{ orderTypes[scope.row.orderType] }}</span>
                </template>
              </el-table-column>
              <el-table-column
                label="账号"
                align="center"
                width="80"
                key="appname"
                prop="appname"
                :show-overflow-tooltip="true"
              />
              <el-table-column
                label="平台"
                align="center"
                width="100"
                key="platform"
                prop="platform"
                :show-overflow-tooltip="true"
              />
              <el-table-column
                label="店铺"
                align="center"
                width="150"
                key="shop"
                prop="shop"
                :show-overflow-tooltip="true"
              ></el-table-column>
              <el-table-column
                label="订单日期"
                width="140"
                align="center"
                key="orderTime"
                prop="orderTime"
                show-overflow-tooltip="true"
                ><template #default="scope">
                  <span>{{ formatDate(scope.row.orderTime) }}</span>
                </template></el-table-column
              >
              <el-table-column
                label="发货日期"
                width="140"
                align="center"
                key="wmsShipTime"
                prop="wmsShipTime"
                show-overflow-tooltip="true"
                ><template #default="scope">
                  <span>{{ formatDate(scope.row.wmsShipTime) }}</span>
                </template></el-table-column
              >

              <el-table-column
                label="订单流水号"
                align="center"
                key="transactionId"
                prop="transactionId"
                width="200"
              />
              <el-table-column
                label="店铺单号"
                align="center"
                key="onlineOrderNumber"
                prop="onlineOrderNumber"
                width="200"
              ></el-table-column>
              <el-table-column
                label="仓库"
                align="center"
                key="warehouseName"
                prop="warehouseName"
                width="200"
              />
              <el-table-column
                label="快递号"
                align="center"
                key="trackNo"
                prop="trackNo"
                width="200"
              />
              <el-table-column
                label="仓库发货时间"
                align="center"
                key="wmsShipTime"
                prop="wmsShipTime"
                width="200"
              />
              <el-table-column
                label="订单商品"
                align="center"
                key="allGoodsDetail"
                prop="allGoodsDetail"
                width="180"
              />
               <el-table-column
                label="真实发货仓库"
                align="center"
                key="realShipWarehouse"
                prop="realShipWarehouse"
                width="200"
              />
              <el-table-column
                label="订单商品"
                align="center"
                key="allGoodsDetail"
                prop="allGoodsDetail"
                width="180"
              />
              <el-table-column
                label="金额"
                align="right"
                key="amount"
                prop="amount"
                width="80"
              />
              <el-table-column
                label="收货人姓名"
                align="center"
                key="shipToName"
                prop="shipToName"
                width="120"
              />
              <el-table-column
                label="国家"
                align="center"
                key="countryCode"
                prop="countryCode"
                width="80"
              />
              <el-table-column
                label="州"
                align="center"
                key="shipToState"
                prop="shipToState"
                width="80"
              />
              <el-table-column
                label="城市"
                align="center"
                key="shipToCity"
                prop="shipToCity"
                width="120"
              />
              <el-table-column
                label="地址1"
                align="center"
                key="shipToStreet"
                prop="shipToStreet"
                width="200"
              />
              <el-table-column
                label="地址2"
                align="center"
                key="shipToStreet2"
                prop="shipToStreet2"
                width="120"
              />
              <el-table-column
                label="电话"
                align="center"
                key="shipToPhone"
                prop="shipToPhone"
                width="150"
              />
              <el-table-column
                label="邮编"
                align="center"
                key="shipToZip"
                prop="shipToZip"
                width="120"
              />
              <el-table-column
                label="订单留言"
                align="center"
                key="note"
                prop="note"
                width="80"
              />

              <el-table-column
                label="信息"
                align="center"
                key="processMessage"
                prop="processMessage"
                width="350"
              />
              <el-table-column
                label="错误信息"
                align="center"
                key="errorMessage"
                prop="errorMessage"
                width="350"
              />
              <el-table-column
                label="转代发货时间"
                align="center"
                key="printEndTime"
                prop="printEndTime"
                width="180"
                ><template #default="scope">
                  <span>{{ formatDate(scope.row.createDateTime) }}</span>
                </template></el-table-column
              >
            </el-table>
            <pagination
              v-show="total > 0"
              :total="total"
              v-model:page="queryParams.page"
              v-model:limit="queryParams.rows"
              :page-sizes="[10, 200, 500, 5000]"
              @pagination="getList"
            />
          </el-col>
        </pane>
      </splitpanes>
    </el-row>
    <detail :show="isDetailShow" :editForm="editForm"></detail>
    <edit :show="isEditShow" :editForm="editForm" @getList="getList"></edit>
  </div>
</template>
          
          <script setup name="trackNoOrder">
import useAppStore from '@/store/modules/app'
import detail from './components/detail.vue'
import edit from './components/edit.vue'
import mainApi from '@/api/main'
import { Splitpanes, Pane } from 'splitpanes'
import 'splitpanes/dist/splitpanes.css'
import { ElMessage } from 'element-plus'
import commonApi from '@/api/common/common'
import { xlsxExport } from '@/utils/toXlsx'

const appStore = useAppStore()
const { proxy } = getCurrentInstance()
const productList = ref([])
const loading = ref(false)
const showSearch = ref(false)
const ids = ref([])
const single = ref(true)
const treeProps = reactive({
  checkStrictly: true,
})
const isEditShow = ref(false)
const isDetailShow = ref(false)
const isAddShow = ref(false)
const editForm = ref({})
const total = ref(0)
const isDisabled = ref(false)
const multipleSelection = ref([])
const isfileExcel = ref(false)

const data = reactive({
  form: {},
  queryParams: {
    page: 1,
    rows: 10,
  },
})

const orderTypes = ref({
  0: '普通订单',
  1: '售后订单',
  3: '海外仓订单',
})

const { queryParams } = toRefs(data)
const filterRules = ref([])

function resetQuery() {
  proxy.resetForm('queryRef')
  handleQuery()
}

function downloadExcel() {
  xlsxExport('#exportTable', '账单数据表')
}

/** 转已审核 */
function Primary() {
  if (multipleSelection.value.length < 1) {
    ElMessage({
      type: 'error',
      message: '请选择至少一条数据',
    })
    return
  }
  let ids = []
  for (var i = 0; i < multipleSelection.value.length; i++) {
    ids.push(multipleSelection.value[i].id)
  }

  proxy.$modal
    .confirm('是否确认转确认订单？')
    .then(function () {
      loading.value = true
      return commonApi.primaryByIds('PenddingShipOrder', ids)
    })
    .then(() => {
      getList()
      proxy.$modal.msgSuccess('操作成功')
      loading.value = false
    })
    .catch(() => {
      loading.value = false
    })
}

function UnPrimary() {
  if (multipleSelection.value.length < 1) {
    ElMessage({
      type: 'error',
      message: '请选择至少一条数据',
    })
    return
  }
  let ids = []
  for (var i = 0; i < multipleSelection.value.length; i++) {
    ids.push(multipleSelection.value[i].id)
  }

  proxy.$modal
    .confirm('是否确认退回待处理？')
    .then(function () {
      loading.value = true
      return commonApi.unprimaryByIds('PenddingShipOrder', ids)
    })
    .then(() => {
      getList()
      proxy.$modal.msgSuccess('操作成功')
      loading.value = false
    })
    .catch(() => {
      loading.value = false
    })
}

//多选
function handleSelectionChange(val) {
  multipleSelection.value = val
  currentRow.value = val[val.length - 1]
}

function iniPage() {}

function handleQuery() {
  queryParams.value.page = 1
  filterRules.value = []

  queryParams.value.filterRuleList = filterRules.value
  getList()
}

function formatDate(dateTimeStr) {
  if (!dateTimeStr) return '--'
  const date = new Date(dateTimeStr)
  return date
    .toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    })
    .replace(/\//g, '-')
}

/** 查询列表 */
function getList() {
  mainApi.getList(queryParams.value, 'PenddingShipOrder').then((res) => {
    loading.value = false
    productList.value = res.data.rows
    total.value = res.data.total
  })
}

const currentRow = ref(null)
// 单选
function handleCurrentChange(data) {
  currentRow.value = data
  single.value = currentRow.value === null
}

// 打开模态框
function openModel(type) {
  isAddShow.value = false
  isEditShow.value = false
  isDetailShow.value = false
  if (type != 'add' && currentRow.value === null) {
    ElMessage({
      type: 'error',
      message: '请选择一条数据',
    })
    return
  }
  nextTick(() => {
    if (type == 'add') {
      isAddShow.value = true
      return
    } else {
      mainApi.get(currentRow.value.id, 'PenddingShipOrder').then((res) => {
        editForm.value = res.data
        console.log(editForm.value)
        if (type == 'edit') {
          if (currentRow.value === null) {
            ElMessage({
              type: 'error',
              message: '未选中行',
            })
            return
          }
          isEditShow.value = true
          return
        } else if (type == 'detail') {
          if (currentRow.value === null) {
            ElMessage({
              type: 'error',
              message: '未选中行',
            })
            return
          }

          isDetailShow.value = true
          return
        }
      })
    }
  })
}
onMounted(() => {
  getList()
  iniPage()
})
</script>
          <style lang="scss" scoped>
:deep(.el-table--default .cell) {
  display: flex;
  align-items: center;
  justify-content: space-around;
}
.custom-tree-node {
  display: flex;
  align-items: center;
}
</style>