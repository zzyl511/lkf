<template>
    <div class="app-container">
        <el-row :gutter="20">
            <splitpanes :horizontal="appStore.device === 'mobile'" class="default-theme">
                <pane size="84">
                    <el-col>
                        <el-row :gutter="10" class="mb8">
                            <el-col :span="1.5">
                                <el-button type="primary" icon="Plus" v-hasPermi="['moduleManage:Add']" @click="openModel('add')">添加</el-button>
                            </el-col>
                            <el-col :span="1.5">
                                <el-button type="warning" icon="Edit" v-hasPermi="['moduleManage:Edit']" @click="openModel('edit')">修改</el-button>
                            </el-col>
                            <el-col :span="1.5">
                                <el-button type="info" icon="Memo" v-hasPermi="['moduleManage:Details']" @click="openModel('detail')">详情</el-button>
                            </el-col>
                            <el-col :span="1.5">
                                <el-button type="danger" icon="Delete" v-hasPermi="['moduleManage:Delete']" @click="handleDelete">删除</el-button>
                            </el-col>
                              <el-col :span="1.5">
                                <el-button type="primary" icon="Delete" v-hasPermi="['moduleManage:UpdateStatus']" @click="openModel('jg')">结构设置</el-button>
                            </el-col>
                            <right-toolbar v-model:showSearch="showSearch" @queryTable="getList" :columns="columns"></right-toolbar>
                        </el-row>

                        <el-table v-loading="loading" :data="userList" highlight-current-row :tree-props="treeProps" row-key="id"
                            :default-expand-all="false" 
                            @current-change="handleCurrentChange" border>
                            <el-table-column label="ID" align="center" key="id" prop="id" width="120" />
                            <el-table-column label="名称" align="center" width="150" key="name" prop="name" :show-overflow-tooltip="true" />
                            <el-table-column label="英文名" align="center" width="150" key="englishName" prop="englishName" :show-overflow-tooltip="true" />
                            <el-table-column label="控制器" align="center" width="180" key="url" prop="url" :show-overflow-tooltip="true" />
                            <el-table-column label="链接" align="center" key="pathName" prop="pathName"  show-overflow-tooltip="true" />
                            <el-table-column label="路由" align="center" key="route" prop="route" width="220" />
                            <el-table-column label="最后项" align="center" key="isLast" width="80" v-if="columns.isLast.visible">
                                <template #default="scope">
                                    <el-tag type="success" v-if="scope.row.isLast===false">目录</el-tag>
                                    <el-tag type="primary" v-else>链接</el-tag>
                                </template>
                            </el-table-column>
                            <el-table-column label="排序" align="center" key="sort" prop="sort" width="60" />
                            <el-table-column label="备注" align="center" key="memo" prop="memo" width="60" />
                            <el-table-column label="是否启用" align="center" prop="enable" width="80">
                                <template #default="scope">
                                    <el-tag type="success" v-if="scope.row.enable === true">有效</el-tag>
                                    <el-tag type="danger" v-else>无效</el-tag>
                                </template>
                            </el-table-column>
                            <el-table-column label="按钮权限" align="center" prop="opts" width="220" class-name="small-padding fixed-width">
                                 <template #default="scope">
                                    <span v-if="scope.row.opts">{{ scope.row.opts }}</span>
                                    <!-- <el-tag type="primary" v-for="value in scope.row.opts">{{value}}</el-tag> -->
                                </template>
                                <!-- <template #default="scope">
                                    <el-tooltip content="修改" placement="top" v-if="scope.row.opts.includes('edit')">
                                        <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)"
                                            v-hasPermi="['system:module:edit']"></el-button>
                                    </el-tooltip>
                                    <el-tooltip content="删除" placement="top" v-if="scope.row.opts.includes('delete')">
                                        <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)"
                                            v-hasPermi="['system:module:remove']"></el-button>
                                    </el-tooltip>
                                    <el-tooltip content="详情" placement="top" v-if="scope.row.opts.includes('detail')">
                                        <el-button link type="primary" icon="List" @click="handleResetPwd(scope.row)"
                                            v-hasPermi="['system:module:detail']"></el-button>
                                    </el-tooltip>
                                    <el-tooltip content="导出Excel" placement="top" v-if="scope.row.opts.includes('excel')">
                                        <el-button link type="primary" icon="Printer"
                                            @click="handleAuthRole(scope.row)"
                                            v-hasPermi="['system:module:export']"></el-button>
                                    </el-tooltip>
                                    <el-tooltip content="新建" placement="top" v-if="scope.row.opts.includes('add')">
                                        <el-button link type="primary" icon="FolderAdd" @click="handleUpdate(scope.row)"
                                            v-hasPermi="['system:module:add']"></el-button>
                                    </el-tooltip>
                                    <el-tooltip content="重置密码" placement="top" v-if="scope.row.opts.includes('resetPwd')">
                                        <el-button link type="primary" icon="Key" @click="handleResetPwd(scope.row)" v-hasPermi="['system:module:resetPwd']"></el-button>
                                    </el-tooltip>
                                    <el-tooltip content="分配角色" placement="top" v-if="scope.row.opts.includes('role')">
                                        <el-button link type="primary" icon="User" @click="handleAuthRole(scope.row)" v-hasPermi="['system:module:edit']"></el-button>
                                    </el-tooltip>
                                </template> -->
                            </el-table-column>
                        </el-table>
                    </el-col>
                </pane>
            </splitpanes>
        </el-row>
        <edit :show="isEditShow" :editForm="editForm" :list="enabledDeptOptions" :optList="optList" @getList="getList"></edit>
        <detail :show="isDetailShow" :editForm="editForm" :list="enabledDeptOptions" :optList="optList"></detail>
        <add :show="isAddShow" :list="enabledDeptOptions" :optList="optList" @getList="getList"></add>
        <setPermissionTree :show="isJgShow" :tableData="userList" @getList="getList"></setPermissionTree>
    </div>
