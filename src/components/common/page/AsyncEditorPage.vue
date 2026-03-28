<script setup lang="ts">
import { ref, computed, getCurrentInstance } from 'vue'
import { ServiceUtilityHelper } from '@/utils/ServiceUtilityHelper'
import { ServiceCollectionsHelper } from '@/utils/ServiceCollectionsHelper'
import { ServiceClassCheck } from '@/utils/ServiceClassCheck'
import { ServiceVueUtility } from '@/utils/ServiceVueUtility'

/**
 * AsyncEditorPage
 * Converted from Vue 2 Options API (AsyncPageElement.js) to Vue 3 Composition API.
 *
 * Extends AsyncPage with editor-specific features: an Excel-upload modal and
 * a doc-action modal, conditionally registered when their feature flags are
 * enabled.
 *
 * Because Vue 3 does not support `mixins` in `<script setup>`, the shared
 * AsyncPage mixin logic is re-composed here.  Once a proper `useAsyncPage()`
 * composable exists, the duplicated helpers below should be replaced with it.
 *
 * Legacy service globals are stubbed with TODO comments until the corresponding
 * utilities are ported to this project.
 */

// ── Legacy stubs ─────────────────────────────────────────────────────────────

// TODO: replace with real AsyncPage static helpers when ported
const AsyncPageStatic = {
  PROPERTY: { SECTION_ID: 'sectionId', SECTION_CATEGORY: 'sectionCategory' },
  METHOD: {
    POST_UPDATE: 'postUpdate',
    LOAD_META_DATA: 'loadMetaData',
    CHECK_VALIDATE_SAVE: 'checkValidateSave',
    CHECK_VALIDATE_SUBMIT: 'checkValidateSubmit',
  },
  genRefSectionFac: (sectionId: string): string => `section-fac-${sectionId}`,
  getOverallSectionList: (oSettings: { pageMeta: PageMeta }): SectionMeta[] => {
    const { pageMeta } = oSettings
    let list: SectionMeta[] = []
    if (pageMeta.tabMetaList) { for (const t of pageMeta.tabMetaList) if (t.sectionMetaList) list = list.concat(t.sectionMetaList) }
    if (pageMeta.sectionMetaList) list = list.concat(pageMeta.sectionMetaList)
    return list
  },
  processElementLabel: (_oSetting: unknown): void => {
    // TODO: implement when porting AsyncPage.processElementLabel
  },
  getVueMethod: (oSettings: { functionName: unknown; parentVue?: Record<string, unknown> }): ((...args: unknown[]) => unknown) | undefined => {
    // TODO: replace with real AsyncPage.getVueMethod when ported
    const { functionName, parentVue } = oSettings
    if (typeof functionName === 'function') return functionName as (...args: unknown[]) => unknown
    if (typeof functionName === 'string' && parentVue) {
      const m = parentVue[functionName]
      if (typeof m === 'function') return m as (...args: unknown[]) => unknown
    }
    return undefined
  },
}

// TODO: replace with real AsyncSection import when ported
const AsyncSection = {
  calSecColClass: (_sectionColClass?: string): string => 'col-md-12',
}

// TODO: replace with real BusyLoader import when ported
const BusyLoader = { cleanPageBackground: (): void => {} }

const PROCESSMODE_EDIT = 2

// ── Types ────────────────────────────────────────────────────────────────────

export interface SectionMeta {
  sectionId: string
  sectionCategory?: number
  sectionColClass?: string
  editBlock?: unknown
  [key: string]: unknown
}

export interface TabMeta {
  tabId: string
  titleLabelKey?: string
  sectionMetaList?: SectionMeta[]
  editBlock?: unknown
  [key: string]: unknown
}

