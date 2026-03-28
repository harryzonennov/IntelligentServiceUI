<script setup lang="ts">
import DocumentListView from '@/components/common/DocumentListView.vue'
import { salesReturnOrderApi } from '@/api/modules'

const columns = [
  { prop: 'id', label: 'Return Order ID', width: 160 },
  { prop: 'name', label: 'Name' },
  { prop: 'status', label: 'Status', width: 100 },
  { prop: 'client', label: 'Client', width: 80 },
  { prop: 'createdBy', label: 'Created By', width: 120 },
  { prop: 'createdTime', label: 'Created Time', width: 180 },
]
</script>
<template>
  <DocumentListView title="Sales Return Orders" :columns="columns" :fetch-fn="salesReturnOrderApi.getAll" />
</template>
