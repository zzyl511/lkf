import router from '@/router'
import {ElMessage, ElMessageBox,} from 'element-plus'
import { login, logout, getInfo } from '@/api/login'
import { getToken, setToken, removeToken } from '@/utils/auth'
import { isHttp, isEmpty } from "@/utils/validate"
import defAva from '@/assets/images/profile.jpg'
import { defineStore } from 'pinia'

const useUserStore = defineStore(
  'user',
  {
    state: () => ({
      token: getToken(),
      id: '',
      name: '',
      nickName: '',
      avatar: '',
      roles: [],
      permissions: []
    }),
    actions: {
      // 登录
      login(userInfo) {
        const username = userInfo.username.trim()
        const password = userInfo.password
        const code = userInfo.code
        const uuid = userInfo.uuid
        return new Promise((resolve, reject) => {
          login(username, password, code, uuid).then(res => {
            if(res.status!="error"){
              setToken(res.data.accessToken)
              this.token = res.data.accessToken
              resolve()
            }else{
              ElMessage.error(res.msg)
              reject(res);
            }
          }).catch(error => {
            reject(error)
          })
        })
      },
      // 获取用户信息
      getInfo() {
        return new Promise((resolve, reject) => {
          getInfo().then(res => {
          //  debugger;
            localStorage.setItem('routers',[])
            const user = res.data.info
            let avatar = user.avatar || ""
            if (!isHttp(avatar)) {
              avatar = (isEmpty(avatar)) ? defAva : import.meta.env.VITE_APP_BASE_API + avatar
            }
            let btns = res.data.btns;
            let permisssionArr2 = [];//按钮权限
            for(let i=0;i < btns.length;i++){
              permisssionArr2.push(btns[i].route+":"+btns[i].keyCode);
            }

            if (res.data.roles && res.data.roles.length > 0) { // 验证返回的roles是否是一个非空数组
              this.roles = res.data.roles
              let permissionsArr = res.data.perms;
              let routes=[];
              this.permissions = JSON.parse(JSON.stringify(permisssionArr2));

              for(let i=0;i<permissionsArr.length;i++){
                let route={};
                route.permissionId=permissionsArr[i].permissionId;
                route.parentId=permissionsArr[i].parentId;
                route.name=permissionsArr[i].name;
                route.path=permissionsArr[i].route;
                route.hidden=false;

                if(permissionsArr[i].url==""||permissionsArr[i].url==null){
                  route.component="Layout";
                  route.redirect="noRedirect";
                }else{
                  route.component=permissionsArr[i].pathName;
                }
                route.meta= {
                  "title": permissionsArr[i].name,
                  "icon": permissionsArr[i].englishName,
                  "noCache": false,
                  "link": null
                }
                routes.push(route);
              }
              console.log("routes",routes)
              buildTree(routes,0, {
                idKey: 'permissionId',
                parentIdKey: 'parentId',
                childrenKey: 'children'
              })
            } else {
              this.roles = ['ROLE_DEFAULT']
            }
            this.id = user.id
            this.name = user.userName
            this.nickName = user.nickName || ''
            this.avatar = avatar
            /* 初始密码提示 */
            if(res.data.isDefaultModifyPwd) {
              ElMessageBox.confirm('您的密码还是初始密码，请修改密码！',  '安全提示', {  confirmButtonText: '确定',  cancelButtonText: '取消',  type: 'warning' }).then(() => {
                router.push({ name: 'Profile', params: { activeTab: 'resetPwd' } })
              }).catch(() => {})
            }
            /* 过期密码提示 */
            if(!res.data.isDefaultModifyPwd && res.data.isPasswordExpired) {
              ElMessageBox.confirm('您的密码已过期，请尽快修改密码！',  '安全提示', {  confirmButtonText: '确定',  cancelButtonText: '取消',  type: 'warning' }).then(() => {
                router.push({ name: 'Profile', params: { activeTab: 'resetPwd' } })
              }).catch(() => {})
            }
            resolve(res)
          }).catch(error => {
            reject(error)
          })
        })
      },
      // 退出系统
      logOut() {
        return new Promise((resolve, reject) => {
          logout(this.token).then(() => {
            this.token = ''
            this.roles = []
            this.permissions = []
            localStorage.clear();
            removeToken()
            resolve()
          }).catch(error => {
            reject(error)
          })
        })
      }
    }
  })

export default useUserStore
export function buildTree(data, rootParentId = null, options = {}) {
  // 配置默认值
  const {
    idKey = 'id',
    parentIdKey = 'parentId',
    childrenKey = 'children'
  } = options;
//debugger;
  // 深拷贝原始数据，避免修改原数组
  const cloneData = JSON.parse(JSON.stringify(data));

  // 构建 id 到节点的映射表，提高查找效率（O(1) 查找）
  const nodeMap = new Map();
  cloneData.forEach(node => {
    // 初始化子节点数组（避免 undefined）
    node[childrenKey] = node[childrenKey] || [];
    nodeMap.set(node[idKey], node);
  });

  // 收集根节点并递归关联子节点
  const tree = [];
  cloneData.forEach(node => {
    const parentId = node[parentIdKey];
    // 找到当前节点的父节点
    const parentNode = nodeMap.get(parentId);

    if (parentNode) {
      // 子节点添加到父节点的 children 中
      parentNode[childrenKey].push(node);
    } else if (parentId === rootParentId) {
      // 没有父节点且 parentId 匹配根节点标识，加入根节点集合
      tree.push(node);
    }
  });
  console.log('tree',tree);
  localStorage.setItem('routers',JSON.stringify(tree))
  if(!localStorage.getItem('currentSystem')){
    localStorage.setItem('currentSystem',tree[0].name)
  }
  if(!localStorage.getItem('historyRoutes')){
    let historyRoutes = []
    tree.forEach((item,index) =>{
      if(index == 0){
        historyRoutes.push('/index')
      }else{
        if(item.children&&item.children.length>+0){
          if(item.children[0]&&item.children[0].children&&item.children[0].children.length>0){
           historyRoutes.push((item.children[0].path + '/'+ item.children[0].children[0].path))
          }else{
            historyRoutes.push(item.children[0].path );

          }
        }else{
          historyRoutes.push('/index')
        }
      }
    })
 //   debugger;
    
    localStorage.setItem('historyRoutes',JSON.stringify(historyRoutes))
  }
//  console.log(tree,'-----tree 菜单树')
  return tree;
}
