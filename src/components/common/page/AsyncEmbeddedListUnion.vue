<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { AsyncPageStatic as AsyncPage } from '@/components/common/page/AsyncPage.vue'
import { ServiceUtilityHelper } from '@/utils/ServiceUtilityHelper'
import { ServiceCollectionsHelper } from '@/utils/ServiceCollectionsHelper'
import { ServiceVueUtility } from '@/utils/ServiceVueUtility'
import { ServiceValidatorHelper } from '@/utils/ServiceValidatorHelper'
import { ServiceExceptionHelper } from '@/utils/ServiceExceptionHelper'
import { ServiceClassCheck } from '@/utils/ServiceClassCheck'
import { getSectionFieldMetaList } from '@/components/common/page/AsyncSection.vue'

/**
 * AsyncEmbeddedListUnion
 * Manages elements within the core area of a page section inside the
 * <portlet-body> area, specifically for the "Union" type that contains a
 * table list. Extends AsyncUnion; converted from Vue 2 Options API to
 * Vue 3 Composition API.
 *
 * Because Vue 3 Composition API does not support mixins directly, shared
 * AsyncUnion logic is inlined here.
 *
 * Legacy service globals are stubbed with TODO comments until the
 * corresponding utilities are ported to this project:
 *   AsyncPage, ServiceUtilityHelper, ServiceVueUtility, ServiceCollectionsHelper,
 *   ServiceValidatorHelper, ServiceExceptionHelper, ServiceClassCheck,
 *   genRamdomPostIndex, ServiceDataTableFrame, PopPanelCompensateSection
 */

// ── TODO stubs ────────────────────────────────────────────────────────────────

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
  editModule?: unknown
  editModuleModal?: unknown
  deleteModule?: unknown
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
  postRefresh?: ((...args: unknown[]) => unknown) | string
  postRefreshContent?: ((...args: unknown[]) => unknown) | string
  scrollX?: boolean | string
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: unknown): void
}>()

// ── Internal state ────────────────────────────────────────────────────────────

const coreUUID = ref('')
const meta = reactive<Record<string, unknown>>({})

/** Template ref for the embedded data-table-frame component. */
const dataTableFrameRef = ref<{ loadModuleList: (opts: unknown) => void; searchModuleList: (opts: unknown) => void } | null>(null)

// ── Computed ──────────────────────────────────────────────────────────────────

/** Returns the merged field metadata list for this section. */
const comSectionFieldMetaList = computed(() =>
  getSectionFieldMetaList(props.sectionMeta)
)

/**
 * Returns the ref key used to address the data-table-frame child component.
 * Pattern: 'dataTableFrame<uuid>'
 */
const computedRefTableFrame = computed(() => `dataTableFrame${coreUUID.value}`)

/**
 * Returns the data item list for this section:
 * - undefined when the section is URL-driven (lazy loaded)
 * - the array at dataListPath when configured
 * - parentContent otherwise
 */
const computedDataItemList = computed(() =>
  AsyncEmbeddedListUnion_getDataItemList({
    sectionMeta: props.sectionMeta,
    parentVue: props.parentVue,
    parentContent: props.parentContent,
  })
)

// ── Static helper (mirrors original static method) ────────────────────────────

/**
 * Computes the data item list for the embedded table from the available sources.
 * @param oSettings.sectionMeta - The section metadata.
 * @param oSettings.parentVue - The parent Vue instance.
 * @param oSettings.parentContent - The parent content object or array.
 * @returns The data item array or undefined.
 */
function AsyncEmbeddedListUnion_getDataItemList(oSettings: {
  sectionMeta?: SectionMeta
  parentVue?: object
  parentContent?: object | unknown[]
}): unknown[] | undefined {
  const { sectionMeta, parentVue, parentContent } = oSettings
  if (sectionMeta && sectionMeta.url) return undefined
  if (sectionMeta?.dataListPath) {
    return ServiceUtilityHelper.fetchObjValueByPath(parentVue, sectionMeta.dataListPath) as unknown[] | undefined
  }
  if (parentContent && !ServiceCollectionsHelper.checkArrayFlag(parentContent)) return undefined
  return parentContent as unknown[] | undefined
}

// ── Lifecycle (created equivalent) ───────────────────────────────────────────

initSubComponents()
initCoreUUID()

// ── Methods ───────────────────────────────────────────────────────────────────

/**
 * Registers child component templates.
 * @todo Replace with locally imported ServiceDataTableFrame / PopPanelCompensateSection.
 */
function initSubComponentTemplate() {
  // TODO: register AsyncField and AsyncForeField via local import
}

