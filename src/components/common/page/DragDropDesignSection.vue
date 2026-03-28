<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { ServiceUtilityHelper } from '@/utils/ServiceUtilityHelper'
import { ServiceVueUtility } from '@/utils/ServiceVueUtility'
import { ServiceClassCheck } from '@/utils/ServiceClassCheck'
import { ServiceExceptionHelper } from '@/utils/ServiceExceptionHelper'
import { ServiceHttpRequestHelper } from '@/utils/ServiceHttpRequestHelper'

/**
 * DragDropDesignSection
 * A drag-and-drop UI design section that renders header controls,
 * a central design area with side cards, and a right-side field palette.
 * Converted from Vue 2 Options API (Vue.extend / mixins: [AsyncSection]) to Vue 3 Composition API.
 *
 * Legacy globals stubbed with TODO comments:
 *   AsyncPage, ServiceUtilityHelper, ServiceVueUtility, ServiceClassCheck,
 *   ServiceExceptionHelper, ServiceExtensionSettingManager, ServiceHttpRequestHelper,
 *   genRamdomPostIndex
 */

// ── TODO stubs ────────────────────────────────────────────────────────────────
// TODO: replace AsyncPage with ported module
const AsyncPage = {
  METHOD: { LOAD_META_DATA: 'loadMetaData' },
  pageCategory: { EDITPANEL: 'EDITPANEL' },
  getVueMethod: (_o: unknown) => undefined as unknown,
  equalsTrueByVueMethod: (_o: unknown) => false,
  getServiceMethod: (_v: unknown, _m: unknown) => undefined as unknown,
  defRefreshPageFromSection: (_o: unknown) => {},
  genFuncEditModule: (_url: string) => (() => {}),
  genFuncEditModuleModal: (_o: unknown) => (() => {}),
} as const


// TODO: replace ServiceExtensionSettingManager with ported module
const ServiceExtensionSettingManager = {
  constants: { dragItemCategory: { UIControlExtension: 'UIControlExtension', ServiceExtendFieldSetting: 'ServiceExtendFieldSetting' } },
  tabPageSetting: { serScreenDesignSection: 'serScreenDesignSection' },
} as const

// TODO: replace genRamdomPostIndex with ported utility
function genRamdomPostIndex(): string {
  return Math.random().toString(36).slice(2, 10)
}

// ── Types ─────────────────────────────────────────────────────────────────────

export interface SectionMeta {
  sectionId?: string
  sectionColClass?: string
  titleLabelKey?: string
  titleLabel?: string
  titleIcon?: string
  titleHelpKey?: string
  headerAction?: unknown
  updatedByUidPath?: string
  updatedByNamePath?: string
  updatedDatePath?: string
  messageResponsePath?: string
  headerPostButtonArray?: unknown[]
  disabled?: string | boolean | ((...args: unknown[]) => boolean)
  dragDropMeta?: DragDropMeta
  [key: string]: unknown
}

/** Configuration object for the drag-drop section's data and UI bindings. */
export interface DragDropMeta {
  headerControlListPath?: string
  headerControlListRequest?: DataRequest
  rightSideControlListPath?: string
  rightSideControlListRequest?: DataRequest
  centralSectionListPath?: string
  centralSectionListRequest?: DataRequest
  getSideControlListInCentral?: (centralControl: unknown) => unknown[]
  [key: string]: unknown
}

export interface DataRequest {
  url: string
  method?: string
  requestData?: unknown
  skipCheckError?: unknown
  errorHandle?: unknown
  useRawResponse?: boolean
  postHandle?: (data: unknown) => void
}

export interface PageMeta {
  parentVue?: Record<string, unknown>
  serviceManager?: unknown
  pageCategory?: string
}

// ── Props & emits ─────────────────────────────────────────────────────────────

const props = defineProps<{
  parentContent?: object | unknown[]
  parentVue?: Record<string, unknown>
  pageMeta?: PageMeta
  parentCompensation?: object
  tabMeta?: object
  sectionMeta?: SectionMeta
  labelObject?: Record<string, string>
  hidden?: boolean | string | ((...args: unknown[]) => boolean)
  refreshEditView?: Function | object | string
  errorHandle?: Function | object | string
}>()

