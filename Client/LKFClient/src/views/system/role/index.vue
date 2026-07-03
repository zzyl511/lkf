<template>
  <div class="app-container">
    <el-row :gutter="20">
      <splitpanes :horizontal="appStore.device === 'mobile'" class="default-theme">
        <pane size="84">
          <el-col>
            <el-row :gutter="10" class="mb8">
              <el-col :span="1.5">
                <el-button type="primary" icon="Plus" v-hasPermi="['role:Add']" @click="openModel('add')">新增</el-button>
              </el-col>
              <el-col :span="1.5">
                <el-button type="warning" icon="Edit" v-hasPermi="['role:Edit']" @click="openModel('edit')">修改</el-button>
              </el-col>
               <el-col :span="1.5">
                <el-button type="info" icon="Memo" v-hasPermi="['role:Details']" @click="openModel('detail')">详情</el-button>
              </el-col>
              <el-col :span="1.5">
                <el-button type="danger" icon="Delete" v-hasPermi="['role:Delete']" @click="handleDelete">删除</el-button>
              </el-col>
              <!-- <el-col :span="1.5">
                <el-button type="info" icon="Upload" @click="handleImport">导入</el-button>
              </el-col> -->
              <el-col :span="1.5">
                <el-button type="success" icon="Download" v-hasPermi="['role:Export']" @click="handleExport">导出</el-button>
              </el-col>
              <el-col :span="1.5">
                <el-button color="#626aef" icon="Plus" v-hasPermi="['role:AllotUser']" @click="openModel('users')">分配用户</el-button>
              </el-col>
              <right-toolbar v-model:showSearch="showSearch" @queryTable="getList" :columns="columns"></right-toolbar>
            </el-row>
            <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="68px">
              <el-form-item label="名称" prop="name">
                <el-input v-model="queryParams.name" placeholder="请输入名称" clearable style="width: 240px" @keyup.enter="handleQuery" />
              </el-form-item>
              <el-form-item label="描述" prop="description">
                <el-input v-model="queryParams.description" placeholder="请输入描述" clearable style="width: 240px" @keyup.enter="handleQuery" />
              </el-form-item>
              <el-form-item label="是否启用" prop="enable">
                <el-select v-model="queryParams.enable" placeholder="用户状态" clearable style="width: 240px">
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

            <el-table v-loading="loading" :data="roleList" highlight-current-row @current-change="handleCurrentChange" @selection-change="handleSelectionChange" border @sort-change="sortMethod">
              <el-table-column label="序号" align="center" type="index" width="50" />
              <el-table-column label="名称" align="center" key="name" prop="name" :show-overflow-tooltip="true" sortable/>
              <el-table-column label="描述" align="center" key="description" prop="description" :show-overflow-tooltip="true" sortable/>
              <el-table-column label="排序" align="center" key="sort" prop="sort" width="120" sortable/>
              <el-table-column label="备注" align="center" key="memo" prop="memo" :show-overflow-tooltip="true" sortable/>
              <el-table-column label="是否启用" align="center" prop="enable" sortable>
                <template #default="scope">
                  <el-tag type="success" v-if="scope.row.enable===true">有效</el-tag>
                  <el-tag type="danger" v-else>无效</el-tag>
                </template>
              </el-table-column>
              <!-- <el-table-column label="操作" align="center" width="150" class-name="small-padding fixed-width">
                <template #default="scope">
                  <el-tooltip content="修改" placement="top" v-if="scope.row.userId !== 1">
                    <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['system:user:edit']"></el-button>
                  </el-tooltip>
                  <el-tooltip content="删除" placement="top" v-if="scope.row.userId !== 1">
                    <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['system:user:remove']"></el-button>
                  </el-tooltip>
                  <el-tooltip content="重置密码" placement="top" v-if="scope.row.userId !== 1">
                    <el-button link type="primary" icon="Key" @click="handleResetPwd(scope.row)" v-hasPermi="['system:user:resetPwd']"></el-button>
                  </el-tooltip>
                  <el-tooltip content="分配角色" placement="top" v-if="scope.row.userId !== 1">
                    <el-button link type="primary" icon="CircleCheck" @click="handleAuthRole(scope.row)" v-hasPermi="['system:user:edit']"></el-button>
                  </el-tooltip>
                </template>
              </el-table-column> -->
            </el-table>
            <pagination v-show="total > 0" :total="total" v-model:page="queryParams.page" v-model:limit="queryParams.rows" @pagination="getList" />
          </el-col>
        </pane>
      </splitpanes>
    </el-row>
    <add :show="isAddShow" :list="enabledDeptOptions" @getList="getList"></add>
    <edit :show="isEditShow" :editForm="editForm" :list="enabledDeptOptions" @getList="getList"></edit>
    <detail :show="isDetailShow" :editForm="editForm" :list="enabledDeptOptions"></detail>
    <users :show="isUsersShow" :roleId="roleId"></users>
    <!-- 用户导入对话框 -->
    <el-dialog :title="upload.title" v-model="upload.open" width="400px" append-to-body>
      <el-upload ref="uploadRef" :limit="1" accept=".xlsx, .xls" :headers="upload.headers" :action="upload.url + '?updateSupport=' + upload.updateSupport" :disabled="upload.isUploading" :on-progress="handleFileUploadProgress" :on-success="handleFileSuccess" :on-change="handleFileChange" :on-remove="handleFileRemove" :auto-upload="false" drag>
        <el-icon class="el-icon--upload"><upload-filled /></el-icon>
        <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
        <template #tip>
          <div class="el-upload__tip text-center">
            <div class="el-upload__tip">
              <el-checkbox v-model="upload.updateSupport" />是否更新已经存在的用户数据
            </div>
            <span>仅允许导入xls、xlsx格式文件。</span>
            <el-link type="primary" :underline="false" style="font-size: 12px; vertical-align: baseline" @click="importTemplate">下载模板</el-link>
          </div>
        </template>
      </el-upload>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitFileForm">确 定</el-button>
          <el-button @click="upload.open = false">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="Role">
