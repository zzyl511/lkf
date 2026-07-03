<template>
    <div>
        <el-dialog title="详情" v-model="open" width="720px" append-to-body>
            <el-form :model="form" :rules="rules" ref="operationRef" label-width="100px">
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="记录时间：">
                            {{formatTime(form.logTime)}}
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="内容：" prop="logStatus">
                            {{ form.logStatus }}
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="服务：" prop="conntroller">
                            {{ form.conntroller }}
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="操作：" prop="action">
                            {{ form.action }}
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="方法：" prop="method">
                            {{ form.method }}
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="数据：" prop="data">
                            {{ form.data }}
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
<script setup name="operationDetail">
    import dayjs from 'dayjs'
    import { watch } from 'vue'
    const props = defineProps(['show', 'editForm'])
    const { proxy } = getCurrentInstance();
    const open = ref(false)
    const form = ref({})
    watch(
        () => props.show,
        (newVal) => {
            if (newVal) {
                form.value = { ...props.editForm }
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