// ── Internal state ────────────────────────────────────────────────────────────

const coreUUID = ref(genRamdomPostIndex())

const cache = reactive<{
  headerControlList: unknown[]
  rightSideControlList: unknown[]
  centralSectionList: unknown[]
}>({
  headerControlList: [],
  rightSideControlList: [],
  centralSectionList: [],
})

/** Tracks the item currently being dragged, if any. */
let draggingItem: Record<string, unknown> | null = null

// ── Computed ──────────────────────────────────────────────────────────────────

/** Section column class defaulting to col-md-12. */
const computedSecColClass = computed(() => props.sectionMeta?.sectionColClass ?? 'col-md-12')

/** Bootstrap collapse panel id. */
const computedBgId = computed(() => 'bg_' + (props.sectionMeta?.titleLabelKey ?? '') + coreUUID.value)

/** Template ref name for portlet header. */
const comRefHeader = computed(() => 'header-' + coreUUID.value)

/** Template ref name for core union placeholder (unused; no single union in this section). */
const comRefCoreUnion = computed(() => 'core-union-' + coreUUID.value)

/** Template ref name for optional pop-panel-compensate-section. */
const comRefPanelCompSection = computed(() => 'refPanelCompSection' + coreUUID.value)

/** Reactive list of header control items rendered in the design area header row. */
const comHeaderControlList = computed(() => cache.headerControlList)

/** Reactive list of right-side palette controls. */
const comRightSideControlList = computed(() => cache.rightSideControlList)

/** Reactive list of central section descriptors. */
const comCentralSectionList = computed(() => cache.centralSectionList)

/** Path-resolved "updated by" UID. */
const computedUpdateByUid = computed(() =>
  props.parentContent && props.sectionMeta?.updatedByUidPath
    ? ServiceUtilityHelper.fetchObjValueByPath(props.parentContent, props.sectionMeta.updatedByUidPath)
    : undefined
)

/** Path-resolved "updated by" name. */
const computedUpdateByName = computed(() =>
  props.parentContent && props.sectionMeta?.updatedByNamePath
    ? ServiceUtilityHelper.fetchObjValueByPath(props.parentContent, props.sectionMeta.updatedByNamePath)
    : undefined
)

/** Path-resolved last-updated date. */
const computedUpdateDate = computed(() =>
  props.parentContent && props.sectionMeta?.updatedDatePath
    ? ServiceUtilityHelper.fetchObjValueByPath(props.parentContent, props.sectionMeta.updatedDatePath)
    : undefined
)

/** Path-resolved message-response metadata. */
const computedMessageMeta = computed(() =>
  props.parentVue && props.sectionMeta?.messageResponsePath
    ? ServiceUtilityHelper.fetchObjValueByPath(props.parentContent, props.sectionMeta.messageResponsePath)
    : undefined
)

/** Section visibility flag. */
const comVisibleFlag = computed(() => {
  if (props.hidden) {
    if (typeof props.hidden === 'boolean') return !props.hidden
    return !AsyncPage.getServiceMethod(props.pageMeta?.serviceManager, props.hidden)
  }
  return true
})

// ── Helpers ───────────────────────────────────────────────────────────────────

/** Returns the portlet head component name depending on page category. */
function getPortletHeadCls(): string {
  return props.pageMeta?.pageCategory === AsyncPage.pageCategory.EDITPANEL
    ? 'control-portlet-head'
    : 'portlet-head-ele'
}

/** Returns the DOM element id for this section. */
function getSectionElementId(): string {
  return 'async-section-' + (props.sectionMeta?.sectionId ?? '')
}

/** Refreshes the page from this section using the default strategy. */
function defRefreshPageFromSection() {
  AsyncPage.defRefreshPageFromSection({ vm: { props } })
}

