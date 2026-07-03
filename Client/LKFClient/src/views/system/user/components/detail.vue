<template>
    <div>
        <el-dialog title="详情" v-model="open" width="600px" append-to-body>
            <el-form :model="form" :rules="rules" ref="userRef" label-width="80px">
                <el-row>
                    <el-col :span="12">
                        <el-form-item label="用户名" prop="userName">
                            <el-input disabled v-model="form.userName" placeholder="请输入用户名" maxlength="30" />
                        </el-form-item>
                    </el-col>
                    <el-col :span="12">
                        <el-form-item  label="用户密码" prop="password">
                            <el-input disabled v-model="form.password" placeholder="请输入用户密码" type="password" maxlength="20"
                                show-password />
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="12">
                        <el-form-item  label="真实姓名" prop="trueName">
                            <el-input disabled v-model="form.trueName" placeholder="请输入真实姓名" maxlength="30" />
                        </el-form-item>
                    </el-col>
                    <el-col :span="12">
                        <el-form-item label="手机号码" prop="mobile">
                            <el-input disabled v-model="form.mobile" placeholder="请输入手机号码" maxlength="11" />
                        </el-form-item>
                    </el-col>
                    <!-- <el-col :span="12">
                        <el-form-item label="性别">
                            <el-select disabled v-model="form.sex" placeholder="请选择性别">
                                <el-option label="女" value="女"></el-option>
                                <el-option label="男" value="男"></el-option>
                            </el-select>
                        </el-form-item>
                    </el-col> -->
                </el-row>
                <!-- <el-row>
                    <el-col :span="12">
                        <el-form-item label="归属部门" prop="dept">
                            <el-tree-select disabled v-model="form.dept" :data="enabledDeptOptions"
                                :props="{ value: 'id', label: 'name', children: 'children' }" value-key="id"
                                placeholder="请选择归属部门" clearable check-strictly />
                        </el-form-item>
                    </el-col>
                    <el-col :span="12">
                        <el-form-item label="职务" prop="job">
                            <el-input disabled v-model="form.job" placeholder="请输入职务"/>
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
                            <el-input disabled v-model="form.memo" type="textarea" placeholder="请输入内容"></el-input>
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="有效无效">
                            <el-switch disabled v-model="form.enable" size="large"/>
                        </el-form-item>
                    </el-col>
                </el-row>
            </el-form>
            <template #footer>
                <div class="dialog-footer">
                    <el-button @click="open = false">取 消</el-button>
                </div>
            </template>
        </el-dialog>
    </div>
</template>
<script setup name="userDetail">
import { watch } from 'vue'

const props = defineProps(['show', 'list','editForm'])
const { proxy } = getCurrentInstance();
const emits = defineEmits(['getList'])
const open = ref(false)
const form = ref()
const defaultProps = ref({ label: 'name', })
const enabledDeptOptions = ref([])
const rules = ref({
    userName: [{ required: true, message: "用户名不能为空", trigger: "blur" }],
    trueName: [{ required: true, message: "真实姓名不能为空", trigger: "blur" }],
    password: [{ required: true, message: "用户密码不能为空", trigger: "blur" }],
    dept: [{ required: true, message: "部门不能为空", trigger: "blur" }],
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

</script>
<style lang="scss" scoped>
.custom-tree-node {
    display: flex;
    align-items: center;
}
</style>