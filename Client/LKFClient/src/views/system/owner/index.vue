<template>
    <div class="app-container">
        <el-row :gutter="20">
            <splitpanes :horizontal="appStore.device === 'mobile'" class="default-theme">
                <pane size="84">
                    <el-col>
                        <el-row :gutter="10" class="mb8">
                            <el-col :span="1.5">
                                <el-button type="primary" icon="Plus" v-hasPermi="['owner:Add']"
                                    @click="openModel('add')">新增</el-button>
                            </el-col>
                            <el-col :span="1.5">
                                <el-button type="warning" icon="Edit" v-hasPermi="['owner:Edit']"
                                    @click="openModel('edit')">修改</el-button>
                            </el-col>
                            <el-col :span="1.5">
                                <el-button type="info" icon="Memo" v-hasPermi="['owner:Details']"
                                    @click="openModel('detail')">详情</el-button>
                            </el-col>
                            <el-col :span="1.5">
                                <el-button type="danger" icon="Delete" v-hasPermi="['owner:Delete']"
                                    @click="handleDelete">删除</el-button>
                            </el-col>
                            <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
                        </el-row>
                           <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch"
                                label-width="68px">
                                  <el-form-item label="名称" prop="code">
                                    <el-input v-model="queryParams.code" placeholder="请输入名称" clearable
                                        style="width: 240px" />
                                </el-form-item>
                                <el-form-item label="描述" prop="description">
                                    <el-input v-model="queryParams.description" placeholder="请输入描述" clearable
                                        style="width: 240px" />
                                </el-form-item>
                                          <el-form-item label="创建时间" prop="name">
                <el-date-picker
                  v-model="queryParams.orderTime"
                  type="daterange"
                  range-separator="至"
                  start-placeholder="开始时间"
                  end-placeholder="结束时间"
                  value-format="YYYY-MM-DD"
                />
              </el-form-item>
                                <el-form-item label="是否启用" prop="enable">
                                    <el-select v-model="queryParams.enable" placeholder="状态" clearable
                                        style="width: 240px">
                                        <el-option label="全部" value="all"></el-option>
                                        <el-option label="有效" value="true"></el-option>
                                        <el-option label="无效" value="false"></el-option>
                                    </el-select>
                                </el-form-item>
                                <el-form-item>
                                    <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
                                    <el-button icon="Refresh" @click="resetQuery">清空</el-button>
                                </el-form-item>
                            </el-form> 
                        <el-table v-loading="loading" :data="ownerList" highlight-current-row
                            @current-change="handleCurrentChange" border @sort-change="sortMethod">
                            <el-table-column label="序号" align="center" type="index" width="60" />
                            <el-table-column label="货主" align="center" key="code" prop="code"
                                :show-overflow-tooltip="true" sortable />
                                  <el-table-column label="货主名称" align="center" key="name" prop="name"
                                :show-overflow-tooltip="true" sortable />
                                  <el-table-column label="公司" align="center" key="company" prop="company"
                                :show-overflow-tooltip="true" sortable />

                                 <el-table-column label="Token" align="center" key="token" prop="token"
                                :show-overflow-tooltip="true" sortable />
                                 <el-table-column label="限制金额" align="center" key="limitAmount" prop="limitAmount"
                                :show-overflow-tooltip="true" sortable />
                                 <el-table-column label="Api类型" align="center" key="apiType" prop="apiType"
                                :show-overflow-tooltip="true" sortable />
                                 <el-table-column label="货主类型" align="center" key="ownerType" prop="ownerType"
                                :show-overflow-tooltip="true" sortable />
                                 <el-table-column label="第三方Token" align="center" key="thirdToken" prop="thirdToken"
                                :show-overflow-tooltip="true" sortable />
                                 <el-table-column label="第三方Url" align="center" key="thirdUrl" prop="thirdUrl"
                                :show-overflow-tooltip="true" sortable />
      

                            <el-table-column label="描述" align="center" key="description" prop="description"
                                :show-overflow-tooltip="true" sortable />
                            <el-table-column label="排序" align="center" key="sort" prop="sort" width="120" sortable />
                            <el-table-column label="备注" align="center" key="memo" prop="memo"
                                :show-overflow-tooltip="true" sortable />
                                  <el-table-column label="创建时间" align="center" key="createDateTime" prop="createDateTime"
                                :show-overflow-tooltip="true" sortable />
                            <el-table-column label="是否启用" align="center" prop="enable" sortable>
                                <template #default="scope">
                                    <el-tag type="success" v-if="scope.row.enable === true">有效</el-tag>
                                    <el-tag type="danger" v-else>无效</el-tag>
                                </template>
                            </el-table-column>
                        </el-table>
                        <pagination v-show="total > 0" :total="total" v-model:page="queryParams.page"
                            v-model:limit="queryParams.rows" @pagination="getList" :page-sizes="[10, 50, 200, 500]" />
                    </el-col>
                </pane>
            </splitpanes>
        </el-row>
        <add :show="isAddShow" @getList="getList"></add>
        <edit :show="isEditShow" :id="selectId" @getList="getList"></edit>
        <detail :show="isDetailShow" :editForm="editForm"></detail>
    </div>
</template>
<script setup name="owner">
import { ElMessage, ElMessageBox, ElButton, ElTable, ElTableColumn, ElSelect, ElOption, ElInput, ElCard, ElLoading, } from "element-plus";
import ownerAll from "@/api/system/owner"
import useAppStore from '@/store/modules/app'
import { Splitpanes, Pane } from "splitpanes"
import "splitpanes/dist/splitpanes.css"

import add from './components/add.vue'
import edit from './components/edit.vue'
import detail from './components/detail.vue'
import { ref } from "vue";
//必须
// const router = useRouter()
const appStore = useAppStore()
const { proxy } = getCurrentInstance()
// //参数

const ownerList = ref([]);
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
// //定义了一个data

const form = ref({})
const queryParams = ref({
    page: 1,
    rows: 10,
    name: undefined,
    order: "desc",
    enable: undefined,
     orderTime: undefined,
});
const rules = ref({
    name: [{ required: true, message: "名称不能为空", trigger: "blur" }, { min: 2, max: 20, message: "名称长度必须介于 2 和 20 之间", trigger: "blur" }],
})

// /** 查询列表 */
function getList() {
    loading.value = false
    ownerAll.getOwnerList(queryParams.value).then(res => {
        loading.value = false
        ownerList.value = res.data.rows
        total.value = res.data.total
    })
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
        return ownerAll.delOwner(id)
    }).then(() => {
        getList()
        proxy.$modal.msgSuccess("删除成功")
    }).catch(() => { })
}
/** 搜索按钮操作 */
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
  filterRules.value.push({
    field: "code",
    op: "contains",
    value: queryParams.value.code
  });
   filterRules.value.push({
    field: "description",
    op: "contains",
    value: queryParams.value.description
  });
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
/** 搜索清空按钮操作 */
function resetQuery() {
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
