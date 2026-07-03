<template>
    <div>
        <el-dialog title="分配用户" v-model="open" width="800px" append-to-body>
            <el-row style="height: 100%;" justify="space-between">
                <el-col :span="8" style="height: 500px;">
                    <el-tree ref="leftTree" :data="deptList" @node-click="handleNodeClick" default-expand-all :props="defaultProps">
						<template v-slot:default="{ node, data }">
							<span style="font-size: 15px" class="text-secondary" :class="data.children.length < 1
									? 'el-icon-document'
									: 'el-icon-s-cooperation'
								">
								{{ node.label }}
							</span>
						</template>
					</el-tree>
                </el-col>
                <el-col :span="14" style="height: 500px;">
                    <el-table v-loading="loading" :data="roleList" @selection-change="handleSelectionChange">
                    <el-table-column type="selection" width="55" align="center" />
                    <el-table-column label="序号" align="center" type="index" width="50" />
                    <el-table-column label="用户名" prop="userName" :show-overflow-tooltip="true" width="150" />
                    <el-table-column label="姓名" prop="trueName" :show-overflow-tooltip="true" width="150" />
                </el-table>
                <pagination
                    v-show="total > 0"
                    :total="total"
                    v-model:page="queryParams.page"
                    v-model:limit="queryParams.rows"
                    @pagination="getList"
                />
                </el-col>
            </el-row>
            <template #footer>
                <div class="dialog-footer">
                    <el-button type="primary" @click="submitForm">确 定</el-button>
                    <el-button @click="open = false">取 消</el-button>
                </div>
            </template>
        </el-dialog>
    </div>
</template>
<script setup name="users">
import { watch } from 'vue'
import { GetList } from "@/api/system/user"
import { UpdateUserRoleByRoleId } from "@/api/system/role"

const props = defineProps(['show','roleId'])
const { proxy } = getCurrentInstance();
const emits = defineEmits(['getList'])
const open = ref(false)
const ids = ref([])
const roleList = ref([])
const queryParams = ref({
    page:1,
    rows:10
})
const defaultProps = ref({
    children: "children",
    label: "name",
})
const deptList = ref([])
watch(
    () => props.show,
    (newVal) => {
        console.log('show 变化:', newVal)
        ids.value = []
        if (newVal) {
           getList()
            open.value = true
        } else {
            open.value = false
        }
    },
    { immediate: true },
    { deep: true }
)
const loading = ref(false)
const total = ref()
/** 查询用户列表 */
function getList() {
  loading.value = true
  GetList(proxy.addDateRange(queryParams.value)).then(response => {
    roleList.value = response.data.list
    total.value = response.data.totalCount
    loading.value = false
    deptList.value = response.data.orgTreeList
  })
}
/** 多选框选中数据 */
function handleSelectionChange(selection) {
  ids.value = selection.map(item => item.id)
}
/** 提交按钮 */
function submitForm() {
    if(!ids.value.length){
        proxy.$modal.msgError("请选择角色");
        return
    }
    UpdateUserRoleByRoleId({
        roleId:props.roleId,
        userIds:ids.value,
    }).then((response) => {
        // if(response){}
        proxy.$modal.msgSuccess("分配成功");
        open.value = false;
        emits('getList');
    });
}
</script>
<style lang="scss" scoped>
.custom-tree-node {
    display: flex;
    align-items: center;
}
:deep(.el-tree){
    height: 500px !important;
}
:deep(.el-tree-node){
    height: 100%;
    overflow-y: scroll;
}
</style>