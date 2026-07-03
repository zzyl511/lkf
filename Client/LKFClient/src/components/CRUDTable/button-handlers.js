// handlers/button-handlers.js
import { ElMessage, ElMessageBox } from 'element-plus'
import { ErrorHandler } from './table-utils.js'

export class ButtonHandler {
  constructor() {
    this.errorHandler = ErrorHandler.getInstance()
  }
  
  async execute(handlerConfig, context) {
    try {
      // 前置验证
      if (handlerConfig.before) {
        const shouldContinue = await handlerConfig.before(context)
        if (shouldContinue === false) {
          return
        }
      }
      
      // 确认提示
      if (handlerConfig.confirm) {
        try {
          await ElMessageBox.confirm(
            handlerConfig.confirm.message || '确认执行此操作？',
            handlerConfig.confirm.title || '确认',
            {
              confirmButtonText: '确定',
              cancelButtonText: '取消',
              type: 'warning',
            }
          )
        } catch {
          return // 用户取消
        }
      }
      
      // 根据类型执行处理逻辑
      let result
      switch (handlerConfig.type) {
        case 'event':
          if (!context.emit) {
           throw new Error('event handler 需要 context.emit')
           }
           context.emit(handlerConfig.event, handlerConfig.payload || {})
           break
        case 'preset':
          result = await this.executePresetHandler(handlerConfig, context)
          break
        case 'api':
          result = await this.executeApiHandler(handlerConfig, context)
          break
        case 'function':
          result = await this.executeFunctionHandler(handlerConfig, context)
          break
        case 'dialog':
          result = await this.executeDialogHandler(handlerConfig, context)
          break
        case 'component':
          result = await this.executeComponentHandler(handlerConfig, context)
          break
        case 'custom':
          result = await this.executeCustomHandler(handlerConfig, context)
          break
        default:
          throw new Error(`未知的处理器类型: ${handlerConfig.type}`)
      }
      
      // 后置处理
      if (handlerConfig.after) {
        await handlerConfig.after(context)
      }
      
      // 成功回调
      if (handlerConfig.onSuccess) {
        await handlerConfig.onSuccess(result, context)
      }
      
      return result
    } catch (error) {
      // 错误处理
      if (handlerConfig.onError) {
        await handlerConfig.onError(error, context)
      } else {
        this.errorHandler.handleError(error, { action: handlerConfig.type })
      }
      throw error
    }
  }
  
  async executePresetHandler(config, context) {
    if (!config.name) {
      throw new Error('预定义处理器需要指定 name')
    }
    
    const presetHandler = context.config.handlers?.[config.name]
    if (!presetHandler || typeof presetHandler !== 'function') {
      throw new Error(`未找到预定义处理器: ${config.name}`)
    }
    
    return await presetHandler(context, config.params || {})
  }
  
  async executeApiHandler(config, context) {
    if (!config.api) {
      throw new Error('API处理器需要指定 api 配置')
    }
    
    let apiFunction
    if (typeof config.api === 'function') {
      apiFunction = config.api
    } else if (typeof config.api === 'string') {
      const api = context.config.api?.[config.api]
      if (!api || typeof api !== 'function') {
        throw new Error(`未找到API函数: ${config.api}`)
      }
      apiFunction = api
    } else {
      throw new Error('无效的 api 配置')
    }
    
    const params = config.params ? 
      (typeof config.params === 'function' ? config.params(context) : config.params) :
      {}
    
    return await apiFunction(params)
  }
  
  async executeFunctionHandler(config, context) {
   return await config.handler(context)
//    return await config.params(context)
  }
  
