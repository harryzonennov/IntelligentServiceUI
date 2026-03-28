<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { AsyncPageStatic as AsyncPage } from '@/components/common/page/AsyncPage.vue'
import { ServiceUtilityHelper } from '@/utils/ServiceUtilityHelper'
import { ServiceCollectionsHelper } from '@/utils/ServiceCollectionsHelper'
import { ServiceVueUtility } from '@/utils/ServiceVueUtility'
import { ServiceExceptionHelper } from '@/utils/ServiceExceptionHelper'
import { ServiceStepTutorialHelper } from '@/utils/ServiceStepTutorialHelper'
import { mergeFieldConfigure } from '@/components/common/control/AsyncField.vue'

/**
 * AsyncSection
 * The base section component that manages a complete portlet section area.
 * Provides the full lifecycle API (postUpdate, loadMetaData, clearValue,
 * checkValidateSave, checkValidateSubmit) and exposes static helpers via the
 * exported namespace object `AsyncSectionHelper`.
 *
 * Converted from Vue 2 Options API to Vue 3 Composition API.
 *
 * Legacy service globals are stubbed with TODO comments until the corresponding
 * utilities are ported to this project:
 *   AsyncPage, ServiceUtilityHelper, ServiceVueUtility, ServiceCollectionsHelper,
 *   ServiceExceptionHelper, ServiceStepTutorialHelper, ServiceEditorControlHelper,
 *   PortletHeadEle, ControlPortletHead
 */

// ── TODO stubs ────────────────────────────────────────────────────────────────

/** @todo Replace with genRamdomPostIndex() once ported. */
function genRamdomPostIndex(): string {
  return Math.random().toString(36).slice(2, 10)
}

// ── Static constants & helpers (mirrors AsyncSection.xxx = ...) ───────────────

/**
 * Section category enum — mirrors AsyncSection.sectionCategory.
 * Exported so parent components can reference the same constants.
 */
export const sectionCategory = {
  EDIT: 1,
  TABLE: 2,
  TREE: 3,
  SEARCH: 4,
  EMBEDLIST: 5,
  ATTACHMENT: 6,
  CUSTOMERCONTACT: 7,
  DOCFLOW: 8,
  SLOT: 9,
  STOREAVAILABLE: 10,
  DRAGDROPDESIGN: 11,
  TREELIST: 12,
} as const

/**
 * Field metadata header key constants — mirrors AsyncSection.fieldMetaHead.
 */
export const fieldMetaHead = {
  FIELD_NAME: 'fieldName',
  FILED_TYPE: 'fieldType',
  FOREFIELD_NAME: 'foreFieldName',
  REF_CONTROL: 'refControl',
  NEW_ROW: 'newRow',
  excelDownTitle: 'downloadItemExcel',
  excelDownCallback: 'disableNotInEdit',
  excelDownLabel: 'downloadItemExcel',
  excelDisableFlag: 'disableNotInInit',
  excelTitle: 'uploadItemExcelTitle',
  excelCallback: 'uploadItemExcel',
  excelLabel: 'uploadItemExcel',
} as const

/**
 * Calculates the Bootstrap column class for a section.
 * @param sectionColClass - The configured column class, or undefined to use the default.
 * @returns The column class string.
 */
export function calSecColClass(sectionColClass?: string): string {
  return sectionColClass ?? 'col-md-12'
}

/**
 * Returns the merged and ordered field metadata list for a section,
 * incorporating baseFieldMetaList and postFieldMetaList.
 * @param sectionMeta - The section metadata object.
 * @returns The merged field metadata array, or undefined.
 */
