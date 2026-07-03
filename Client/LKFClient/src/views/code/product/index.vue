<template>
    <div class="app-container">
        <el-row :gutter="20">
            <splitpanes :horizontal="appStore.device === 'mobile'" class="default-theme">
                <pane size="84">
                    <el-col>
                        <el-row :gutter="10" class="mb8">
                            <el-col :span="1.5">
                                <el-button type="primary" icon="Plus" v-hasPermi="['CodeProduct:Add']"
                                    @click="openModel('add')">新增</el-button>
                            </el-col>
                            <el-col :span="1.5">
                                <el-button type="warning" icon="Edit" v-hasPermi="['CodeProduct:Edit']"
                                    @click="openModel('edit')">修改</el-button>
                            </el-col>
                            <el-col :span="1.5">
                                <el-button type="info" icon="Memo" v-hasPermi="['CodeProduct:Details']"
                                    @click="openModel('detail')">详情</el-button>
                            </el-col>
                            <el-col :span="1.5">
                                <el-button type="danger" icon="Delete" v-hasPermi="['CodeProduct:Delete']"
                                    @click="handleDelete">删除</el-button>
                            </el-col>
                            <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
                        </el-row>
                        <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="88px">
                                    <el-form-item label="货主" prop="owners">
                                        <el-select v-model="queryParams.owners" collapse-tags collapse-tags-tooltip
                                        multiple :max-collapse-tags="2" placeholder="请选择货主" style="width: 240px" clearable filterable>
                                            <el-option v-for="item in ownerList" :key="item.id" :label="item.code"
                                                :value="item.code" />
                                        </el-select>
                                    </el-form-item>
                                    <el-form-item label="SKU" prop="sku">
                                        <el-input v-model="queryParams.sku" placeholder="请输入SKU" clearable style="width: 240px" />
                                    </el-form-item>
                                    <el-form-item label="商品名称" prop="name">
                                        <el-input v-model="queryParams.name" placeholder="请输入商品名称" clearable style="width: 240px" />
                                    </el-form-item>
                                    <el-form-item label="创建时间" prop="createDateTime">
                                        <el-date-picker
                                            v-model="queryParams.orderTime"
                                            type="daterange"
                                            range-separator="至"
                                            start-placeholder="开始时间"
                                            end-placeholder="结束时间"
                                            value-format="YYYY-MM-DD"
                                        />
                                    </el-form-item>
                                    <el-form-item label="状态" prop="enable">
                                        <el-select v-model="queryParams.enable" placeholder="请选择" clearable
                                            style="width: 240px">
                                            <el-option label="有效" value="true" />
                                            <el-option label="无效" value="false" />
                                        </el-select>
                                    </el-form-item>
                                    <el-form-item>
                                        <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
                                        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
                                    </el-form-item>
                        </el-form>

                        <el-table v-loading="loading" :data="productList" highlight-current-row
                            @current-change="handleCurrentChange" border @sort-change="sortMethod">
                            <el-table-column label="序号" align="center" type="index" width="60" />
                            <el-table-column label="货主" align="center" key="owner" prop="owner" sortable />
                            <el-table-column label="SKU" align="center" key="sku" prop="sku" sortable />
                            <el-table-column label="商品名称" align="center" key="name" prop="name" sortable />
                            <el-table-column label="前缀" align="center" key="suffix" prop="suffix" />
                            <el-table-column label="外箱长" align="center" key="length" prop="length" sortable />
                            <el-table-column label="外箱宽" align="center" key="width" prop="width" sortable />
                            <el-table-column label="外箱高" align="center" key="height" prop="height" sortable />
                            <el-table-column label="重量" align="center" key="weight" prop="weight" sortable />
                            <el-table-column label="每箱数量" align="center" key="quantityPerBox" prop="quantityPerBox" />
                            <el-table-column label="是否PCS" align="center" key="isPcs" prop="isPcs">
                                <template #default="scope">
                                    <el-tag type="success" v-if="scope.row.isPcs === true">是</el-tag>
                                    <el-tag type="info" v-else>否</el-tag>
                                </template>
                            </el-table-column>
                            <el-table-column label="PCS备注" align="center" key="pcsBz" prop="pcsBz" />
  
                            <el-table-column label="备注" align="center" key="memo" prop="memo" />
                            <el-table-column label="创建时间" align="center" key="createDateTime" prop="createDateTime">
                                <template #default="scope">
                                    {{ formatTime(scope.row.createDateTime) }}
                                </template>
                            </el-table-column>
                            <el-table-column label="状态" align="center" key="enable" prop="enable">
                            <template #default="scope">
                                <el-tag type="success" v-if="scope.row.enable === true">有效</el-tag>
                                <el-tag type="danger" v-else>无效</el-tag>
                            </template>
                            </el-table-column>
                        </el-table>

                        <pagination v-show="total > 0" :total="total" v-model:page="queryParams.page"
                            v-model:limit="queryParams.rows" @pagination="getList" />
                    </el-col>
                </pane>
            </splitpanes>
        </el-row>
        <add :show="isAddShow" @getList="getList"  />
        <edit :show="isEditShow" :id="selectId" @getList="getList" />
        <detail :show="isDetailShow" :editForm="editForm" />
    </div>
