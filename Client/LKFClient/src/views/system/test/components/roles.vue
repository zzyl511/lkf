<template>
    <div>
        <el-dialog title="分配角色" v-model="open" width="800px" append-to-body>
               <el-table v-loading="loading" :data="roleList" @selection-change="handleSelectionChange">
                    <el-table-column type="selection" width="55" align="center" />
                    <el-table-column label="序号" align="center" type="index" width="50" />
                    <el-table-column label="名称" prop="name" :show-overflow-tooltip="true" width="150" />
                    <el-table-column label="描述" prop="description" :show-overflow-tooltip="true" width="150" />
                    <el-table-column label="排序" prop="sort" width="100" />
                    <el-table-column label="备注" prop="memo" align="center" width="150" />
                    <el-table-column label="是否启用" align="center" prop="createTime">
                        <template #default="scope">
                            <el-tag type="success" v-if="scope.row.enable === true">有效</el-tag>
                            <el-tag type="primary" v-else>无效</el-tag>
                        </template>
                    </el-table-column>
                    <!-- <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
                        <template #default="scope">
                        <el-tooltip content="修改" placement="top" v-if="scope.row.roleId !== 1">
                            <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['system:role:edit']"></el-button>
                        </el-tooltip>
                        <el-tooltip content="删除" placement="top" v-if="scope.row.roleId !== 1">
                            <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['system:role:remove']"></el-button>
                        </el-tooltip>
                        <el-tooltip content="数据权限" placement="top" v-if="scope.row.roleId !== 1">
                            <el-button link type="primary" icon="CircleCheck" @click="handleDataScope(scope.row)" v-hasPermi="['system:role:edit']"></el-button>
                        </el-tooltip>
                        <el-tooltip content="分配用户" placement="top" v-if="scope.row.roleId !== 1">
                            <el-button link type="primary" icon="User" @click="handleAuthUser(scope.row)" v-hasPermi="['system:role:edit']"></el-button>
                        </el-tooltip>
                        </template>
                    </el-table-column> -->
                </el-table>

                <pagination
                    v-show="total > 0"
                    :total="total"
                    v-model:page="queryParams.page"
                    v-model:limit="queryParams.rows"
                    @pagination="getList"
                />
            <template #footer>
                <div class="dialog-footer">
                    <el-button type="primary" @click="submitForm">确 定</el-button>
                    <el-button @click="open = false">取 消</el-button>
                </div>
            </template>
        </el-dialog>
    </div>
</template>
<script setup name="roles">
import { watch } from 'vue'
import { listRole } from "@/api/system/role"
import { UpdateUserRoleByUserId } from "@/api/system/user"
const props = defineProps(['show','userId'])
import useUserStore from '@/store/modules/user'
const userStore = useUserStore()
const { proxy } = getCurrentInstance();
const emits = defineEmits(['getList'])
const open = ref(false)
const ids = ref([])
const roleList = ref([])
const queryParams = ref({
    page:1,
    rows:10
})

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
/** 查询角色列表 */
function getList() {
  loading.value = true

  listRole(proxy.addDateRange(queryParams.value)).then(response => {
    roleList.value = response.data.list
    total.value = response.data.totalCount
    loading.value = false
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
    console.log(ids.value,'===ids.value')
    UpdateUserRoleByUserId({
        userId:props.userId,
        roleIds:ids.value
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
</style>