export function getSectionFieldMetaList(sectionMeta?: SectionMeta): unknown[] | undefined {
  if (!sectionMeta) return undefined
  let fieldMetaList: unknown[] = sectionMeta.fieldMetaList ?? []
  if (!ServiceCollectionsHelper.checkNullList(sectionMeta.baseFieldMetaList ?? [])) {
    ServiceCollectionsHelper.traverseListInterrupt(sectionMeta.baseFieldMetaList ?? [], (tmpBase) => {
      fieldMetaList = mergeFieldConfigure(tmpBase as never[], fieldMetaList as never[])
    })
  }
  if (!ServiceCollectionsHelper.checkNullList(sectionMeta.postFieldMetaList ?? [])) {
    ServiceCollectionsHelper.traverseListInterrupt(sectionMeta.postFieldMetaList ?? [], (tmpPost) => {
      fieldMetaList = mergeFieldConfigure(fieldMetaList as never[], tmpPost as never[])
    })
  }
  return fieldMetaList
}

/**
 * Returns the embedded tab metadata list for a section, or undefined if not set.
 * @param sectionMeta - The section metadata object.
 */
export function getEmbeddedTabMetaList(sectionMeta?: SectionMeta): unknown[] | undefined {
  if (!sectionMeta || !sectionMeta.embeddedTabMetaList) return undefined
  return sectionMeta.embeddedTabMetaList ?? []
}

/**
 * Generates the DOM element ID for a given section.
 * @param sectionId - The section identifier.
 * @returns The element ID string.
 */
export function getSectionElementId(sectionId?: string): string {
  return `async-section-${sectionId}`
}

/**
 * Returns the jQuery-style selector for the message container inside a section.
 * @param sectionId - The section identifier.
 * @returns The selector string.
 */
export function getSectionMessageContainer(sectionId?: string): string {
  const sectionElementId = getSectionElementId(sectionId)
  // TODO: replace jQuery selector with a Vue template ref when porting the message container
  return `${ServiceUtilityHelper.getDomElement(sectionElementId)}.async-section .message-container`
}

/**
 * Generates the CSS class string for an embedded tab.
 * @param tabMeta - The tab metadata object.
 * @returns The class string.
 */
export function genBasicEmbeddedTabClass(tabMeta: { tabId?: string }): string {
  return `tab ${tabMeta.tabId}`
}

// ── Namespace export for consumers that call AsyncSection.xxx() ───────────────

/**
 * Provides the AsyncSection static helpers as a named export so parent
 * components can `import { AsyncSectionHelper } from './AsyncSection.vue'`
 * and call `AsyncSectionHelper.getSectionFieldMetaList(...)`.
 */
export const AsyncSectionHelper = {
  sectionCategory,
  fieldMetaHead,
  calSecColClass,
  getSectionFieldMetaList,
  getEmbeddedTabMetaList,
  getSectionElementId,
  getSectionMessageContainer,
  genBasicEmbeddedTabClass,
}

// ── Types (re-exported for parents) ──────────────────────────────────────────

export interface SectionMeta {
  sectionId?: string
  titleLabelKey?: string
  titleLabel?: string
  titleIcon?: string
  sectionColClass?: string
  embedProcessButtonMeta?: EmbedProcessButtonMeta
  requiredSubmit?: unknown
  parentContentPath?: string
  updatedByUidPath?: string
  updatedByNamePath?: string
  updatedDatePath?: string
  messageResponsePath?: string
  disabled?: unknown
  headerPostButtonArray?: unknown[]
  url?: string
  dataListPath?: string
  postRefreshContent?: unknown
  postRefresh?: unknown
  refItemName?: string
  detailedPageUrl?: string
  deleteModuleUrl?: string
  editModuleModalFlag?: unknown
  editModuleFlag?: unknown
  deleteModuleFlag?: unknown
  customActionMetaList?: unknown[]
  treeContent?: unknown
  embeddedTabMetaList?: unknown[]
  editModule?: unknown
  editModuleModal?: unknown
  deleteModule?: unknown
  fieldMetaList?: unknown[]
  baseFieldMetaList?: unknown[][]
  postFieldMetaList?: unknown[][]
  editBlock?: unknown
  pageOnly?: unknown
  sectionCategory?: number
  [key: string]: unknown
}

