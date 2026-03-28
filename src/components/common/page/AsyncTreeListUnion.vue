<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { AsyncPageStatic as AsyncPage } from '@/components/common/page/AsyncPage.vue'
import { ServiceUtilityHelper } from '@/utils/ServiceUtilityHelper'
import { ServiceCollectionsHelper } from '@/utils/ServiceCollectionsHelper'
import { ServiceVueUtility } from '@/utils/ServiceVueUtility'
import { ServiceExceptionHelper } from '@/utils/ServiceExceptionHelper'
import { getSectionFieldMetaList } from '@/components/common/page/AsyncSection.vue'

/**
 * AsyncTreeListUnion
 * Manages elements within a page section for the "tree list" content type.
 * Extends AsyncTreeUnion; converted from Vue 2 Options API to Vue 3
 * Composition API.
 *
 * Because Vue 3 Composition API does not support mixins directly, the shared
 * AsyncUnion / AsyncEditUnion / AsyncTreeUnion logic is inlined here.
 *
 * Legacy service globals are stubbed with TODO comments until the
 * corresponding utilities are ported to this project:
 *   AsyncPage, ServiceUtilityHelper, ServiceVueUtility, ServiceCollectionsHelper,
 *   ServiceExceptionHelper, ServiceTreeTemplate, ServiceTreeTemplateList,
 *   genRamdomPostIndex
 */

// ── TODO stubs ────────────────────────────────────────────────────────────────

/** @todo Replace with genRamdomPostIndex() once ported. */
function genRamdomPostIndex(): string {
  return Math.random().toString(36).slice(2, 10)
}

// ── Types (re-exported for parents) ──────────────────────────────────────────

export interface TreeNodeSettings {
  nodeInstId?: string
  refItemName?: string
  editModule?: unknown
  deleteModule?: unknown
  editModuleModal?: unknown
  newModule?: unknown
  newModuleFlag?: unknown
  newModuleModalFlag?: unknown
  editModuleModalFlag?: unknown
  editModuleFlag?: unknown
  deleteModuleFlag?: unknown
  detailedPageUrl?: string
  deleteModuleUrl?: string
  modelTitle?: string
  modelTitleKey?: string
  subNodeSettings?: TreeNodeSettings[]
  [key: string]: unknown
}

export interface TreeContent {
  modelTitle?: string
  modelTitleKey?: string
  serviceUiModel?: unknown
  subNodeSettings?: TreeNodeSettings[]
  searchSettings?: {
    url?: string
    method?: string
    skipCheckError?: unknown
    errorHandle?: unknown
    useRawResponse?: boolean
  }
  [key: string]: unknown
}

export interface SectionMeta {
  sectionId?: string
  titleLabelKey?: string
  titleLabel?: string
  embedProcessButtonMeta?: Record<string, unknown>
  postRefreshContent?: unknown
  postRefresh?: unknown
  treeContent?: TreeContent
  [key: string]: unknown
}

export interface PageMeta {
  parentVue?: unknown
  serviceManager?: unknown
  pageCategory?: string
}

export interface TabMeta {
  tabId?: string
  [key: string]: unknown
}

// ── Props & emits ─────────────────────────────────────────────────────────────

const props = defineProps<{
  parentContent?: object | unknown[]
  parentVue?: object
  pageMeta?: PageMeta
  parentCompensation?: object
  tabMeta?: TabMeta
  sectionMeta?: SectionMeta
  labelObject?: object
  hidden?: boolean | string | ((...args: unknown[]) => boolean)
  refreshEditView?: ((...args: unknown[]) => unknown) | object | string
  errorHandle?: ((...args: unknown[]) => unknown) | object | string
  disabled?: boolean | string | ((...args: unknown[]) => boolean)
  unionClass?: string
  colClass?: string
  labelClass?: string
  inputClass?: string
  expandAreaConfig?: object
  parentMapMeta?: object
  modelValue?: string | number | object
  required?: string
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: unknown): void
}>()

// ── Internal state ────────────────────────────────────────────────────────────

const coreUUID = ref('')
const meta = reactive<Record<string, unknown>>({})
const cache = reactive<{ listContent: unknown[] }>({ listContent: [] })

/**
 * Template ref for the service-tree-template-list child component.
 * @todo Type as ServiceTreeTemplateList instance once ported.
 */
