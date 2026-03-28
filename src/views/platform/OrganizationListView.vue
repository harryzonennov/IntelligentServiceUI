<script setup lang="ts">
import DocumentListView from '@/components/common/DocumentListView.vue'
import http from '@/api/http'

const columns = [
  { prop: 'id', label: 'Org ID', width: 160 },
  { prop: 'name', label: 'Name' },
  { prop: 'client', label: 'Client', width: 80 },
  { prop: 'createdBy', label: 'Created By', width: 120 },
  { prop: 'createdTime', label: 'Created Time', width: 180 },
]

function fetchOrgs(client: string) {
  return http.get('/platform/organizations', { params: { client } }).then((r) => r.data.data)
}
</script>
<template>
  <DocumentListView title="Organizations" :columns="columns" :fetch-fn="fetchOrgs" />
</template>