export interface EmbedProcessButtonMeta {
  addDisableFlag?: unknown
  addTitle?: string
  addCallback?: unknown
  addLabel?: string
  newModuleFlag?: unknown
  newModuleModalFlag?: unknown
  postButtonMetaArray?: PostButtonMeta[]
  [key: string]: unknown
}

export interface PostButtonMeta {
  button: { callback?: unknown; btnTitle?: string; [key: string]: unknown }
  buttonGroup: { callback?: unknown; btnTitle?: string; [key: string]: unknown }[]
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
  modelValue?: string | number | object
  required?: string
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: unknown): void
}>()

// ── Internal state ────────────────────────────────────────────────────────────

const coreUUID = ref('')
const meta = reactive<Record<string, unknown>>({})

// ── Computed ──────────────────────────────────────────────────────────────────

/** Returns the Bootstrap column class for this section. */
const computedSecColClass = computed(() =>
  calSecColClass(props.sectionMeta?.sectionColClass)
)

/** Returns the DOM id for this section's background/wrapper element. */
const computedBgId = computed(() =>
  `bg_${props.sectionMeta?.titleLabelKey}${coreUUID.value}`
)

/** Returns the ref ID for the section header component. */
const comRefHeader = computed(() => `header-${coreUUID.value}`)

/** Returns the ref ID for the core union child component. */
const comRefCoreUnion = computed(() => `core-union-${coreUUID.value}`)

/** Returns the embedded tab metadata list, if any. */
const comSectionEmbeddedTabMetaList = computed(() =>
  getEmbeddedTabMetaList(props.sectionMeta)
)

/** Returns the "updated by" UID value read from parentContent. */
const computedUpdateByUid = computed(() => {
  if (props.parentContent && props.sectionMeta?.updatedByUidPath) {
    return ServiceUtilityHelper.fetchObjValueByPath(props.parentContent, props.sectionMeta.updatedByUidPath)
  }
})

/** Returns the "updated by" name value read from parentContent. */
const computedUpdateByName = computed(() => {
  if (props.parentContent && props.sectionMeta?.updatedByNamePath) {
    return ServiceUtilityHelper.fetchObjValueByPath(props.parentContent, props.sectionMeta.updatedByNamePath)
  }
})

/** Returns the update date value read from parentContent. */
const computedUpdateDate = computed(() => {
  if (props.parentContent && props.sectionMeta?.updatedDatePath) {
    return ServiceUtilityHelper.fetchObjValueByPath(props.parentContent, props.sectionMeta.updatedDatePath)
  }
})

/** Returns the message response metadata read from parentContent. */
const computedMessageMeta = computed(() => {
  if (props.parentVue && props.sectionMeta?.messageResponsePath) {
    return ServiceUtilityHelper.fetchObjValueByPath(props.parentContent, props.sectionMeta.messageResponsePath)
  }
})

/**
 * Returns true when this section should be visible (i.e. not hidden).
 * Evaluates the `hidden` prop as a boolean, method name, or function.
 */
const comVisibleFlag = computed(() => {
  if (props.hidden) {
    if (typeof props.hidden === 'boolean') return !props.hidden
    return !AsyncPage.getVueMethod({ functionName: props.hidden, parentVue: props.pageMeta?.parentVue as Record<string, unknown> | undefined })
  }
  return true
})

// ── Lifecycle (created equivalent) ───────────────────────────────────────────

initSubComponents()
initCoreUUID()

// ── Methods ───────────────────────────────────────────────────────────────────

/**
 * Registers child component templates.
 * @todo Remove Vue.component calls once components are imported locally.
 */
function initSubComponentTemplate() {
  // TODO: register AsyncField, PortletHeadEle, ControlPortletHead,
  //   StoreAvailableItemUnit, AsyncEditUnion, AsyncTreeUnion,
  //   AsyncTreeListUnion, AsyncEmbeddedListUnion via local import
}

/** Initialises sub-components; delegates to initSubComponentTemplate. */
function initSubComponents() {
  initSubComponentTemplate()
}

