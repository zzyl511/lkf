import auth from '@/plugins/auth'
import router, { constantRoutes, dynamicRoutes } from '@/router'
import { getRouters } from '@/api/menu'
import Layout from '@/layout/index'
import ParentView from '@/components/ParentView'
import InnerLink from '@/layout/components/InnerLink'
import { defineStore } from 'pinia'


// 匹配views里面所有的.vue文件
const modules = import.meta.glob('./../../views/**/*.vue')

const usePermissionStore = defineStore(
  'permission',
  {
    state: () => ({
      routes: [],
      addRoutes: [],
      defaultRoutes: [],
      topbarRouters: [],
      sidebarRouters: []
    }),
    getters: {
      getRoutes: (state) => state.routes,
    },
    actions: {
        // 获取当前活动路由路径
      getActiveRoutePath() {
        // 这里可以根据你的路由实现来获取当前路径
        return window.location.hash.replace('#', '') || window.location.pathname
      },
      setRoutes(routes) {
        this.addRoutes = routes
        this.routes = constantRoutes.concat(routes)
      },
      setDefaultRoutes(routes) {
        this.defaultRoutes = constantRoutes.concat(routes)
      },
      setTopbarRoutes(routes) {
        this.topbarRouters = routes
      },
      setSidebarRouters(routes) {
        let currentSystem = localStorage.getItem('currentSystem')
        let array =[];
        let routersJson=localStorage.getItem('routers');
        if(routersJson!=null&&routersJson!=''){  
          array = JSON.parse(routersJson)
          array.forEach((item)=>{
            if(item.name == currentSystem){
              this.sidebarRouters = item.children
            }
          })
        }
        // this.sidebarRouters = routes
      },
      generateRoutes(roles) {
        return new Promise(resolve => {
          // 向后端请求路由数据
          // getRouters().then(res => {
            console.log('routers',localStorage.getItem('routers'));
          let routersJson=localStorage.getItem('routers');
          let array = [];
          if(routersJson!=null&&routersJson!=''){
            array = JSON.parse(localStorage.getItem('routers'))
          }
          let routersArr = []
          let routersArrStart = []
          array.forEach((item,index) =>{
            item.children.forEach(ite => {
              routersArr.push(ite)
            })
          })
          if(array.length>0){
            array[0].children.forEach(item=>{
              routersArrStart.push(item)
            })
          }
          const res = {
            data:routersArr
          }
          console.log(routersArr,routersArrStart,'----全部路由和开始路由')
          const sdata = JSON.parse(JSON.stringify(routersArrStart))
          const rdata = JSON.parse(JSON.stringify(res.data))
          const defaultData = JSON.parse(JSON.stringify(res.data))
          const sidebarRoutes = filterAsyncRouter(sdata)
          const rewriteRoutes = filterAsyncRouter(rdata, false, true)
          const defaultRoutes = filterAsyncRouter(defaultData)
          const asyncRoutes = filterDynamicRoutes(dynamicRoutes)
          asyncRoutes.forEach(route => { router.addRoute(route) })
          this.setRoutes(rewriteRoutes)
          this.setSidebarRouters(constantRoutes.concat(sidebarRoutes))
          this.setDefaultRoutes(sidebarRoutes)
          this.setTopbarRoutes(defaultRoutes)
          resolve(rewriteRoutes)
          // })
        })
      },
          // 获取第一个有效路由路径
      getFirstValidRoute(routes) {
        const findFirstPath = (routeList) => {
          for (const route of routeList) {
            if (route.children && route.children.length > 0) {
              const childPath = findFirstPath(route.children)
              if (childPath) return childPath
            } else if (route.path && route.path !== '1') {
              return route.path
            }
          }
          return null
        }
        return findFirstPath(routes)
      },
       // 添加路由过滤方法
      filterAsyncRoutes(routes) {
        const res = []
        routes.forEach(route => {
          const tmp = { ...route }
          if (tmp.children) {
            tmp.children = this.filterAsyncRoutes(tmp.children)
          }
          res.push(tmp)
        })
        
        return res
      },
    }
  })

// 遍历后台传来的路由字符串，转换为组件对象
function filterAsyncRouter(asyncRouterMap, lastRouter = false, type = false) {
  return asyncRouterMap.filter(route => {
    if (type && route.children) {
      route.children = filterChildren(route.children)
    }
    if (route.component) {
      // Layout ParentView 组件特殊处理
      if (route.component === 'Layout') {
        route.component = Layout
      } else if (route.component === 'ParentView') {
        route.component = ParentView
      } else if (route.component === 'InnerLink') {
        route.component = InnerLink
      } else {
        route.component = loadView(route.component)
      }
    }
    if (route.children != null && route.children && route.children.length) {
      route.children = filterAsyncRouter(route.children, route, type)
    } else {
      delete route['children']
      delete route['redirect']
    }
    return true
  })
}

function filterChildren(childrenMap, lastRouter = false) {
  var children = []
  childrenMap.forEach(el => {
    el.path = lastRouter ? lastRouter.path + '/' + el.path : el.path
    if (el.children && el.children.length && el.component === 'ParentView') {
      children = children.concat(filterChildren(el.children, el))
    } else {
      children.push(el)
    }
  })
  return children
}

// 动态路由遍历，验证是否具备权限
export function filterDynamicRoutes(routes) {
  const res = []
  routes.forEach(route => {
    if (route.permissions) {
      if (auth.hasPermiOr(route.permissions)) {
        res.push(route)
      }
    } else if (route.roles) {
      if (auth.hasRoleOr(route.roles)) {
        res.push(route)
      }
    }
  })
  return res
}

export const loadView = (view) => {
  let res
  for (const path in modules) {
    const dir = path.split('views/')[1].split('.vue')[0]
    if (dir === view) {
      res = () => modules[path]()
    }
  }
  return res
}

export default usePermissionStore
