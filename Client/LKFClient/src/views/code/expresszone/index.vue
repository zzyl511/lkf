<template>
    <div class="app-container">
        <el-row :gutter="20">
            <splitpanes :horizontal="appStore.device === 'mobile'" class="default-theme">
                <pane size="84">
                    <el-col>
                        <el-row :gutter="10" class="mb8">
                            <el-col :span="1.5">
                                <el-button type="primary" icon="Plus" v-hasPermi="['CodeExpressZone:Add']"
                                    @click="openModel('add')">新增</el-button>
                            </el-col>
                            <el-col :span="1.5">
                                <el-button type="warning" icon="Edit" v-hasPermi="['CodeExpressZone:Edit']"
                                    @click="openModel('edit')">修改</el-button>
                            </el-col>
                            <el-col :span="1.5">
                                <el-button type="info" icon="Memo" v-hasPermi="['CodeExpressZone:Details']"
                                    @click="openModel('detail')">详情</el-button>
                            </el-col>
                            <el-col :span="1.5">
                                <el-button type="danger" icon="Delete" v-hasPermi="['CodeExpressZone:Delete']"
                                    @click="handleDelete">删除</el-button>
                            </el-col>
                            <el-col :span="1.5">
                                <el-button
                                type="primary"
                                icon="Upload"
                                v-hasPermi="['CodeExpressZone:Import']"
                                @click="handleImport()"
                                >导入EXCEL
                                </el-button>
                            </el-col>
                            <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
                        </el-row>
                        <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="68px">
                                    <el-form-item label="货主" prop="owners">
                                        <el-select v-model="queryParams.owners" collapse-tags collapse-tags-tooltip
                                        multiple :max-collapse-tags="2" placeholder="请选择货主" style="width: 240px" clearable filterable>
                                            <el-option v-for="item in ownerList" :key="item.code" :label="item.code"
                                                :value="item.code" />
                                        </el-select>
                                    </el-form-item>
                                    <el-form-item label="快递类型" prop="expressTypes">
                                        <el-select v-model="queryParams.expressTypes" collapse-tags collapse-tags-tooltip
                                        multiple :max-collapse-tags="2" placeholder="请选择快递类型" style="width: 240px" clearable>
                                            <el-option v-for="item in expressTypeList" :key="item.name" :label="item.name"
                                                :value="item.name" />
                                        </el-select>
                                    </el-form-item>
                                    <el-form-item label="账单类型" prop="tag">
                                        <el-select v-model="queryParams.tags" collapse-tags collapse-tags-tooltip
                                        multiple :max-collapse-tags="2" placeholder="请选择账单类型" style="width: 240px" clearable>
                                            <el-option v-for="item in tagList" :key="item.name" :label="item.name"
                                                :value="item.name" />
                                        </el-select>
                                    </el-form-item>
                                <el-form-item label="计费日期" prop="countDate">
                                            <el-date-picker
                                            v-model="queryParams.countDate"
                                            type="daterange"
                                            range-separator="至"
                                            start-placeholder="开始时间"
                                            end-placeholder="结束时间"
                                            value-format="YYYY-MM-DD"
                                    />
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

                        <el-table v-loading="loading" :data="expresszoneList" @current-change="handleCurrentChange"
                        highlight-current-row
                        border
                        style="width: 100%">
                            <el-table-column label="序号" align="center" type="index" width="60" />
                            <el-table-column label="重量" align="center" prop="weight" :show-overflow-tooltip="true" sortable/>
                            <el-table-column label="Zone1" align="center" prop="zones1" :show-overflow-tooltip="true" sortable/>
                            <el-table-column label="Zone2" align="center" prop="zones2" :show-overflow-tooltip="true" sortable/>
                            <el-table-column label="Zone3" align="center" prop="zones3" :show-overflow-tooltip="true" sortable/>
                            <el-table-column label="Zone4" align="center" prop="zones4" :show-overflow-tooltip="true" sortable/>
                            <el-table-column label="Zone5" align="center" prop="zones5" :show-overflow-tooltip="true" sortable/>
                            <el-table-column label="Zone6" align="center" prop="zones6" :show-overflow-tooltip="true" sortable/>
                            <el-table-column label="Zone7" align="center" prop="zones7" :show-overflow-tooltip="true" sortable/>
                            <el-table-column label="Zone8" align="center" prop="zones8" :show-overflow-tooltip="true" sortable/>
                            <el-table-column label="快递服务类型" align="center" prop="expressServiceType" :show-overflow-tooltip="true" sortable/>
                            <el-table-column label="快递类型" align="center" prop="expressType" :show-overflow-tooltip="true" sortable/>
                            <el-table-column label="货主" align="center" prop="owner" :show-overflow-tooltip="true" sortable/>
                            <el-table-column label="账单类型" align="center" prop="tag" :show-overflow-tooltip="true" sortable/>
                            <el-table-column label="计费日期" align="center" prop="countDate" width="100" :show-overflow-tooltip="true" sortable>
                            <template #default="scope">
                                <span>{{ formatDate(scope.row.countDate) }}</span>
                            </template>
                            </el-table-column>
                            <el-table-column label="排序" align="center" prop="sort" :show-overflow-tooltip="true" sortable/>
                            <el-table-column label="备注" align="center" prop="memo" :show-overflow-tooltip="true" sortable/>
                            <el-table-column label="创建时间" align="center" prop="createDateTime" width="160" :show-overflow-tooltip="true" sortable>
                            <template #default="scope">
                                <span>{{ formatTime(scope.row.createDateTime) }}</span>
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
        <add :show="isAddShow" @getList="getList"  />
        <edit :show="isEditShow" :id="selectId" @getList="getList" />
        <detail :show="isDetailShow" :editForm="editForm" />

        <ImportDialog
            ref="uploadComponentRef"
            :dialog-title="upload.title"
            :upload-url="upload.url"
            :templateUrl="templateurl"
            :upload-tag="'expresszone'"
            @success="handleUploadSuccess"
            @error="handleUploadError"
            @getList="getList"
        >     
        </ImportDialog>
    </div>
