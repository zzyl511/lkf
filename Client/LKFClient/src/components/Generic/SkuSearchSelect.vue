<template>
  <CommonSearchSelect
    v-bind="props"
    placeholder="搜索SKU"
    value-key="sku"
    display-key="sku"
  @select="(row,context) => emit('select', row, context)"
  @filter="(query,context) => emit('filter', query, context)"
  @pagination-change="(pageData,context) => emit('pagination-change', pageData, context)"
  >
    <template #col-unitPrice="{ row }">
      ¥{{ row.unitPrice.toFixed(2) }}
    </template>
  </CommonSearchSelect>
</template>
<script setup>
const emit = defineEmits([
  'select',
  'filter',
  'pagination-change'
])
const props = defineProps({
   rawProps: Object
})
watch(
  () => props,
  (newProps, oldProps) => {
    console.log('[CommonSearchSelect] props 变化：')
    console.log('旧值：', toRaw(oldProps))
    console.log('新值：', toRaw(newProps))
  },
  {
    deep: true,   // 深度监听
    flush: 'post' // 在 DOM 更新后执行
  }
)

</script>