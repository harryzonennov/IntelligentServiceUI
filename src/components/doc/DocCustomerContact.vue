<script setup lang="ts">
/**
 * Reusable "involve party" card for document editors.
 * Displays party info: name, address, contact, telephone, banking.
 * Read-only display — no editing.
 * Reusable across all doc editors (SalesContract, InboundDelivery, etc.)
 */
export interface InvolveParty {
  partyId?: string
  partyName?: string
  telephone?: string
  email?: string
  fax?: string
  taxNumber?: string
  bankAccount?: string
  depositBank?: string
  address?: string
  contactName?: string
  contactId?: string
  contactMobile?: string
}

const props = defineProps<{
  modelValue: InvolveParty | null | undefined
  title: string
}>()
</script>

<template>
  <el-card shadow="never" class="party-card">
    <template #header>
      <span class="party-card__title">{{ title }}</span>
    </template>
    <el-descriptions :column="2" border size="small">
      <el-descriptions-item label="名称">{{ modelValue?.partyName ?? '—' }}</el-descriptions-item>
      <el-descriptions-item label="编号">{{ modelValue?.partyId ?? '—' }}</el-descriptions-item>
      <el-descriptions-item label="联系人">{{ modelValue?.contactName ?? '—' }}</el-descriptions-item>
      <el-descriptions-item label="联系人手机">{{ modelValue?.contactMobile ?? '—' }}</el-descriptions-item>
      <el-descriptions-item label="电话">{{ modelValue?.telephone ?? '—' }}</el-descriptions-item>
      <el-descriptions-item label="税号">{{ modelValue?.taxNumber ?? '—' }}</el-descriptions-item>
      <el-descriptions-item label="银行账号">{{ modelValue?.bankAccount ?? '—' }}</el-descriptions-item>
      <el-descriptions-item label="开户银行">{{ modelValue?.depositBank ?? '—' }}</el-descriptions-item>
      <el-descriptions-item label="地址" :span="2">{{ modelValue?.address ?? '—' }}</el-descriptions-item>
    </el-descriptions>
  </el-card>
</template>

<style scoped>
.party-card { margin-bottom: 12px; }
.party-card__title { font-weight: 600; }
</style>
