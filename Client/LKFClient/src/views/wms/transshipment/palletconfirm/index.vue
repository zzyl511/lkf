<template>
  <PalletList
    controller="TransshipmentPalletConfirm"
    permission="transshipmentpalletconfirm"
    page-name="转运打托确认"
    primary-text="转仓库打托"
    return-text="退回打托录入"
    show-primary
    show-un-primary
  />
</template>

<script setup name="WmsTransshipmentPalletConfirm">
import PalletList from '../pallet/components/PalletList.vue'
</script>
