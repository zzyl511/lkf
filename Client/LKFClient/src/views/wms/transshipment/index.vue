<template>
  <TransshipmentList
    controller="Transshipment"
    permission="transshipment"
    sheet-name="转运单"
    show-add
    show-edit
    show-delete
    show-primary
  />
</template>

<script setup name="WmsTransshipment">
import TransshipmentList from './components/TransshipmentList.vue'
</script>
