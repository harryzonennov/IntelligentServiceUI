<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { ElMessage } from 'element-plus'

const props = defineProps<{
  title: string
  columns: { prop: string; label: string; width?: number }[]
  fetchFn: (client: string) => Promise<any[]>
}>()

const authStore = useAuthStore()
const loading = ref(false)
const tableData = ref<any[]>([])

async function loadData() {
  loading.value = true
  try {
    tableData.value = await props.fetchFn(authStore.client)
  } catch (err: any) {
    ElMessage.error(err?.response?.data?.message || 'Failed to load data')
  } finally {
    loading.value = false
  }
}

onMounted(loadData)
</script>

<template>
  <div class="page-container">
    <div class="page-header">
      <h2>{{ title }}</h2>
      <el-button type="primary" :icon="'Refresh'" @click="loadData">Refresh</el-button>
    </div>
    <el-card>
      <el-table :data="tableData" v-loading="loading" stripe border style="width: 100%">
        <el-table-column
          v-for="col in columns"
          :key="col.prop"
          :prop="col.prop"
          :label="col.label"
          :width="col.width"
          show-overflow-tooltip
        />
      </el-table>
    </el-card>
  </div>
</template>