import * as XLSX from "xlsx";
import { saveAs } from 'file-saver';
import {
  ElMessage,ElMessageBox,ElButton,ElTable,ElTableColumn,ElSelect,ElOption,ElInput,ElCard,ElLoading,} from "element-plus";
import { getToken } from "@/utils/auth"
import useAppStore from '@/store/modules/app'
import { listRole,delRole } from "@/api/system/role"
import { Splitpanes, Pane } from "splitpanes"
import "splitpanes/dist/splitpanes.css"
import add from './components/add.vue'
import edit from './components/edit.vue'
import detail from './components/detail.vue'
import users from './components/users.vue'

const router = useRouter()
const appStore = useAppStore()
const { proxy } = getCurrentInstance()
// const { sys_normal_disable, sys_user_sex } = proxy.useDict("sys_normal_disable", "sys_user_sex")

const roleList = ref([])
const open = ref(false)
const loading = ref(true)
const showSearch = ref(false)
const ids = ref([])
const single = ref(true)
const multiple = ref(true)
const total = ref(0)
const title = ref("")
const dateRange = ref([])
const deptName = ref("")
const enabledDeptOptions = ref(undefined)
const initPassword = ref(undefined)
const postOptions = ref([])
const roleOptions = ref([])

const isEditShow = ref(false)
const isDetailShow = ref(false)
const isAddShow = ref(false)
const isUsersShow  =ref(false)
const editForm = ref({})
/*** 用户导入参数 */
const upload = reactive({
  // 是否显示弹出层（用户导入）
  open: false,
  // 弹出层标题（用户导入）
  title: "",
  // 是否禁用上传
  isUploading: false,
  // 是否更新已经存在的用户数据
  updateSupport: 0,
  // 设置上传的请求头部
  headers: { Authorization: "Bearer " + getToken() },
  // 上传的地址
  url: import.meta.env.VITE_APP_BASE_API + "/system/user/importData"
})
// 列显隐信息
const columns = ref()

