<template>
  <PalletList
    controller="TransshipmentPalletWarehouse"
    permission="transshipmentpalletwarehouse"
    page-name="转运仓库打托"
    primary-text="转打托完成"
    return-text="退回打托确认"
    show-primary
    show-un-primary
  />
</template>

<script setup name="WmsTransshipmentPalletWarehouse">
import PalletList from '../pallet/components/PalletList.vue'
</script>