export interface PageMeta {
  parentVue?: Record<string, unknown> & {
    processMode?: number
    getBaseUUID?: () => string
    getServiceManager?: () => unknown
  }
  pageId?: string
  pageCategory?: number
  tabMetaList?: TabMeta[]
  sectionMetaList?: SectionMeta[]
  parentContent?: unknown
  labelObject?: unknown
  processButtonMeta?: Record<string, { value: Record<string, unknown> }>
  processButtonGroupArray?: Array<{ button: Record<string, unknown>; buttonGroup: Record<string, unknown>[] }>
  helpDocumentName?: string
  i18nPath?: string
  activeTab?: number
  [key: string]: unknown
}

export interface ConfigMetaUploadExcel {
  successCallback: string | ((...args: unknown[]) => unknown)
  uploadAttachmentURL: string | undefined
  [key: string]: unknown
}

// ── Props ─────────────────────────────────────────────────────────────────────

const props = defineProps<{
  pageMeta: PageMeta
}>()

// ── Internal state ────────────────────────────────────────────────────────────

const coreUUID = ref('')

const configMetaUploadExcel = ref<ConfigMetaUploadExcel>({
  successCallback: '',
  uploadAttachmentURL: undefined,
})

// ── Computed ──────────────────────────────────────────────────────────────────

/** Dynamic `ref` name for the Excel-upload modal instance. */
const comRefExcelUploadModal = computed(() => `excelUploadModal-${coreUUID.value}`)

/** Dynamic DOM `id` for the root page `<div>`. */
const comPageId = computed(() => `x-page-${coreUUID.value}`)

/** Dynamic `ref` name for the busy-loader component. */
const comRefBusyLoader = computed(() => `refBusyLoader${coreUUID.value}`)

/** Dynamic DOM `id` for the process-model row. */
const comRefProcessModel = computed(() => `process-model-${coreUUID.value}`)

/** Dynamic DOM `id` for the doc-action modal. */
const comRefDocAction = computed(() => `docActionModal-${coreUUID.value}`)

/** CSS column class for the tab navigation row. */
const computedTabColClass = computed<string | undefined>(() => {
  if (props.pageMeta?.tabMetaList) {
    return props.pageMeta.tabMetaList.length > 2 ? 'col-lg-12' : 'col-lg-6'
  }
  return undefined
})

// ── Lifecycle (created equivalent) ───────────────────────────────────────────

// Vue.component registrations are removed.
// TODO: ensure async-edit-section, async-attachment-section,
//       async-embedded-list-section, process-button-array,
//       excel-upload-modal, doc-action-modal are registered in consuming app.
initCoreUUID()

// ── Methods ───────────────────────────────────────────────────────────────────

/** Generates and stores a random UUID for unique DOM id namespacing. */
function initCoreUUID(): void {
  // TODO: replace with genRamdomPostIndex() when ported
  coreUUID.value = Math.random().toString(36).slice(2, 10)
}

/**
 * Returns the base UUID from the top-level parent Vue instance.
 * Used to scope child modals to a unique DOM namespace.
 *
 * @returns The base UUID string, or `undefined`.
 */
function getBaseUUID(): string | undefined {
  const parentVue = props.pageMeta?.parentVue
  return parentVue?.getBaseUUID?.()
}

/**
 * Returns `true` when the Excel-upload modal feature is enabled.
 * @returns Feature flag boolean.
 */
function checkExcelUploadModal(): boolean {
  // TODO: replace with real ServiceClassCheck.checkExcelUploadModal when ported
  return ServiceClassCheck.checkExcelUploadModal()
}

/**
 * Returns `true` when the doc-action modal feature is enabled.
 * @returns Feature flag boolean.
 */
function checkDocActionModal(): boolean {
  // TODO: replace with real ServiceClassCheck.checkDocActionModal when ported
  return ServiceClassCheck.checkDocActionModal()
}

/**
 * Returns `true` when the pop-panel compensate section feature is enabled.
 * @returns Feature flag boolean.
 */
function checkPopPanelCompensateSection(): boolean {
  return ServiceClassCheck.checkPopPanelCompensateSection()
}

