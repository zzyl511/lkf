<template>
    <div>
        <el-dialog title="添加" v-model="open" width="600px" append-to-body>
             <el-tree ref="optEditTree" :data="optList" :props="defaultProps"   
                node-key="optId" :default-checked-keys="checkOpts" default-expand-all show-checkbox>
            </el-tree>
            <template #footer>
                <div class="dialog-footer">
                    <el-button type="primary" @click="submitForm">确 定</el-button>
                    <el-button @click="open = false">取 消</el-button>
                </div>
            </template>
        </el-dialog>
    </div>
</template>
<script setup name="edit">
import { watch } from 'vue'
import { AddOptUserPerm,} from "@/api/system/role";
const props = defineProps(['show','optList','editForm','checkOpts'])
const { proxy } = getCurrentInstance();
const emits = defineEmits(['getList'])
const open = ref(false)
const editForm = ref()
const defaultProps = ref({label: 'optName',})
const checkOpts = ref([])
const optList = ref([])
const optEditTree = ref()
watch(
  () => props.show,
  (newVal) => {
    console.log('show 变化:', newVal)
    if (newVal) {
        checkOpts.value = props.checkOpts
        optList.value = props.optList
        editForm.value = props.editForm
        open.value = true
    } else {
        open.value = false
    }
  }
)
/** 提交按钮 */
function submitForm() {
    console.log(editForm.value,optEditTree.value.getCheckedKeys(),121212)
    editForm.value.opts = optEditTree.value.getCheckedKeys();
    // let unOpts = [];
    // optList.value.forEach((item) => {
    //     if (!editForm.value.opts.includes(item.optId)) {
    //         unOpts.push(item.optId);
    //     }
    // });
    // editForm.value.unOpts = unOpts;
    AddOptUserPerm(editForm.value).then((response) => {
        proxy.$modal.msgSuccess("新增成功");
        open.value = false;
        emits('getList');
    });
}
</script>
<style lang="scss" scoped>
.custom-tree-node{
    display: flex;
    align-items: center;
}
</style>