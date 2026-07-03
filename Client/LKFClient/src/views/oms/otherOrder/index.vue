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
                  type="primary"
                  icon="DocumentAdd"
                  v-hasPermi="['otherOrder:Add']"
                  @click="openModel('add')"
                  >新增</el-button
                >
              </el-col>
              <el-col :span="1.5">
                <el-button
                  type="warning"
                  icon="Edit"
                  v-hasPermi="['otherOrder:Edit']"
                  @click="openModel('edit')"
                  :disabled="currentRow == null"
                  >修改</el-button
                >
              </el-col>

              <el-col :span="1.5">
                <el-button
                  type="danger"
                  icon="Delete"
                  v-hasPermi="['otherOrder:Delete']"
                  @click="handleDelete"
                  :disabled="multipleSelection.length == 0"
                  >删除</el-button
                >
              </el-col>

              <el-col :span="1.5">
                <el-button
                  type="info"
                  icon="Memo"
                  v-hasPermi="['otherOrder:Details']"
                  @click="openModel('detail')"
                  :disabled="currentRow == null"
                  >详情</el-button
                >
              </el-col>

              <el-col :span="1.5">
                <el-button
                  type="success"
                  icon="Download"
                  v-hasPermi="['otherOrder:Export']"
                  @click="downloadExcel()"
                  >导出EXCEL
                </el-button>
              </el-col>

              <el-col :span="1.5">
                <el-button
                  type="warning"
                  icon="Edit"
                  v-hasPermi="['otherOrder:Edit']"
                  @click="onChangeWarehouse()"
                  :disabled="multipleSelection.length == 0"
                  >变更仓库</el-button
                >
              </el-col>

              <el-col :span="1.5">
                <el-button
                  type="success"
                  icon="Upload"
                  v-hasPermi="['otherOrder:Import']"
                  @click="ImportExcel()"
                  >导入EXCEL
                </el-button>
              </el-col>

              <el-col :span="1.5">
                <el-button
                  type="warning"
                  icon="Upload"
                  v-hasPermi="['otherOrder:Import']"
                  @click="ImportPDF()"
                  >批量PDF导入
                </el-button>
              </el-col>

              <el-col :span="1.5">
                <el-button
                  type="primary"
                  icon="DArrowRight"
                  v-hasPermi="['otherOrder:Primary']"
                  @click="Primary('printcomplete')"
                  :disabled="multipleSelection.length == 0"
                  >转到打印确认
                </el-button>
              </el-col>

              <el-col :span="1.5">
                <el-button
                  type="primary"
                  icon="DArrowRight"
                  v-hasPermi="['otherOrder:SendData']"
                  @click="Primary('print')"
                  :disabled="multipleSelection.length == 0"
                  >转到打印订单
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
              <el-form-item label="平台" prop="platformId">
                <el-select
                  v-model="queryParams.platformId"
                  placeholder="请选择平台"
                  filterable
                  clearable
                  default-first-option
                  style="width: 140px"
                  :reserve-keyword="false"
                  @keyup.enter="handleQuery"
                >
                  <el-option
                    v-for="item in platforms"
                    :key="item.label"
                    :label="item.label"
                    :value="item.label"
                  />
                </el-select>
              </el-form-item>
              <el-form-item label="店铺" prop="shop">
                <el-select
                  v-model="queryParams.shop"
                  placeholder="请选择店铺"
                  filterable
                  default-first-option
                  clearable
                  style="width: 140px"
                  :reserve-keyword="false"
                  @keyup.enter="handleQuery"
                >
                  <el-option
                    v-for="item in shops.filter(
                      (s) =>
                        queryParams.platformId == null ||
                        s.platform === queryParams.platformId
                    )"
                    :key="item.label"
                    :label="item.label"
                    :value="item.label"
                  />
                </el-select>
              </el-form-item>

              <el-form-item label="快递类型" prop="expressType">
                <el-select
                  v-model="queryParams.expressType"
                  placeholder="请选择快递类型"
                  filterable
                  clearable
                  style="width: 160px"
                  default-first-option
                  :reserve-keyword="false"
                >
                  <el-option
                    v-for="item in expressTypes"
                    :key="item.name"
                    :label="item.name"
                    :value="item.name"
                  />
                </el-select>
              </el-form-item>
              <el-form-item label="仓库" prop="warehouseId">
                <el-select
                  v-model="queryParams.warehouseId"
                  placeholder="请选择仓库"
                  filterable
                  clearable
                  style="width: 160px"
                  default-first-option
                  :reserve-keyword="false"
                >
                  <el-option
                    v-for="item in warehouses"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  />
                </el-select>
              </el-form-item>
              <el-form-item label="订单流水号" prop="transactionId">
                <el-input
                  v-model="queryParams.transactionId"
                  placeholder="请输入订单流水号"
                  clearable
                  style="width: 240px"
                  @keyup.enter="handleQuery"
                />
              </el-form-item>
              <el-form-item label="快递单号" prop="trackNo">
                <el-input
                  v-model="queryParams.trackNo"
                  placeholder="请输入快递单号"
                  clearable
                  style="width: 240px"
                  @keyup.enter="handleQuery"
                />
              </el-form-item>

              <el-form-item label="店铺单号" prop="onlineOrderNumber">
                <el-input
                  v-model="queryParams.onlineOrderNumber"
                  placeholder="请输入店铺单号"
                  clearable
                  style="width: 240px"
                  @keyup.enter="handleQuery"
                />
              </el-form-item>
              <el-form-item label="订单商品" prop="allGoodsDetail">
                <el-input
                  v-model="queryParams.allGoodsDetail"
                  placeholder="请输入订单商品"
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
              :row-class-name="rowClassName"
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
                label="系统订单号"
                align="center"
                width="170"
                key="sysOrderNo"
                prop="sysOrderNo"
                :show-overflow-tooltip="true"
              />
              <el-table-column
                label="快递单号"
                align="center"
                width="150"
                key="trackNo"
                prop="trackNo"
                :show-overflow-tooltip="true"
              ></el-table-column>
              <el-table-column
                label="店铺"
                align="center"
                width="150"
                key="shop"
                prop="shop"
                :show-overflow-tooltip="true"
              ></el-table-column>
              <el-table-column
                label="快递类型"
                align="center"
                width="150"
                key="expressType"
                prop="expressType"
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
                label="仓库"
                align="center"
                key="warehouseName"
                prop="warehouseName"
                width="200"
              />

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
                label="订单商品"
                align="center"
                key="allGoodsDetail"
                prop="allGoodsDetail"
                width="180"
              />
              <el-table-column
                label="订单留言"
                align="center"
                key="note"
                prop="note"
                width="80"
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
                label="快递单PDF"
                align="center"
                key="trackNoPath"
                prop="trackNoPath"
                width="100"
              >
                <template #default="scope">
                  <el-link
                    type="primary"
                    @click="DownloadFile(scope.row, 'TrackNo')"
                    v-if="
                      scope.row.trackNoPath != null &&
                      scope.row.trackNoPath != ''
                    "
                    >已上传</el-link
                  >
                  <span v-else>未上传</span>
                </template>
              </el-table-column>

              <el-table-column
                label="标签"
                align="center"
                key="labelPath"
                prop="labelPath"
                width="100"
              >
                <template #default="scope">
                  <el-link
                    type="primary"
                    @click="DownloadFile(scope.row, 'Label')"
                    v-if="
                      scope.row.labelPath != null && scope.row.labelPath != ''
                    "
                    >已上传</el-link
                  >
                  <span v-else>未上传</span>
                </template>
              </el-table-column>

              <el-table-column
                label="附件图片"
                align="center"
                key="fjPath"
                prop="fjPath"
                width="100"
              >
                <template #default="scope">
                  <el-link
                    type="primary"
                    @click="DownloadFile(scope.row, 'Fj')"
                    v-if="scope.row.fjPath != null && scope.row.fjPath != ''"
                    >已上传</el-link
                  >
                  <span v-else>未上传</span>
                </template>
              </el-table-column>

              <el-table-column
                label="产品图"
                align="center"
                key="cptPath"
                prop="cptPath"
                width="100"
              >
                <template #default="scope">
                  <el-link
                    type="primary"
                    @click="DownloadFile(scope.row, 'Cpt')"
                    v-if="scope.row.cptPath != null && scope.row.cptPath != ''"
                    >已上传</el-link
                  >
                  <span v-else>未上传</span>
                </template>
              </el-table-column>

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
                label="创建时间"
                align="center"
                key="createDateTime"
                prop="createDateTime"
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
    <add :show="isAddShow" @getList="getList"></add>
    <detail :show="isDetailShow" :editForm="editForm"></detail>
    <edit :show="isEditShow" :editForm="editForm" @getList="getList"></edit>
    <changeWarehouse
      :show="isChangeWarehouseShow"
      :editIds="ids"
      @getList="getList"
    ></changeWarehouse>
    <fileExcel :show="isfileExcel" @getList="getList"></fileExcel>

    <filePDF :show="isImportPDFShow" @getList="getList"></filePDF>
  </div>
