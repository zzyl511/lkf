<template>
    <div>
        <el-dialog title="修改" v-model="open" width="600px" append-to-body>
            <el-form :model="form" :rules="rules" ref="chargeRef" label-width="80px">
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="费用" prop="name">
                            <el-input v-model="form.name" placeholder="请输入名称" maxlength="100" />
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
<script setup name="chargeEdit">
import { watch } from 'vue'
import chargeAll from "@/api/finance/charge"
const props = defineProps(['show','id'])
const { proxy } = getCurrentInstance();
const emits = defineEmits(['getList'])
const open = ref(false)
const form = ref({})
const rules = ref({
    name: [{ required: true, message: "费用不能为空", trigger: "blur" }],
})

watch(
    () => props.show,
    (newVal) => {
        if (newVal) {
            proxy.$refs.chargeRef?.clearValidate();//清空表单rules
            initForm();
            open.value = true
        } else {
            open.value = false
               proxy.$refs.chargeRef?.resetFields();//清空表单
        }
    },
    { immediate: true },
    { deep: true }
)

function initForm() {
    chargeAll.getCharge(props.id).then(rep=>{
        form.value=rep.data;
    })
}
/** 提交按钮 */
function submitForm() {
    proxy.$refs["chargeRef"].validate((valid) => {
        if (valid) {
            chargeAll.editCharge(form.value).then((response) => {
                // if(response){}
                proxy.$modal.msgSuccess("修改成功");
                open.value = false;
                emits('getList');
            });
        }
    });
}
</script>