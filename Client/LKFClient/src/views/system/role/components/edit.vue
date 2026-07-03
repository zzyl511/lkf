<template>
    <div>
        <el-dialog title="修改" v-model="open" width="600px" append-to-body>
            <el-form :model="form" :rules="rules" ref="userRef" label-width="80px">
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="名称" prop="name">
                            <el-input v-model="form.name" placeholder="请输入用户名" maxlength="30" />
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="描述">
                            <el-input v-model="form.description" type="textarea" placeholder="请输入内容"></el-input>
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="排序" prop="sort">
                            <el-input v-model="form.sort" placeholder="请输入排序" />
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="备注" prop="memo">
                            <el-input v-model="form.memo" type="textarea" placeholder="请输入内容"></el-input>
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                </el-row>
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="有效无效">
                            <el-switch v-model="form.enable" size="large" />
                        </el-form-item>
                    </el-col>
                </el-row>
            </el-form>
            <template #footer>
                <div class="dialog-footer">
                    <el-button type="primary" @click="submitForm">确 定</el-button>
                    <el-button @click="open = false">取 消</el-button>
                </div>
            </template>
        </el-dialog>
    </div>
</template>
<script setup name="roleEdit">
import { watch } from 'vue'
import { updateRole } from "@/api/system/role"

const props = defineProps(['show', 'list', 'editForm'])
const { proxy } = getCurrentInstance();
const emits = defineEmits(['getList'])
const open = ref(false)
const activeName = ref('first')
const form = ref()
const defaultProps = ref({ label: 'name', })
const enabledDeptOptions = ref([])
const rules = ref({
    name: [{ required: true, message: "名称不能为空", trigger: "blur" }],
})
watch(
    () => props.show,
    (newVal) => {
        console.log('show 变化:', newVal)
        if (newVal) {
            form.value = { ...props.editForm } // 使用拷贝避免引用问题
            enabledDeptOptions.value = props.list
            open.value = true
        } else {
            open.value = false
        }
    }
)

/** 提交按钮 */
function submitForm() {
    proxy.$refs["userRef"].validate((valid) => {
        if (valid) {
            updateRole(form.value).then((response) => {
                // if(response){}
                proxy.$modal.msgSuccess("修改成功");
                open.value = false;
                emits('getList');
            });
        }
    });
}
</script>
<style lang="scss" scoped>
.custom-tree-node {
    display: flex;
    align-items: center;
}
</style>