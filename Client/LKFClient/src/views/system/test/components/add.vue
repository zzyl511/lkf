<template>
    <div>
        <el-dialog title="新增" v-model="open" width="600px" append-to-body>
            <el-form :model="form" :rules="rules" ref="userRef" label-width="80px">
                <el-row>
                    <el-col :span="12">
                        <el-form-item label="用户名" prop="userName">
                            <el-input v-model="form.userName" placeholder="请输入用户名" maxlength="30" />
                        </el-form-item>
                    </el-col>
                    <el-col :span="12">
                        <el-form-item  label="用户密码" prop="password">
                            <el-input v-model="form.password" placeholder="请输入用户密码" type="password" maxlength="20"
                                show-password />
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="12">
                        <el-form-item  label="真实姓名" prop="trueName">
                            <el-input v-model="form.trueName" placeholder="请输入真实姓名" maxlength="30" />
                        </el-form-item>
                    </el-col>
                    <el-col :span="12">
                        <el-form-item label="手机号码" prop="mobile">
                            <el-input v-model="form.mobile" placeholder="请输入手机号码" maxlength="15" />
                        </el-form-item>
                    </el-col>
                    <!-- <el-col :span="12">
                        <el-form-item label="性别">
                            <el-select v-model="form.sex" placeholder="请选择性别">
                                <el-option label="女" value="女"></el-option>
                                <el-option label="男" value="男"></el-option>
                            </el-select>
                        </el-form-item>
                    </el-col> -->
                </el-row>
                <!-- <el-row>
                    <el-col :span="12">
                        <el-form-item label="归属部门" prop="dept">
                            <el-tree-select v-model="form.dept" :data="enabledDeptOptions"
                                :props="{ value: 'id', label: 'name', children: 'children' }" value-key="id"
                                placeholder="请选择归属部门" clearable check-strictly />
                        </el-form-item>
                    </el-col>
                    <el-col :span="12">
                        <el-form-item label="职务" prop="job">
                            <el-input v-model="form.job" placeholder="请输入职务"/>
                        </el-form-item>
                    </el-col>
                </el-row> -->
                <!-- <el-row>

                    <el-col :span="12">
                        <el-form-item label="电话号码" prop="phoneNumber">
                            <el-input v-model="form.phoneNumber" placeholder="请输入电话号码" maxlength="11" />
                        </el-form-item>
                    </el-col>
                </el-row> -->
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="描述">
                            <el-input v-model="form.memo" type="textarea" placeholder="请输入内容"></el-input>
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="有效无效">
                            <el-switch v-model="form.enable" size="large"/>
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
<script setup name="userAdd">
import { watch } from 'vue'
import { addUser } from "@/api/system/user"

const props = defineProps(['show', 'list',])
const { proxy } = getCurrentInstance();
const emits = defineEmits(['getList'])
const open = ref(false)
const activeName = ref('first')
const form = ref()
const defaultProps = ref({ label: 'name', })
const enabledDeptOptions = ref([])
const rules = ref({
    userName: [{ required: true, message: "用户名不能为空", trigger: "blur" }],
    trueName: [{ required: true, message: "真实姓名不能为空", trigger: "blur" }],
    password: [{ required: true, message: "用户密码不能为空", trigger: "blur" }],
    // dept: [{ required: true, message: "部门不能为空", trigger: "blur" }],
})
watch(
    () => props.show,
    (newVal) => {
        console.log('show 变化:', newVal)
        if (newVal) {
            initForm();
            enabledDeptOptions.value = props.list
            open.value = true
        } else {
            open.value = false
        }
    },
    { immediate: true },
    { deep: true }
)
function initForm() {
    form.value = {
        orgId:1,
        userName: '',
        password: '',
        trueName: '',
        // sex: '',
        dept: 1,
        // job: '',
        mobile: '',
        phoneNumber: '',
        memo: '',
        enable: true,
    }
}
const inputVal = ref()
function handleBtnClick(data) {
    if (data.showInput === false) {
        data.showInput = true;
        nextTick(function () {
            inputVal.value.focus();
        });
    }
}
/** 提交按钮 */
function submitForm() {
    proxy.$refs["userRef"].validate((valid) => {
        if (valid) {
            addUser(form.value).then((response) => {
                // if(response){}
                proxy.$modal.msgSuccess("新增成功");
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
