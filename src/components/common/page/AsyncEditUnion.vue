<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { AsyncPageStatic as AsyncPage } from '@/components/common/page/AsyncPage.vue'
import { ServiceUtilityHelper } from '@/utils/ServiceUtilityHelper'
import { ServiceCollectionsHelper } from '@/utils/ServiceCollectionsHelper'
import { ServiceVueUtility } from '@/utils/ServiceVueUtility'
import { ServiceExceptionHelper } from '@/utils/ServiceExceptionHelper'
import { getSectionFieldMetaList } from '@/components/common/page/AsyncSection.vue'

/**
 * AsyncEditUnion
 * Manages elements within the core area of a page section inside the
 * <portlet-body> area, specifically for editing details of type "Union".
 * Extends AsyncUnion; converted from Vue 2 Options API to Vue 3 Composition API.
 *
 * Because Vue 3 Composition API does not support mixins directly, the shared
 * AsyncUnion logic is inlined here.
 *
 * Legacy service globals are stubbed with TODO comments until the corresponding
 * utilities are ported to this project:
 *   AsyncPage, ServiceUtilityHelper, ServiceVueUtility, ServiceCollectionsHelper,
 *   ServiceExceptionHelper
 */

// ── Local helpers ─────────────────────────────────────────────────────────────

/** @todo Replace with genRamdomPostIndex() once ported. */
function genRamdomPostIndex(): string {
  return Math.random().toString(36).slice(2, 10)
}

// ── Types (re-exported for parents) ──────────────────────────────────────────

export interface SectionMeta {
  sectionId?: string
  titleLabelKey?: string
  embedProcessButtonMeta?: EmbedProcessButtonMeta
  requiredSubmit?: unknown
  parentContentPath?: string
  [key: string]: unknown
}

