import { nextTick } from 'vue'

/**
 * 聚焦表格某一行某一列的输入框
 * @param {Ref} tableRef - el-table 的 ref
 * @param {number} rowIndex - 行索引
 * @param {string} columnProp - 列 prop
 */
export function focusTableColumn(tableRef, rowIndex, columnProp) {
  if (!tableRef?.value) return

  nextTick(() => {
    const tableEl = tableRef.value.$el
    const bodyWrapper = tableEl.querySelector('.el-table__body-wrapper')
    if (!bodyWrapper) return

    const rows = bodyWrapper.querySelectorAll('.el-table__row')
    const tr = rows[rowIndex]
    if (!tr) return

    // ✅ 优先找带 prop 的 cell
    const cells = tr.querySelectorAll('.el-table__cell')
    let targetCell = null

    for (const cell of cells) {
      if (cell.querySelector(`[data-prop="${columnProp}"]`)) {
        targetCell = cell
        break
      }
    }

    // ✅ 兜底：直接找 input
    const input =
      targetCell?.querySelector('input') ||
      tr.querySelector('.el-input-number input')

    input?.focus()
    input?.select?.()
  })
}