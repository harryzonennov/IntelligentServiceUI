<script setup lang="ts">
defineProps<{
  span?: number
  label: string
  required?: boolean
}>()
</script>

<template>
  <el-col :span="span ?? 8">
    <el-form-item :label="label" :required="required">
      <slot />
    </el-form-item>
  </el-col>
</template>
