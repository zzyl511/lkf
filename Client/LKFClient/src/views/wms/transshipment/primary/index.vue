<template>
  <TransshipmentList
    controller="TransshipmentPrimary"
    permission="transshipmentprimary"
    sheet-name="转运单已审核"
    show-in
    show-un-primary
  />
</template>

<script setup name="WmsTransshipmentPrimary">
import TransshipmentList from '../components/TransshipmentList.vue'
</script>
