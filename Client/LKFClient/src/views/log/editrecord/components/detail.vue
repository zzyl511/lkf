<template>
    <div>
        <el-dialog title="详情" v-model="open" width="720px" append-to-body>
            <el-form :model="form" :rules="rules" ref="editRecordRef" label-width="100px">
                <el-row>
                    <el-col :span="24" >
                        <el-form-item label="名称：" prop="name">
                            {{ form.name }}
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="单据ID：" prop="orderId">
                            {{ form.orderId }}
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="功能：" prop="actionName">
                            {{ form.actionName }}
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="字段名：" prop="displayName">
                            {{ form.displayName }}
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="字段：" prop="fieldName">
                            {{ form.fieldName }}
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="原值：" prop="oldValue">
                            {{ form.oldValue }}
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="修改值：" prop="newValue">
                            {{ form.newValue }}
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="备注：" prop="memo">
                            {{ form.memo }}
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="是否启用：">
                            {{ form.enable?"是":"否" }}
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="创建人：" prop="createPerson">
                            {{ form.createPerson }}
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="创建时间：">
                            {{formatTime(form.createDateTime)}}
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="最后修改人：" prop="lastModifyPerson">
                            {{ form.lastModifyPerson }}
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="最后修改时间：">
                            {{formatTime(form.lastModifyDateTime)}}
                        </el-form-item>
                    </el-col>
                </el-row>
            </el-form>
            <template #footer>
                <div class="dialog-footer">
                    <el-button @click="open=false">取消</el-button>
                </div>
            </template>
        </el-dialog>
    </div>
</template>
<script setup name="editRecordDetail">
import dayjs from 'dayjs'
import { watch } from 'vue'
const props = defineProps(['show','editForm'])
const { proxy } = getCurrentInstance();
const open = ref(false)
const form = ref({})
watch(
    () => props.show,
    (newVal) => {
        if (newVal) {
           form.value={...props.editForm}
            open.value = true
        } else {
            open.value = false
        }
    },
    { immediate: true },
    { deep: true }
)
function formatTime(dateTimeStr) {
    return dayjs(dateTimeStr).format('YYYY-MM-DD HH:mm:ss')
}
</script>
