<template>
    <div>
        <el-dialog title="添加" v-model="open" width="600px" append-to-body>
            <el-tabs type="card" v-model="activeName">
                <el-tab-pane label="权限模块" name="first">
                    <el-form :model="form" :rules="rules" ref="userRef" label-width="80px">
                        <el-row>
                            <el-col :span="12">
                                <el-form-item label="名称" prop="name">
                                    <el-input  v-model="form.name" placeholder="请输入名称" maxlength="30" />
                                </el-form-item>
                            </el-col>
                            <el-col :span="12">
                                <el-form-item label="英文名称" prop="englishName">
                                    <el-input  v-model="form.englishName" placeholder="请输入用户昵称" maxlength="30" />
                                </el-form-item>
                            </el-col>
                        </el-row>
                        <el-row>
                            <el-col :span="12">
                                <el-form-item label="上级菜单" prop="parentId">
                                    <el-tree-select  v-model="form.parentId" :data="enabledDeptOptions"
                                        :props="{ value: 'id', label: 'name', children: 'children' }" value-key="id"
                                        placeholder="请选择上级菜单" clearable check-strictly />
                                </el-form-item>
                            </el-col>
                            <el-col :span="12">
                                <el-form-item label="控制器" prop="url">
                                    <el-input  v-model="form.url" placeholder="请输入控制器" />
                                </el-form-item>
                            </el-col>
                        </el-row>
                        <el-row>
                            <el-col :span="12">
                                <el-form-item label="链接" prop="pathName">
                                    <el-input  v-model="form.pathName" placeholder="请输入链接" maxlength="50" />
                                </el-form-item>
                            </el-col>
                            <el-col :span="12">
                                <el-form-item  label="路由" prop="route">
                                    <el-input  v-model="form.route" placeholder="请输入路由"/>
                                </el-form-item>
                            </el-col>
                        </el-row>
                        <el-row>
                            <el-col :span="12">
                                <el-form-item label="排序">
                                    <el-input  v-model="form.sort" placeholder="请输入排序"/>
                                </el-form-item>
                            </el-col>
                            <el-col :span="12">
                                <el-form-item label="备注">
                                    <el-input  v-model="form.mome" placeholder="请输入备注"/>
                                </el-form-item>
                            </el-col>
                        </el-row>
                        <el-row>
                            <el-col :span="12">
                                <el-form-item label="有效无效">
                                    <el-switch  v-model="form.enable" active-color="#13ce66" inactive-color="#ff4949"></el-switch>
                                </el-form-item>
                            </el-col>
                            <el-col :span="12">
                                <el-form-item label="是否最后节点" label-width="100px" prop="isLast">
                                    <el-checkbox  v-model="form.isLast"></el-checkbox>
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
                                    :model-value="isChecked(data)"
                                    @change="(val) => handleCheckChange(val, data)"
                                    @click.stop
                                    style="margin-right: 8px;"
                                />
                                <span v-if="!data.showInput">{{node.label}}</span>
                                <el-input size="mini" ref="inputVal" v-if="data.showInput" v-model="data.name"
                                    @input="a => inpFun(a, data)" @blur="alters(node, data,$event)" @click.stop>
                                </el-input>
                            </div>
                        </template>
                    </el-tree>
                </el-tab-pane>
            </el-tabs>
            <template #footer>
                <div class="dialog-footer">
                    <el-button type="primary" @click="submitForm">确 定</el-button>
                    <el-button @click="open = false">取 消</el-button>
                </div>
            </template>
        </el-dialog>
    </div>
</template>
<script setup name="add">
import { watch } from 'vue'
import { Add,Edit} from "@/api/system/permissionApi";
const props = defineProps(['show','addForm','list','optList'])
const { proxy } = getCurrentInstance();
const emits = defineEmits(['getList'])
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
watch(
  () => props.show,
  (newVal) => {
    if (newVal) {
        initForm();
        enabledDeptOptions.value = props.list
        optList.value = props.optList
        open.value = true
    } else {
        open.value = false
    }
  }
)
function initForm (){
    form.value = {
        name:'',
        englishName:'',
        parentId:'',
        url:'',
        pathName:'',
        route:'',
        isLast:true,
        sort:'',
        memo:'',
        enable:true,
        opts:''
    }
}
const inputVal = ref()
function handleBtnClick(data){
    if (data.showInput === false) {
        data.showInput = true;
        nextTick(function() {
            inputVal.value.focus();
        });
    }
}
const checkedKeys = ref([])
const isChecked = (data) => {
    return checkedKeys.value.some(item => item.id === data.id);
}
const handleCheckChange = (checked, data) => {
    if (checked) {
        if (!isChecked(data)) {
            checkedKeys.value.push(data);
        }
    } else {
        const index = checkedKeys.value.findIndex(item => item.id === data.id);
        if (index > -1) {
            checkedKeys.value.splice(index, 1);
        }
    }
    form.value.opts = checkedKeys.value
}
function alters(node, data, event) {
    if (data.showInput) {
        data.showInput = false;
    }
    // Edit({
    //     opts:optList.value
    // }).then((res)=>{

    // })
    let opts= props.addForm.opts;
    for(let i=0;i<opts.length;i++){
        if(opts[i].id==data.id){
            opts[i].name=data.name;
            break;
        }
    }
}
function inpFun(value, data) {
    console.log(value, data,'---输入')
    data.name = value
}
/** 提交按钮 */
function submitForm() {
    proxy.$refs["userRef"].validate((valid) => {
        if (valid) {
            form.value.parentId = form.value.parentId?form.value.parentId:0
            form.value.opts == ''?form.value.opts=[]:form.value.opts
            Add(form.value).then((response) => {
                proxy.$modal.msgSuccess("新增成功");
                open.value = false;
                emits('getList');
            });
        }
    });
}
</script>
<style lang="scss" scoped>
.custom-tree-node{
    display: flex;
    align-items: center;
}
</style>