</template>
<script setup name="product">
import { ElMessage, ElMessageBox, ElButton, ElTable, ElTableColumn, ElSelect, ElOption, ElInput, ElCard, ElLoading, } from "element-plus";
import codeAll from '@/api/code/code'
import productAll from "@/api/wms/product"
import useAppStore from '@/store/modules/app'
import { Splitpanes, Pane } from "splitpanes"
import "splitpanes/dist/splitpanes.css"
import dayjs from 'dayjs'

import add from './components/add.vue'
import edit from './components/edit.vue'
import detail from './components/detail.vue'
import { ref } from "vue";
const appStore = useAppStore()
const { proxy } = getCurrentInstance()

const ownerList = ref([]);

const productList  = ref([]);
const loading = ref(true);
const total = ref(0);
const currentRow = ref(null)
const selectId = ref(0)
const editForm = ref({})

const isAddShow = ref(false)
const isEditShow = ref(false)
const isDetailShow = ref(false)
const showSearch = ref(false)

const filterRules = ref([])

const queryParams = ref({
    page: 1,
    rows: 10,
    order: "desc",
});

function formatTime(dateTimeStr) {
    return dayjs(dateTimeStr).format('YYYY-MM-DD HH:mm:ss')
}

function getList() {
    loading.value = false
    productAll.getProductList(queryParams.value).then(res => {
        loading.value = false
        productList.value = res.data.rows
        total.value = res.data.total
    })
}
function getOwnList() {
        codeAll.getEnableOwnerList().then(res => {
        ownerList.value = res.data
    })
}

function sortMethod(){

}
function handleCurrentChange(selection) {
    currentRow.value = selection
    selectId.value = selection ? selection.id : 0
}

function handleDelete(row) {
    if (currentRow.value === null) {
        ElMessage({
            type: 'error',
            message: '请选择一条数据',
        })
        return
    }
    const id = selectId.value
    proxy.$modal.confirm('是否确认删除ID为"' + id + '"的数据项？').then(function () {
        return productAll.delProduct(id)
    }).then(() => {
        getList()
        proxy.$modal.msgSuccess("删除成功")
    }).catch(() => { })
}

function handleQuery() {
  queryParams.value.page = 1
  filterRules.value = []

  if(queryParams.value.enable !== 'all'){
    filterRules.value.push({
      field: "enable",
      op: "equal",
      value: queryParams.value.enable
    });
  }
  if (queryParams.value.owners?.length) {
    filterRules.value.push({
      field: "owner",
      op: "include",
      value: queryParams.value.owners.join(','),
    });
  }
  if (queryParams.value.sku) {
    filterRules.value.push({
      field: "sku",
      op: "like",
      value: queryParams.value.sku,
    });
  }
  if (queryParams.value.name) {
    filterRules.value.push({
      field: "name",
      op: "like",
      value: queryParams.value.name,
    });
  }

  if (queryParams.value.orderTime != null) {
    filterRules.value.push({
      field: 'createDateTime',
      op: 'between',
      value:
        queryParams.value.orderTime[0] + '至' + queryParams.value.orderTime[1],
    })
  }

  queryParams.value.filterRuleList = filterRules.value
  getList()
}

function resetQuery() {
  proxy.resetForm("queryRef")
  handleQuery()
}

function openModel(type) {
    isAddShow.value = false
    isEditShow.value = false
    isDetailShow.value = false
    nextTick(() => {
        if (type != "add" && currentRow.value === null) {
            ElMessage({
                type: 'error',
                message: '请选择一条数据',
            })
            return
        }
        if (type == "add") {
            isAddShow.value = true
            return;
        } else if (type == "edit") {
            isEditShow.value = true
            return;
        }
        else if (type == "detail") {
           // 详情时重新获取完整数据（包含条码列表）
            const id = selectId.value
            productAll.getProduct(id).then(res => {
                editForm.value = res.data
                isDetailShow.value = true
            }).catch(() => {
                ElMessage.error("获取详情失败")
            })
        }
    })
}
onMounted(() => {
    getOwnList();
    getList();
})
</script>