</template>
          
          <script setup name="otherOrder">
import useAppStore from '@/store/modules/app'
import detail from './components/detail.vue'
import edit from './components/edit.vue'
import add from './components/add.vue'
import changeWarehouse from './components/changeWarehouse.vue'
import fileExcel from './components/fileExcel.vue'
import filePDF from './components/filePDF.vue'
import mainApi from '@/api/main'
import { Splitpanes, Pane } from 'splitpanes'
import 'splitpanes/dist/splitpanes.css'
import { ElMessage } from 'element-plus'
import commonApi from '@/api/common/common'
import { xlsxExport } from '@/utils/toXlsx'
import otherOrderApi from '@/api/oms/otherOrder.js'
import { blobValidate } from '@/utils/ruoyi'
import codeAll from '@/api/code/code'
import { objectEntries } from '@vueuse/core'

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
const isAddShow = ref(false)
const isEditShow = ref(false)
const isDetailShow = ref(false)
const isfileExcel = ref(false)
const isChangeWarehouseShow = ref(false)
const editForm = ref({})
const total = ref(0)
const multipleSelection = ref([])
const isImportPDFShow = ref(false)
const platforms = ref([])
const shops = ref([])
const warehouses = ref([])
const expressTypes = ref([])

const data = reactive({
  form: {},
  queryParams: {
    page: 1,
    rows: 10,
  },
})

