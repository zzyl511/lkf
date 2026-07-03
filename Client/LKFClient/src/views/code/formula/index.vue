<template>
    <div class="app-container">
        <el-row :gutter="20">
            <splitpanes :horizontal="appStore.device === 'mobile'" class="default-theme">
                <pane size="84">
                    <el-col>
                        <el-row :gutter="10" class="mb8">
                            <el-col :span="1.5">
                                <el-button type="primary" icon="Plus" v-hasPermi="['CodeFormula:Add']"
                                    @click="openModel('add')">新增</el-button>
                            </el-col>
                            <el-col :span="1.5">
                                <el-button type="warning" icon="Edit" v-hasPermi="['CodeFormula:Edit']"
                                    @click="openModel('edit')">修改</el-button>
                            </el-col>
                            <el-col :span="1.5">
                                <el-button type="info" icon="Memo" v-hasPermi="['CodeFormula:Details']"
                                    @click="openModel('detail')">详情</el-button>
                            </el-col>
                            <el-col :span="1.5">
                                <el-button type="danger" icon="Delete" v-hasPermi="['CodeFormula:Delete']"
                                    @click="handleDelete">删除</el-button>
                            </el-col>
                            <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
                        </el-row>
                        <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="88px">
                                    <el-form-item label="仓库" prop="storeIds">
                                        <el-select v-model="queryParams.storeIds" collapse-tags collapse-tags-tooltip
                                        multiple :max-collapse-tags="2" placeholder="请选择仓库" style="width: 240px" clearable >
                                            <el-option v-for="item in warehouseList" :key="item.id" :label="item.code"
                                                :value="item.id" />
                                        </el-select>
                                    </el-form-item>
                                    <el-form-item label="货主" prop="owners">
                                        <el-select v-model="queryParams.owners" collapse-tags collapse-tags-tooltip
                                        multiple :max-collapse-tags="2" placeholder="请选择货主" style="width: 240px" clearable filterable>
                                            <el-option v-for="item in ownerList" :key="item.code" :label="item.code"
                                                :value="item.code" />
                                        </el-select>
                                    </el-form-item>
                                    <el-form-item label="快递服务类型" prop="expressServiceTypes">
                                        <el-select v-model="queryParams.expressServiceTypes" collapse-tags collapse-tags-tooltip
                                        multiple :max-collapse-tags="2" placeholder="请选择快递服务类型" style="width: 240px" clearable>
                                            <el-option v-for="item in expressServiceTypeList" :key="item.value" :label="item.name"
                                                :value="item.value" />
                                        </el-select>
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

                        <el-table v-loading="loading" :data="formulaList" highlight-current-row
                            @current-change="handleCurrentChange" border @sort-change="sortMethod">
                            <el-table-column label="序号" align="center" type="index" width="60" />

                            <el-table-column label="起始量" align="center" key="qs" prop="qs" sortable />
                            <el-table-column label="截止量" align="center" key="jz" prop="jz" sortable />
                            <el-table-column label="折扣率" align="center" key="zkl" prop="zkl" sortable />
                            <el-table-column label="出库费" align="center" key="ck" prop="ck" sortable />
                            <el-table-column label="货主" align="center" key="owner" prop="owner" sortable />
                            <el-table-column label="仓库" align="center" key="storeId" prop="storeId" sortable>
                            <template #default="scope">
                                {{ getWarehouseName(scope.row.storeId) }}
                            </template>
                            </el-table-column>
                            <el-table-column label="快递服务类型" align="center" key="expressServiceType" prop="expressServiceType" sortable>
                            <template #default="scope">
                                {{ getExpressServiceTypeName(scope.row.expressServiceType) }}
                            </template>
                            </el-table-column>
                            <el-table-column label="排序" align="center" key="sort" prop="sort" sortable />
                            <el-table-column label="备注" align="center" key="memo" prop="memo" :show-overflow-tooltip="true" sortable />
                            <el-table-column label="操作时间" align="center" key="createDateTime" prop="createDateTime" :show-overflow-tooltip="true" sortable width="200">
                            <template #default="scope">
                                {{ formatTime(scope.row.createDateTime) }}
                            </template>
                            </el-table-column>
                            <el-table-column label="是否启用" align="center" prop="enable" sortable>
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
        <add :show="isAddShow" @getList="getList" :warehouseList="warehouseList" :expressServiceTypeList="expressServiceTypeList"/>
        <edit :show="isEditShow" :id="selectId" @getList="getList" :warehouseList="warehouseList" :expressServiceTypeList="expressServiceTypeList"/>
        <detail :show="isDetailShow" :editForm="editForm" :warehouseList="warehouseList" :expressServiceTypeList="expressServiceTypeList"/>
    </div>
</template>
<script setup name="formula">
import { ElMessage, ElMessageBox } from "element-plus";
import codeAll from '@/api/code/code'
import formulaAll from "@/api/wms/formula"
import useAppStore from '@/store/modules/app'
import { Splitpanes, Pane } from "splitpanes"
import "splitpanes/dist/splitpanes.css"
import dayjs from 'dayjs'

import add from './components/add.vue'
import edit from './components/edit.vue'
import detail from './components/detail.vue'
const appStore = useAppStore()
const { proxy } = getCurrentInstance()

const ownerList = ref([]);
const warehouseList = ref([]);
const expressServiceTypeList= ref([]);
const formulaList  = ref([]);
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

function getWarehouseName(storeId) {
    const warehouse = warehouseList.value.find(item => item.id === storeId)
    return warehouse ? warehouse.code : ''
}
function getExpressServiceTypeName(expressServiceType){
    const ExpressService = expressServiceTypeList.value.find(item => item.value === expressServiceType)
    return ExpressService ? ExpressService.name : ''

}
function getList() {
    loading.value = true
    formulaAll.getFormulaList(queryParams.value).then(res => {
        loading.value = false
        formulaList.value = res.data.rows
        total.value = res.data.total
    })
}
function getOwnList() {
    codeAll.getEnableOwnerList().then(res => {
        ownerList.value = res.data
    })
}
function getWarehouseList() {
    codeAll.getCodeWarehouse().then(res => {
        warehouseList.value = res.data
    })
}

function getExpressServiceTypeList(type) {
    codeAll.getDicListByType(type).then(res => {
        // 确保数据格式统一，包含 value 和 name
        expressServiceTypeList.value = res.data.map(item => ({
            value: item.code,
            name: item.name,
        }))
    })
    console.log('处理类型字典原始数据:', expressServiceTypeList)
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
        return formulaAll.delFormula(id)
    }).then(() => {
        getList()
        proxy.$modal.msgSuccess("删除成功")
    }).catch(() => { })
}

function handleQuery() {
  queryParams.value.page = 1
  filterRules.value = []

  if(queryParams.value.enable !== 'all' && queryParams.value.enable != null && queryParams.value.enable !== ''){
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
  if (queryParams.value.storeIds?.length) {
    filterRules.value.push({
      field: "storeId",
      op: "include",
      value: queryParams.value.storeIds.join(','),
    });
  }

    if (queryParams.value.expressServiceTypes?.length) {
    filterRules.value.push({
      field: "expressServiceType",
      op: "include",
      value: queryParams.value.expressServiceTypes.join(','),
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
            editForm.value = currentRow.value
            isDetailShow.value = true
            return;
        }
    })
}
onMounted(() => {
    getOwnList();
    getWarehouseList();
    getExpressServiceTypeList(15);
    getList();

})
</script>
