<script setup lang="ts">
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()
</script>

<template>
  <div class="page-container">
    <div class="page-header">
      <h2>Dashboard</h2>
    </div>
    <el-row :gutter="20">
      <el-col :span="6">
        <el-card shadow="hover">
          <el-statistic title="Logged in as" :value="authStore.user?.userId" />
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <el-statistic title="Client" :value="authStore.user?.client" />
        </el-card>
      </el-col>
    </el-row>
    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="24">
        <el-alert
          title="Application is running"
          type="success"
          description="IntelligentService backend is connected. Navigate using the left sidebar."
          show-icon
          :closable="false"
        />
      </el-col>
    </el-row>
  </div>
</template>