</template>

<script setup name="moduleManage">
import useAppStore from "@/store/modules/app";
import edit from './components/edit.vue'
import detail from './components/detail.vue'
import add from './components/add.vue'
import setPermissionTree from "./components/setPermissionTree.vue";
import {
    GetModelById,
    Add,
    Delete,
    Edit,
    perGetList,
    Dnd
} from "@/api/system/permissionApi";
import { Splitpanes, Pane } from "splitpanes";
import "splitpanes/dist/splitpanes.css";
import { ElMessage } from "element-plus";
const router = useRouter();
const appStore = useAppStore();
const { proxy } = getCurrentInstance();
const userList = ref([]);
const loading = ref(true);
const showSearch = ref(false);
const ids = ref([]);
const single = ref(true);
const title = ref("");
const dateRange = ref([]);
const deptName = ref("");
const deptOptions = ref(undefined);
const enabledDeptOptions = ref(undefined);
const initPassword = ref(undefined);
const postOptions = ref([]);
const roleOptions = ref([]);
const treeProps = reactive({
    checkStrictly: true,
});
const isEditShow = ref(false)
const isDetailShow = ref(false)
const isAddShow = ref(false)
const editForm = ref({})
const isJgShow = ref(false)
// 列显隐信息
// 列显隐信息
const columns = ref({
  name: { label: '名称', visible: true },
  englishName: { label: '英文名', visible: true },
  url: { label: '控制器', visible: true },
  pathName: { label: '链接', visible: true },
  route: { label: '路由', visible: true },
  isLast: { label: '最后项', visible: true },
  sort: { label: '排序', visible: true },
  memo: { label: '备注', visible: true },
  enable: { label: '是否启用', visible: true },
  opts: { label: '按钮权限', visible: true },
});

const optList = ref([])
const defaultProps = ref({label: 'name',})

const route = useRoute()

const data = reactive({
    form: {},
    queryParams: {
        page: 1,
        rows: 10,
        name: undefined,
        phonenumber: undefined,
        status: undefined,
        deptId: undefined,
    },
    rules: {
        name: [
            { required: true, message: "用户名称不能为空", trigger: "blur" },
            {
                min: 2,
                max: 20,
                message: "用户名称长度必须介于 2 和 20 之间",
                trigger: "blur",
            },
        ],
    },
});

const { queryParams, form, rules } = toRefs(data);

/** 通过条件过滤节点  */
const filterNode = (value, data) => {
    if (!value) return true;
    return data.label.indexOf(value) !== -1;
};

/** 根据名称筛选部门树 */
watch(deptName, (val) => {
    proxy.$refs["deptTreeRef"].filter(val);
});

/** 查询列表 */
function getList() {
    perGetList(proxy.addDateRange(queryParams.value)).then(res => {
        loading.value = false
        userList.value = res.data.list
        optList.value = res.data.optList
        enabledDeptOptions.value = userList.value;
        deptOptions.value = enabledDeptOptions.value;
      })
    console.log('触发getList',111)
}
function handleDetail(){
    
}
/** 查询上级菜单下拉树结构 */
function getDeptTree() {
    // deptTreeSelect().then((response) => {
        // deptOptions.value = response.data;
        // enabledDeptOptions.value = filterDisabledDept(
        //     JSON.parse(JSON.stringify(response.data))
        // );
    // });
}