const orderTypes = ref({
  1: '正常订单',
  2: '售后订单',
  3: '线下订单',
})

const { queryParams } = toRefs(data)
const filterRules = ref([])

function resetQuery() {
  proxy.resetForm('queryRef')
  handleQuery()
}

function downloadExcel() {
  xlsxExport('#exportTable', '线上订单数据表')
}

function ImportExcel() {
  console.log('点击了导入Excel按钮')
  isfileExcel.value = false

  nextTick(() => {
    isfileExcel.value = true
  })
}

function ImportPDF() {
  console.log('点击了导入PDF按钮')
  isImportPDFShow.value = false
  nextTick(() => {
    isImportPDFShow.value = true
  })
}

function DownloadFile(row, type) {
  otherOrderApi.downloadFile(row.id, type).then(async (res) => {
    console.log(res, '下载文件返回结果')
    const isBlob = blobValidate(res)
    if (isBlob) {
      const blob = new Blob([res], { type: res.type })
      var filename = ''
      if (type === 'TrackNo') {
        filename =
          row.expressType +
          row.trackNo +
          '.' +
          getFileExtensionFromBlobType(res.type)
      } else {
        filename =
          type + row.trackNo + '.' + getFileExtensionFromBlobType(res.type)
      }

      saveAs(blob, filename)
    } else {
      proxy.$modal.msgSuccess('下载异常')
    }
  })
}

