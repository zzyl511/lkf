<template>
    <div>
        <el-dialog title="修改" v-model="open" width="600px" append-to-body>
            <el-form :model="form" :rules="rules" ref="hourRef" label-width="80px">
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="开始小时" prop="startHour">
                            <el-input-number v-model='form.startHour' :min="0" :max="23" placeholder="请输入开始小时" maxlength="2"/>
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="开始分钟" prop="startMinute">
                            <el-input-number v-model='form.startMinute' :min="0" :max="59" placeholder="请输入开始分钟" maxlength="2"/>
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="结束小时" prop="endHour">
                            <el-input-number v-model='form.endHour' :min="0" :max="23" placeholder="请输入结束小时" maxlength="2"/>
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="结束分钟" prop="endMinute">
                            <el-input-number v-model='form.endMinute' :min="0" :max="59" placeholder="请输入结束分钟" maxlength="2"/>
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
<script setup name="hourEdit">
import { watch } from 'vue'

import hourAll from "@/api/wms/hour"
const props = defineProps(['show','id'])
const { proxy } = getCurrentInstance();
const emits = defineEmits(['getList'])
const open = ref(false)
const form = ref()
const rules = ref({
    startHour: [{ required: true, message: "开始小时不能为空", trigger: "blur" }],
    startMinute: [{ required: true, message: "开始分钟不能为空", trigger: "blur" }],
    endHour: [{ required: true, message: "结束小时不能为空", trigger: "blur" }],
    endMinute: [{ required: true, message: "结束分钟不能为空", trigger: "blur" }],
})

watch(
    () => props.show,
    (newVal) => {
        if (newVal) {
            proxy.$refs.hourRef?.clearValidate();//清空表单rules
            initForm();
            open.value = true
        } else {
            open.value = false
        }
    },
    { immediate: true },
    { deep: true }
)

function initForm() {
    hourAll.getHour(props.id).then(rep=>{
        form.value=rep.data;
    })
}
/** 提交按钮 */
function submitForm() {
    proxy.$refs["hourRef"].validate((valid) => {
        if (valid) {
            hourAll.editHour(form.value).then((response) => {
                // if(response){}
                proxy.$modal.msgSuccess("修改成功");
                open.value = false;
                emits('getList');
            });
        }
    });
}
</script>