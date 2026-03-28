<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useDocumentEditor, DOC_STATUS, STATUS_TAG_TYPE, STATUS_LABEL } from '@/composables/useDocumentEditor'
import { ACTION_CODE } from '@/composables/useDocumentActions'
import DocCustomerContact from '@/components/doc/DocCustomerContact.vue'
import type { InvolveParty } from '@/components/doc/DocCustomerContact.vue'
import DocAttachmentSection from '@/components/doc/DocAttachmentSection.vue'
import FormColItem from '@/components/common/FormColItem.vue'
import type { Attachment } from '@/components/doc/DocAttachmentSection.vue'
import { purchaseContractApi } from '@/api/modules'

const { t } = useI18n()

// ── Types ──────────────────────────────────────────────────────────────────

interface PurchaseContract {
  uuid: string
  id: string
  name: string
  client: string
  status: number
  priorityCode: number
  signDate: string
  requireExecutionDate: string
  currencyCode: string
  grossPrice: number
  grossPriceDisplay: number
  contractDetails: string
  note: string
}

interface PurchaseContractMaterialItem {
  uuid: string
  id: string
  refMaterialSKUId: string
  refMaterialSKUName: string
  amount: number
  packageStandard: string
  itemStatus: number
  unitPrice: number
  itemPrice: number
  requireShippingTime: string
  note: string
  serialId: string
}

/**
 * Matches legacy PurchaseContractServiceUIModel structure with 6 fields.
 */
interface PurchaseContractContent {
  purchaseContractUIModel: PurchaseContract
  purchaseToOrgUIModel: InvolveParty
  purchaseFromSupplierUIModel: InvolveParty
  serviceUIMeta: Record<string, unknown>
  purchaseContractMaterialItemUIModelList: PurchaseContractMaterialItem[]
  purchaseContractAttachmentUIModelList: Attachment[]
}

// ── Initial state ──────────────────────────────────────────────────────────

const emptyParty: InvolveParty = {}

const initialContent: PurchaseContractContent = {
  purchaseContractUIModel: {
    uuid: '', id: '', name: '', client: '',
    status: DOC_STATUS.INITIAL, priorityCode: 2,
    signDate: '', requireExecutionDate: '', currencyCode: 'CNY',
    grossPrice: 0, grossPriceDisplay: 0,
    contractDetails: '', note: '',
  },
  purchaseToOrgUIModel: { ...emptyParty },
  purchaseFromSupplierUIModel: { ...emptyParty },
  serviceUIMeta: {},
  purchaseContractMaterialItemUIModelList: [],
  purchaseContractAttachmentUIModelList: [],
}

// ── Composable setup ───────────────────────────────────────────────────────

const editor = useDocumentEditor(initialContent, {
  loadFn: (uuid) => purchaseContractApi.getDetail<PurchaseContractContent>(uuid),
  saveFn: (data) => {
    const contract = (data as PurchaseContractContent).purchaseContractUIModel
    return contract.uuid
      ? purchaseContractApi.update(contract.uuid, contract as unknown as Record<string, unknown>)
      : purchaseContractApi.create(contract as unknown as Record<string, unknown>)
  },
  executeActionFn: (uuid, actionCode) => purchaseContractApi.setStatus(uuid, actionCode),
  exitRouteName: 'PurchaseContractList',
  getUuidFromContent: (c) => (c as PurchaseContractContent).purchaseContractUIModel.uuid,
  getStatusFromContent: (c) => (c as PurchaseContractContent).purchaseContractUIModel.status,
})

const { content, loading, saving, isEditable, status, saveModule, executeAction, exitModule } = editor

// ── Derived content refs ───────────────────────────────────────────────────

const contract = computed(() => (content.value as PurchaseContractContent).purchaseContractUIModel)
const purchaseTo = computed(() => (content.value as PurchaseContractContent).purchaseToOrgUIModel)
const purchaseFrom = computed(() => (content.value as PurchaseContractContent).purchaseFromSupplierUIModel)
const materialItems = computed(() => (content.value as PurchaseContractContent).purchaseContractMaterialItemUIModelList ?? [])
const attachments = computed(() => (content.value as PurchaseContractContent).purchaseContractAttachmentUIModelList ?? [])

// ── Workflow button visibility ─────────────────────────────────────────────

const canSubmit        = computed(() => status.value === DOC_STATUS.INITIAL)
const canRevokeSubmit  = computed(() => status.value === DOC_STATUS.SUBMITTED)
const canApprove       = computed(() => status.value === DOC_STATUS.SUBMITTED)
const canRejectApprove = computed(() => status.value === DOC_STATUS.SUBMITTED)
const canCountApprove  = computed(() => status.value === DOC_STATUS.APPROVED)
const canDeliveryDone  = computed(() => status.value === DOC_STATUS.APPROVED)
const canProcessDone   = computed(
  () => status.value === DOC_STATUS.DELIVERY_DONE || status.value === DOC_STATUS.APPROVED
)