  async executeDialogHandler(config, context) {
    const { 
    mode = 'add', 
    defaultValues = {}, 
    data = {},
  } = config
    // 对话框处理器逻辑
     // 准备表单数据
  let formData = {}
   // 处理 defaultValues
  if (typeof defaultValues === 'function') {
    formData = await defaultValues(context)
  } else if (typeof defaultValues === 'object') {
    formData = { ...defaultValues }
  }
  
  // 如果是编辑/详情模式，合并当前行数据
  if (mode === 'edit' || mode === 'detail') {
    if (!context.row) {
      ElMessage.warning('请先选择一条数据')
      return false
    }
    formData = { ...context.row, ...formData }
  }
   // 处理额外的 data
  if (typeof data === 'function') {
    const result = await data(context)
    formData = { ...formData, ...result }
  } else if (typeof data === 'object') {
    formData = { ...formData, ...data }
  }
  
  console.log('打开对话框，模式:', mode, '数据:', formData)

  // 如果有 openDialog 方法，直接调用
  if (context.openDialog && typeof context.openDialog === 'function') {
    await context.openDialog(mode, formData)
  } else {
    // 触发事件
    context.emit('open-dialog', { 
      mode, 
      data: formData,
      config: context.config
    })
  }
  }
  
  async executeComponentHandler(config, context) {
     const { 
    component,  mode = 'dialog',
    props = {}, 
    events = {}, 
    onSuccess,
    onError,
    options = {}
  } = config
    // 组件处理器逻辑
    if (!config.component) {
      throw new Error('组件处理器需要指定 component')
    }
    
    try {
    console.log('执行 component 处理器，组件:', component)
    
    // 动态导入组件
    let componentInstance
    if (typeof component === 'function') {
      // 组件是动态导入函数
      const componentModule = await component()
      componentInstance = componentModule.default || componentModule
    } else if (typeof component === 'string') {
      // 组件是字符串路径
      try {
        // 尝试从常见路径加载
        const componentModule = await import(`@/components/${component}.vue`)
        componentInstance = componentModule.default || componentModule
      } catch (error) {
        console.error('加载组件失败，尝试其他路径:', error)
        try {
          const componentModule = await import(`./components/${component}.vue`)
          componentInstance = componentModule.default || componentModule
        } catch (err) {
          throw new Error(`加载组件失败: ${component}`)
        }
      }
    } else {
      // 组件已经是组件对象
      componentInstance = component
    }
    
    console.log('组件实例:', componentInstance)
    
    
    // 处理 props
    let processedProps = {}


    if (typeof props === 'function') {
      processedProps = await props(context)
    } else if (typeof props === 'object') {
      // 处理普通对象形式的 props
       Object.keys(props).forEach(key => {
        if (typeof props[key] === 'function') {
          try {
            processedProps[key] = props[key](context)
          } catch (error) {
            console.error(`处理 prop ${key} 的函数执行失败:`, error)
            processedProps[key] = props[key]
          }
        } else {
          processedProps[key] = props[key]
        }
      })
    }
    console.log('处理后的 processedProps:', processedProps)
    if (processedProps == null) {
    console.log('props 为空，使用默认值')
    processedProps= { formData: context.row }
  }


    
     // 调用 CRUDTable 的 openComponentDialog 方法
    if (context.openComponentDialog) {    
    // 打开组件弹窗
    context.openComponentDialog({
      component: componentInstance,
      props: {
            show: true,
//            rowId: detailId,  // 传递 ID
//            rowData: data,    // 传递完整数据
        ...processedProps,
        visible: true
      },
       config: {       // ✅ 传递额外配置
          onSuccess,
          onError
        },
      events: events
    })
  }
  else {
      throw new Error('无法打开组件弹窗：缺少 openComponentDialog 方法')
    }
  }
   catch (error) {
    console.error('执行 component 处理器失败:', error)
    
    // 错误处理
    if (onError) {
      await onError(error, context)
    } else {
      this.errorHandler.handleError(error, { action: 'component' })
    }
    throw error
  }
  }
  
  async executeCustomHandler(config, context) {
    if (!config.params) {
      throw new Error('自定义处理器需要提供参数')
    }
    
    if (config.params.method && typeof context[config.params.method] === 'function') {
      return await context[config.params.method](context)
    } else if (config.params.event) {
      return context.emit(config.params.event, { btn: context.btn, context })
    } else {
      throw new Error('自定义处理器需要指定 method 或 event')
    }
  }
}