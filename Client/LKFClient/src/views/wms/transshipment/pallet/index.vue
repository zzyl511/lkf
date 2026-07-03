<template>
  <PalletList
    controller="TransshipmentPallet"
    permission="transshipmentpallet"
    page-name="转运打托录入"
    primary-text="数据确认"
    show-add
    show-edit
    show-delete
    show-primary
  />
</template>

<script setup name="WmsTransshipmentPallet">
import PalletList from './components/PalletList.vue'
</script>