/** Returns the base UUID from the root page Vue instance. */
function getBaseUUID(): unknown {
  return (props.pageMeta?.parentVue as Record<string, unknown> | undefined)?.getBaseUUID?.()
}

/**
 * Returns true when the pop-panel-compensate-section class is available.
 * @returns Boolean flag from ServiceClassCheck.
 */
function checkPopPanelCompensateSection(): boolean {
  // TODO: replace with ServiceClassCheck.checkPopPanelCompensateSection when ported
  return ServiceClassCheck.checkPopPanelCompensateSection()
}

/** Returns any header post-button arrays. */
function getHeaderPostButtonArray(): unknown[] {
  return Array.isArray(props.sectionMeta?.headerPostButtonArray)
    ? props.sectionMeta!.headerPostButtonArray!
    : []
}

// ── DragDropDesignSection helpers (static-equivalent) ────────────────────────

/**
 * Resolves a property that can be a string literal, a path into the inputPara object,
 * or a function called with inputPara.
 * @param oSettings.property - Raw property value (string, function, or undefined).
 * @param oSettings.inputPara - The current loop item.
 * @param oSettings.inputParaPath - Property name on inputPara to look up when property is absent.
 */
function getStringOrFunction(oSettings: {
  property: unknown
  inputPara?: unknown
  inputParaPath?: string
  secondProperty?: unknown
  secondInputParaPath?: string
}): unknown {
  const { property, inputPara, inputParaPath } = oSettings
  if (typeof property === 'string') return property
  if (inputParaPath && inputPara) return (inputPara as Record<string, unknown>)[inputParaPath]
  if (typeof property === 'function') return property(inputPara)
  return undefined
}

/**
 * Resolves a property that can be a boolean/string literal, a path into inputPara,
 * or a function called with inputPara, normalising the result to a boolean.
 * @param oSettings.property - Raw property value.
 * @param oSettings.inputPara - The current loop item.
 * @param oSettings.inputParaPath - Property name on inputPara to look up.
 */
function getBooleanOrFunction(oSettings: {
  property: unknown
  inputPara?: unknown
  inputParaPath?: string
}): boolean {
  const { property, inputPara, inputParaPath } = oSettings
  if (typeof property === 'string' || typeof property === 'boolean') {
    return ServiceUtilityHelper.checkEqualsTrue(property)
  }
  if (inputParaPath && inputPara) {
    return ServiceUtilityHelper.checkEqualsTrue((inputPara as Record<string, unknown>)[inputParaPath])
  }
  if (typeof property === 'function') return property(inputPara)
  return false
}

// ── String/function meta helpers ─────────────────────────────────────────────

/**
 * Generic helper that reads a dragDropMeta property and resolves it
 * via getStringOrFunction, optionally falling back to a second property.
 */
function getMetaStringOrFunction(oSettings: {
  property: string
  inputPara?: unknown
  inputParaPath?: string
  secondProperty?: string
  secondInputParaPath?: string
}): unknown {
  const dm = props.sectionMeta?.dragDropMeta ?? {}
  const property = dm[oSettings.property]
  const inputParaPath = oSettings.inputParaPath ? dm[oSettings.inputParaPath] as string : undefined
  let value = getStringOrFunction({ property, inputPara: oSettings.inputPara, inputParaPath })
  if (value) return value
  if (oSettings.secondProperty) {
    const secondProperty = dm[oSettings.secondProperty]
    const secondInputParaPath = oSettings.secondInputParaPath ? (dm[oSettings.secondInputParaPath] as string) : undefined
    value = getStringOrFunction({ property: secondProperty, inputPara: oSettings.inputPara, inputParaPath: secondInputParaPath })
  }
  return value
}

/**
 * Generic helper that reads a dragDropMeta property and resolves it
 * via getBooleanOrFunction.
 */
function getMetaBooleanOrFunction(oSettings: {
  property: string
  inputPara?: unknown
  inputParaPath?: string
}): boolean {
  const dm = props.sectionMeta?.dragDropMeta ?? {}
  const property = dm[oSettings.property]
  return getBooleanOrFunction({ property, inputPara: oSettings.inputPara, inputParaPath: oSettings.inputParaPath })
}

