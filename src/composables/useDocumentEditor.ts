import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { ElMessage, ElMessageBox } from 'element-plus'

export const DOC_STATUS = {
  INITIAL: 1,
  SUBMITTED: 2,
  IN_PROCESS: 3,
  APPROVED: 4,
  REJECTED: 5,
  DELIVERY_DONE: 6,
  PROCESS_DONE: 7,
  ARCHIVED: 8,
} as const

export type DocStatus = (typeof DOC_STATUS)[keyof typeof DOC_STATUS]

export const STATUS_TAG_TYPE: Record<number, '' | 'success' | 'warning' | 'info' | 'danger'> = {
  [DOC_STATUS.INITIAL]: 'info',
  [DOC_STATUS.SUBMITTED]: 'warning',
  [DOC_STATUS.IN_PROCESS]: '',
  [DOC_STATUS.APPROVED]: 'success',
  [DOC_STATUS.REJECTED]: 'danger',
  [DOC_STATUS.DELIVERY_DONE]: 'success',
  [DOC_STATUS.PROCESS_DONE]: 'success',
}

export const STATUS_LABEL: Record<number, string> = {
  [DOC_STATUS.INITIAL]: '初始',
  [DOC_STATUS.SUBMITTED]: '已提交',
  [DOC_STATUS.IN_PROCESS]: '处理中',
  [DOC_STATUS.APPROVED]: '已审批',
  [DOC_STATUS.REJECTED]: '已拒绝',
  [DOC_STATUS.DELIVERY_DONE]: '已交货',
  [DOC_STATUS.PROCESS_DONE]: '流程完成',
}

export interface DocumentEditorOptions<T> {
  loadFn: (uuid: string) => Promise<T>
  saveFn: (data: T) => Promise<unknown>
  executeActionFn?: (uuid: string, actionCode: number) => Promise<unknown>
  exitRouteName: string
  getUuidFromContent: (content: T) => string
  getStatusFromContent: (content: T) => number
}

export function useDocumentEditor<T>(
  initialContent: T,
  options: DocumentEditorOptions<T>
) {
  const authStore = useAuthStore()
  const router = useRouter()
  const route = useRoute()

  const content = ref<T>({ ...(initialContent as object) } as T)
  const loading = ref(false)
  const saving = ref(false)
  const isNew = computed(() => route.params['uuid'] === 'new')
  const uuid = computed(() => (isNew.value ? '' : (route.params['uuid'] as string)))

  const status = computed(() => options.getStatusFromContent(content.value as T))
  const isInitial = computed(() => status.value === DOC_STATUS.INITIAL)
  const isSubmitted = computed(() => status.value === DOC_STATUS.SUBMITTED)
  const isApproved = computed(() => status.value === DOC_STATUS.APPROVED)
  const isEditable = computed(() => isNew.value || isInitial.value)

  const client = computed(() => authStore.client)

  async function loadContent() {
    if (isNew.value) return
    loading.value = true
    try {
      const loaded = await options.loadFn(uuid.value)
      if (loaded) {
        content.value = loaded as T
      }
    } catch (e) {
      ElMessage.error('加载失败')
      console.error(e)
    } finally {
      loading.value = false
    }
  }

  async function saveModule() {
    saving.value = true
    try {
      await options.saveFn(content.value as T)
      ElMessage.success('保存成功')
      await loadContent()
    } catch (e) {
      ElMessage.error('保存失败')
      console.error(e)
    } finally {
      saving.value = false
    }
  }

  async function executeAction(actionCode: number, confirmTitle?: string, confirmText?: string) {
    if (!options.executeActionFn) return
    if (confirmTitle || confirmText) {
      await ElMessageBox.confirm(confirmText ?? '确认执行此操作？', confirmTitle ?? '操作确认', {
        type: 'warning',
      })
    }
    loading.value = true
    try {
      await options.executeActionFn(
        options.getUuidFromContent(content.value as T),
        actionCode,
      )
      ElMessage.success('操作成功')
      await loadContent()
    } catch (e) {
      ElMessage.error('操作失败')
      console.error(e)
    } finally {
      loading.value = false
    }
  }

  function exitModule() {
    router.push({ name: options.exitRouteName })
  }

  onMounted(() => {
    loadContent()
  })

  return {
    content,
    loading,
    saving,
    isNew,
    uuid,
    status,
    isInitial,
    isSubmitted,
    isApproved,
    isEditable,
    client,
    loadContent,
    refreshContent: loadContent,
    saveModule,
    executeAction,
    exitModule,
  }
}