</template>
<script setup name="expresszone">
import { ElMessage, ElMessageBox, ElButton, ElTable, ElTableColumn, ElSelect, ElOption, ElInput, ElCard, ElLoading, } from "element-plus";
import codeAll from '@/api/code/code'
import expresszoneAll from "@/api/finance/expresszone"
import useAppStore from '@/store/modules/app'
import { Splitpanes, Pane } from "splitpanes"
import "splitpanes/dist/splitpanes.css"
import dayjs from 'dayjs'

const uploadComponentRef = ref(null)
const upload = reactive({
  title: '基础价格导入',
  url: import.meta.env.VITE_APP_BASE_API + '/CodeExpressZone/ImportExpressZone'
})
const templateurl="/template/ExpressZone-import-Template.xlsx"

import add from './components/add.vue'
import edit from './components/edit.vue'
import detail from './components/detail.vue'
import { ref } from "vue";
const appStore = useAppStore()
const { proxy } = getCurrentInstance()

const ownerList = ref([]);
const expressTypeList= ref([]);
const tagList= ref([]);

const expresszoneList  = ref([]);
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


const form = ref({})
const queryParams = ref({
    page: 1,
    rows: 10,
    order: "desc",
});

function formatTime(dateTimeStr) {
    return dayjs(dateTimeStr).format('YYYY-MM-DD HH:mm:ss')
}

function formatDate(dateTimeStr) {
    return dayjs(dateTimeStr).format('YYYY-MM-DD')
}

function getList() {
    loading.value = false
    expresszoneAll.getExpressZoneList(queryParams.value).then(res => {
        loading.value = false
        expresszoneList.value = res.data.rows
        total.value = res.data.total
    })
}
function getOwnList() {
        codeAll.getEnableOwnerList().then(res => {
        ownerList.value = res.data
    })
}
function getExpressTypeList(type) {
        codeAll.getDicListByType(type).then(res => {
        expressTypeList.value = res.data
    })
}

function getTagList(type) {
        codeAll.getDicListByType(type).then(res => {
        tagList.value = res.data
    })
}

function handleCurrentChange(selection) {
    currentRow.value = selection
    selectId.value = selection ? selection.id : 0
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
        return expresszoneAll.delExpressZone(id)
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
if (queryParams.value.expressTypes?.length) {
  filterRules.value.push({
      field: "expressType",
    op: "include",
    value: queryParams.value.expressTypes.join(','),
  });
}

if (queryParams.value.tags?.length) {
  filterRules.value.push({
      field: "tag",
  op: "include",
    value: queryParams.value.tags.join(','),
  });
}

   if (queryParams.value.countDate != null) {
    filterRules.value.push({
      field: 'countDate',
      op: 'between',
      value:
        queryParams.value.countDate[0] + '至' + queryParams.value.countDate[1],
    })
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
    getExpressTypeList(11);
    getTagList(12);
    getList();
})
</script>