// ── Column / icon / text accessors ───────────────────────────────────────────

/** @param headerControl - Header control data item. @returns Icon CSS class. */
function getHeaderControlIconClass(headerControl: unknown): unknown {
  return getMetaStringOrFunction({ inputPara: headerControl, property: 'headerControlIconClass', inputParaPath: 'centralSecColClass' })
}

/** @param headerControl - Header control data item. @returns Display text. */
function getHeaderControlText(headerControl: unknown): unknown {
  return getMetaStringOrFunction({ inputPara: headerControl, property: 'headerText', inputParaPath: 'headerTextPath' })
}

/** @param centralControl - Central section data item. @returns Column CSS class. */
function getCentralSecColClass(centralControl: unknown): unknown {
  return getMetaStringOrFunction({ inputPara: centralControl, property: 'centralSecColClass', inputParaPath: 'centralSecColClassPath' })
}

/** @param centralSec - Central section data item. @returns Header icon CSS class. */
function getCentralSecHeaderIconClass(centralSec: unknown): unknown {
  return getMetaStringOrFunction({ inputPara: centralSec, property: 'centralSecHeaderIconClass', inputParaPath: 'centralSecHeaderIconClassPath' })
}

/** @param centralSec - Central section data item. @returns Header text. */
function getCentralSecHeaderText(centralSec: unknown): unknown {
  return getMetaStringOrFunction({ inputPara: centralSec, property: 'centralSecHeaderText', inputParaPath: 'centralSecHeaderTextPath' })
}

/** @param centralControl - Central control data item. @returns Side header title. */
function getCenControlSideHeaderTitle(centralControl: unknown): unknown {
  return getMetaStringOrFunction({ inputPara: centralControl, property: 'cenControlSideHeaderTitle', secondProperty: 'sideHeaderTitle', secondInputParaPath: 'sideHeaderTitlePath' })
}

/** @param centralControl - Central control data item. @returns Side header icon CSS class. */
function getCenControlSideHeaderIconClass(centralControl: unknown): unknown {
  return getMetaStringOrFunction({ inputPara: centralControl, property: 'cenControlSideHeaderIconClass', secondProperty: 'sideHeaderIconClass' })
}

/** @param centralControl - Central control data item. @returns Side header left icon CSS class. */
function getCenControlSideHeaderLeftIconClass(centralControl: unknown): unknown {
  return getMetaStringOrFunction({ inputPara: centralControl, property: 'cenControlSideHeaderLeftIconClass', secondProperty: 'sideHeaderLeftIconClass' })
}

/** @param centralControl - Central control data item. @returns Side header CSS class. */
function getCenControlSideHeaderClass(centralControl: unknown): unknown {
  return getMetaStringOrFunction({ inputPara: centralControl, property: 'cenControlSideHeaderClass', secondProperty: 'sideHeaderClass' })
}

/** @param centralControl - Central control data item. @returns Side text. */
function getCenControlSideText(centralControl: unknown): unknown {
  return getMetaStringOrFunction({ inputPara: centralControl, property: 'cenControlSideText', secondProperty: 'sideText' })
}

/** @param centralControl - Central control data item. @returns Side icon CSS class. */
function getCenControlSideIconClass(centralControl: unknown): unknown {
  return getMetaStringOrFunction({ inputPara: centralControl, property: 'cenControlSideIconClass', secondProperty: 'sideIconClass' })
}

/** @param centralControl - Central control data item. @returns Whether to show the header left icon. */
function showCenControlSideHeaderLeftIcon(centralControl: unknown): boolean {
  return getMetaBooleanOrFunction({ inputPara: centralControl, property: 'showCenControlSideHeaderLeftIcon', inputParaPath: 'showCenControlSideHeaderLeftIconPath' })
}

