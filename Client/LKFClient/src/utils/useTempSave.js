// src/utils/tempSave.js
import { ElMessage } from 'element-plus'

/**
 * 生成 localStorage key
 */
const getKey = (name) => `temp_save_${name || 'default'}`

/**
 * ✅ 恢复暂存数据
 */
export async function restoreTemp({
  keyName,
  isAddMode,
  enabled,
  defaultValues = {}
}) {
  if (!enabled || !isAddMode) return null

  const key = getKey(keyName)
  const temp = localStorage.getItem(key)
  if (!temp) return null

  try {
    const tempData = JSON.parse(temp)
    await nextTick()

    ElMessage.info('已恢复上次暂存的数据')
    return {
      ...defaultValues,
      ...tempData
    }
  } catch (e) {
    console.error('[tempSave] restore failed:', e)
    localStorage.removeItem(key)
    return null
  }
}

/**
 * ✅ 保存暂存数据
 */
export function saveTemp({
  keyName,
  formValue,
}) {
 // if (!canSaveTemp) return

  try {
    localStorage.setItem(
      getKey(keyName),
      JSON.stringify(formValue)
    )
    ElMessage.success('已暂存到本地')
  } catch (e) {
    ElMessage.error('暂存失败')
  }
}

/**
 * ✅ 清除暂存数据
 */
export function clearTemp({
  keyName,
//  enabled
}) {
//  if (!enabled) return
  localStorage.removeItem(getKey(keyName))
}