/**
 * Opens the Excel-upload modal dialog, pre-configured with the supplied meta.
 *
 * @param configMeta - Configuration for the upload modal (callback, URL, etc.).
 */
function popExcelUpload(configMeta: ConfigMetaUploadExcel): void {
  const instance = getCurrentInstance()
  const modal = instance?.refs?.[comRefExcelUploadModal.value] as Record<string, (c: unknown) => void> | undefined
  modal?.popup(configMeta)
}

/**
 * Returns the service-manager instance from the top-level parent Vue controller.
 * @returns The service-manager instance.
 */
function getServiceManager(): unknown {
  return props.pageMeta?.parentVue?.getServiceManager?.()
}

/**
 * Returns `true` if the tab header row should be rendered
 * (only when there is more than one tab).
 */
function renderTabFlag(): boolean {
  return !!(props.pageMeta?.tabMetaList && props.pageMeta.tabMetaList.length > 1)
}

/**
 * Returns the CSS selector scoping the busy-loader effect to the page container.
 * @returns CSS selector string.
 */
function getPageContainer(): string {
  return `${comPageId.value} .container`
}

/**
 * Returns the tab-bottom compensation ref id.
 * @param tabId - Tab identifier.
 */
function getTabBottomCompensationId(tabId: string): string {
  return `compensation-${tabId}${coreUUID.value}`
}

/**
 * Returns the tab-bottom compensation instance.
 * @param tabId - Tab identifier.
 */
function getTabBottomCompensationInstance(tabId: string): unknown {
  const instance = getCurrentInstance()
  const refsArray = instance?.refs?.[getTabBottomCompensationId(tabId)] as unknown[] | unknown
  return Array.isArray(refsArray) ? refsArray[0] : undefined
}

/**
 * Returns the page-bottom compensation ref id.
 * @param pageId - Page identifier.
 */
function getPageBottomCompensationId(pageId: string): string {
  return `compensation-${pageId}${coreUUID.value}`
}

/**
 * Returns the page-bottom compensation instance.
 * @param pageId - Page identifier.
 */
function getPageBottomCompensationInstance(pageId: string): unknown {
  const instance = getCurrentInstance()
  const refsArray = instance?.refs?.[getPageBottomCompensationId(pageId)] as unknown[] | unknown
  if (ServiceCollectionsHelper.checkArrayFlag(refsArray)) return (refsArray as unknown[])[0]
  return refsArray
}

/**
 * Returns the `AsyncSectionFactory` component ref id for a section id.
 * @param sectionId - Section identifier.
 */
function getRefSectionsFactory(sectionId: string): string {
  return AsyncPageStatic.genRefSectionFac(sectionId)
}

/**
 * Groups a flat section-meta list into rows by Bootstrap column sizes.
 * @param rawSectionMetaList - Flat list of sections.
 * @returns Two-dimensional row-grouped list.
 */
function groupRowSectionList(rawSectionMetaList?: SectionMeta[]): SectionMeta[][] | undefined {
  if (!ServiceCollectionsHelper.checkArrayFlag(rawSectionMetaList)) return undefined
  const resultSectionMetaList: SectionMeta[][] = []
  const rowSizeList: number[] = []
  ServiceCollectionsHelper.traverseListInterrupt(rawSectionMetaList!, (sectionMeta) => {
    const colClass = AsyncSection.calSecColClass(sectionMeta.sectionColClass)
    const elementSize = ServiceUtilityHelper.parseColSize(colClass)
    if (elementSize >= 12) {
      rowSizeList.push(elementSize)
      resultSectionMetaList.push([sectionMeta])
      return true
    }
    if (rowSizeList.length > 0) {
      const occupied = rowSizeList[rowSizeList.length - 1]
      if (occupied >= 12 || occupied + elementSize > 12) {
        rowSizeList.push(elementSize)
        resultSectionMetaList.push([sectionMeta])
      } else {
        rowSizeList[rowSizeList.length - 1] = occupied + elementSize
        resultSectionMetaList[resultSectionMetaList.length - 1].push(sectionMeta)
      }
    } else {
      rowSizeList.push(elementSize)
      resultSectionMetaList.push([sectionMeta])
    }
    return true
  })
  return resultSectionMetaList
}