/** @param sideControl - Right-side palette control. @returns Header title. */
function getSideHeaderTitle(sideControl: unknown): unknown {
  return getMetaStringOrFunction({ inputPara: sideControl, property: 'sideHeaderTitle', inputParaPath: 'sideHeaderTitlePath' })
}

/** @param sideControl - Right-side palette control. @returns Header icon CSS class. */
function getSideHeaderIconClass(sideControl: unknown): unknown {
  return getMetaStringOrFunction({ inputPara: sideControl, property: 'sideHeaderIconClass' })
}

/** @param sideControl - Right-side palette control. @returns Header left icon CSS class. */
function getSideHeaderLeftIconClass(sideControl: unknown): unknown {
  return getMetaStringOrFunction({ inputPara: sideControl, property: 'sideHeaderLeftIconClass' })
}

/** @param sideControl - Right-side palette control. @returns Header CSS class. */
function getSideHeaderClass(sideControl: unknown): unknown {
  return getMetaStringOrFunction({ inputPara: sideControl, property: 'sideHeaderClass' })
}

/** @param sideControl - Right-side palette control. @returns Display text. */
function getSideText(sideControl: unknown): unknown {
  return getMetaStringOrFunction({ inputPara: sideControl, property: 'sideText', inputParaPath: 'sideTextPath' })
}

/** @param sideControl - Right-side palette control. @returns Side icon CSS class. */
function getSideIconClass(sideControl: unknown): unknown {
  return getMetaStringOrFunction({ inputPara: sideControl, property: 'sideIconClass' })
}

/** @param sideControl - Right-side palette control. @returns Whether to show the header left icon. */
function showSideHeaderLeftIcon(sideControl: unknown): unknown {
  return getMetaStringOrFunction({ inputPara: sideControl, property: 'sideHeaderLeftIcon' })
}

/**
 * Returns the side-control list for a central section by delegating to
 * the dragDropMeta.getSideControlListInCentral function.
 * @param centralControl - The central section item.
 * @returns Array of side controls.
 */
function getSideControlListInCentral(centralControl: unknown): unknown[] {
  const fn = props.sectionMeta?.dragDropMeta?.getSideControlListInCentral
  if (typeof fn === 'function') return fn(centralControl)
  return []
}

/**
 * Generates an edit callback for a central-side control using its detailedPageUrl.
 * @param centralControl - The central section item.
 * @returns The edit function, or undefined if no URL is configured.
 */
function editCenControlSide(centralControl: unknown): unknown {
  const detailedPageUrl = getMetaStringOrFunction({ inputPara: centralControl, property: 'centralSideDetailedPageUrl', secondProperty: 'sideDetailedPageUrl' })
  if (detailedPageUrl) return AsyncPage.genFuncEditModule(detailedPageUrl as string)
  return undefined
}

/**
 * Generates a modal-edit callback for a central-side control using its refItemName.
 * @param centralControl - The central section item.
 * @returns The modal-edit function, or undefined if no refItemName is configured.
 */
function editModalCenControlSide(centralControl: unknown): unknown {
  const sideRefItemName = getMetaStringOrFunction({ inputPara: centralControl, property: 'centralSideRefItemName', secondProperty: 'sideRefItemName' })
  if (sideRefItemName) {
    return AsyncPage.genFuncEditModuleModal({
      refItemName: sideRefItemName,
      parentVue: props.parentVue,
      postRefresh: (props.parentVue as Record<string, unknown> | undefined)?.postRefresh,
    })
  }
  return undefined
}

/**
 * Generates an edit callback for a right-side palette control using its detailedPageUrl.
 * @param sideControl - The right-side control.
 * @returns The edit function, or undefined.
 */
function editSideControl(sideControl: unknown): unknown {
  const url = getMetaStringOrFunction({ inputPara: sideControl, property: 'sideDetailedPageUrl' })
  if (url) return AsyncPage.genFuncEditModule(url as string)
  return undefined
}

/**
 * Generates a modal-edit callback for a right-side palette control.
 * Falls back to a page-URL edit when a refItemName is configured.
 * @param sideControl - The right-side control.
 * @returns The modal-edit function, or undefined.
 */
