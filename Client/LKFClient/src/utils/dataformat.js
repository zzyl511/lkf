
const dataformat ={
// 定义格式化时间的辅助函数
formatDateTime(dateTimeStr)  {
  if (!dateTimeStr) return ''
  const date = new Date(dateTimeStr)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  }).replace(/\//g, '-')
},
formatDate(dateTimeStr)  {
  if (!dateTimeStr) return ''
  const date = new Date(dateTimeStr)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).replace(/\//g, '-')
},
//字典翻译
formatdictvalue(value,dict)
{
    if (Array.isArray(dict)) {
      const item = dict.find(item => String(item.value) === String(value))
      if (item) return item.label
    }
},
// 1. 修正 findoption 函数
findoption(opts, val) {
  for (const opt of opts) {
    if (String(opt.value) === String(val)) {
      return opt;
    }
    if (opt.children && opt.children.length > 0) {
      const child = this.findoption(opt.children, val); // 注意 this. 的上下文，取决于函数定义方式
      if (child) { // 关键：只有当子节点中找到时才返回
        return child;
      }
    }
  }
  // 循环结束仍未找到，返回 undefined
  return undefined;
},
 // 选项翻译
 formatoptionvalue(value,options)
{
  if (Array.isArray(options) && options.length > 0) {
const option=this.findoption(options,value);
    //    const option = options.find(opt => String(opt.value) === String(value))
    if (option) return option.label
   }
},
// 格式化字段值
formatFieldValue(value, field) {
  // 空值处理
  if (value === undefined || value === null || value === '') {
    return ''
  }
   
  // 布尔值
  if (typeof value === 'boolean') {
    return value ? '是' : '否'
  }
  
  // 开关
  if (field.component === 'switch') {
    return value ? '开启' : '关闭'
  }
  
  // 日期时间格式化
  if(field.component === 'date'){return this.formatDate(value)}
  if(field.component === 'datetime') { return this.formatDateTime(value)}

  // 日期范围
  if (field.component === 'daterange' && Array.isArray(value) && value.length === 2) {
    return `${value[0]} 至 ${value[1]}`
  }
  
   const options = field.options
    if (Array.isArray(options) && options.length > 0) {
      return this.formatoptionvalue(value,options)
    }


  // 多选
  if (Array.isArray(value)) {
    if (Array.isArray(options) && options.length > 0) {
      return value.map(v => {
        const option = options.find(opt => String(opt.value) === String(v))
        return option ? option.label : v
      }).join(', ')
    }
    return value.join(', ')
  }
  
  // 数字格式化
  if (typeof value === 'number') {
    if (field.formatter) {
      return field.formatter(value)
    }
  }
  return String(value)
},
}
export default dataformat