const data = reactive({
  form: {},
  queryParams: {
    page: 1,
    rows: 10,
    name: undefined,
    description: undefined,
    enable: undefined,
  },
  rules: {
    name: [{ required: true, message: "名称不能为空", trigger: "blur" }, { min: 2, max: 20, message: "名称长度必须介于 2 和 20 之间", trigger: "blur" }],
    nickName: [{ required: true, message: "用户昵称不能为空", trigger: "blur" }],
    password: [{ required: true, message: "用户密码不能为空", trigger: "blur" }, { min: 5, max: 20, message: "用户密码长度必须介于 5 和 20 之间", trigger: "blur" }, { pattern: /^[^<>"'|\\]+$/, message: "不能包含非法字符：< > \" ' \\\ |", trigger: "blur" }],
    email: [{ type: "email", message: "请输入正确的邮箱地址", trigger: ["blur", "change"] }],
    phonenumber: [{ pattern: /^1[3|4|5|6|7|8|9][0-9]\d{8}$/, message: "请输入正确的手机号码", trigger: "blur" }]
  }
})

const { queryParams, form, rules } = toRefs(data)

/** 通过条件过滤节点  */
const filterNode = (value, data) => {
  if (!value) return true
  return data.label.indexOf(value) !== -1
}

/** 根据名称筛选部门树 */
watch(deptName, val => {
  proxy.$refs["deptTreeRef"].filter(val)
})

/** 查询角色列表和部门列表 */
function getList() {
  loading.value = true
  listRole(proxy.addDateRange(queryParams.value)).then(res => {
    loading.value = false
    roleList.value = res.data.list
    console.log(roleList.value,'----表格数据')
    total.value = res.data.totalCount
    enabledDeptOptions.value = res.data.orgTreeList
  })
}

/** 过滤禁用的部门 */
function filterDisabledDept(deptList) {
  return deptList.filter(dept => {
    if (dept.disabled) {
      return false
    }
    if (dept.children && dept.children.length) {
      dept.children = filterDisabledDept(dept.children)
    }
    return true
  })
}
const filterRules = ref([])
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
    field: "name",
    op: "contains",
    value: queryParams.value.name
  });
  filterRules.value.push({
    field: "description",
    op: "contains",
    value: queryParams.value.description
  })
  queryParams.value.filterRuleList = filterRules.value
  getList()
}

/** 重置按钮操作 */
function resetQuery() {
  dateRange.value = []
  proxy.resetForm("queryRef")
  proxy.$refs.deptTreeRef.setCurrentKey(null)
  handleQuery()
}

/** 删除按钮操作 */
function handleDelete(row) {
  const userIds = row.userId || ids.value
  proxy.$modal.confirm('是否确认删除角色ID为"' + userIds + '"的数据项？').then(function () {
    return delRole({
      id:userIds,
    })
  }).then(() => {
    getList()
    proxy.$modal.msgSuccess("删除成功")
  }).catch(() => {})
}

/** 导出按钮操作 手动*/
function handleExport() {
  // proxy.download("system/user/export", {
  //   ...queryParams.value,
  // },`user_${new Date().getTime()}.xlsx`)
  // try {
    const wb = XLSX.utils.book_new();
    const data = [
      ['序号', '名称', '描述', '排序', '备注', '是否启用'],
      ...roleList.value.map((user,index) => [
        index + 1,
        user.name,
        user.description,
        user.sort,
        user.memo,
        user.enable == true ? '有效' : '无效',
      ])
    ];
    // 创建工作表
    const ws = XLSX.utils.aoa_to_sheet(data);
    // 设置列宽
    const colWidths = [
      { wch: 8 }, 
      { wch: 8 }, 
      { wch: 10 },
      { wch: 20 },
      { wch: 12 },
      { wch: 12 }, 
      { wch: 10 }, 
    ];
    ws['!cols'] = colWidths;
    // 将工作表添加到工作簿
    XLSX.utils.book_append_sheet(wb, ws, '用户数据');
    // 生成Excel文件并下载
    XLSX.writeFile(wb, '用户数据表.xlsx');
  // } catch (error) {
  //   ElMessage({
  //     type:'error',
  //     message:'数据导出失败，请重试！'
  //   });
  // }
}


/** 跳转角色分配 */
function handleAuthRole(row) {
  const userId = row.userId
  router.push("/system/user-auth/role/" + userId)
}

/** 重置密码按钮操作 */
function handleResetPwd(row) {
  proxy.$prompt('请输入"' + row.name + '"的新密码', "提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    closeOnClickModal: false,
    inputPattern: /^.{5,20}$/,
    inputErrorMessage: "用户密码长度必须介于 5 和 20 之间",
    inputValidator: (value) => {
      if (/<|>|"|'|\||\\/.test(value)) {
        return "不能包含非法字符：< > \" ' \\\ |"
      }
    },
  }).then(({ value }) => {
    resetUserPwd(row.userId, value).then(response => {
      proxy.$modal.msgSuccess("修改成功，新密码是：" + value)
    })
  }).catch(() => {})
}