/**
 * Returns `true` if the given tab should be shown.
 * @param tabMeta - Tab metadata.
 */
function displayTab(tabMeta: TabMeta): boolean {
  if (ServiceUtilityHelper.checkEqualsTrue({ value: tabMeta.editBlock })) {
    return props.pageMeta?.parentVue?.processMode === PROCESSMODE_EDIT
  }
  return true
}

/**
 * Returns `true` if the given tab index is the currently active tab.
 * @param index - Zero-based tab index.
 * @param pageMeta - Page metadata.
 */
function checkActiveTab(index: number, pageMeta: PageMeta): boolean {
  if (pageMeta.activeTab !== undefined) return index === pageMeta.activeTab
  return index === 0
}

/**
 * Generates the CSS class for a tab nav `<li>` element.
 * @param index - Zero-based tab index.
 * @param pageMeta - Page metadata.
 * @param _tabMeta - Tab metadata (reserved for future use).
 */
function genTabPaneClass(index: number, pageMeta: PageMeta, _tabMeta: TabMeta): string {
  return checkActiveTab(index, pageMeta) ? 'active' : ''
}

/**
 * Generates the CSS class for a tab pane `<div>` content element.
 * @param index - Zero-based tab index.
 * @param pageMeta - Page metadata.
 */
function genTargetTabPaneClass(index: number, pageMeta: PageMeta): string {
  return checkActiveTab(index, pageMeta) ? 'active' : ''
}

/**
 * Returns the `href` fragment for a tab pane anchor.
 * @param tabMeta - Tab metadata.
 */
function genTabTargetElement(tabMeta: TabMeta): string {
  return `#${tabMeta.tabId}`
}

/** Returns the DOM `id` of a tab pane element. */
function genTabElement(tabMeta: TabMeta): string {
  return tabMeta.tabId
}

/** Returns the translated title for a tab header entry. */
function getTabTitle(tabMeta: TabMeta, pageMeta: PageMeta): unknown {
  return ServiceUtilityHelper.fetchObjValueByPath(pageMeta.labelObject, tabMeta.titleLabelKey ?? '')
}

// ── Expose public API ─────────────────────────────────────────────────────────

defineExpose({
  coreUUID,
  configMetaUploadExcel,
  comRefExcelUploadModal,
  comPageId,
  comRefBusyLoader,
  comRefProcessModel,
  comRefDocAction,
  computedTabColClass,
  getBaseUUID,
  checkExcelUploadModal,
  checkDocActionModal,
  checkPopPanelCompensateSection,
  popExcelUpload,
  getServiceManager,
  renderTabFlag,
  getPageContainer,
  groupRowSectionList,
  displayTab,
  genTabPaneClass,
  genTargetTabPaneClass,
  genTabTargetElement,
  genTabElement,
  getTabTitle,
  getRefSectionsFactory,
  getTabBottomCompensationId,
  getTabBottomCompensationInstance,
  getPageBottomCompensationId,
  getPageBottomCompensationInstance,
})
</script>

