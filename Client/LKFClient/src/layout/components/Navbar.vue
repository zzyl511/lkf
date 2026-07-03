<template>
  <div class="navbar">
    <hamburger id="hamburger-container" :is-active="appStore.sidebar.opened" class="hamburger-container" @toggleClick="toggleSideBar" />
    <!-- <breadcrumb v-if="!settingsStore.topNav" id="breadcrumb-container" class="breadcrumb-container" /> -->
    <top-nav v-if="settingsStore.topNav" id="topmenu-container" class="topmenu-container" />

    <div class="right-menu">
      <!-- v-if="appStore.device !== 'mobile'" -->
      <div style="display: flex;">
        <el-menu
          :default-active="activeButton"
          class="el-menu-demo"
          :ellipsis="false"
          mode="horizontal"
          background-color="#545c64"
          text-color="#fff"
          active-text-color="#ffd04b"
          @select="handleClick"
        >
          <el-menu-item v-for="(item,index) in topRouters" :index="item.name">{{ item.name }}</el-menu-item>
        </el-menu>
        <!-- <header-search id="header-search" class="right-menu-item" /> -->

        <!-- <el-tooltip content="源码地址" effect="dark" placement="bottom">
          <ruo-yi-git id="ruoyi-git" class="right-menu-item hover-effect" />
        </el-tooltip>

        <el-tooltip content="文档地址" effect="dark" placement="bottom">
          <ruo-yi-doc id="ruoyi-doc" class="right-menu-item hover-effect" />
        </el-tooltip> -->

        <!-- <screenfull id="screenfull" class="right-menu-item hover-effect" /> -->

        <!-- <el-tooltip content="主题模式" effect="dark" placement="bottom">
          <div class="right-menu-item hover-effect theme-switch-wrapper" @click="toggleTheme">
            <svg-icon v-if="settingsStore.isDark" icon-class="sunny" />
            <svg-icon v-if="!settingsStore.isDark" icon-class="moon" />
          </div>
        </el-tooltip> -->

        <!-- <el-tooltip content="布局大小" effect="dark" placement="bottom">
          <size-select id="size-select" class="right-menu-item hover-effect" />
        </el-tooltip> -->
      </div>

      <el-dropdown @command="handleCommand" class="avatar-container right-menu-item hover-effect" trigger="hover">
        <div class="avatar-wrapper">
          <img :src="userStore.avatar" class="user-avatar" />
          <span class="user-nickname"> {{ userStore.name }} </span>
        </div>
        <template #dropdown>
          <el-dropdown-menu>
            <router-link to="/user/profile">
              <el-dropdown-item>个人中心</el-dropdown-item>
            </router-link>
            <!-- <el-dropdown-item command="setLayout" v-if="settingsStore.showSettings">
                <span>布局设置</span>
              </el-dropdown-item> -->
            <el-dropdown-item divided command="logout">
              <span>退出登录</span>
            </el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ElMessageBox } from 'element-plus'
import Breadcrumb from '@/components/Breadcrumb'
import TopNav from '@/components/TopNav'
import Hamburger from '@/components/Hamburger'
import Screenfull from '@/components/Screenfull'
import SizeSelect from '@/components/SizeSelect'
import HeaderSearch from '@/components/HeaderSearch'
import RuoYiGit from '@/components/RuoYi/Git'
import RuoYiDoc from '@/components/RuoYi/Doc'
import useAppStore from '@/store/modules/app'
import useUserStore from '@/store/modules/user'
import useSettingsStore from '@/store/modules/settings'
import usePermissionStore from '@/store/modules/permission'
import { useRoute,useRouter } from 'vue-router'
import { nextTick,ref,onMounted,computed, watch } from 'vue'
const route = useRoute()
const router = useRouter()
const appStore = useAppStore()
const userStore = useUserStore()
const settingsStore = useSettingsStore()
const permissionStore = usePermissionStore()
const props = defineProps({
  tagsSetCurrentSystem:{
    type:String,
    default:''
  }
})
const hasPermission = ref(true)
// const sidebarRouters = computed(() => permissionStore.sidebarRouters)
const sidebarRouters = ref([])
const topRouters = ref([])
const activeButton = ref('')
const allRouters = ref([])
onMounted(()=>{
  let routersJson=localStorage.getItem('routers');
  if(routersJson!=null&&routersJson!=''){
    allRouters.value = JSON.parse(routersJson)
  }
  topRouters.value = allRouters.value

  console.log("topRouters",topRouters.value);
  // activeButton.value = allRouters.value[0].name
  let currentSystem = localStorage.getItem('currentSystem')
  activeButton.value = currentSystem
})
function toggleSideBar() {
  appStore.toggleSideBar()
}

