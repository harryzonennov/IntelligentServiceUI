<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useDocumentList } from '@/composables/useDocumentList'
import { purchaseContractApi } from '@/api/modules'
import { STATUS_TAG_TYPE, STATUS_LABEL } from '@/composables/useDocumentEditor'

const { t } = useI18n()

interface PurchaseContract {
  uuid: string
  id: string
  name: string
  status: number
  priorityCode: number
  signDate: string
  requireExecutionDate: string
  currencyCode: string
  grossPrice: number
  grossPriceDisplay: number
  contractDetails: string
  note: string
  createdByName?: string
  lastUpdateBy?: string
}

const { list, loading, newModule, openEditor } = useDocumentList<PurchaseContract>({
  fetchFn: (client) => purchaseContractApi.getAll(client) as Promise<PurchaseContract[]>,
  editRouteName: 'PurchaseContractEditor',
})

// Search fields
const searchId = ref('')
const searchName = ref('')
const searchStatus = ref<number | ''>('')
const searchSignDateLow = ref('')
const searchSignDateHigh = ref('')

const statusOptions = Object.entries(STATUS_LABEL)
  .map(([v, label]) => ({ value: Number(v), label }))

const filteredList = ref<PurchaseContract[]>([])
const isFiltered = ref(false)

function doSearch() {
  isFiltered.value = true
  filteredList.value = list.value.filter((row) => {
    if (searchId.value && !row.id?.toLowerCase().includes(searchId.value.toLowerCase())) return false
    if (searchName.value && !row.name?.toLowerCase().includes(searchName.value.toLowerCase())) return false
    if (searchStatus.value !== '' && row.status !== searchStatus.value) return false
    if (searchSignDateLow.value && row.signDate < searchSignDateLow.value) return false
    if (searchSignDateHigh.value && row.signDate > searchSignDateHigh.value) return false
    return true
  })
}

function resetSearch() {
  searchId.value = ''
  searchName.value = ''
  searchStatus.value = ''
  searchSignDateLow.value = ''
  searchSignDateHigh.value = ''
  isFiltered.value = false
}

const displayList = () => isFiltered.value ? filteredList.value : list.value

const PRIORITY_LABEL: Record<number, string> = { 1: '高', 2: '中', 3: '低' }
</script>

<template>
  <div class="page-container">
    <!-- Header -->
    <div class="page-header">
      <h2>{{ t('purchaseContract.modelTitle') }}</h2>
      <el-dropdown>
        <el-button type="primary">
          <el-icon><Plus /></el-icon>
          新增
          <el-icon class="el-icon--right"><ArrowDown /></el-icon>
        </el-button>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item @click="newModule">新建采购合同</el-dropdown-item>
            <el-dropdown-item disabled>{{ t('purchaseContract.newFromInquiry') }}</el-dropdown-item>
            <el-dropdown-item disabled>{{ t('purchaseContract.newFromRequest') }}</el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>

    <!-- Search panel -->
    <el-card shadow="never" class="search-card">
      <el-form inline label-position="top" class="search-form">
        <el-form-item :label="t('purchaseContract.id')">
          <el-input v-model="searchId" clearable placeholder="合同编号" style="width: 160px" />
        </el-form-item>
        <el-form-item :label="t('purchaseContract.name')">
          <el-input v-model="searchName" clearable placeholder="合同名称" style="width: 180px" />
        </el-form-item>
        <el-form-item :label="t('purchaseContract.status')">
          <el-select v-model="searchStatus" clearable placeholder="全部" style="width: 130px">
            <el-option v-for="opt in statusOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
          </el-select>
        </el-form-item>
        <el-form-item :label="t('purchaseContract.signDate')">
          <el-date-picker v-model="searchSignDateLow" type="date" placeholder="开始" value-format="YYYY-MM-DD" style="width: 130px" />
          <span style="margin: 0 4px">-</span>
          <el-date-picker v-model="searchSignDateHigh" type="date" placeholder="结束" value-format="YYYY-MM-DD" style="width: 130px" />
        </el-form-item>
        <el-form-item label=" " style="padding-top: 2px">
          <el-button type="primary" @click="doSearch"><el-icon><Search /></el-icon> 搜索</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- Table -->
    <el-card shadow="never" style="margin-top: 12px">
      <el-table :data="displayList()" v-loading="loading" stripe style="width: 100%">
        <el-table-column prop="id" :label="t('purchaseContract.id')" min-width="180" show-overflow-tooltip>
          <template #default="{ row }">
            <el-link type="primary" @click="openEditor(row.uuid)">{{ row.id }}</el-link>
          </template>
        </el-table-column>
        <el-table-column prop="name" :label="t('purchaseContract.name')" min-width="180" show-overflow-tooltip />
        <el-table-column :label="t('purchaseContract.status')" width="110">
          <template #default="{ row }">
            <el-tag :type="STATUS_TAG_TYPE[row.status]" size="small">
              {{ STATUS_LABEL[row.status] ?? row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column :label="t('purchaseContract.priorityCode')" width="90">
          <template #default="{ row }">{{ PRIORITY_LABEL[row.priorityCode] ?? row.priorityCode }}</template>
        </el-table-column>
        <el-table-column prop="signDate" :label="t('purchaseContract.signDate')" width="120" />
        <el-table-column prop="currencyCode" :label="t('purchaseContract.currencyCode')" width="80" />
        <el-table-column prop="lastUpdateBy" label="更新人" width="110" show-overflow-tooltip />
        <el-table-column label="操作" width="80" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openEditor(row.uuid)">编辑</el-button>
          </template>
        </el-table-column>
      </el-table>
      <div style="margin-top: 8px; color: #909399; font-size: 13px">
        共 {{ displayList().length }} 条记录
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.page-container { padding: 16px; }
.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}
.page-header h2 { margin: 0; font-size: 18px; }
.search-card { margin-bottom: 0; }
.search-form { display: flex; flex-wrap: wrap; gap: 0 8px; }
</style>
