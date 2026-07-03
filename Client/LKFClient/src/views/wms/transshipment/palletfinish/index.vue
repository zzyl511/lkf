<template>
  <PalletList
    controller="TransshipmentPalletFinish"
    permission="transshipmentpalletfinish"
    page-name="转运打托完成"
    primary-text="转打托结束"
    return-text="退回仓库打托"
    show-primary
    show-un-primary
  />
</template>

<script setup name="WmsTransshipmentPalletFinish">
import PalletList from '../pallet/components/PalletList.vue'
</script>
