<template>
  <TransshipmentList
    controller="TransshipmentFinish"
    permission="transshipmentfinish"
    sheet-name="已转运"
  />
</template>

<script setup name="WmsTransshipmentFinish">
import TransshipmentList from '../components/TransshipmentList.vue'
</script>
