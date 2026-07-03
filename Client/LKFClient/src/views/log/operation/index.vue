<template>
    <div class="app-container">
        <el-row :gutter="20">
            <splitpanes :horizontal="appStore.device === 'mobile'" class="default-theme">
                <pane size="84">
                    <el-col>
                        <el-row :gutter="10" class="mb8">
                            <el-col :span="1.5">
                                <el-button type="info" icon="Memo" v-hasPermi="['operation:Details']"
                                           @click="openModel('detail')">详情</el-button>
                            </el-col>
                            <el-col :span="1.5">
                                <el-button type="success" icon="Download" v-hasPermi="['operation:Export']" @click="handleExport">导出</el-button>
                            </el-col>
                                <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
                        </el-row>
                        <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch"
                                 label-width="68px">
                            <el-form-item label="记录内容" prop="logStatus">
                                <el-input v-model="queryParams.logStatus" placeholder="请输入记录内容" clearable
                                          style="width: 240px" />
                            </el-form-item>
                            <el-form-item label="服务" prop="conntroller">
                                <el-input v-model="queryParams.conntroller" placeholder="请输入服务" clearable
                                          style="width: 240px" />
                            </el-form-item>
                            <el-form-item label="操作" prop="action">
                                <el-input v-model="queryParams.action" placeholder="请输入操作" clearable
                                          style="width: 240px" />
                            </el-form-item>
                            <el-form-item label="方法" prop="method">
                                <el-input v-model="queryParams.method" placeholder="请输入方法" clearable
                                          style="width: 240px" />
                            </el-form-item>
                            <el-form-item label="数据" prop="data">
                                <el-input v-model="queryParams.data" placeholder="请输入数据" clearable
                                          style="width: 240px" />
                            </el-form-item>
                            <el-form-item label="IP地址" prop="memo">
                                <el-input v-model="queryParams.memo" placeholder="请输入ip" clearable
                                          style="width: 240px" />
                            </el-form-item>
                            <el-form-item label="操作人" prop="createPerson">
                                <el-select v-model="queryParams.createPerson" placeholder="选择用户" style="width: 240px" clearable>
                                    <el-option v-for="item in userList" :key="item.id" :label="item.trueName" :value="item.id" />
                                </el-select>
                            </el-form-item>
                            <el-form-item label="记录时间" prop="logTime">
                                <el-date-picker v-model="queryParams.logTime"
                                                type="daterange"
                                                range-separator="至"
                                                start-placeholder="开始时间"
                                                end-placeholder="结束时间"
                                                value-format="YYYY-MM-DD" />
                            </el-form-item>
                            <el-form-item>
                                <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
                                <el-button icon="Refresh" @click="resetQuery">清空</el-button>
                            </el-form-item>
                        </el-form>
                        <el-table id="exportTable" v-loading="loading" :data="operationList" highlight-current-row
                                  @current-change="handleCurrentChange" border @sort-change="sortMethod">
                            <el-table-column label="序号" align="center" type="index" width="60" />
                            <el-table-column label="ID" align="center" key="id" prop="id"
                                             :show-overflow-tooltip="true" sortable width="60" />
                            <el-table-column label="记录时间" align="center" key="logTime" prop="logTime"
                                             :show-overflow-tooltip="true" sortable width="400">
                                <template #default="scope">
                                    {{ formatTime(scope.row.logTime) }}
                                </template>
                            </el-table-column>
                            <el-table-column label="内容" align="center" key="logStatus" prop="logStatus"
                                             :show-overflow-tooltip="true" sortable width="200" />
                            <el-table-column label="服务" align="center" key="conntroller" prop="conntroller"
                                             :show-overflow-tooltip="true" sortable width="200" />
                            <el-table-column label="操作" align="center" key="action" prop="action"
                                             :show-overflow-tooltip="true" sortable width="200" />
                            <el-table-column label="方法" align="center" key="method" prop="method"
                                             :show-overflow-tooltip="true" sortable width="200" />
                            <el-table-column label="数据" align="center" key="data" prop="data"
                                             :show-overflow-tooltip="true" sortable width="200" />
                            <el-table-column label="IP地址" align="center" key="memo" prop="memo"
                                             :show-overflow-tooltip="true" sortable width="200" />
                            <!--<el-table-column label="是否启用" align="center" prop="enable" sortable>
        <template #default="scope">
            <el-tag type="success" v-if="scope.row.enable === true">有效</el-tag>
            <el-tag type="danger" v-else>无效</el-tag>
        </template>
    </el-table-column>-->
                            <el-table-column label="操作人" align="center" key="createPerson" prop="createPerson"
                                             :show-overflow-tooltip="true" sortable width="200" />
                            <el-table-column label="操作时间" align="center" key="createDateTime" prop="createDateTime"
                                             :show-overflow-tooltip="true" sortable width="200">
                                <template #default="scope">
                                    {{ formatTime(scope.row.createDateTime) }}
                                </template>
                            </el-table-column>
                        </el-table>
                        <pagination v-show="total > 0" :total="total" v-model:page="queryParams.page"
                                    v-model:limit="queryParams.rows" @pagination="getList" :page-sizes="[10, 200, 500, 5000]" />
                    </el-col>
                </pane>
            </splitpanes>
        </el-row>
        <detail :show="isDetailShow" :editForm="editForm"></detail>
    </div>
