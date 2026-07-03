<template>
    <div>
        <el-dialog title="修改" v-model="open" width="600px" append-to-body>
            <el-form :model="form" :rules="rules" ref="banstateRef" label-width="80px">
                  <el-row>
                    <el-col :span="24">
                       <el-form-item label="货主" prop="owner">
                        <el-select
                            v-model="form.owner"
                            placeholder="请选择货主"
                            style="width: 400px"
                            filterable
                            default-first-option
                            :reserve-keyword="false"
                        >
                            <el-option
                            v-for="item in ownerOptions"
                            :key="item.code"
                            :label="item.code"
                            :value="item.code"
                            />
                        </el-select>
                    </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="州" prop="state">
                            <el-input v-model="form.state" placeholder="请输入名称" maxlength="30" />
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
<script setup name="banstateEdit">
import { watch } from 'vue'
import codeAll from '@/api/code/code'
import banstateAll from "@/api/wms/banstate"
const props = defineProps(['show','id'])
const { proxy } = getCurrentInstance();
const emits = defineEmits(['getList'])
const open = ref(false)
const form = ref({})
const rules = ref({
    owner: [{ required: true, message: "货主不能为空", trigger: "blur" }],
    state: [{ required: true, message: "州不能为空", trigger: "blur" }],
})
const ownerOptions = ref([])
watch(
    () => props.show,
    (newVal) => {
        if (newVal) {
            proxy.$refs.banstateRef?.clearValidate();//清空表单rules
            getOwnList();
            initForm();
            open.value = true
        } else {
            open.value = false
               proxy.$refs.banstateRef?.resetFields();//清空表单
        }
    },
    { immediate: true },
    { deep: true }
)

function getOwnList() {
        codeAll.getEnableOwnerList().then(res => {
        ownerOptions.value = res.data
    })
}

function initForm() {
    banstateAll.getBanState(props.id).then(rep=>{
        form.value=rep.data;
    })
}
/** 提交按钮 */
function submitForm() {
    proxy.$refs["banstateRef"].validate((valid) => {
        if (valid) {
            banstateAll.editBanState(form.value).then((response) => {
                // if(response){}
                proxy.$modal.msgSuccess("修改成功");
                open.value = false;
                emits('getList');
            });
        }
    });
}
</script>