function editModalSideControl(sideControl: unknown): unknown {
  const url = getMetaStringOrFunction({ inputPara: sideControl, property: 'sideDetailedPageUrl' })
  if (url) return AsyncPage.genFuncEditModule(url as string)
  const refItemName = getMetaStringOrFunction({ inputPara: sideControl, property: 'sideRefItemName' })
  if (refItemName) {
    return AsyncPage.genFuncEditModuleModal({
      refItemName,
      parentVue: props.parentVue,
      postRefresh: (props.parentVue as Record<string, unknown> | undefined)?.postRefresh,
    })
  }
  return undefined
}

/**
 * Returns true when a central section is a pure label / separator (no controls).
 * @param centralSection - The central section item.
 */
function checkLabelSection(centralSection: unknown): boolean {
  return ServiceUtilityHelper.checkEqualsTrue((centralSection as Record<string, unknown>)?.labelFlag)
}

// ── Drag-and-drop event handlers ──────────────────────────────────────────────

/**
 * Allows a drop event on the central design area by preventing the browser default.
 * @param ev - The drag-over DOM event.
 */
function allowDropInCentral(ev: DragEvent) {
  ev.preventDefault()
}

/**
 * Records the dragging item when a right-side control drag starts.
 * @param _headerControl - The header control being dragged (unused currently).
 * @param ev - The dragstart DOM event.
 */
function dragHeaderControlStart(_headerControl: unknown, ev: DragEvent) {
  // TODO: replace inputControlType reference with ported data model
  // draggingItem = inputControlType
  // draggingItem.dragItemCategory = ServiceExtensionSettingManager.constants.dragItemCategory.UIControlExtension
  ;(ev.target as HTMLElement)?.setAttribute('draggable', 'true')
  ev.dataTransfer?.setData('object', JSON.stringify(_headerControl))
}

/**
 * Handles a drop onto a header control area by posting the dropped control data.
 * @param headerControl - The target header control.
 * @param ev - The drop DOM event.
 */
function dropHeaderControlInCentral(headerControl: unknown, ev: DragEvent) {
  ev.preventDefault()
  // TODO: replace $http with fetch/axios and serExtendPageSection reference when ported
  console.warn('DragDropDesignSection.dropHeaderControlInCentral: $http not yet ported', headerControl)
}

/**
 * Handles a drop onto a central section area by posting the dragged field data.
 * @param serExtendPageSection - The target central section.
 * @param ev - The drop DOM event.
 */
function dropInCentralSection(serExtendPageSection: unknown, ev: DragEvent) {
  ev.preventDefault()
  if (!draggingItem) return
  // TODO: replace $http with fetch/axios when ported
  // TODO: replace ServiceExtensionSettingManager references when ported
  console.warn('DragDropDesignSection.dropInCentralSection: $http not yet ported', serExtendPageSection)
}

// ── Data-loading helpers ──────────────────────────────────────────────────────

/**
 * Fills one cache entry from either a path lookup or an HTTP request.
 * @param oSettings.dataPathProperty - Name of the dragDropMeta property holding a data path.
 * @param oSettings.dataRequestProperty - Name of the dragDropMeta property holding a DataRequest.
 * @param oSettings.cachePath - Key in cache to update.
 */
function fillInitialDataInCache(oSettings: {
  dataPathProperty: string
  dataRequestProperty: string
  cachePath: 'headerControlList' | 'rightSideControlList' | 'centralSectionList'
}) {
  const dm = props.sectionMeta?.dragDropMeta ?? {}
  const dataPath = dm[oSettings.dataPathProperty] as string | undefined
  const dataRequest = dm[oSettings.dataRequestProperty] as DataRequest | undefined
  const { cachePath } = oSettings

  if (dataPath) {
    const list = ServiceUtilityHelper.fetchObjValueByPath(props.parentVue, dataPath)
    cache[cachePath] = list as unknown[] ?? []
  } else if (dataRequest) {
    // TODO: replace with fetch/axios when ported
    ServiceUtilityHelper.extendObject(undefined, {
      url: dataRequest.url,
      method: dataRequest.method ?? 'get',
      requestData: dataRequest.requestData,
      postHandle(oData: unknown) {
        const content = dataRequest.useRawResponse ? oData : (oData as Record<string, unknown>)?.content
        cache[cachePath] = content as unknown[] ?? []
        dataRequest.postHandle?.(oData)
      },
    })
  }
}