function handleCommand(command) {
  switch (command) {
    case "setLayout":
      setLayout()
      break
    case "logout":
      logout()
      break
    default:
      break
  }
}
watch(() => props.tagsSetCurrentSystem, (newVal) => {
  console.log(newVal,'-----navbar是否接收到tags切换')
  localStorage.setItem('currentSystem',newVal)
  activeButton.value = newVal
  allRouters.value.forEach((item,index)=>{
    if(newVal == item.name){
      permissionStore.setSidebarRouters(allRouters.value[index].children)
    }
  })
})
function handleClick(tab) {
  if (activeButton.value === tab) return
  activeButton.value = tab
  localStorage.setItem('currentSystem',tab)
  permissionStore.setSidebarRouters([])
  allRouters.value.forEach((item,index)=>{
    if(tab == item.name){
      permissionStore.setSidebarRouters(allRouters.value[index].children)
    }
  })
  const historyRoutes = JSON.parse(localStorage.getItem('historyRoutes'))==null?[]:JSON.parse(localStorage.getItem('historyRoutes'));
  console.log(historyRoutes,'----点击头部时查看historyRoutes历史路由')
  nextTick(()=>{
    allRouters.value.forEach((item,index) => {
    
      if(item.name == tab){
        if(historyRoutes!=null&&historyRoutes[index]!=null){
         router.push(historyRoutes[index])
        }
      //  
      }
    })
    // if (tab == allRouters.value[0].name) {
    //   // 跳转到首页，这里可以记录上次的首页路由
    //   router.push(fromPage)
    // } else {
    //   router.push('/excel/exportExcel')
    // }
  })

}

function logout() {
  ElMessageBox.confirm('确定注销并退出系统吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    userStore.logOut().then(() => {
      location.href = '/index'
    })
  }).catch(() => { })
}

const emits = defineEmits(['setLayout'])
function setLayout() {
  emits('setLayout')
}
function toggleTheme() {
  settingsStore.toggleTheme()
}
</script>

<style lang='scss' scoped>
.navbar {
  height: 50px;
  overflow: hidden;
  position: relative;
  // background: var(--navbar-bg);
  background-color: #545C64;
  box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);

  .hamburger-container {
    line-height: 46px;
    height: 100%;
    float: left;
    cursor: pointer;
    color: #fff;
    transition: background 0.3s;
    -webkit-tap-highlight-color: transparent;

    &:hover {
      background: rgba(0, 0, 0, 0.025);
    }
  }

  .breadcrumb-container {
    float: left;
  }

  .topmenu-container {
    position: absolute;
    left: 50px;
    // background-color: #545C64;
  }

  .errLog-container {
    display: inline-block;
    vertical-align: top;
  }

  .right-menu {
    float: right;
    height: 100%;
    line-height: 50px;
    display: flex;
    background-color: #545C64;
    color: #fff;
    &:focus {
      outline: none;
    }

    .right-menu-item {
      display: inline-block;
      padding: 0 8px;
      height: 100%;
      font-size: 18px;
      color: #5a5e66;
      vertical-align: text-bottom;

      &.hover-effect {
        cursor: pointer;
        transition: background 0.3s;

        &:hover {
          background: rgba(0, 0, 0, 0.025);
        }
      }

      &.theme-switch-wrapper {
        display: flex;
        align-items: center;

        svg {
          transition: transform 0.3s;

          &:hover {
            transform: scale(1.15);
          }
        }
      }
    }

    .avatar-container {
      margin-right: 0px;
      padding-right: 0px;

      .avatar-wrapper {
        margin-top: 10px;
        right: 8px;
        position: relative;
        padding: 0 20px;

        .user-avatar {
          cursor: pointer;
          width: 30px;
          height: 30px;
          margin-right: 8px;
          border-radius: 50%;
        }

        .user-nickname{
          position: relative;
          left: 0px;
          bottom: 10px;
          font-size: 14px;
          font-weight: bold;
          color: #fff;
        }

        i {
          cursor: pointer;
          position: absolute;
          right: -20px;
          top: 25px;
          font-size: 12px;
        }
      }
    }
  }
}
:deep(.el-tabs__item.is-active) {
  color: #5a5e66 !important;
  font-weight: bold;
}
:deep(.el-tabs__item){
  font-weight: bold;
}
:deep(.el-tabs__active-bar) {
  background-color: #5a5e66 !important;
}
:deep(.el-tabs__nav-wrap::after) {
  position: static !important;
}
:deep(.el-tabs__content){
  height: 0;
}
:deep(.el-tabs__header){
  height: 100%;
  margin: 0;
}
:deep(.el-tabs__item){
  padding: 0 10px;
}
.el-menu-demo{
  height: 100%;
}
</style>
