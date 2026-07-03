<template>
    <div>
        <el-dialog title="详情" v-model="open" width="600px" append-to-body>
            <el-form :model="form" :rules="rules" ref="expresszoneRef" label-width="80px">
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="重量" prop="weight">
                            {{form.weight}}
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="12">
                        <el-form-item label="Zone1" prop="zones1">
                            {{form.zones1}}
                        </el-form-item>
                    </el-col>
                    <el-col :span="12">
                        <el-form-item label="Zone2" prop="zones2">
                            {{form.zones2}}
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="12">
                        <el-form-item label="Zone3" prop="zones3">
                            {{form.zones3}}
                        </el-form-item>
                    </el-col>
                    <el-col :span="12">
                        <el-form-item label="Zone4" prop="zones4">
                            {{form.zones4}}
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="12">
                        <el-form-item label="Zone5" prop="zones5">
                            {{form.zones5}}
                        </el-form-item>
                    </el-col>
                    <el-col :span="12">
                        <el-form-item label="Zone6" prop="zones6">
                            {{form.zones6}}
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="12">
                        <el-form-item label="Zone7" prop="zones7">
                            {{form.zones7}}
                        </el-form-item>
                    </el-col>
                    <el-col :span="12">
                        <el-form-item label="Zone8" prop="zones8">
                            {{form.zones8}}
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="快递服务类型" prop="expressServiceType">
                            {{form.expressServiceType}}
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="快递类型" prop="expressType">
                            {{form.expressType}}
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="货主" prop="owner">
                            {{form.owner}}
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="账单类型" prop="tag">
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
<script setup name="expresszoneDetail">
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