/** Generates and stores a random UUID for unique ref naming. */
function initCoreUUID() {
  coreUUID.value = genRamdomPostIndex()
}

/** Returns a minimal self-reference object for ServiceVueUtility batch calls. */
function getSelfRef() {
  return { postUpdate, loadMetaData, clearValue, checkValidateSave, checkValidateSubmit }
}

/** Refreshes the page view from one section using the default strategy. */
function defRefreshPageFromSection() {
  AsyncPage.defRefreshPageFromSection({ vm: { props, coreUUID, meta } })
}

/**
 * Returns the DOM element ID for this section.
 * @returns The element ID string.
 */
function getSectionElementIdLocal(): string {
  return getSectionElementId(props.sectionMeta?.sectionId)
}

/**
 * Returns the default message container selector for this section.
 * @returns The jQuery-style selector string.
 */
function getDefaultSectionMessageContainer(): string {
  return getSectionMessageContainer(props.sectionMeta?.sectionId)
}

/** Returns the service manager from the parent Vue instance. */
function getServiceManager(): unknown {
  return (props.pageMeta?.parentVue as { getServiceManager?: () => unknown })?.getServiceManager?.()
}

/**
 * Returns the core union child component instance via $refs.
 * @returns The child component instance, or undefined.
 */
function getRefCoreUnion(): unknown {
  // TODO: replace with typed template ref once core-union is imported locally
  return undefined
}

/**
 * [API] Returns the default header post-button array.
 * Subclasses override this to add section-specific header buttons.
 * @returns An array of header post-button metadata, or undefined.
 */
function getDefHeaderPostButtonArray(): unknown[] | undefined {
  return undefined
}

/**
 * Initialises the step tutorial for this section if one is configured.
 */
function initSectionStepTutorial() {
  const sectionStepTutorialConfigure = getSectionStepTutorialConfigure()
  if (sectionStepTutorialConfigure) {
    ServiceStepTutorialHelper.initStepTutorial({
      stepTutorialConfig: sectionStepTutorialConfigure,
      // TODO: resolve label from labelObject
      labelObj: props.labelObject,
      defaultMessageContainer: getDefaultSectionMessageContainer(),
    })
  }
}

/**
 * Returns the step tutorial configuration for this section.
 * Override in subclasses if a step tutorial is needed.
 * @returns The step tutorial config, or undefined.
 */
function getSectionStepTutorialConfigure(): unknown {
  return undefined
}

/**
 * Builds the full header post-button array by merging sectionMeta.headerPostButtonArray
 * with the result of getDefHeaderPostButtonArray.
 * @returns The merged header post-button array.
 */
function getHeaderPostButtonArray(): unknown[] {
  let comHeaderPostButtonArray: unknown[] = []
  if (ServiceCollectionsHelper.checkArrayFlag(props.sectionMeta?.headerPostButtonArray)) {
    comHeaderPostButtonArray = comHeaderPostButtonArray.concat(props.sectionMeta!.headerPostButtonArray!)
  }
  const defPostButtonArray = getDefHeaderPostButtonArray()
  if (ServiceCollectionsHelper.checkArrayFlag(defPostButtonArray)) {
    comHeaderPostButtonArray = comHeaderPostButtonArray.concat(defPostButtonArray!)
  }
  return comHeaderPostButtonArray
}

/**
 * Returns the portlet header child component instance via $refs.
 * @returns The header component instance, or undefined.
 */
function getPortletHead(): unknown {
  // TODO: replace with typed template ref once portlet-head is imported locally
  return undefined
}

/**
 * Returns the component name to use for the portlet head based on pageCategory.
 * @returns 'control-portlet-head' for edit panels, 'portlet-head-ele' otherwise.
 */
function getPortletHeadCls(): string {
  if (props.pageMeta?.pageCategory === AsyncPage.pageCategory.EDITPANEL) {
    return 'control-portlet-head'
  }
  return 'portlet-head-ele'
}

/**
 * [API Hook] Updates metadata or runs handling logic after business data is
 * loaded from the backend. Delegates to child refs.
 * @param oSettings - Settings object.
 */