<template>
  <div :id="comPageId">
    <!-- Busy loader overlay -->
    <busy-loader :ref="comRefBusyLoader" model="3" :parent-element="getPageContainer()" />

    <div class="container init">
      <!-- Message area -->
      <div class="message-container main" />

      <!-- Process button bar -->
      <div v-if="pageMeta.processButtonMeta" class="row process-model" :id="comRefProcessModel">
        <div class="col-lg-12">
          <process-button-array
            ref="processButtonArray"
            :process-button-meta-array="pageMeta.processButtonMeta"
            :label="pageMeta.labelObject"
          />
        </div>
      </div>

      <!-- Tab navigation header -->
      <div class="row tab_row">
        <div v-if="renderTabFlag()" :class="computedTabColClass" class="nav-tab-row content-page-nav">
          <ul class="nav nav-tabs tabs tabs-top">
            <li
              v-for="(tabMeta, i) in pageMeta.tabMetaList"
              v-if="displayTab(tabMeta)"
              :key="tabMeta.tabId"
              :class="genTabPaneClass(i, pageMeta, tabMeta)"
            >
              <a :href="genTabTargetElement(tabMeta)" data-toggle="tab" aria-expanded="false">
                <span class="hidden-xs">
                  <span class="page-title" v-text="getTabTitle(tabMeta, pageMeta)" />
                </span>
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div class="space-sep" />

      <!-- Excel upload modal (conditionally shown) -->
      <excel-upload-modal
        v-if="checkExcelUploadModal()"
        :ref="comRefExcelUploadModal"
        :config-meta="configMetaUploadExcel"
        :base-uid="getBaseUUID()"
      />

      <!-- Doc-action modal (conditionally shown) -->
      <doc-action-modal v-if="checkDocActionModal()" :ref="comRefDocAction" />

      <!-- Tab content -->
      <form id="x_form_data" class="form-horizontal" action="#">
        <slot name="tab-header" />
        <div class="tab-content">
          <!-- Tab-based sections -->
          <span v-if="renderTabFlag()" v-for="(tabMeta, i) in pageMeta.tabMetaList" :key="tabMeta.tabId">
            <div
              v-if="displayTab(tabMeta)"
              :id="genTabElement(tabMeta)"
              class="tab-pane"
              :class="genTargetTabPaneClass(i, pageMeta)"
            >
              <div
                v-for="(rowSectionMetaList, j) in groupRowSectionList(tabMeta.sectionMetaList)"
                :key="j"
                class="row"
              >
                <async-section-factory
                  v-for="(sectionMeta, k) in rowSectionMetaList"
                  :key="k"
                  :ref="getRefSectionsFactory(sectionMeta.sectionId)"
                  :section-meta="sectionMeta"
                  :parent-content="pageMeta.parentContent"
                  :page-meta="pageMeta"
                  :tab-meta="tabMeta"
                  :parent-vue="pageMeta.parentVue"
                  :parent-compensation="getTabBottomCompensationInstance(tabMeta.tabId)"
                  :label-object="pageMeta.labelObject"
                  v-bind="$attrs"
                />
              </div>
            </div>
            <pop-panel-compensate-section
              v-if="checkPopPanelCompensateSection()"
              :ref="getTabBottomCompensationId(tabMeta.tabId)"
            />
          </span>

          <!-- Flat (non-tabbed) sections -->
          <div
            v-if="pageMeta.sectionMetaList"
            v-for="(rowSectionMetaList, j) in groupRowSectionList(pageMeta.sectionMetaList)"
            :key="j"
            class="row"
          >
            <async-section-factory
              v-for="(sectionMeta, k) in rowSectionMetaList"
              :key="k"
              :ref="getRefSectionsFactory(sectionMeta.sectionId)"
              :section-meta="sectionMeta"
              :parent-content="pageMeta.parentContent"
              :page-meta="pageMeta"
              :parent-vue="pageMeta.parentVue"
              :parent-compensation="getPageBottomCompensationInstance(pageMeta.pageId ?? '')"
              :label-object="pageMeta.labelObject"
              v-bind="$attrs"
            />
          </div>
          <pop-panel-compensate-section
            v-if="checkPopPanelCompensateSection()"
            :ref="getPageBottomCompensationId(pageMeta.pageId ?? '')"
          />
        </div>
      </form>
    </div>

    <!-- Right-bar help sidebar -->
    <div id="rightBarHoc">
      <right-bar-timeline
        ref="rightbarTimeline"
        :label="(pageMeta.labelObject as Record<string, unknown>)?.rightBar"
        active-tab="tab1"
      />
    </div>
  </div>
</template>

<style scoped>
</style>
