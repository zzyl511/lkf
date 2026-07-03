<template>
  <div class="app-container">
    <el-form
      :model="queryParams"
      ref="queryRef"
      :inline="true"
      label-width="68px"
      :rules="rules"
    >
      <el-form-item
        label="人员"
        prop="userName"
        style="width: 100%; display: flex; justify-content: center"
      >
        <el-select
          filterable
          v-model="queryParams.userName"
          placeholder="选择人员"
          style="width: 240px"
          @change="handleQuery"
        >
          <el-option
            v-for="item in userList"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
    </el-form>
    <el-row :gutter="20" class="mb8" style="height: 600px">
      <el-col :span="10" style="height: 100%">
        <el-tree
          class="tree-border"
          :data="leftList"
          show-checkbox
          ref="leftRef"
          node-key="id"
          default-expand-all
          empty-text="暂无数据"
          :props="{ label: 'name', children: 'children' }"
          style="height: 100%; overflow-y: scroll"
          @check-change="handleCheckChange"
        ></el-tree>
      </el-col>
      <el-col
        :span="4"
        style="height: 100%; display: flex; align-items: center"
      >
        <div style="width: 100%">
          <div
            style="display: flex; align-items: center; justify-content: center"
          >
            <el-button
              type="primary"
              icon="Plus"
              @click="handleChange('add')"
              v-hasPermi="['podpemission:AddPerm']"
              >添加>></el-button
            >
          </div>
          <div
            style="
              display: flex;
              align-items: center;
              justify-content: center;
              margin-top: 10px;
            "
          >
            <el-button
              type="danger"
              icon="Delete"
              :disabled="multiple"
              @click="handleChange('del')"
              v-hasPermi="['podpemission:DelPerm']"
              >删除<<</el-button
            >
          </div>
        </div>
      </el-col>
      <el-col :span="10" style="height: 100%">
        <el-tree
          class="tree-border"
          :data="rightList"
          show-checkbox
          ref="rightRef"
          node-key="id"
          default-expand-all
          empty-text="暂无数据"
          :props="{ label: 'name', children: 'children' }"
          style="height: 100%; overflow-y: scroll"
          @node-click="handleNodeClick"
        ></el-tree>
      </el-col>
    </el-row>
  </div>
</template>

<script setup name="podPermission">
import { GetGroupUsers } from '@/api/system/user'
import {
  GetSysPodPermissionByUserID,
  DelPerm,
  AddPerm,
} from '@/api/system/podPermission'

import { ElMessage, ElButton, ElSelect, ElOption } from 'element-plus'
import mainApi from '@/api/main'
import codeApi from '@/api/code/code'
import { ref } from 'vue'

const router = useRouter()
const { proxy } = getCurrentInstance()
const loading = ref(true)
const userList = ref([])

const podList = ref([])
const leftRef = ref()
const rightRef = ref()
const rightList = ref([])
const leftList = ref([])

const queryRef = ref()

const data = reactive({
  form: {},
  queryParams: {
    userName: undefined,
  },
  rules: {
    userName: [
      { required: true, message: '用户名称不能为空', trigger: 'blur' },
    ],
  },
})

const { queryParams, form, rules } = toRefs(data)

function initForm() {
  codeApi.getGroupUsers().then((res) => {
    loading.value = false
    res.data.forEach((element) => {
      element.value = element.id
      element.label = element.trueName
    })
    userList.value = res.data
  })

  codeApi.getEnablePodList().then((res) => {
    res.data.forEach((item) => {
      item.key = item.id
      item.label = item.name
    })
    podList.value = res.data
  })
}

/** 查询用户列表 */
function getList() {
  loading.value = true
  GetSysPodPermissionByUserID(queryParams.value.userName).then((res) => {
    console.log(podList)

    var podIds = res.data.map((row) => row.podId)
    var rightval = podList.value.filter((e) => podIds.includes(e.id))
    var leftval = podList.value.filter((e) => !podIds.includes(e.id))
    console.log('rightval:' + JSON.stringify(rightval))
    console.log('leftval:' + leftval.lenght)

    var left = ref([])
    var right = ref([])
    if (rightval.length > 0) {
      var all = {
        lable: '全部',
        name: '全部',
        id: '-1',
        children: [],
      }
      rightval.forEach((e) => {
        all.children.push({
          label: e.name,
          name: e.name,
          id: e.id,
          children: [],
        })
      })
      right.value.push(all)
    }
    console.log('right' + JSON.stringify(right))
    rightList.value = right

    if (leftval.length > 0) {
      console.log('leftval:' + JSON.stringify(leftval))
      var all = {
        lable: '全部',
        name: '全部',
        id: '-1',
        children: [],
      }
      leftval.forEach((e) => {
        all.children.push({
          label: e.name,
          name: e.name,
          id: e.id,
          children: [],
        })
      })
      left.value.push(all)
    }
    console.log('left' + JSON.stringify(left))
    leftList.value = left

    console.log('left2' + leftList.value)
    loading.value = false
  })
}

/** 搜索按钮操作 */
function handleQuery() {
  if (!queryRef.value) return
  queryRef.value.validate((valid, fields) => {
    if (valid) {
      getList()
    }
  })
}

function handleChange(type) {
  let permIds = []
  switch (type) {
    case 'del': {
      permIds = rightRef.value
        .getCheckedKeys()
        .concat(rightRef.value.getHalfCheckedKeys())
      console.log(permIds, '-----右边保存的permIds')
      if (permIds.length < 1) {
        ElMessage({
          type: 'error',
          message: '未选中数据',
        })
        return
      }

      DelPerm({
        userId: queryParams.value.userName,
        podIds: permIds,
      }).then((response) => {
        proxy.$modal.msgSuccess('操作成功')
        handleQuery()
      })
      break
    }
    case 'add': {
      permIds = leftRef.value
        .getCheckedKeys()
        .concat(leftRef.value.getHalfCheckedKeys())
      console.log(permIds, '-----右边保存的permIds')
      if (permIds.length < 1) {
        ElMessage({
          type: 'error',
          message: '未选中数据',
        })
        return
      }

      AddPerm({
        userId: queryParams.value.userName,
        podIds: permIds,
      }).then((response) => {
        proxy.$modal.msgSuccess('操作成功')
        handleQuery()
      })
      break
    }
  }
}

initForm()
</script>
<style lang="scss" scoped>
:deep(.el-form-item__content) {
  width: 240px !important;
  flex: none;
}
</style>