/** Initialises sub-components; also conditionally registers ServiceDataTableFrame. */
function initSubComponents() {
  initSubComponentTemplate()
  // TODO: register ServiceDataTableFrame via local import
  if (ServiceClassCheck.checkPopPanelCompensateSection()) {
    // TODO: register PopPanelCompensateSection via local import
  }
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
 * [API Hook] Overrides the parent post-update hook. Initialises the table config
 * after business data is loaded from the backend.
 * @param _oSettings - Settings object (unused in this override).
 */
function postUpdate(_oSettings?: unknown) {
  initTableConfig()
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
 * Returns the embedded data-table-frame Vue component instance via $refs.
 * @returns The ServiceDataTableFrame instance, or null.
 */
function getRefTable() {
  return dataTableFrameRef.value
}

/**
 * Executes a search in the embedded data-table-frame.
 * @param oSettings - Search settings passed to the child component.
 */
function searchModule(oSettings?: unknown) {
  getRefTable()?.searchModuleList(oSettings)
}

/**
 * Validates the section before document-flow submission.
 * Checks that the embedded list is non-empty when requiredSubmit is set.
 * @returns An array of validation errors, or undefined if not required.
 */
function checkValidateSubmit(): unknown {
  const messagePrefix = (props.labelObject as Record<string, unknown>)?.[props.sectionMeta?.titleLabelKey ?? '']
  if (ServiceUtilityHelper.checkEqualsTrue({ value: props.sectionMeta?.requiredSubmit })) {
    return ServiceValidatorHelper.getDefValidateCheckArray({
      configList: [{
        valueContainer: ServiceUtilityHelper.convertMultiClassToDOMEquation(
          AsyncPage.genBasicTabClass(props.tabMeta)
        ),
        errorMessagePrefix: messagePrefix,
        validType: { defType: ServiceValidatorHelper.DEF_VALID_TYPE.NON_EMPTY_ARRAY },
        context: props.sectionMeta?.parentContentPath,
        value: computedDataItemList.value,
      }],
    })
  }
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
 * [Overwrite] Generates the default function matrix for process buttons in
 * a table-list section.
 * @returns The generated function matrix object.
 */
function genDefSectionFunctionMatrix(): Record<string, unknown> {
  const postRefreshContent = (AsyncPage.getServiceMethod(props.parentVue, props.sectionMeta?.postRefreshContent)
    ?? defRefreshContent) as (...args: unknown[]) => unknown
  const postRefresh = (AsyncPage.getServiceMethod(props.parentVue, props.sectionMeta?.postRefresh)
    ?? defRefreshPageFromSection) as (...args: unknown[]) => unknown
  const oSettings = {
    nodeId: props.sectionMeta?.sectionId,
    refItemName: props.sectionMeta?.refItemName,
    detailedPageUrl: props.sectionMeta?.detailedPageUrl,
    deleteModuleUrl: props.sectionMeta?.deleteModuleUrl,
    getBaseUUIDCallback: (props.parentVue as { getBaseUUID?: () => unknown })?.getBaseUUID,
    parentVue: props.parentVue,
    comRefPanelCompSection: props.parentCompensation,
    postRefreshContent,
    postRefresh,
    errorHandle: (props.parentVue as { errorHandle?: unknown })?.errorHandle,
  }
  try {
    AsyncPage.checkGenerateSubNodeFunctionMatrix(oSettings)
  } catch (ex) {
    ServiceExceptionHelper.handleException({ handleCategory: ServiceExceptionHelper.HANDLE_CATEGORY.CONSOLE, exception: ex })
  }
  return AsyncPage.generateSubNodeFunctionMatrix(oSettings)
}

/**
 * Initialises the embedded table with resolved callbacks, field metadata,
 * and section configuration. Called by postUpdate.
 */
function initTableConfig() {
  let editModule = AsyncPage.getServiceMethod(props.parentVue, props.sectionMeta?.editModule)
  let postRefreshContent = AsyncPage.getServiceMethod(props.parentVue, props.sectionMeta?.postRefreshContent)
  postRefreshContent = postRefreshContent ?? defRefreshContent as typeof postRefreshContent
  let postRefresh = AsyncPage.getServiceMethod(props.parentVue, props.sectionMeta?.postRefresh)
  postRefresh = postRefresh ?? defRefreshPageFromSection as typeof postRefresh
  let editModuleModal = AsyncPage.getServiceMethod(props.parentVue, props.sectionMeta?.editModuleModal)
  let deleteModule = AsyncPage.getServiceMethod(props.parentVue, props.sectionMeta?.deleteModule)

  const oSettings = {
    nodeId: props.sectionMeta?.sectionId,
    refItemName: props.sectionMeta?.refItemName,
    detailedPageUrl: props.sectionMeta?.detailedPageUrl,
    deleteModuleUrl: props.sectionMeta?.deleteModuleUrl,
    editModuleModalFlag: checkEqualsTrue(props.sectionMeta?.editModuleModalFlag),
    editModuleFlag: checkEqualsTrue(props.sectionMeta?.editModuleFlag),
    deleteModuleFlag: checkEqualsTrue(props.sectionMeta?.deleteModuleFlag),
    getBaseUUIDCallback: (props.parentVue as { getBaseUUID?: () => unknown })?.getBaseUUID,
    parentVue: props.parentVue,
    comRefPanelCompSection: props.parentCompensation,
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

  if (checkEqualsTrue(props.sectionMeta?.editModuleModalFlag)) {
    editModuleModal = editModuleModal ?? (defFunctionMatrix as { editModuleModal?: typeof editModuleModal }).editModuleModal
  }
  if (checkEqualsTrue(props.sectionMeta?.editModuleFlag)) {
    editModule = editModule ?? (defFunctionMatrix as { editModule?: typeof editModule }).editModule
  }
  if (checkEqualsTrue(props.sectionMeta?.deleteModuleFlag)) {
    deleteModule = deleteModule ?? (defFunctionMatrix as { deleteModule?: typeof deleteModule }).deleteModule
  }

  // Resolve icon arrays in fieldMetaList
  const fieldMetaList = comSectionFieldMetaList.value
  if (ServiceCollectionsHelper.checkArrayFlag(fieldMetaList)) {
    ServiceCollectionsHelper.traverseList(fieldMetaList as unknown[], (fieldMeta) => {
      const fm = fieldMeta as { iconArray?: unknown }
      const iconArrayFunc = AsyncPage.getServiceMethod(getServiceManager(), fm.iconArray)
      fm.iconArray = typeof iconArrayFunc === 'function' ? iconArrayFunc() : fm.iconArray
    })
  }

  const oTableSettings: Record<string, unknown> = {
    editModule,
    editModuleModal,
    deleteModule,
    buildSearchData: (props.parentVue as { buildSearchData?: unknown })?.buildSearchData,
    scrollX: true,
    label: props.labelObject,
    errorHandle: (props.parentVue as { errorHandle?: unknown })?.errorHandle,
    busyLoader: (props.parentVue as { getPageRef?: () => { getBusyLoader?: () => unknown } })?.getPageRef?.()?.getBusyLoader?.(),
    url: props.sectionMeta?.url,
    fieldMetaList,
    customActionMetaList: props.sectionMeta?.customActionMetaList,
  }
  getRefTable()?.loadModuleList(oTableSettings)
}

// ── Inlined AsyncUnion shared helpers ─────────────────────────────────────────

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
 * Returns a localised label string by dot-separated path.
 * @param labelPath - Dot-separated path into labelObject.
 */
function getSectionLabel(labelPath: unknown): unknown {
  if (props.labelObject) {
    return ServiceUtilityHelper.fetchObjValueByPath(props.labelObject, labelPath)
  }
}

/**
 * Checks whether a value or a named method returns a truthy result.
 * @param value - A boolean, method name string, or function.
 */
function checkEqualsTrue(value: unknown): boolean {
  return AsyncPage.equalsTrueByVueMethod({ value, parentVue: props.parentVue })
}

// ── Expose public API ─────────────────────────────────────────────────────────

defineExpose({
  coreUUID,
  meta,
  comSectionFieldMetaList,
  computedRefTableFrame,
  computedDataItemList,
  postUpdate,
  loadMetaData,
  clearValue,
  searchModule,
  getRefTable,
  checkValidateSave,
  checkValidateSubmit,
  genDefSectionFunctionMatrix,
  initTableConfig,
  getServiceManager,
})
</script>

<template>
  <span>
    <!-- Embedded process button area (visible when embedProcessButtonMeta is set) -->
    <div v-if="!!(sectionMeta && sectionMeta.embedProcessButtonMeta)" class="row">
      <div class="col-sm-6">
        <div>
          <!--
            TODO: Replace with locally imported EmbeddedProcessButtonArray component.
            Bindings mirror the original getSectionEmbeddedButtonArea() string template.
          -->
          <slot name="process-buttons" />
        </div>
      </div>
    </div>
    <!-- Embedded data table frame -->
    <div class="row">
      <!--
        TODO: Replace with locally imported ServiceDataTableFrame component and bind
        :ref="computedRefTableFrame" :data-item-list="computedDataItemList"
      -->
      <slot name="data-table" />
    </div>
  </span>
</template>

<style scoped>
</style>
