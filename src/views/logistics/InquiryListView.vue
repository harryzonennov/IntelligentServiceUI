<script setup lang="ts">
import DocumentListView from '@/components/common/DocumentListView.vue'
import { inquiryApi } from '@/api/modules'

const columns = [
  { prop: 'id', label: 'Inquiry ID', width: 160 },
  { prop: 'name', label: 'Name' },
  { prop: 'status', label: 'Status', width: 100 },
  { prop: 'client', label: 'Client', width: 80 },
  { prop: 'createdBy', label: 'Created By', width: 120 },
  { prop: 'createdTime', label: 'Created Time', width: 180 },
]
</script>
<template>
  <DocumentListView title="Inquiries" :columns="columns" :fetch-fn="inquiryApi.getAll" />
</template>
