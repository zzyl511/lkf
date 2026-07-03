 /**
 * v-hasPermi 操作权限处理
 * Copyright (c) 2019 ruoyi
 */
import useUserStore from '@/store/modules/user'

export default {
  beforeMount(el, binding) {
 //   console.log('beforeMount 钩子执行')
  },
   mounted(el, binding) {
 //   console.log('mounted 钩子执行，元素:', el, '权限:', binding.value)
    checkPermission(el, binding)
  },
  beforeUpdate(el, binding) {
 //   console.log('beforeUpdate 钩子执行')
  },
  updated(el, binding) {
 //   console.log('updated 钩子执行')
    checkPermission(el, binding) // 添加 updated 钩子处理动态变化
  }
}
  function checkPermission(el, binding, vnode) {
 //   console.log(el)
 //   console.log(binding)
    const { value } = binding
    const all_permission = "*:*:*"
    const skipPermission = (permissionValue) => {
        // 方式1：值为 false
        if (permissionValue === false) {
            return true
        }
        
        // 方式2：值为 '*'
        if (permissionValue === '*') {
            return true
        }
        
        // 方式3：值为特殊字符串
        if (permissionValue === 'skip' || permissionValue === 'none' || permissionValue === 'all') {
            return true
        }
        
        // 方式4：空数组
        if (Array.isArray(permissionValue) && permissionValue.length === 0) {
            return true
        }
        
        // 方式5：数组中包含特殊标记
        if (Array.isArray(permissionValue) && (
            permissionValue.includes('*') || 
            permissionValue.includes('skip') ||
            permissionValue.includes('all')
        )) {
            return true
        }
        
        return false
    }
    
    // 检查是否需要跳过权限验证
    if (skipPermission(value)) {
        console.log('跳过权限检查，权限值:', value)
        return
    }

    
    const permissions = useUserStore().permissions
    console.log(useUserStore())
    if (value && value instanceof Array && value.length > 0) {
      const permissionFlag = value

      const hasPermissions = permissions.some(permission => {// 全权限通配符
      if (all_permission === permission) {
        return true
      }
      
      // 对当前用户的权限和所需权限都转换为小写进行比较
      const userPermLower = permission.toLowerCase()
      
      // 检查所需权限数组中是否有匹配的
      return permissionFlag.some(requiredPerm => {
        const requiredPermLower = requiredPerm.toLowerCase()
        return userPermLower === requiredPermLower
      })})

      if (!hasPermissions) {
        el.parentNode && el.parentNode.removeChild(el)
      }
    } else {
      throw new Error(`请设置操作权限标签值`)
    }
  }

