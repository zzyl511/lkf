<template>
    <div>
        <el-dialog title="详情" v-model="open" width="600px" append-to-body>
            <el-form :model="form" :rules="rules" ref="hourRef" label-width="80px">
                <el-row>
                    <el-form-item label="开始小时">
                        {{ form.startHour }}
                    </el-form-item>
                </el-row>
                <el-row>
                <el-form-item label="开始分钟">
                        {{ form.startMinute }}
                    </el-form-item>
                </el-row>
                <el-row>
                    <el-form-item label="结束小时">
                        {{ form.endHour }}
                    </el-form-item>
                </el-row>
                <el-row>
                    <el-form-item label="结束分钟">
                        {{ form.endMinute }}
                    </el-form-item>
                </el-row>
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="排序" prop="sort">
                             {{ form.sort }}
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="备注" prop="memo">
                             {{ form.memo }}
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                </el-row>
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="有效无效">
                              {{ form.enable?"有效":"无效" }}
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
<script setup name="hourDetail">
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


</script>