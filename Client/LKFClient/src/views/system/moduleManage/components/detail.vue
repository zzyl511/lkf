<template>
    <div>
        <el-dialog title="详情" v-model="open" width="600px" append-to-body>
            <el-tabs type="card" v-model="activeName">
                <el-tab-pane label="权限模块" name="first">
                    <el-form :model="form" :rules="rules" ref="userRef" label-width="80px">
                        <el-row>
                            <el-col :span="12">
                                <el-form-item label="名称" prop="name">
                                    <el-input disabled v-model="form.name" placeholder="请输入名称" maxlength="30" />
                                </el-form-item>
                            </el-col>
                            <el-col :span="12">
                                <el-form-item label="英文名称" prop="englishName">
                                    <el-input disabled v-model="form.englishName" placeholder="请输入用户昵称" maxlength="30" />
                                </el-form-item>
                            </el-col>
                        </el-row>
                        <el-row>
                            <el-col :span="12">
                                <el-form-item label="上级菜单" prop="parentIdVal">
                                    <el-tree-select disabled v-model="form.parentIdVal" :data="enabledDeptOptions"
                                        :props="{ value: 'id', label: 'name', children: 'children' }" value-key="id"
                                        placeholder="请选择上级菜单" clearable check-strictly />
                                </el-form-item>
                            </el-col>
                            <el-col :span="12">
                                <el-form-item label="控制器" prop="url">
                                    <el-input disabled v-model="form.url" placeholder="请输入控制器" />
                                </el-form-item>
                            </el-col>
                        </el-row>
                        <el-row>
                            <el-col :span="12">
                                <el-form-item label="链接" prop="pathName">
                                    <el-input disabled v-model="form.pathName" placeholder="请输入链接" maxlength="50" />
                                </el-form-item>
                            </el-col>
                            <el-col :span="12">
                                <el-form-item  label="路由" prop="route">
                                    <el-input disabled v-model="form.route" placeholder="请输入路由"/>
                                </el-form-item>
                            </el-col>
                        </el-row>
                        <el-row>
                            <el-col :span="12">
                                <el-form-item label="排序">
                                    <el-input disabled v-model="form.sort" placeholder="请输入排序"/>
                                </el-form-item>
                            </el-col>
                            <el-col :span="12">
                                <el-form-item label="备注">
                                    <el-input disabled v-model="form.mome" placeholder="请输入备注"/>
                                </el-form-item>
                            </el-col>
                        </el-row>
                        <el-row>
                            <el-col :span="12">
                                <el-form-item label="有效无效">
                                    <el-switch disabled v-model="form.enable" active-color="#13ce66" inactive-color="#ff4949"></el-switch>
                                </el-form-item>
                            </el-col>
                            <el-col :span="12">
                                <el-form-item label="是否最后节点" label-width="100px" prop="isLast">
                                    <el-checkbox disabled v-model="form.isLast"></el-checkbox>
                                </el-form-item>
                            </el-col>
                        </el-row>
                    </el-form>
                </el-tab-pane>
                <el-tab-pane label="按钮权限模块" name="second">
                    <el-tree ref="optTree" :data="optList" :props="defaultProps" default-expand-all :show-checkbox="false" @node-click="handleBtnClick">
                        <template #default="{ node, data }">
                            <div class="custom-tree-node">
                                <el-checkbox 
                                    disabled
                                    :model-value="isChecked(data)" 
                                    @change="(val) => handleCheckChange(val, data)"
                                    @click.stop
                                    style="margin-right: 8px;"
                                />
                                <span>{{node.label}}</span>
                            </div>
                        </template>
                    </el-tree>
                </el-tab-pane>
            </el-tabs>
            <template #footer>
                <div class="dialog-footer">
                    <el-button @click="open = false">关闭</el-button>
                </div>
            </template>
        </el-dialog>
    </div>
</template>
<script setup name="detail">
import { watch } from 'vue'
const props = defineProps(['show','editForm','list','optList'])
const { proxy } = getCurrentInstance();
const emits = defineEmits([])
const open = ref(false)
const activeName = ref('first')
const form = ref()
const defaultProps = ref({label: 'name',})
const enabledDeptOptions = ref([])
const optList = ref([])
const rules = ref({
    name: [
        { required: true, message: "名称不能为空", trigger: "blur" },
        {
            min: 2,
            max: 20,
            message: "用户名称长度必须介于 2 和 20 之间",
            trigger: "blur",
        },
    ],
})
function formattedString(array){
    return array.map(item => `[${item.name}]`).join(' ');
}
watch(
  () => props.show,
  (newVal) => {
    console.log('show 变化:', newVal,props.editForm)
    if (newVal) {
        form.value = { ...props.editForm,parentIdVal:'' } 
        form.value.opts =  formattedString(props.editForm.opts)
        console.log(form.value.opts,'----form.value.opts')
        enabledDeptOptions.value = props.list
        optList.value = props.optList
        if(form.value.parentId == 0){
            form.value.parentIdVal = ''
        }else{
            form.value.parentIdVal = form.value.parentId
        }
        open.value = true
        console.log(enabledDeptOptions.value,'-----props111')
    } else {
        open.value = false
    }
  }
)
const inputVal = ref()
function handleBtnClick(data){
    if (data.showInput === false) {
        data.showInput = true;
        nextTick(function() {
            inputVal.value.focus();
        });
    }
}
const isChecked = (data) => {
    return form.value.opts.includes(data.name)
}
const handleCheckChange = (checked, data) => {
    if (checked) {
        if (!checkedKeys.value.includes(data.id)) {
            checkedKeys.value.push(data.id)
        }
    } else {
        const index = checkedKeys.value.indexOf(data.id)
        if (index > -1) {
            checkedKeys.value.splice(index, 1)
        }
    }
}
function alters(node, data, event) {
    if (data.showInput) {
        data.showInput = false;
    }
}
function inp(value, data) {
    data.name = value
}
</script>
<style lang="scss" scoped>
.custom-tree-node{
    display: flex;
    align-items: center;
}
</style>