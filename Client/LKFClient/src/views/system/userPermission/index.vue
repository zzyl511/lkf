<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryRef" :inline="true" label-width="68px" :rules="rules">
      <el-form-item label="用户" prop="roleName" style="width: 100%; display: flex; justify-content: center">
        <el-select filterable v-model="queryParams.roleName" placeholder="选择用户"  style="width: 240px"
          @change="handleQuery">
          <el-option v-for="item in roleList" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item>
      <!-- <el-form-item>
        <el-button type="primary" icon="Search" @click="handleQuery"
          >搜索</el-button
        >
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
      </el-form-item> -->
    </el-form>
    <el-row :gutter="20" class="mb8" style="height: 600px">
      <el-col :span="10" style="height: 100%">
        <el-tree class="tree-border" :data="leftList" show-checkbox ref="leftRef" node-key="id" default-expand-all
          empty-text="暂无数据" :props="{ label: 'name', children: 'children' }" style="height: 100%; overflow-y: scroll"
          @check-change="handleCheckChange"></el-tree>
      </el-col>
      <el-col :span="4" style="height: 100%; display: flex; align-items: center">
        <div style="width: 100%">
          <div style="display: flex; align-items: center; justify-content: center">
            <el-button type="primary" icon="Plus" v-hasPermi="['userPermission:AddPerm']" @click="handleAdd">添加>></el-button>
          </div>
          <div style="
              display: flex;
              align-items: center;
              justify-content: center;
              margin-top: 10px;
            ">
            <el-button type="danger" icon="Delete" v-hasPermi="['userPermission:AddPerm']" :disabled="multiple" @click="handleDelete">删除<< </el-button>
          </div>
        </div>
      </el-col>
      <el-col :span="10" style="height: 100%">
        <el-tree class="tree-border" :data="rightList" show-checkbox ref="rightRef" node-key="id" default-expand-all
          empty-text="暂无数据" :props="{ label: 'name', children: 'children' }" style="height: 100%; overflow-y: scroll"
          @node-click="handleNodeClick"></el-tree>
      </el-col>
    </el-row>
  </div>
  <edit :show="isShow" :optList="optList" :checkOpts="checkOpts" :editForm="editForm" @getList="handleQuery"></edit>
</template>

<script setup name="userPermission">
import edit from './components/edit.vue'
import {
  GetUserList,
  GetAllList,
  GetTreeList,
  addUserPerm,
  delUserPerm,
  AddOptUserPerm,
  GetOptList,
} from "@/api/system/user";
import {
  ElMessage,
  ElMessageBox,
  ElButton,
  ElTable,
  ElTableColumn,
  ElSelect,
  ElOption,
  ElInput,
  ElCard,
  ElLoading,
} from "element-plus";

const router = useRouter();
const { proxy } = getCurrentInstance();
const loading = ref(true);
const roleList = ref([]);
const leftList = ref([]);
const rightList = ref([]);
const queryRef = ref();
const leftRef = ref();
const rightRef = ref();
const isShow = ref(false);
const optList = ref([]);
const checkOpts = ref([]);
const editForm = ref({
  userId: "",
  permId: "",
});
const data = reactive({
  form: {},
  queryParams: {
    roleName: undefined,
  },
  rules: {
    roleName: [
      { required: true, message: "用户名称不能为空", trigger: "blur" },
    ],
  },
});

const { queryParams, form, rules } = toRefs(data);

/** 查询用户列表 */
function getList() {
  loading.value = true;
  GetAllList(proxy.addDateRange(queryParams.value)).then((res) => {
    loading.value = false;
    res.data.list.forEach((element) => {
      element.value = element.id;
      element.label = element.trueName;
    });
    roleList.value = res.data.list;
  });
}

/** 搜索按钮操作 */
function handleQuery() {
  if (!queryRef.value) return;
  queryRef.value.validate((valid, fields) => {
    if (valid) {
      getList();
      getRoleTreeselect(queryParams.value.roleName);
    }
  });
}

/** 重置按钮操作 */
function resetQuery() {
  proxy.resetForm("queryRef");
  handleQuery();
}

/** 删除按钮操作 */
async function handleDelete(row) {
  if (!queryRef.value) return;
  await queryRef.value.validate((valid, fields) => {
    if (valid) {
      let permIds = rightRef.value
        .getCheckedKeys()
        .concat(rightRef.value.getHalfCheckedKeys());
      console.log(permIds, "右边的选中");

      if (permIds.length < 1) {
        ElMessage({
          type: "error",
          message: "未选中数据",
        });
        return;
      }
      delUserPerm({
        perms: permIds,
        userId: queryParams.value.roleName,
      }).then((res) => {
        ElMessage({
          type: "success",
          message: "删除成功",
        });
        getRoleTreeselect(queryParams.value.roleName);
      });
    } else {
      console.log("error submit!", fields);
    }
  });
}
function handleCheckChange(e) {
  console.log(e, "-----tree");
}
/** 添加角色 */
async function handleAdd() {
  console.log(queryRef.value, "---queryRef.value");
  if (!queryRef.value) return;
  await queryRef.value.validate((valid, fields) => {
    if (valid) {
      console.log(leftRef.value.getCheckedKeys(true), "submit!");
      let permIds = leftRef.value
        .getCheckedKeys()
        .concat(leftRef.value.getHalfCheckedKeys());
      if (permIds.length < 1) {
        ElMessage({
          type: "error",
          message: "未选中数据",
        });
        return;
      }
      addUserPerm({
        perms: permIds,
        userId: queryParams.value.roleName,
      }).then((res) => {
        ElMessage({
          type: "success",
          message: "添加成功",
        });
        getRoleTreeselect(queryParams.value.roleName);
      });
    } else {
      console.log("error submit!", fields);
    }
  });
}

/** 根据用户ID查询菜单树结构 */
function getRoleTreeselect(userId) {
  return GetTreeList(userId).then((res) => {
    leftList.value = res.data.leftList;
    rightList.value = res.data.rightList;
  });
}

getList();
const nodeCount = ref(0);
const preNodeId = ref(null);
const nodeTimer = ref(null)
const curNodeId = ref(null)
function handleNodeClick(data) {
  console.log(data, "----handleNodeClick");
  isShow.value = false
  optList.value = [];
  checkOpts.value = [];
  nodeCount.value++;
  if (preNodeId.value && nodeCount.value >= 2) {
    curNodeId.value = data.id;
    nodeCount.value = 0;
    if (curNodeId.value == preNodeId.value && data.isLast) {
      //第一次点击的节点和第二次点击的节点id相同
      editForm.value.permId = data.id;
      editForm.value.userId = queryParams.value.roleName
      curNodeId.value = null;
      preNodeId.value = null;
      nextTick(()=>{
        GetOptList(editForm.value.permId,queryParams.value.roleName).then((res)=>{
          optList.value = res.data.optList;
          checkOpts.value = res.data.checkedOpts;
          isShow.value = true;
        })
      })
      return;
    }
  }
  preNodeId.value = data.id;
  nodeTimer.value = setTimeout(() => {
    //300ms内没有第二次点击就把第一次点击的清空
    preNodeId.value = null;
    nodeCount.value = 0;
  }, 300);
}
</script>
<style lang="scss" scoped>
:deep(.el-form-item__content) {
  width: 240px !important;
  flex: none;
}
</style>