function postUpdate(oSettings?: unknown) {
  const newSettings = ServiceUtilityHelper.extendObject(oSettings, {
    vm: getSelfRef(),
    methodName: AsyncPage.METHOD.POST_UPDATE,
  })
  ServiceVueUtility.batchExecuteSubRefMethod(newSettings)
}

/**
 * [API Hook] Refreshes and loads metadata. Delegates to child refs.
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
 * [API] Clears section business data. Delegates to child refs.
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
 * Returns the refresh-edit-view method from parentVue.
 * @returns The resolved method, or undefined.
 */
function getRefreshEditViewMethod(): ((...args: unknown[]) => unknown) | undefined {
  // TODO: replace with ServiceEditorControlHelper.METHOD_NAME.refreshEditView when ported
  if (props.refreshEditView) {
    return getVueMethod(props.refreshEditView)
  }
  return getVueMethod('refreshEditView')
}

/**
 * Returns the refresh-content method from parentVue.
 * @returns The resolved method, or undefined.
 */
function getRefreshContentMethod(): ((...args: unknown[]) => unknown) | undefined {
  // TODO: replace with ServiceEditorControlHelper.METHOD_NAME.refreshContent when ported
  return getVueMethod('refreshContent')
}

/**
 * Returns the error-handle method from parentVue or the prop.
 * @returns The resolved method, or undefined.
 */
function getErrorHandleMethod(): ((...args: unknown[]) => unknown) | undefined {
  let errorHandle = getVueMethod(props.errorHandle)
  if (!errorHandle) {
    errorHandle = (props.parentVue as { errorHandle?: (...args: unknown[]) => unknown })?.errorHandle
  }
  return errorHandle
}

/** Returns the base UUID from the parent Vue instance. */
function getBaseUUID(): unknown {
  return (props.pageMeta?.parentVue as { getBaseUUID?: () => unknown })?.getBaseUUID?.()
}

/**
 * Resolves a Vue method by name or direct function reference from parentVue.
 * @param functionName - Method name string or function reference.
 */
function getVueMethod(functionName: unknown): ((...args: unknown[]) => unknown) | undefined {
  return AsyncPage.getVueMethod({ functionName, parentVue: props.parentVue })
}

/**
 * Returns the CSS selector for the current tab container element.
 * @returns The selector string, or undefined.
 */
function getTabContainer(): string | undefined {
  if (props.tabMeta) {
    return `. ${props.tabMeta.tabId}`
  }
}

/**
 * Executes a named or referenced method from the top Vue controller.
 * @param functionName - Method name string or function reference.
 */
function executeVueMethod(functionName: unknown): unknown {
  return getVueMethod(functionName)?.()
}

/**
 * Returns a localised label string by dot-separated path.
 * @param labelPath - Dot-separated path into labelObject.
 */
function getSectionLabel(labelPath: unknown): unknown {
  if (props.labelObject) {
    return ServiceUtilityHelper.fetchObjValueByPath(props.labelObject, labelPath)
  }
}

/** Returns true if the section has embedded process buttons configured. */
function checkSectionProcessButtonArray(): boolean {
  return !!(props.sectionMeta && props.sectionMeta.embedProcessButtonMeta)
}

/** [API] Returns the default function matrix for process buttons. Subclasses override. */
function genDefSectionFunctionMatrix(): Record<string, unknown> {
  return {}
}

/**
 * Returns true when the section's `disabled` config evaluates to true.
 * @returns The disabled state.
 */
function disabledSection(): boolean {
  return disabledByMethodName(props.sectionMeta?.disabled)
}

/**
 * Checks whether a value or a named method returns a truthy result.
 * @param value - A boolean, method name string, or function.
 */
function checkEqualsTrue(value: unknown): boolean {
  return AsyncPage.equalsTrueByVueMethod({ value, parentVue: props.parentVue })
}

/**
 * Checks if a Vue template property is disabled.
 * @param methodName - A function definition or its name as a string.
 */
