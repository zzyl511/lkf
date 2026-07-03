<template>
    <div>
        <el-dialog title="详情" v-model="open" width="600px" append-to-body>
            <el-form :model="form" :rules="rules" ref="ownerRef" label-width="80px">
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="货主" prop="code">
                            {{form.code}}
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="名称" prop="name">
                            {{form.name}}
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="公司" prop="company">
                            {{form.company}}
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="Token" prop="token">
                            {{ form.token }}
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="限制金额" prop="limitamount">
                            {{ form.limitamount }}
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="Api类型" prop="apitype">
                            {{ form.apitype }}
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="货主类型" prop="ownertype">
                            {{ form.ownertype }}
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="第三方Token" prop="thirdtoken">
                            {{ form.thirdtoken }}
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="第三方Url" prop="thirdurl">
                            {{ form.thirdurl }}
                        </el-form-item>
                    </el-col>
                </el-row>

                <el-row>
                    <el-col :span="24">
                        <el-form-item label="描述">
                            {{ form.description }}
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
<script setup name="ownerDetail">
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