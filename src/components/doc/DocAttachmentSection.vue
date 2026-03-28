<script setup lang="ts">
/**
 * Reusable attachment list section for document editors.
 * Display-only — upload functionality is future work.
 * Reusable across all doc editors.
 */
export interface Attachment {
  uuid?: string
  id?: string
  attachmentTitle?: string
  attachmentDescription?: string
  fileType?: string
  createdTime?: string
}

defineProps<{
  attachments: Attachment[]
}>()
</script>

<template>
  <el-card shadow="never">
    <template #header>
      <div style="display:flex; justify-content:space-between; align-items:center">
        <span>合同附件</span>
        <el-button type="primary" size="small" disabled>上传附件</el-button>
      </div>
    </template>
    <el-table :data="attachments" stripe style="width: 100%">
      <el-table-column prop="id" label="编号" width="100" />
      <el-table-column prop="attachmentTitle" label="附件名称" min-width="200" show-overflow-tooltip />
      <el-table-column prop="fileType" label="文件类型" width="120" />
      <el-table-column prop="attachmentDescription" label="说明" min-width="160" show-overflow-tooltip />
      <el-table-column prop="createdTime" label="上传时间" width="160" />
    </el-table>
    <div v-if="!attachments.length" style="padding: 20px; text-align: center; color: #909399">
      暂无附件
    </div>
  </el-card>
</template>