// ── UI state ───────────────────────────────────────────────────────────────

const activeTab = ref('basic')

const PRIORITY_OPTIONS = [
  { value: 1, label: '高' },
  { value: 2, label: '中' },
  { value: 3, label: '低' },
]

async function handleAction(code: number, title: string, text: string) {
  await executeAction(code, title, text)
}
</script>

<template>
  <div class="editor-container" v-loading="loading">

    <!-- Toolbar -->
    <div class="editor-toolbar">
      <div class="toolbar-left">
        <el-button @click="exitModule"><el-icon><ArrowLeft /></el-icon> 返回列表</el-button>
        <el-tag :type="STATUS_TAG_TYPE[status]" style="margin-left: 8px">
          {{ STATUS_LABEL[status] ?? '初始' }}
        </el-tag>
        <span v-if="contract.id" style="margin-left: 12px; color: #606266; font-size: 14px">
          {{ contract.id }}
        </span>
      </div>
      <div class="toolbar-right">
        <el-button v-if="isEditable" type="primary" :loading="saving" @click="saveModule">
          <el-icon><Check /></el-icon> 保存
        </el-button>
        <el-button
          v-if="canSubmit"
          @click="handleAction(ACTION_CODE.SUBMIT, '提交合同', '提交后将进入审批流程，确认提交？')">
          提交
        </el-button>
        <el-button
          v-if="canRevokeSubmit"
          @click="handleAction(ACTION_CODE.REVOKE_SUBMIT, '撤回提交', '确认撤回，重新进入编辑状态？')">
          撤回
        </el-button>
        <el-button
          v-if="canApprove"
          type="success"
          @click="handleAction(ACTION_CODE.APPROVE, t('purchaseContract.approveContractWarnTitle'), t('purchaseContract.approveContractWarnText'))">
          {{ t('purchaseContract.approveContract') }}
        </el-button>
        <el-button
          v-if="canRejectApprove"
          type="danger"
          @click="handleAction(ACTION_CODE.REJECT_APPROVE, '拒绝审批', '确认拒绝审批？')">
          拒绝
        </el-button>
        <el-button
          v-if="canCountApprove"
          @click="handleAction(ACTION_CODE.COUNTAPPROVE, t('purchaseContract.countApproveContractWarnTitle'), t('purchaseContract.countApproveContractWarnText'))">
          {{ t('purchaseContract.countApproveContract') }}
        </el-button>
        <el-button
          v-if="canDeliveryDone"
          type="success"
          @click="handleAction(ACTION_CODE.DELIVERY_DONE, t('purchaseContract.deliveryDoneTitle'), '确认交货完成？')">
          {{ t('purchaseContract.deliveryDone') }}
        </el-button>
        <el-button
          v-if="canProcessDone"
          @click="handleAction(ACTION_CODE.PROCESS_DONE, t('purchaseContract.processDoneTitle'), '确认设置流程完成？')">
          {{ t('purchaseContract.processDone') }}
        </el-button>
      </div>
    </div>

    <!-- Tabs -->
    <el-tabs v-model="activeTab" type="border-card" class="editor-tabs">

      <!-- Tab 1: 合同信息 — header + party cards -->
      <el-tab-pane :label="t('purchaseContract.purchaseContractSection')" name="basic">
        <!-- Section 1: Contract header fields -->
        <el-card shadow="never" style="margin-bottom: 12px">
          <el-form :model="contract" label-position="top" :disabled="!isEditable">
            <el-row :gutter="16">
              <FormColItem :label="t('purchaseContract.id')" required>
                <el-input v-model="contract.id" />
              </FormColItem>
              <FormColItem :label="t('purchaseContract.name')">
                <el-input v-model="contract.name" />
              </FormColItem>
              <FormColItem :label="t('purchaseContract.priorityCode')">
                <el-select v-model="contract.priorityCode" style="width: 100%">
                  <el-option v-for="o in PRIORITY_OPTIONS" :key="o.value" :label="o.label" :value="o.value" />
                </el-select>
              </FormColItem>
              <FormColItem :label="t('purchaseContract.signDate')">
                <el-date-picker v-model="contract.signDate" type="date" value-format="YYYY-MM-DD" style="width: 100%" />
              </FormColItem>
              <FormColItem :label="t('purchaseContract.requireExecutionDate')">
                <el-date-picker v-model="contract.requireExecutionDate" type="date" value-format="YYYY-MM-DD" style="width: 100%" />
              </FormColItem>
              <FormColItem :label="t('purchaseContract.currencyCode')">
                <el-input v-model="contract.currencyCode" />
              </FormColItem>
              <FormColItem :span="24" :label="t('purchaseContract.note')">
                <el-input v-model="contract.note" type="textarea" :rows="3" />
              </FormColItem>
            </el-row>
          </el-form>
        </el-card>

        <!-- Section 2: Buying org (甲方) -->
        <DocCustomerContact
          :model-value="purchaseTo"
          :title="t('purchaseContract.purchaseContractASection')"
        />

        <!-- Section 3: Supplier (乙方) -->
        <DocCustomerContact
          :model-value="purchaseFrom"
          :title="t('purchaseContract.purchaseContractBSection')"
        />
      </el-tab-pane>

      <!-- Tab 2: 合同细节 — price fields + attachments -->
      <el-tab-pane :label="t('purchaseContract.purchaseContractDetailsSection')" name="details">
        <el-card shadow="never" style="margin-bottom: 12px">
          <el-form :model="contract" label-position="top">
            <el-row :gutter="16">
              <FormColItem :label="t('purchaseContract.grossPrice')">
                <el-input-number v-model="contract.grossPrice" disabled style="width: 100%" />
              </FormColItem>
              <FormColItem :label="t('purchaseContract.grossPriceDisplay')">
                <el-input-number v-model="contract.grossPriceDisplay" :disabled="!isEditable" style="width: 100%" />
              </FormColItem>
              <FormColItem :span="24" :label="t('purchaseContract.contractDetails')">
                <el-input v-model="contract.contractDetails" type="textarea" :rows="6" :disabled="!isEditable" />
              </FormColItem>
            </el-row>
          </el-form>
        </el-card>

        <DocAttachmentSection :attachments="attachments" />
      </el-tab-pane>

      <!-- Tab 3: 物料项目 -->
      <el-tab-pane name="items">
        <template #label>
          {{ t('purchaseContract.purchaseContractMaterialItemSection') }}
          <el-badge v-if="materialItems.length" :value="materialItems.length" style="margin-left: 4px" />
        </template>
        <el-card shadow="never">
          <template #header>
            <div style="display:flex; justify-content:space-between; align-items:center">
              <span>{{ t('purchaseContract.purchaseContractMaterialItemSection') }}</span>
              <el-button v-if="isEditable" type="primary" size="small" disabled>
                <el-icon><Plus /></el-icon> {{ t('purchaseContract.addPurchaseContractMaterialItem') }}
              </el-button>
            </div>
          </template>

          <el-table :data="materialItems" stripe style="width: 100%">
            <el-table-column prop="id" :label="t('purchaseContract.refItemId')" width="100" />
            <el-table-column prop="refMaterialSKUId" :label="t('purchaseContract.refMaterialSKUId')" min-width="160" show-overflow-tooltip />
            <el-table-column prop="refMaterialSKUName" :label="t('purchaseContract.refMaterialSKUName')" min-width="180" show-overflow-tooltip />
            <el-table-column prop="amount" label="数量" width="80" />
            <el-table-column prop="packageStandard" :label="t('purchaseContract.packageStandard')" min-width="120" show-overflow-tooltip />
            <el-table-column prop="unitPrice" label="单价" width="100" />
            <el-table-column prop="itemPrice" label="项目总价" width="100" />
            <el-table-column :label="t('purchaseContract.status')" width="100">
              <template #default="{ row }">
                <el-tag :type="STATUS_TAG_TYPE[row.itemStatus]" size="small">
                  {{ STATUS_LABEL[row.itemStatus] ?? row.itemStatus }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="requireShippingTime" :label="t('purchaseContract.requireShippingTime')" width="130" />
            <el-table-column label="操作" width="80" fixed="right">
              <template #default>
                <!-- Split button placeholder — requires DocumentItemMultiSelectFactory (future) -->
                <el-button link type="primary" size="small" disabled
                  :title="t('purchaseContract.splitItemButtonTitle')">
                  拆分
                </el-button>
              </template>
            </el-table-column>
          </el-table>

          <div v-if="!materialItems.length" style="padding: 20px; text-align: center; color: #909399">
            暂无物料项目
          </div>
        </el-card>
      </el-tab-pane>

    </el-tabs>
  </div>
</template>

<style scoped>
.editor-container { padding: 16px; }
.editor-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
  padding: 8px 12px;
  background: #fff;
  border-radius: 4px;
  border: 1px solid #e4e7ed;
}
.toolbar-left, .toolbar-right { display: flex; align-items: center; gap: 8px; }
.editor-tabs { min-height: 400px; }
</style>
