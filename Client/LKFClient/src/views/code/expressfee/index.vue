<template>
    <div class="app-container">
        <el-row :gutter="20">
            <splitpanes :horizontal="appStore.device === 'mobile'" class="default-theme">
                <pane size="84">
                    <el-col>
                        <el-row :gutter="10" class="mb8">
                            <el-col :span="1.5">
                                <el-button type="primary" icon="Plus" v-hasPermi="['CodeExpressFee:Add']"
                                    @click="openModel('add')">新增</el-button>
                            </el-col>
                            <el-col :span="1.5">
                                <el-button type="warning" icon="Edit" v-hasPermi="['CodeExpressFee:Edit']"
                                    @click="openModel('edit')">修改</el-button>
                            </el-col>
                            <el-col :span="1.5">
                                <el-button type="info" icon="Memo" v-hasPermi="['CodeExpressFee:Details']"
                                    @click="openModel('detail')">详情</el-button>
                            </el-col>
                            <el-col :span="1.5">
                                <el-button type="danger" icon="Delete" v-hasPermi="['CodeExpressFee:Delete']"
                                    @click="handleDelete">删除</el-button>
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
                                    <el-form-item label="附加费" prop="charges">
                                        <el-select v-model="queryParams.charges" collapse-tags collapse-tags-tooltip
                                        multiple :max-collapse-tags="2" placeholder="请选择附加费" style="width: 240px" clearable>
                                            <el-option v-for="item in chargeList" :key="item.id" :label="item.name"
                                                :value="item.id" />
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

                                <el-form-item label="名称" prop="Name">
                                    <el-input v-model="queryParams.Name" placeholder="请输入名称" clearable
                                        style="width: 240px" />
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
                                    <el-button icon="Refresh" @click="resetQuery">重置</el-button>
                                </el-form-item>
                        </el-form>

                        <el-table v-loading="loading" :data="expressfeeList" @current-change="handleCurrentChange"
                        highlight-current-row
                        border
                        @sort-change="sortMethod"
                        style="width: 100%">
                            <el-table-column label="序号" align="center" type="index" width="60" />
                            <el-table-column label="附加费" align="center" prop="chargeId" width="200" :show-overflow-tooltip="true" sortable>
                                <template #default="scope">
                                    <span>{{ chargeNameMap[scope.row.chargeId] || '加载中...' }}</span>
                                </template>
                            </el-table-column>
                            
                            <el-table-column label="名称" align="center" prop="name" :show-overflow-tooltip="true" sortable/>
                            <el-table-column label="费用" align="center" prop="fee" :show-overflow-tooltip="true" sortable/>
                            <el-table-column label="起始区" align="center" prop="startZone" :show-overflow-tooltip="true" sortable/>
                            <el-table-column label="结束区" align="center" prop="endZone" :show-overflow-tooltip="true" sortable/>
                            <el-table-column label="是否折扣" align="center" prop="isDiscount" :show-overflow-tooltip="true" sortable>
                            <template #default="scope">
                                <span>{{ scope.row.isDiscount?'是':'否' }}</span>
                            </template>
                            </el-table-column>
                            <el-table-column label="折扣" align="center" prop="discount" :show-overflow-tooltip="true" sortable/>
                            <el-table-column label="快递服务类型" align="center" prop="expressServiceType" :show-overflow-tooltip="true" sortable/>
                            <el-table-column label="快递类型" align="center" prop="expressType" :show-overflow-tooltip="true" sortable/>
                            <el-table-column label="货主" align="center" prop="owner" :show-overflow-tooltip="true" sortable/>
                            <el-table-column label="账单类型" align="center" prop="tag" :show-overflow-tooltip="true" sortable/>
                            <el-table-column label="计费日期" align="center" prop="countDate" width="120" :show-overflow-tooltip="true" sortable>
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
        <detail :show="isDetailShow" :id="selectId"/>
    </div>
</template>
<script setup name="expressfee">
import { ElMessage, ElMessageBox, ElButton, ElTable, ElTableColumn, ElSelect, ElOption, ElInput, ElCard, ElLoading, } from "element-plus";
import codeAll from '@/api/code/code'
import expressfeeAll from "@/api/finance/expressfee"
import chargeAll from "@/api/finance/charge"
import useAppStore from '@/store/modules/app'
import { Splitpanes, Pane } from "splitpanes"
import "splitpanes/dist/splitpanes.css"
import dayjs from 'dayjs'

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
const chargeList = ref([]);
const expressTypeList= ref([]);
const tagList= ref([]);

const expressfeeList  = ref([]);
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

const chargeNameMap = ref({});   // 存储 chargeId -> name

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

async function getList() {
  loading.value = true;
  try {
    const res = await expressfeeAll.getExpressFeeList(queryParams.value);
    expressfeeList.value = res.data.rows;
    total.value = res.data.total;

    // 收集所有不重复的 chargeId
    const chargeIds = [...new Set(expressfeeList.value.map(item => item.chargeId).filter(id => id != null))];
    
    if (chargeIds.length) {
      // 并发请求所有费率
      const promises = chargeIds.map(id => chargeAll.getCharge(id));
      const charges = await Promise.all(promises);
      
      // 构建映射
      const map = {};
      chargeIds.forEach((id, idx) => {
        map[id] = charges[idx]?.data.name || '未知费率';
      });
      chargeNameMap.value = map;
    } else {
      chargeNameMap.value = {};
    }
  } finally {
    loading.value = false;
  }
}

function getOwnList() {
        codeAll.getEnableOwnerList().then(res => {
        ownerList.value = res.data
    })
}
function getChargeList() {
        codeAll.getChargesList().then(res => {
        chargeList.value = res.data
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
            message: '请选择一条数据',
        })
        return
    }
    const id = selectId.value
    proxy.$modal.confirm('是否确认删除ID为"' + id + '"的数据项？').then(function () {
        return expressfeeAll.delExpressFee(id)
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
if (queryParams.value.owners?.length) {
  filterRules.value.push({
    field: "owner",
    op: "include",
    value: queryParams.value.owners.join(','),
  });
}
if (queryParams.value.charges?.length) {
  filterRules.value.push({
    field: "chargeId",
    op: "include",
    value: queryParams.value.charges.join(','),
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
    getChargeList();
    getExpressTypeList(11);
    getTagList(12);
    getList();
})
</script>