</template>
<script setup name="operation">
import { ElMessage, ElButton, ElTable, ElTableColumn, ElSelect, ElOption, ElInput } from "element-plus";
    import commonApi from "@/api/common/common"
    import {
        GetAllList,
    } from "@/api/system/user";
import useAppStore from '@/store/modules/app'
import { Splitpanes, Pane } from "splitpanes"
import "splitpanes/dist/splitpanes.css"
import dayjs from 'dayjs'
import { xlsxExport } from '@/utils/toXlsx'
import { ref } from "vue";
import detail from './components/detail.vue'
//必须
// const router = useRouter()
const appStore = useAppStore()
const { proxy } = getCurrentInstance()
// //参数

const operationList = ref([]);
const loading = ref(true);
const total = ref(0);
const currentRow = ref(null)
const selectId = ref(0)
const editForm = ref({})
    const userList = ref([]);
const isAddShow = ref(false)
const isEditShow = ref(false)
const isDetailShow = ref(false)
const showSearch = ref(false)
const filterRules = ref([])

// //定义了一个data

const form = ref({})
const queryParams = ref({
    page: 1,
    rows: 10,
    name: undefined,
    enable: undefined,

});
function formatTime(dateTimeStr) {
    return dayjs(dateTimeStr).format('YYYY-MM-DD HH:mm:ss')
}
function formatDate(dateTimeStr) {
    return dayjs(dateTimeStr).format('YYYY-MM-DD')
}
// /** 查询列表 */
function getList() {
    loading.value = true
    GetAllList().then(res => {
        userList.value = res.data.list;
    })
    commonApi.getList('logoperation', queryParams.value).then(res => {
        operationList.value = res.data.rows
        total.value = res.data.total
    })
    loading.value = false

    }
    function sortMethod(e) {
        if (e.order == 'descending') {
            queryParams.value.order = 'desc'
        } else {
            queryParams.value.order = 'asc'
        }
        queryParams.value.sort = e.prop
        getList()
    }
//单选
function handleCurrentChange(selection) {
    currentRow.value = selection
    selectId.value = selection ? selection.id : 0
}
/** 删除按钮操作 */
function handleDelete(row) {
    if (currentRow.value === null) {
        ElMessage({
            type: 'error',
            message: '请选择一条数据'
        })
        return
    }
    const id = selectId.value
    proxy.$modal.confirm('是否确认删除ID为"' + id + '"的数据项？').then(function () {
        return truck.delById(id)
    }).then(() => {
        getList()
        proxy.$modal.msgSuccess("删除成功")
    }).catch(() => { })
}
/** 搜索按钮操作 */
function handleQuery() {
    queryParams.value.page = 1
    filterRules.value = []
    filterRules.value.push({
        field: "logStatus",
        op: "contains",
        value: queryParams.value.logStatus
    });
    filterRules.value.push({
        field: "conntroller",
        op: "equal",
        value: queryParams.value.conntroller
    });
    filterRules.value.push({
        field: "action",
        op: "contains",
        value: queryParams.value.action
    });
    filterRules.value.push({
        field: "method",
        op: "contains",
        value: queryParams.value.method
    }); 
    filterRules.value.push({
        field: "data",
        op: "contains",
        value: queryParams.value.data
    }); 
    filterRules.value.push({
        field: "memo",
        op: "contains",
        value: queryParams.value.memo
    }); 
    filterRules.value.push({
        field: "createPerson",
        op: "equal",
        value: queryParams.value.createPerson?.toString()
    });
    if (queryParams.value.logTime != null) {
        filterRules.value.push({
            field: 'logTime',
            op: 'between',
            value:
                queryParams.value.logTime[0] + '至' + queryParams.value.logTime[1],
        })
    }
    queryParams.value.filterRuleList = filterRules.value
    getList()
}
/** 导出按钮操作 手动*/
function handleExport() {
xlsxExport('#exportTable', 'operation数据表')
}
/** 搜索清空按钮操作 */
function resetQuery()
{
   proxy.resetForm("queryRef")
   handleQuery()
  }
//打开窗口
function openModel(type) {
    isAddShow.value = false
    isEditShow.value = false
    isDetailShow.value = false
    nextTick(() => {
        if (type != "add" && currentRow.value === null) {
            ElMessage({
                type: 'error',
                message: '请选择一条数据'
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
    getList();
})

</script>
