<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { AsyncPageStatic as AsyncPage } from '@/components/common/page/AsyncPage.vue'
import { ServiceUtilityHelper } from '@/utils/ServiceUtilityHelper'
import { ServiceCollectionsHelper } from '@/utils/ServiceCollectionsHelper'
import { ServiceVueUtility } from '@/utils/ServiceVueUtility'
import { ServiceExceptionHelper } from '@/utils/ServiceExceptionHelper'
import { getSectionFieldMetaList } from '@/components/common/page/AsyncSection.vue'

/**
 * AsyncTreeUnion
 * Manages elements within the core area of a page section inside the
 * <portlet-body> area for the "tree" content type. Extends AsyncEditUnion;
 * converted from Vue 2 Options API to Vue 3 Composition API.
 *
 * Because Vue 3 Composition API does not support mixins directly, the shared
 * AsyncUnion / AsyncEditUnion logic is inlined here.
 *
 * Legacy service globals are stubbed with TODO comments until the corresponding
 * utilities are ported to this project:
 *   AsyncPage, ServiceUtilityHelper, ServiceVueUtility, ServiceCollectionsHelper,
 *   ServiceExceptionHelper, ServiceTreeHelper, ServiceTreeTemplate,
 *   genRamdomPostIndex
 */

// ── TODO stubs ────────────────────────────────────────────────────────────────

/** @todo Replace with ServiceTreeTemplate.covertTreeContent when ServiceTreeTemplate is ported. */
const ServiceTreeTemplate = {
  covertTreeContent: (treeContent: unknown): unknown => treeContent,
} as const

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
  [key: string]: unknown
}

export interface SectionMeta {
  sectionId?: string
  titleLabelKey?: string
  titleLabel?: string
  embedProcessButtonMeta?: EmbedProcessButtonMeta
  postRefreshContent?: unknown
  postRefresh?: unknown
  treeContent?: TreeContent
  [key: string]: unknown
}

export interface EmbedProcessButtonMeta {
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
const cache = reactive<{ treeContent: unknown }>({ treeContent: {} })

/**
 * Template ref for the service-tree-template child component.
 * @todo Type as ServiceTreeTemplate instance once ported.
 */
const serviceTreeRef = ref<{ initData: (data: unknown) => void } | null>(null)

// ── Computed ──────────────────────────────────────────────────────────────────

/** Returns the merged field metadata list for this section. */
const comSectionFieldMetaList = computed(() =>
  getSectionFieldMetaList(props.sectionMeta)
)

/**
 * Returns the ref ID for the tree component.
 * Pattern: 'ref-tree-<uuid>'
 */
const comRefTree = computed(() => `ref-tree-${coreUUID.value}`)

// ── Lifecycle (created equivalent) ───────────────────────────────────────────

initSubComponents()
initCoreUUID()

// ── Methods ───────────────────────────────────────────────────────────────────

/**
 * Registers sub-components.
 * @todo Replace Vue.component call with a local import of ServiceTreeTemplate.
 */
function initSubComponentTemplate() {
  // TODO: register AsyncField, AsyncForeField, ServiceTreeTemplate via local import
}

/** Initialises sub-components; includes ServiceTreeTemplate registration. */
function initSubComponents() {
  initSubComponentTemplate()
  // TODO: register ServiceTreeTemplate via local import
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
 * [API Hook] Overrides the parent post-update hook. Generates the tree content
 * after business data is loaded from the backend.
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
 * Generates the tree content structure and pushes it to the tree component.
 * Converts the raw treeContent from sectionMeta and calls initData on the
 * service-tree-template ref.
 */
function generateTreeContent() {
  const treeContent = initConvertTreeContent(props.sectionMeta)
  cache.treeContent = ServiceTreeTemplate.covertTreeContent(treeContent)
  serviceTreeRef.value?.initData(cache.treeContent)
}

/**
 * Converts the raw treeContent definition in sectionMeta into a fully resolved
 * tree content object (resolving modelTitle and recursing into subNodeSettings).
 * @param sectionMeta - The section metadata containing the treeContent definition.
 * @returns The converted TreeContent object.
 */
function initConvertTreeContent(sectionMeta?: SectionMeta): TreeContent {
  if (!sectionMeta || !sectionMeta.treeContent) {
    ServiceExceptionHelper.raiseException({
      exceptionType: ServiceExceptionHelper.EXCEPTION_TYPE.AsyncControlException,
      errorCode: 'paraMissPopupConfigureTree',
      paras: ['treeContent'],
    })
  }
  const treeContent: TreeContent = (sectionMeta?.treeContent ?? {}) as TreeContent

  let modelTitle = treeContent.modelTitle ?? sectionMeta?.titleLabel
  if (!modelTitle && treeContent.modelTitleKey) {
    modelTitle = ServiceUtilityHelper.fetchObjValueByPath(props.labelObject, treeContent.modelTitleKey) as string | undefined
  }
  // TODO: replace props.parentVue.content access with a typed interface
  treeContent.serviceUiModel = treeContent.serviceUiModel ?? (props.parentVue as { content?: unknown })?.content
  treeContent.modelTitle = modelTitle

  ServiceCollectionsHelper.traverseList(treeContent.subNodeSettings ?? [], (subTreeNodeSettings) => {
    initProcessTreeNode(subTreeNodeSettings as TreeNodeSettings)
  })
  return treeContent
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

// ── Shared helpers (inlined from AsyncUnion) ──────────────────────────────────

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
  generateTreeContent,
  initConvertTreeContent,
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
      TODO: Replace with locally imported ServiceTreeTemplate component.
      The original template bound: ref="serviceTree"
      serviceTreeRef maps to that ref in Composition API.
    -->
    <slot name="service-tree" :ref-callback="(el: unknown) => (serviceTreeRef as unknown) = el" />
  </span>
</template>

<style scoped>
</style>