export interface EmbedProcessButtonMeta {
  addDisableFlag?: unknown
  addTitle?: string
  addCallback?: unknown
  addLabel?: string
  newModuleFlag?: unknown
  newModuleModalFlag?: unknown
  excelDownDisableFlag?: unknown
  excelDownTitle?: string
  excelDownCallback?: unknown
  excelDownLabel?: string
  excelDisableFlag?: unknown
  excelTitle?: string
  excelCallback?: unknown
  excelLabel?: string
  postButtonMetaArray?: PostButtonMeta[]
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

// ── Computed ──────────────────────────────────────────────────────────────────

/** Returns the merged field metadata list for this section. */
const comSectionFieldMetaList = computed(() =>
  getSectionFieldMetaList(props.sectionMeta)
)

/**
 * Returns the ref ID used to address the async-field child component.
 * Pattern: 'syncField-<uuid>'
 */
const comFieldRefId = computed(() => `syncField-${coreUUID.value}`)

/**
 * Returns the ref ID used to address the async-fore-field child component.
 * Pattern: 'syncForeField-<uuid>'
 */
const comForeFieldRefId = computed(() => `syncForeField-${coreUUID.value}`)

// ── Lifecycle (created equivalent) ───────────────────────────────────────────

initSubComponents()
initCoreUUID()

// ── Methods (inlined from AsyncUnion) ─────────────────────────────────────────

/**
 * Registers child component templates.
 * @todo Remove Vue.component calls once async-field and async-fore-field are imported locally.
 */
function initSubComponentTemplate() {
  // TODO: register AsyncField and AsyncForeField via local import instead
}

/** Generates and stores a random UUID for unique ref naming. */
function initCoreUUID() {
  coreUUID.value = genRamdomPostIndex()
}

/** Initialises sub-components; delegates to initSubComponentTemplate. */
function initSubComponents() {
  initSubComponentTemplate()
}

/** Returns the service manager from the parent Vue instance. */
function getServiceManager(): unknown {
  return (props.pageMeta?.parentVue as { getServiceManager?: () => unknown })?.getServiceManager?.()
}

/**
 * [API Hook] Updates metadata or runs handling logic after business data is
 * loaded from the backend.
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

/** Returns a minimal self-reference object for ServiceVueUtility batch calls. */
function getSelfRef() {
  return { postUpdate, loadMetaData, clearValue, checkValidateSave, checkValidateSubmit }
}

/** Refreshes the page view from one section using the default strategy. */
function defRefreshPageFromSection() {
  AsyncPage.defRefreshPageFromSection({ vm: { props, coreUUID, meta } })
}

/**
 * Returns the method used to refresh content.
 * @returns The refresh-content method, or undefined.
 */
function getRefreshContentMethod(): ((...args: unknown[]) => unknown) | undefined {
  // TODO: replace with ServiceEditorControlHelper.METHOD_NAME.refreshContent when ported
  return getVueMethod(props.refreshEditView ?? 'refreshContent')
}

/**
 * Returns the error-handle method from the parent Vue or the prop.
 * @returns The error-handle method, or undefined.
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
 * @returns The resolved function, or undefined.
 */
function getVueMethod(functionName: unknown): ((...args: unknown[]) => unknown) | undefined {
  return AsyncPage.getVueMethod({ functionName, parentVue: props.parentVue })
}

/** Executes the refresh-content method. */
function defRefreshContent() {
  getRefreshContentMethod()?.()
}

/**
 * Executes a named or referenced method from the top Vue controller.
 * @param functionName - Method name string or function reference.
 * @returns The method's return value.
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

/**
 * [API Hook] Initialises process buttons within the section.
 */
function initSectionProcessButton() {
  if (!checkSectionProcessButtonArray()) return
  const embedMeta = props.sectionMeta!.embedProcessButtonMeta!
  convertEmbedProcessButtonMeta(embedMeta)
  convertEmbeddedPostButtonArray(embedMeta.postButtonMetaArray ?? [])
  meta['postButtonMetaArray'] = embedMeta.postButtonMetaArray
}

/** [API] Returns the default function matrix for process buttons. Subclasses override this. */
function genDefSectionFunctionMatrix(): Record<string, unknown> {
  return {}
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

/**
 * Converts embedded process button metadata into resolved callbacks / labels
 * stored in the reactive meta object.
 * @param embedProcessButtonMeta - Raw button metadata from sectionMeta.
 */
function convertEmbedProcessButtonMeta(embedProcessButtonMeta: EmbedProcessButtonMeta) {
  meta['addDisableFlag'] = embedProcessButtonMeta.addDisableFlag
  meta['addTitle'] = getSectionLabel(embedProcessButtonMeta.addTitle)
  const defFunctionMatrix = genDefSectionFunctionMatrix()
  let addCallback: unknown = getVueMethod(embedProcessButtonMeta.addCallback)
  if (ServiceUtilityHelper.checkEqualsTrue(embedProcessButtonMeta.newModuleFlag)) {
    addCallback = addCallback ?? (defFunctionMatrix as { newModule?: unknown }).newModule
  }
  if (ServiceUtilityHelper.checkEqualsTrue(embedProcessButtonMeta.newModuleModalFlag)) {
    addCallback = addCallback ?? (defFunctionMatrix as { newModuleModal?: unknown }).newModuleModal
  }
  const addLabel = getSectionLabel(embedProcessButtonMeta.addLabel)
  meta['addCallback'] = addCallback
  meta['addLabel'] = addLabel
  if (!addLabel && addCallback) {
    ServiceExceptionHelper.raiseException({
      exceptionType: ServiceExceptionHelper.EXCEPTION_TYPE.AsyncControlException,
      errorCode: 'paraMiss3ConfigureDefMethod',
      paras: [props.sectionMeta?.sectionId, 'newModule', 'addLabel'],
    })
  }
  meta['excelDownDisableFlag'] = executeVueMethod(embedProcessButtonMeta.excelDownDisableFlag)
  meta['excelDownTitle'] = getSectionLabel(embedProcessButtonMeta.excelDownTitle)
  meta['excelDownCallback'] = getVueMethod(embedProcessButtonMeta.excelDownCallback)
  meta['excelDownLabel'] = getSectionLabel(embedProcessButtonMeta.excelDownLabel)
  meta['excelDisableFlag'] = embedProcessButtonMeta.excelDisableFlag
  meta['excelTitle'] = getSectionLabel(embedProcessButtonMeta.excelTitle)
  meta['excelCallback'] = getVueMethod(embedProcessButtonMeta.excelCallback)
  meta['excelLabel'] = getSectionLabel(embedProcessButtonMeta.excelLabel)
}

/**
 * Resolves callbacks for each post-button entry in the array.
 * @param postButtonMetaArray - Array of post-button metadata objects.
 */
function convertEmbeddedPostButtonArray(postButtonMetaArray: PostButtonMeta[]) {
  if (!ServiceCollectionsHelper.checkArrayFlag(postButtonMetaArray)) return
  ServiceCollectionsHelper.traverseList(postButtonMetaArray, (postButtonMeta) => {
    const btn = (postButtonMeta as PostButtonMeta).button
    btn.callback = getVueMethod(btn.callback)
    AsyncPage.processElementLabel({ elementMeta: btn, labelObject: props.labelObject, titleField: 'btnTitle' })
    ServiceCollectionsHelper.traverseList((postButtonMeta as PostButtonMeta).buttonGroup, (buttonMeta) => {
      const bm = buttonMeta as { callback?: unknown }
      bm.callback = getVueMethod(bm.callback)
      AsyncPage.processElementLabel({ elementMeta: bm, labelObject: props.labelObject, titleField: 'btnTitle' })
    })
  })
}

// ── Expose public API ─────────────────────────────────────────────────────────

defineExpose({
  coreUUID,
  meta,
  comSectionFieldMetaList,
  comFieldRefId,
  comForeFieldRefId,
  postUpdate,
  loadMetaData,
  clearValue,
  defRefreshPageFromSection,
  defRefreshContent,
  getRefreshContentMethod,
  getErrorHandleMethod,
  getBaseUUID,
  getVueMethod,
  executeVueMethod,
  getSectionLabel,
  checkSectionProcessButtonArray,
  initSectionProcessButton,
  genDefSectionFunctionMatrix,
  checkEqualsTrue,
  disabledByMethodName,
  checkValidateSave,
  checkValidateSubmit,
  getServiceManager,
})
</script>

<template>
  <span class="async-editor-union">
    <!--
      TODO: Replace with locally imported AsyncForeField and AsyncField components.
      The :ref bindings use computed IDs so parents can access child instances via $refs.
    -->
    <!-- async-fore-field renders fore-fields (label / decorative elements) -->
    <slot name="fore-field" />
    <!-- async-field renders the main input fields for the section -->
    <slot name="field" />
  </span>
</template>

<style scoped>
</style>