const currentRow = ref(null)
function sortMethod(e){
  if(e.order=="descending"){
    queryParams.value.order = 'desc';
  }else{
     queryParams.value.order = 'asc';
  }
  queryParams.value.sort = e.prop
  getList()
}
//单选
function handleCurrentChange(selection){
  currentRow.value = selection
  ids.value = selection?selection.id:''
  single.value = false
}

/** 导入按钮操作 */
function handleImport() {
  upload.title = "用户导入"
  upload.open = true
  upload.selectedFile = null
}

/** 下载模板操作 */
function importTemplate() {
  proxy.download("system/user/importTemplate", {
  }, `user_template_${new Date().getTime()}.xlsx`)
}

/**文件上传中处理 */
const handleFileUploadProgress = (event, file, fileList) => {
  upload.isUploading = true
}

/** 文件选择处理 */
const handleFileChange = (file, fileList) => {
  upload.selectedFile = file
}

/** 文件删除处理 */
const handleFileRemove = (file, fileList) => {
  upload.selectedFile = null
}

/** 文件上传成功处理 */
const handleFileSuccess = (response, file, fileList) => {
  upload.open = false
  upload.isUploading = false
  proxy.$refs["uploadRef"].handleRemove(file)
  proxy.$alert("<div style='overflow: auto;overflow-x: hidden;max-height: 70vh;padding: 10px 20px 0;'>" + response.msg + "</div>", "导入结果", { dangerouslyUseHTMLString: true })
  getList()
}

/** 提交上传文件 */
function submitFileForm() {
  const file = upload.selectedFile
  if (!file || file.length === 0 || !file.name.toLowerCase().endsWith('.xls') && !file.name.toLowerCase().endsWith('.xlsx')) {
    proxy.$modal.msgError("请选择后缀为 “xls”或“xlsx”的文件。")
    return
  }
  proxy.$refs["uploadRef"].submit()
}

/** 重置操作表单 */
function reset() {
  form.value = {
    userId: undefined,
    deptId: undefined,
    name: undefined,
    nickName: undefined,
    password: undefined,
    phonenumber: undefined,
    email: undefined,
    sex: undefined,
    status: "0",
    remark: undefined,
    postIds: [],
    roleIds: []
  }
  proxy.resetForm("userRef")
}

/** 取消按钮 */
function cancel() {
  open.value = false
  reset()
}
const roleId = ref()
function openModel(type) {
    isAddShow.value = false
    isEditShow.value = false
    isDetailShow.value = false
    isUsersShow.value = false
    // getUserProfile(currentRow.value.id).then((res)=>{
    //   editForm.value = { ...res.data }
    // })
    nextTick(()=>{
      if(type != "add" && currentRow.value === null){
        ElMessage({
          type:'error',
          message:'请选择一条数据'
        })
        return
      }
      if (type == "add") {
          isAddShow.value = true
          return;
      } else if (type == "edit") {
          editForm.value = currentRow.value
          isEditShow.value = true
          return;
      } else if (type == "detail") {
          console.log(currentRow.value,'---选中的行')
          editForm.value = currentRow.value
          isDetailShow.value = true
          return;
      }else if(type == 'users'){
        roleId.value = currentRow.value.id
        isUsersShow.value = true
        return
      }
    })
}

/** 修改按钮操作 */
function handleUpdate(row) {
  reset()
  const userId = row.userId || ids.value
  getUser(userId).then(response => {
    form.value = response.data
    postOptions.value = response.posts
    roleOptions.value = response.roles
    form.value.postIds = response.postIds
    form.value.roleIds = response.roleIds
    open.value = true
    title.value = "修改用户"
    form.password = ""
  })
}

/** 提交按钮 */
function submitForm() {
  proxy.$refs["userRef"].validate(valid => {
    if (valid) {
      if (form.value.userId != undefined) {
        updateUser(form.value).then(response => {
          proxy.$modal.msgSuccess("修改成功")
          open.value = false
          getList()
        })
      } else {
        addUser(form.value).then(response => {
          proxy.$modal.msgSuccess("新增成功")
          open.value = false
          getList()
        })
      }
    }
  })
}

onMounted(() => {
  getList()
  // proxy.getConfigKey("sys.user.initPassword").then(response => {
  //   initPassword.value = response.msg
  // })
})
</script>