function getFileExtensionFromBlobType(blobType) {
  const mimeToExtensionMap = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/gif': 'gif',
    'image/webp': 'webp',
    'application/pdf': 'pdf',
    'application/zip': 'zip',
    'text/plain': 'txt',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
      'docx',
    'application/msword': 'doc',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'xlsx',
    'application/vnd.ms-excel': 'xls',
  }
  return mimeToExtensionMap[blobType] || 'unknown'
}

function onChangeWarehouse() {
  if (multipleSelection.value.length < 1) {
    ElMessage({
      type: 'error',
      message: '请选择至少一条数据',
    })
    return
  }
  let mids = []
  for (var i = 0; i < multipleSelection.value.length; i++) {
    mids.push(multipleSelection.value[i].id)
  }
  ids.value = mids
  isChangeWarehouseShow.value = false
  nextTick(() => {
    isChangeWarehouseShow.value = true
  })
}

/** 删除按钮操作 */
function handleDelete(row) {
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
  var data = {
    ids: ids,
  }
  proxy.$modal
    .confirm('是否确认删除编号为"' + ids + '"的数据项？')
    .then(function () {
      return otherOrderApi.delete(data)
    })
    .then(() => {
      getList()
      proxy.$modal.msgSuccess('删除成功')
    })
    .catch(() => {})
}

function Primary(type) {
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
    .confirm('是否订单推送仓库？')
    .then(function () {
      loading.value = true
      return commonApi.primaryByIds('OtherOrder', ids, type)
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

function iniPage() {
  codeAll.getCodeWarehouse().then((response) => {
    warehouses.value = response.data.map((item) => ({
      value: item.id,
      label: item.code,
    }))
  })

  codeAll.getCodePlatform().then((response) => {
    console.log('平台数据:', response.data)
    platforms.value = response.data.map((item) => ({
      value: item.id,
      label: item.name,
    }))
  })

  codeAll.getDicListByType(11).then((res) => {
    expressTypes.value = res.data
  })

  codeAll.getCodeShop().then((response) => {
    shops.value = response.data.map((item) => ({
      value: item.id,
      label: item.name,
      platform: item.platformId,
    }))
  })
}

function handleQuery() {
  queryParams.value.page = 1
  filterRules.value = []

  filterRules.value.push({
    field: 'platform',
    op: 'equal',
    value: queryParams.value.platformId,
  })

  filterRules.value.push({
    field: 'shop',
    op: 'equal',
    value: queryParams.value.shop,
  })

  filterRules.value.push({
    field: 'transactionId',
    op: 'contains',
    value: queryParams.value.transactionId,
  })

  filterRules.value.push({
    field: 'trackNo',
    op: 'contains',
    value: queryParams.value.trackNo,
  })

  filterRules.value.push({
    field: 'onlineOrderNumber',
    op: 'contains',
    value: queryParams.value.onlineOrderNumber,
  })

  filterRules.value.push({
    field: 'allGoodsDetail',
    op: 'contains',
    value: queryParams.value.allGoodsDetail,
  })
  filterRules.value.push({
    field: 'warehouseId',
    op: 'equal',
    value: queryParams.value.warehouseId,
  })
  if (queryParams.value.createTime != null) {
    filterRules.value.push({
      field: 'createDate',
      op: 'between',
      value:
        queryParams.value.createTime[0] +
        '至' +
        queryParams.value.createTime[1],
    })
  }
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
  mainApi.getList(queryParams.value, 'OtherOrder').then((res) => {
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
  isEditShow.value = false
  isDetailShow.value = false
  isAddShow.value = false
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
      mainApi.get(currentRow.value.id, 'OtherOrder').then((res) => {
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

function rowClassName({ row }) {
  // 假设字段是 row.remark 不为空时变色
  if (row.errorMessage) {
    console.log('当前行数据:', row)
    return 'highlight-row'
  }
  return ''
}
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

.highlight-row {
  background-color: #fce4ec !important;
  /* 粉色，你随意换 */
}
</style>