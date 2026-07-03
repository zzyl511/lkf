<template>
    <div>
        <el-dialog title="详情" v-model="open" width="600px" append-to-body>
            <el-form :model="form" :rules="rules" ref="expressfeeRef" label-width="100px">
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="附加费" prop="chargeName">
                            {{ form.chargeName }}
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
                        <el-form-item label="费用" prop="fee">
                            {{form.fee}}
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="起始区" prop="startZone">
                             {{form.startZone}}
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="结束区" prop="endZone">
                             {{form.endZone}}
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="是否折扣">
                              {{ form.isDiscount?"是":"否" }}
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="折扣" prop="discount">
                             {{form.discount}}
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
<script setup name="expressfeeDetail">
import { watch } from 'vue'
import dayjs from 'dayjs'
import expressfeeAll from "@/api/finance/expressfee"
const props = defineProps(['show','id'])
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
            initForm()
            open.value = true
        } else {
            open.value = false
        }
    },
    { immediate: true },
    { deep: true }
)

function initForm() {
    expressfeeAll.getExpressFee(props.id).then(rep=>{
        form.value=rep.data;
    })
}

</script>