function disabledByMethodName(methodName: unknown): boolean {
  return AsyncPage.equalsTrueByVueMethod({ value: methodName, parentVue: props.parentVue })
}

/**
 * Validates the section before saving by delegating to all child refs.
 * @param oSettings - Settings object.
 * @returns The aggregated validation result list.
 */
function checkValidateSave(oSettings?: unknown): unknown {
  const newSettings = ServiceUtilityHelper.extendObject(oSettings, {
    vm: getSelfRef(),
    methodName: AsyncPage.METHOD.CHECK_VALIDATE_SAVE,
  })
  return ServiceVueUtility.batchExecuteSubRefMethod(newSettings)
}

/**
 * Validates the section before document-flow submission by delegating to all
 * child refs.
 * @param oSettings - Settings object.
 * @returns The aggregated validation result list.
 */
function checkValidateSubmit(oSettings?: unknown): unknown {
  const newSettings = ServiceUtilityHelper.extendObject(oSettings, {
    vm: getSelfRef(),
    methodName: AsyncPage.METHOD.CHECK_VALIDATE_SUBMIT,
  })
  return ServiceVueUtility.batchExecuteSubRefMethod(newSettings)
}

/**
 * Returns the message container element selector for this section.
 * @returns The jQuery-style selector.
 */
function getSectionMessageContainerLocal(): string {
  return getDefaultSectionMessageContainer()
}

/**
 * Checks whether a section should be rendered for the given target section type.
 * @param sectionMeta - The section metadata to evaluate.
 * @param targetSection - The sectionCategory value to match against.
 */
function checkForSectionRender(sectionMeta: SectionMeta, targetSection: number): boolean {
  if (!sectionMeta.sectionCategory) return false
  if (sectionMeta.editBlock) {
    const processMode = (props.pageMeta?.parentVue as { processMode?: unknown })?.processMode
    if ((processMode as number) !== 2 /* PROCESSMODE_EDIT */) return false
  }
  return (sectionMeta.sectionCategory as number) * 1 === targetSection
}

// ── Expose public API ─────────────────────────────────────────────────────────

defineExpose({
  coreUUID,
  meta,
  // Computed values
  computedSecColClass,
  computedBgId,
  comRefHeader,
  comRefCoreUnion,
  comSectionEmbeddedTabMetaList,
  computedUpdateByUid,
  computedUpdateByName,
  computedUpdateDate,
  computedMessageMeta,
  comVisibleFlag,
  // Instance methods
  postUpdate,
  loadMetaData,
  clearValue,
  defRefreshPageFromSection,
  getRefCoreUnion,
  getDefHeaderPostButtonArray,
  getHeaderPostButtonArray,
  getPortletHead,
  getPortletHeadCls,
  initSectionStepTutorial,
  getSectionStepTutorialConfigure,
  getSectionElementIdLocal,
  getDefaultSectionMessageContainer,
  getSectionMessageContainerLocal,
  getRefreshEditViewMethod,
  getRefreshContentMethod,
  getErrorHandleMethod,
  getBaseUUID,
  getVueMethod,
  getTabContainer,
  executeVueMethod,
  getSectionLabel,
  checkSectionProcessButtonArray,
  genDefSectionFunctionMatrix,
  disabledSection,
  checkEqualsTrue,
  disabledByMethodName,
  checkValidateSave,
  checkValidateSubmit,
  checkForSectionRender,
  getServiceManager,
  // Static helpers (re-exported for template access)
  sectionCategory,
  fieldMetaHead,
  AsyncSectionHelper,
})
</script>

<template>
  <!--
    AsyncSection provides no default markup; sub-section components (AsyncEditSection,
    AsyncTableSection, etc.) supply their own templates. The section is hidden when
    comVisibleFlag is false.
  -->
  <div
    v-if="comVisibleFlag"
    :id="getSectionElementIdLocal()"
    class="async-section"
    :class="computedSecColClass"
  >
    <slot />
  </div>
</template>

<style scoped>
</style>