const serviceTreeRef = ref<{ initData: (data: unknown) => void } | null>(null)

// ── Computed ──────────────────────────────────────────────────────────────────

/** Returns the merged field metadata list for this section. */
const comSectionFieldMetaList = computed(() =>
  getSectionFieldMetaList(props.sectionMeta)
)

/**
 * Returns the ref ID for the tree-list component.
 * Overrides AsyncTreeUnion; pattern: 'ref-tree-list-<uuid>'
 */
const comRefTree = computed(() => `ref-tree-list-${coreUUID.value}`)

// ── Lifecycle (created equivalent) ───────────────────────────────────────────

initSubComponents()
initCoreUUID()

// ── Methods ───────────────────────────────────────────────────────────────────

/**
 * Registers sub-components.
 * @todo Replace Vue.component call with a local import of ServiceTreeTemplateList.
 */
function initSubComponentTemplate() {
  // TODO: register AsyncField, AsyncForeField, ServiceTreeTemplateList via local import
}

/** Initialises sub-components; includes ServiceTreeTemplateList registration. */
function initSubComponents() {
  initSubComponentTemplate()
  // TODO: register ServiceTreeTemplateList via local import
}

/** Generates and stores a random UUID for unique ref naming. */
function initCoreUUID() {
  coreUUID.value = genRamdomPostIndex()
}

/** Returns a minimal self-reference object for ServiceVueUtility batch calls. */
function getSelfRef() {
  return { postUpdate, loadMetaData, clearValue, checkValidateSave, checkValidateSubmit }
}

/** Returns the service manager from the parent Vue instance. */
function getServiceManager(): unknown {
  return (props.pageMeta?.parentVue as { getServiceManager?: () => unknown })?.getServiceManager?.()
}

/**
 * [API Hook] Overrides the parent post-update hook. Generates the tree list
 * content after business data is loaded from the backend.
 * @param _oSettings - Settings object (unused in this override).
 */
function postUpdate(_oSettings?: unknown) {
  generateTreeContent()
}

/**
 * [API Hook] Refreshes and loads metadata.
 * @param oSettings - Settings object.
 */
function loadMetaData(oSettings?: unknown) {
  const newSettings = ServiceUtilityHelper.extendObject(oSettings, {
    vm: getSelfRef(),
    methodName: AsyncPage.METHOD.LOAD_META_DATA,
  })
  ServiceVueUtility.batchExecuteSubRefMethod(newSettings)
}

/**
 * [API] Clears the business data.
 * @param oSettings - Settings object.
 */
function clearValue(oSettings?: unknown) {
  const newSettings = ServiceUtilityHelper.extendObject(oSettings, {
    vm: getSelfRef(),
    methodName: AsyncPage.METHOD.CLEAR_VALUE,
  })
  ServiceVueUtility.batchExecuteSubRefMethod(newSettings)
}

/**
 * Returns the treeContent definition from sectionMeta, or undefined.
 * @returns The TreeContent object or undefined.
 */
function getTreeContent(): TreeContent | undefined {
  return props.sectionMeta?.treeContent
}

/**
 * [API hook] Search method for this tree list union.
 * Invoked by the page to trigger a refresh of the tree content.
 */
function searchModule() {
  generateTreeContent()
}

/**
 * Generates tree list content: either fetches it asynchronously via an HTTP
 * request (when searchSettings is configured) or uses the computed item list
 * directly. Calls initProcessTreeNode on the treeContent after populating the
 * list.
 */
function generateTreeContent() {
  const treeContent = props.sectionMeta?.treeContent
  if (treeContent?.searchSettings) {
    ServiceUtilityHelper.httpRequest({
      url: treeContent.searchSettings.url,
      method: treeContent.searchSettings.method ?? 'get',
      requestData: (props.parentVue as { buildSearchData?: unknown })?.buildSearchData,
      skipCheckError: treeContent.searchSettings.skipCheckError,
      // TODO: $http not available in Composition API; inject via provide/inject or use fetch
      $http: undefined,
      errorHandle: treeContent.searchSettings.errorHandle
        ? treeContent.searchSettings.errorHandle
        : (props.parentVue as { errorHandle?: unknown })?.errorHandle,
      postHandle: (oData: unknown) => {
        const content = treeContent.searchSettings?.useRawResponse
          ? oData
          : (oData as { content?: unknown })?.content
        if (ServiceCollectionsHelper.checkArrayFlag(content)) {
          cache.listContent = content as unknown[]
          serviceTreeRef.value?.initData(cache.listContent)
        }
      },
    })
  } else {
    cache.listContent = (computedDataItemList()) ?? []
  }
  if (treeContent) {
    initProcessTreeNode(treeContent as unknown as TreeNodeSettings)
  }
}