/** 过滤禁用的部门 */
function filterDisabledDept(deptList) {
    return deptList.filter((dept) => {
        if (dept.disabled) {
            return false;
        }
        if (dept.children && dept.children.length) {
            dept.children = filterDisabledDept(dept.children);
        }
        return true;
    });
}

/** 节点单击事件 */
function handleNodeClick(data) {
    queryParams.value.deptId = data.id;
    handleQuery();
}

/** 删除按钮操作 */
function handleDelete(row) {
    if(currentRow.value === null){
        ElMessage({
          type:'error',
          message:'请选择一条数据'
        })
        return
    }
    const userIds = currentRow.value.id || ids.value;
    console.log(userIds,currentRow.value,ids.value,'----点击删除')
    proxy.$modal
        .confirm('是否确认删除编号为"' + userIds + '"的数据项？')
        .then(function () {
            return Delete({
                id:userIds
            });
        })
        .then(() => {
            getList();
            proxy.$modal.msgSuccess("删除成功");
        })
        .catch(() => { });
}

/** 用户状态修改  */
function handleStatusChange(row) {
    let text = row.status === "0" ? "启用" : "停用";
    proxy.$modal
        .confirm('确认要"' + text + '""' + row.name + '"用户吗?')
        .then(function () {
            return changeUserStatus(row.userId, row.status);
        })
        .then(() => {
            proxy.$modal.msgSuccess(text + "成功");
        })
        .catch(function () {
            row.status = row.status === "0" ? "1" : "0";
        });
}

/** 更多操作 */
function handleCommand(command, row) {
    switch (command) {
        case "handleResetPwd":
            handleResetPwd(row);
            break;
        case "handleAuthRole":
            handleAuthRole(row);
            break;
        default:
            break;
    }
}

/** 跳转角色分配 */
function handleAuthRole(row) {
    const userId = row.userId;
    router.push("/system/user-auth/role/" + userId);
}

/** 重置密码按钮操作 */
function handleResetPwd(row) {
    proxy
        .$prompt('请输入"' + row.name + '"的新密码', "提示", {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            closeOnClickModal: false,
            inputPattern: /^.{5,20}$/,
            inputErrorMessage: "用户密码长度必须介于 5 和 20 之间",
            inputValidator: (value) => {
                if (/<|>|"|'|\||\\/.test(value)) {
                    return "不能包含非法字符：< > \" ' \\\ |";
                }
            },
        })
        .then(({ value }) => {
            resetUserPwd(row.userId, value).then((response) => {
                proxy.$modal.msgSuccess("修改成功，新密码是：" + value);
            });
        })
        .catch(() => { });
}
const currentRow = ref(null)
// 单选
function handleCurrentChange(data){
    currentRow.value = data
    single.value = currentRow.value === null
    console.log(single.value,currentRow.value,'----表格单选')
}

/** 重置操作表单 */
function reset() {
    form.value = {
        userId: undefined,
        deptId: undefined,
        name: undefined,
        englishName: undefined,
        password: undefined,
        phonenumber: undefined,
        email: undefined,
        sex: undefined,
        status: "0",
        remark: undefined,
        postIds: [],
        roleIds: [],
    };
    proxy.resetForm("userRef");
}

// 打开模态框
function openModel(type) {
    isAddShow.value = false
    isEditShow.value = false
    isDetailShow.value = false
    isJgShow.value = false
    if(type != "add"&&type!='jg' && currentRow.value === null){
        ElMessage({
          type:'error',
          message:'请选择一条数据'
        })
        return
    }
    nextTick(()=>{
        if (type == "add") {
            isAddShow.value = true
            return;
        }else if(type =='jg'){
            isJgShow.value = true
            return;
        } else {
            GetModelById(currentRow.value.id).then((res)=>{
 //               debugger;
                editForm.value = res.data
                console.log(editForm.value,1111)
                if (type == "edit") {
                    if (currentRow.value === null) {
                        ElMessage({
                            type:'error',
                            message:'未选中行'
                        });
                        return;
                    }
                    // editForm.value = currentRow.value
                    isEditShow.value = true
                    return;
                } else if (type == "detail") {
                    if (currentRow.value === null) {
                        ElMessage({
                            type:'error',
                            message:'未选中行'
                        });
                        return;
                    }
                    // editForm.value = currentRow.value
                    console.log(editForm.value,222)
                    isDetailShow.value = true
                    return;
                }else if (type == "jg"){
                    isJgShow.value = true
                    return;
                }
            })
        }
    })
}
onMounted(() => {
    getDeptTree();
    getList();
});
</script>
<style lang="scss" scoped>
:deep(.el-table--default .cell ){
    display: flex;
    align-items: center;
    justify-content: space-around;
}
.custom-tree-node{
    display: flex;
    align-items: center;
}
</style>