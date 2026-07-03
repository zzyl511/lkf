<template>
    <div>
        <el-dialog title="新增" v-model="open" width="600px" append-to-body>
            <el-form :model="form" :rules="rules" ref="ownerRef" label-width="80px">
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="货主" prop="code">
                            <el-input v-model="form.code" placeholder="请输入货主" maxlength="30" />
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="名称" prop="name">
                            <el-input v-model="form.name" placeholder="请输入名称" maxlength="30" />
                        </el-form-item>
                    </el-col>
                </el-row>
                  <el-row>
                    <el-col :span="24">
                        <el-form-item label="公司" prop="company">
                            <el-input v-model="form.company" placeholder="请输入公司" maxlength="300" />
                        </el-form-item>
                    </el-col>
                </el-row>
 <!--                <el-form-item
                    label="业务员"
                    prop="accountManagerId"
                    style="width: 100%; display: flex; justify-content: center"
                >
                <el-select
                filterable
                v-model="form.accountManagerId"
                placeholder="业务员"
                style="width: 240px"
                @change="handleChange"
                >
                <el-option
                    v-for="item in userList"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                />
                </el-select>
                </el-form-item> -->

                <el-row>
                    <el-col :span="24">
                        <el-form-item label="Token">
                            <el-input v-model="form.token" placeholder="请输入Token"></el-input>
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="限制金额">
                            <el-input-number 
                                v-model="form.limitAmount" 
                                :min="0" 
                                :precision="0"
                                :controls="false"
                                placeholder="请输入金额"
                                ></el-input-number>
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="Api类型">
                            <el-input v-model="form.apiType"  placeholder="请输入Api类型"></el-input>
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="货主类型">
                            <el-input v-model="form.ownerType"  placeholder="请输入货主类型"></el-input>
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="第三方Token">
                            <el-input v-model="form.thirdToken"  placeholder="请输入Token"></el-input>
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="第三方Url">
                            <el-input v-model="form.thirdUrl"  placeholder="请输入Url"></el-input>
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
<script setup name="ownerAdd">
import { watch } from 'vue'
import ownerAll from "@/api/system/owner"
// import { GetGroupUsersByRole } from '@/api/system/user'
const props = defineProps(['show'])
const { proxy } = getCurrentInstance();
const emits = defineEmits(['getList'])
const open = ref(false)
const form = ref()
const rules = ref({
    code: [{ required: true, message: "货主不能为空", trigger: "blur" }],
    name: [{ required: true, message: "名称不能为空", trigger: "blur" }],
    //  accountManagerId: [{ required: true, message: "业务员不能为空", trigger: "blur" }],
})
// const userList = ref([])
watch(
    () => props.show,
    (newVal) => {
        if (newVal) {
         proxy.$refs.ownerRef?.clearValidate();//清空表单rules
            initForm();
            open.value = true
        } else {
            open.value = false
        }
    },
    { immediate: true },
    { deep: true }
)
/* function handleChange() {
  const user = userList.value.find(item => item.id == form.value.accountManagerId)
  form.value.accountManager=user.trueName
} */
function initForm() {
    form.value = {
        name: '',
        description:'',
        sort:'',
        memo: '',
        enable: true,
        // accountManager: ''
    }
/*      GetGroupUsersByRole('check').then((res) => {
    res.data.forEach((element) => {
      element.value = element.id
      element.label = element.trueName
    })
    userList.value = res.data
     }) */
}
/** 提交按钮 */
function submitForm() {
    proxy.$refs["ownerRef"].validate((valid) => {
        if (valid) {
            ownerAll.addOwner(form.value).then((response) => {
                // if(response){}
                proxy.$modal.msgSuccess("新增成功");
                open.value = false;
                emits('getList');
            });
        }
    });
}
</script>