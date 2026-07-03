<template>
    <div>
        <el-dialog title="详情" v-model="open" width="600px" append-to-body>
            <el-form :model="form" :rules="rules" ref="expressdijiaRef" label-width="80px">
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="货主" prop="owner">
                            {{form.owner}}
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="金额" prop="amount">
                            {{form.amount}}
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="物流类型" prop="expressType">
                            {{form.expressType}}
                        </el-form-item>
                    </el-col>
                </el-row>
                                <el-row>
                    <el-col :span="24">
                        <el-form-item label="类型" prop="tag">
                            {{form.tag}}
                        </el-form-item>
                    </el-col>
                </el-row>
                                <el-row>
                    <el-col :span="24">
                        <el-form-item label="计费日期" prop="countDate">
                            {{ formatDate(form.countDate) }}
                        </el-form-item>
                    </el-col>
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
<script setup name="expressdijiaDetail">
import { watch } from 'vue'
import dayjs from 'dayjs'
const props = defineProps(['show','editForm'])
const { proxy } = getCurrentInstance();
const open = ref(false)
const form = ref({})

function formatDate(dateTimeStr) {
    return dayjs(dateTimeStr).format('YYYY-MM-DD')
}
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
