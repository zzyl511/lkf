<template>
    <div class="app-container">
        <el-row :gutter="20">
            <splitpanes :horizontal="appStore.device === 'mobile'" class="default-theme">
                <pane size="84">
                    <el-col>
                        <el-row :gutter="10" class="mb8">
                            <el-col :span="1.5">
                                <el-button type="primary" icon="Plus" v-hasPermi="['CodeLocation2:Add']"
                                    @click="openModel('add')">新增</el-button>
                            </el-col>
                            <el-col :span="1.5">
                                <el-button type="warning" icon="Edit" v-hasPermi="['CodeLocation2:Edit']"
                                    @click="openModel('edit')">修改</el-button>
                            </el-col>
                            <el-col :span="1.5">
                                <el-button type="info" icon="Memo" v-hasPermi="['CodeLocation2:Details']"
                                    @click="openModel('detail')">详情</el-button>
                            </el-col>
                            <el-col :span="1.5">
                                <el-button type="danger" icon="Delete" v-hasPermi="['CodeLocation2:Delete']"
                                    @click="handleDelete">删除</el-button>
                            </el-col>
                            <el-col :span="1.5">
                                <el-button
                                type="primary"
                                icon="Upload"
                                v-hasPermi="['CodeLocation2:Import']"
                                @click="handleImport()"
                                >导入EXCEL
                                </el-button>
                            </el-col>
                            <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
                        </el-row>
                        <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="88px">
                                    <el-form-item label="仓库" prop="warehouseIds">
                                        <el-select v-model="queryParams.warehouseIds" collapse-tags collapse-tags-tooltip
                                        multiple :max-collapse-tags="2" placeholder="请选择仓库" style="width: 240px" clearable>
                                            <el-option v-for="item in warehouseList" :key="item.id" :label="item.code"
                                                :value="item.id" />
                                        </el-select>
                                    </el-form-item>

                                    <el-form-item label="库位" prop="location">
                                        <el-input v-model="queryParams.location" placeholder="请输入库位" clearable style="width: 240px" />
                                    </el-form-item>
                                    <el-form-item label="Sku" prop="sku">
                                        <el-input v-model="queryParams.sku" placeholder="请输入库位" clearable style="width: 240px" />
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

                        <el-table v-loading="loading" :data="location2List" highlight-current-row
                            @current-change="handleCurrentChange" border @sort-change="sortMethod">
                            <el-table-column label="序号" align="center" type="index" width="60" />
                            <el-table-column label="库位" align="center" key="location" prop="location" sortable />
                            <el-table-column label="Sku" align="center" key="sku" prop="sku" sortable />
                            <el-table-column label="仓库" align="center" key="warehouseId" prop="warehouseId" sortable>
                            <template #default="scope">
                                {{ getWarehouseName(scope.row.warehouseId) }}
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
        <add :show="isAddShow" @getList="getList" :warehouseList="warehouseList" />
        <edit :show="isEditShow" :id="selectId" @getList="getList" :warehouseList="warehouseList"/>
        <detail :show="isDetailShow" :editForm="editForm" :warehouseList="warehouseList" />
        <ImportDialog
            ref="uploadComponentRef"
            :dialog-title="upload.title"
            :upload-url="upload.url"
            :templateUrl="templateurl"
            :upload-tag="'location2'"
            @success="handleUploadSuccess"
            @error="handleUploadError"
            @getList="getList"
        >     
        </ImportDialog>
    </div>
</template>
<script setup name="location2">
import { ElMessage, ElMessageBox, ElButton, ElTable, ElTableColumn, ElSelect, ElOption, ElInput, ElCard, ElLoading, } from "element-plus";
import codeAll from '@/api/code/code'
import location2All from "@/api/wms/location2"
import useAppStore from '@/store/modules/app'
import { Splitpanes, Pane } from "splitpanes"
import "splitpanes/dist/splitpanes.css"
import dayjs from 'dayjs'

const uploadComponentRef = ref(null)
const upload = reactive({
  title: '库位操作导入',
  url: import.meta.env.VITE_APP_BASE_API + '/CodeLocation2/ImportLocation2'
})
const templateurl="/template/Location2-import-Template.xlsx"

import add from './components/add.vue'
import edit from './components/edit.vue'
import detail from './components/detail.vue'
const appStore = useAppStore()
const { proxy } = getCurrentInstance()

const locTypesList = ref([]);
const warehouseList = ref([]);

const location2List  = ref([]);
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

function handleImport() {
  if (uploadComponentRef.value) {
    uploadComponentRef.value.openDialog()
  }
}
function handleUploadSuccess()
{
    getList()
}

function getWarehouseName(warehouseId) {
    const warehouse = warehouseList.value.find(item => item.id === warehouseId)
    return warehouse ? warehouse.code : ''
}

function getLocTypeName(locType) {
    const locTypes = locTypesList.value.find(item => item.value === String(locType))
    return locTypes ? locTypes.name : ''
}

function getList() {
    loading.value = true
    location2All.getLocation2List(queryParams.value).then(res => {
        loading.value = false
        location2List.value = res.data.rows
        total.value = res.data.total
    })
}

function getWarehouseList() {
    codeAll.getCodeWarehouseLocation().then(res => {
        warehouseList.value = res.data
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
        return location2All.delLocation2(id)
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
  if (queryParams.value.warehouseIds?.length) {
    filterRules.value.push({
      field: "warehouseId",
      op: "include",
      value: queryParams.value.warehouseIds.join(','),
    });
  }
  if (queryParams.value.sku) {
    filterRules.value.push({
      field: "sku",
      op: "like",
      value: queryParams.value.sku,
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
    getWarehouseList();
    getList();
})
</script>