/**
 * Computes the data item list from parentContent or parentVue (non-URL sections).
 * @returns The data item array or undefined.
 */
function computedDataItemList(): unknown[] | undefined {
  const sectionMeta = props.sectionMeta
  if (sectionMeta?.url) return undefined
  if (sectionMeta?.dataListPath) {
    return ServiceUtilityHelper.fetchObjValueByPath(props.parentVue, sectionMeta.dataListPath) as unknown[]
  }
  if (props.parentContent && !ServiceCollectionsHelper.checkArrayFlag(props.parentContent)) return undefined
  return props.parentContent as unknown[]
}

/**
 * Processes a single tree node by resolving all callback methods and recursing
 * into child nodes. Mutates the treeNodeSettings object in place.
 * @param treeNodeSettings - The tree node metadata to process.
 */
function initProcessTreeNode(treeNodeSettings: TreeNodeSettings) {
  let editModule = AsyncPage.getServiceMethod(props.parentVue, treeNodeSettings.editModule)
  let deleteModule = AsyncPage.getServiceMethod(props.parentVue, treeNodeSettings.deleteModule)
  let editModuleModal = AsyncPage.getServiceMethod(props.parentVue, treeNodeSettings.editModuleModal)
  let newModule = AsyncPage.getServiceMethod(props.parentVue, treeNodeSettings.newModule)

  const postRefreshContent = (AsyncPage.getServiceMethod(props.parentVue, props.sectionMeta?.postRefreshContent)
    ?? defRefreshContent) as (...args: unknown[]) => unknown
  const postRefresh = (AsyncPage.getServiceMethod(props.parentVue, props.sectionMeta?.postRefresh)
    ?? defRefreshPageFromSection) as (...args: unknown[]) => unknown

  const oSettings = {
    nodeId: treeNodeSettings.nodeInstId,
    refItemName: treeNodeSettings.refItemName,
    newModuleModalFlag: treeNodeSettings.newModuleModalFlag,
    newModuleFlag: treeNodeSettings.newModuleFlag,
    editModuleModalFlag: treeNodeSettings.editModuleModalFlag,
    deleteModuleFlag: treeNodeSettings.deleteModuleFlag,
    editModuleFlag: treeNodeSettings.editModuleFlag,
    detailedPageUrl: treeNodeSettings.detailedPageUrl,
    deleteModuleUrl: treeNodeSettings.deleteModuleUrl,
    getBaseUUIDCallback: (props.parentVue as { getBaseUUID?: () => unknown })?.getBaseUUID,
    parentVue: props.parentVue,
    postRefreshContent,
    postRefresh,
    errorHandle: (props.parentVue as { errorHandle?: unknown })?.errorHandle,
  }
  try {
    AsyncPage.checkGenerateSubNodeFunctionMatrix(oSettings)
  } catch (ex) {
    ServiceExceptionHelper.handleException({ handleCategory: ServiceExceptionHelper.HANDLE_CATEGORY.CONSOLE, exception: ex })
  }
  const defFunctionMatrix = AsyncPage.generateSubNodeFunctionMatrix(oSettings)

  if (checkEqualsTrue(treeNodeSettings.editModuleModalFlag)) {
    editModuleModal = editModuleModal ?? (defFunctionMatrix as { editModuleModal?: typeof editModuleModal }).editModuleModal
  }
  if (checkEqualsTrue(treeNodeSettings.editModuleFlag)) {
    editModule = editModule ?? (defFunctionMatrix as { editModule?: typeof editModule }).editModule
  }
  if (checkEqualsTrue(treeNodeSettings.deleteModuleFlag)) {
    deleteModule = deleteModule ?? (defFunctionMatrix as { deleteModule?: typeof deleteModule }).deleteModule
  }
  if (checkEqualsTrue(treeNodeSettings.newModuleFlag)) {
    newModule = newModule ?? (defFunctionMatrix as { newModuleFromParent?: typeof newModule }).newModuleFromParent
  }
  if (checkEqualsTrue(treeNodeSettings.newModuleModalFlag)) {
    newModule = newModule ?? (defFunctionMatrix as { newModuleFromParentModal?: typeof newModule }).newModuleFromParentModal
  }

  treeNodeSettings.editModuleModal = editModuleModal
  treeNodeSettings.editModule = editModule
  treeNodeSettings.deleteModule = deleteModule
  treeNodeSettings.newModule = newModule

  if (!treeNodeSettings.modelTitle && treeNodeSettings.modelTitleKey) {
    treeNodeSettings.modelTitle = ServiceUtilityHelper.fetchObjValueByPath(props.labelObject, treeNodeSettings.modelTitleKey) as string | undefined
  }

  ServiceCollectionsHelper.traverseList(treeNodeSettings.subNodeSettings ?? [], (sub) => {
    initProcessTreeNode(sub as TreeNodeSettings)
  })
}