/**
 * Initialises the drag-drop panel by loading all three data lists.
 * Raises an exception when dragDropMeta is not configured.
 */
function initDragDropPanel() {
  if (!props.sectionMeta?.dragDropMeta) {
    // TODO: replace with ServiceExceptionHelper.raiseException when ported
    ServiceExceptionHelper.raiseException({
      exceptionType: ServiceExceptionHelper.EXCEPTION_TYPE.AsyncControlException,
      errorCode: 'paraMissPopupConfigureDragDrop',
      paras: ['dragDropMeta'],
    })
    return
  }
  fillInitialDataInCache({ dataPathProperty: 'headerControlListPath', dataRequestProperty: 'headerControlListRequest', cachePath: 'headerControlList' })
  fillInitialDataInCache({ dataPathProperty: 'rightSideControlListPath', dataRequestProperty: 'rightSideControlListRequest', cachePath: 'rightSideControlList' })
  fillInitialDataInCache({ dataPathProperty: 'centralSectionListPath', dataRequestProperty: 'centralSectionListRequest', cachePath: 'centralSectionList' })
}

// ── API hooks ─────────────────────────────────────────────────────────────────

/**
 * [API Hook] Post-update hook: initialises the drag-drop panel with fresh data.
 * @param _oSettings - Settings from the caller (not used here).
 */
function postUpdate(_oSettings?: unknown) {
  initDragDropPanel()
}

/**
 * [API Hook] Refreshes field-level metadata.
 * @param oSettings - Settings from the caller.
 */
function loadMetaData(oSettings?: unknown) {
  ServiceVueUtility.batchExecuteSubRefMethod(
    ServiceUtilityHelper.extendObject(oSettings, {
      vm: { $refs: {} },
      methodName: AsyncPage.METHOD.LOAD_META_DATA,
    })
  )
}

// ── Expose public API ─────────────────────────────────────────────────────────

defineExpose({
  coreUUID,
  cache,
  postUpdate,
  loadMetaData,
  getSectionElementId,
  defRefreshPageFromSection,
  initDragDropPanel,
})
</script>

<template>
  <div
    v-if="comVisibleFlag"
    :id="getSectionElementId()"
    :class="computedSecColClass"
    class="async-section"
  >
    <div class="portlet">
      <!-- Portlet header — TODO: replace tag with imported PortletHeadEle when ported -->
      <portlet-head-ele
        :ref="comRefHeader"
        :label-object="labelObject"
        :collapse-id="computedBgId"
        :page-meta="pageMeta"
        :updated-by-uid="computedUpdateByUid"
        :updated-by-name="computedUpdateByName"
        :updated-date="computedUpdateDate"
        :message-response="computedMessageMeta"
        :title-icon="sectionMeta?.titleIcon"
        :title-label="sectionMeta?.titleLabel"
        :title-label-key="sectionMeta?.titleLabelKey"
        :help-key="sectionMeta?.titleHelpKey"
        v-bind="$attrs"
      />

      <div :id="computedBgId" class="panel-collapse collapse in">
        <div class="portlet-body">
          <div class="row">
            <!-- Header controls row -->
            <div class="col-md-10 designAreaHead row">
              <div
                v-for="(headerControl, index) in comHeaderControlList"
                :key="index"
                @drop="dropHeaderControlInCentral(headerControl, $event)"
                @dragstart="dragHeaderControlStart(headerControl, $event)"
              >
                <!-- TODO: replace tag with imported DragHeaderCard when ported -->
                <drag-header-card
                  :icon-class="getHeaderControlIconClass(headerControl)"
                  :text="getHeaderControlText(headerControl)"
                />
              </div>
            </div>

            <!-- Central design area + right-side palette -->
            <div class="col-md-10 designArea row">
              <div
                v-for="(centralSection, index) in comCentralSectionList"
                :key="index"
                @drop="dropInCentralSection(centralSection, $event)"
                @dragover="allowDropInCentral($event)"
              >
                <!-- Label / separator section -->
                <div v-if="checkLabelSection(centralSection)">
                  <div class="clearfix" />
                  <div class="portlet">
                    <div class="portlet-heading bg-lightgrey">
                      <h4 class="portlet-title">
                        <i :class="getCentralSecHeaderIconClass(centralSection)" />
                        {{ (centralSection as Record<string, unknown>).label }}
                      </h4>
                      <div class="clearfix" />
                    </div>
                  </div>
                </div>

                <!-- Normal central section -->
                <div v-else :class="getCentralSecColClass(centralSection)">
                  <div class="portlet">
                    <div class="portlet-heading bg-lightgrey">
                      <h4 class="portlet-title">
                        <i :class="getCentralSecHeaderIconClass(centralSection)" />
                        {{ getCentralSecHeaderText(centralSection) }}
                      </h4>
                      <div class="portlet-embeddAction">
                        <a @click="editCenControlSide(centralSection)">
                          <i class="fa fa-gear content-lightblue" />
                        </a>
                      </div>
                      <div class="clearfix" />
                    </div>

                    <div class="portlet-body">
                      <div class="row">
                        <div
                          v-for="(centralControlSide, idx) in getSideControlListInCentral(centralSection)"
                          :key="idx"
                        >
                          <!-- TODO: replace tag with imported DragSideCard when ported -->
                          <drag-side-card
                            :header-title="getCenControlSideHeaderTitle(centralControlSide)"
                            :header-icon-class="getCenControlSideHeaderIconClass(centralControlSide)"
                            :header-left-icon-class="getCenControlSideHeaderLeftIconClass(centralControlSide)"
                            :header-class="getCenControlSideHeaderClass(centralControlSide)"
                            :text="getCenControlSideText(centralControlSide)"
                            :icon-class="getCenControlSideIconClass(centralControlSide)"
                            :show-header-left-icon="showCenControlSideHeaderLeftIcon(centralControlSide)"
                            :edit-callback="editCenControlSide(centralControlSide)"
                            :edit-modal-callback="editModalCenControlSide(centralControlSide)"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Right-side field palette -->
              <div class="col-md-2">
                <div
                  v-for="(rightSideControl, index) in comRightSideControlList"
                  :key="index"
                  @dragstart="(ev) => { draggingItem = rightSideControl as Record<string, unknown>; (ev.target as HTMLElement).setAttribute('draggable','true') }"
                  @dragend="(ev) => { (ev.target as HTMLElement).removeAttribute('draggable') }"
                  @drop="(ev) => ev.preventDefault()"
                >
                  <!-- TODO: replace tag with imported DragSideCard when ported -->
                  <drag-side-card
                    :header-title="getSideHeaderTitle(rightSideControl)"
                    :header-icon-class="getSideHeaderIconClass(rightSideControl)"
                    :header-left-icon-class="getSideHeaderLeftIconClass(rightSideControl)"
                    :header-class="getSideHeaderClass(rightSideControl)"
                    :text="getSideText(rightSideControl)"
                    :icon-class="getSideIconClass(rightSideControl)"
                    :show-header-left-icon="showSideHeaderLeftIcon(rightSideControl)"
                    :edit-callback="editSideControl(rightSideControl)"
                    :edit-modal-callback="editModalSideControl(rightSideControl)"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Optional pop-panel compensation — TODO: replace with imported PopPanelCompensateSection when ported -->
      <pop-panel-compensate-section
        v-if="checkPopPanelCompensateSection()"
        :ref="comRefPanelCompSection"
      />
    </div>
  </div>
</template>

<style scoped>
</style>