// ── Shared helpers (inlined from AsyncUnion / AsyncTreeUnion) ─────────────────

/** Refreshes the page view from one section using the default strategy. */
function defRefreshPageFromSection() {
  AsyncPage.defRefreshPageFromSection({ vm: { props, coreUUID, meta } })
}

/**
 * Returns the method used to refresh content.
 */
function getRefreshContentMethod(): ((...args: unknown[]) => unknown) | undefined {
  return getVueMethod(props.refreshEditView ?? 'refreshContent')
}

/** Executes the refresh-content method. */
function defRefreshContent() {
  getRefreshContentMethod()?.()
}

/**
 * Resolves a Vue method by name or direct function reference from parentVue.
 * @param functionName - Method name string or function reference.
 */
function getVueMethod(functionName: unknown): ((...args: unknown[]) => unknown) | undefined {
  return AsyncPage.getVueMethod({ functionName, parentVue: props.parentVue })
}

/**
 * Checks whether a value or a named method returns a truthy result.
 * @param value - A boolean, method name string, or function.
 */
function checkEqualsTrue(value: unknown): boolean {
  return AsyncPage.equalsTrueByVueMethod({ value, parentVue: props.parentVue })
}

/**
 * Validates the section before saving.
 * @param oSettings - Settings object.
 */
function checkValidateSave(oSettings?: unknown): unknown {
  const newSettings = ServiceUtilityHelper.extendObject(oSettings, {
    vm: getSelfRef(),
    methodName: AsyncPage.METHOD.CHECK_VALIDATE_SAVE,
  })
  return ServiceVueUtility.batchExecuteSubRefMethod(newSettings)
}

/**
 * Validates the section before document-flow submission.
 * @param oSettings - Settings object.
 */
function checkValidateSubmit(oSettings?: unknown): unknown {
  const newSettings = ServiceUtilityHelper.extendObject(oSettings, {
    vm: getSelfRef(),
    methodName: AsyncPage.METHOD.CHECK_VALIDATE_SUBMIT,
  })
  return ServiceVueUtility.batchExecuteSubRefMethod(newSettings)
}

// ── Expose public API ─────────────────────────────────────────────────────────

defineExpose({
  coreUUID,
  meta,
  cache,
  comSectionFieldMetaList,
  comRefTree,
  serviceTreeRef,
  postUpdate,
  loadMetaData,
  clearValue,
  getTreeContent,
  searchModule,
  generateTreeContent,
  initProcessTreeNode,
  checkEqualsTrue,
  checkValidateSave,
  checkValidateSubmit,
  getServiceManager,
})
</script>

<template>
  <span>
    <!--
      TODO: Replace with locally imported ServiceTreeTemplateList component.
      The original template bound:
        ref="serviceTree"
        :ui-model-list="cache.listContent"
        :tree-content-list="getTreeContent()"
      serviceTreeRef maps to the ref in Composition API.
    -->
    <slot
      name="service-tree"
      :ui-model-list="cache.listContent"
      :tree-content-list="getTreeContent()"
    />
  </span>
</template>

<style scoped>
</style>
