<script setup lang="ts">
import { ref, computed, getCurrentInstance } from 'vue'
import { ServiceUtilityHelper } from '@/utils/ServiceUtilityHelper'
import { ServiceCollectionsHelper } from '@/utils/ServiceCollectionsHelper'
import { ServiceClassCheck } from '@/utils/ServiceClassCheck'
import { ServiceVueUtility } from '@/utils/ServiceVueUtility'

/**
 * AsyncItemEditor
 * Converted from Vue 2 Options API (AsyncPageElement.js) to Vue 3 Composition API.
 *
 * An item-detail editor page that adds a page-header union component and a
 * doc-flow right-bar sidebar to the standard AsyncPage layout.  Designed for
 * single-item (detail/edit) views where a prominent page title is shown and
 * a doc-flow timeline is available in the right-bar.
 *
 * Because Vue 3 does not support `mixins` in `<script setup>`, the shared
 * AsyncPage mixin logic is re-composed here.
 *
 * Legacy service globals are stubbed with TODO comments until the corresponding
 * utilities are ported to this project.
 */

// ── Legacy stubs ─────────────────────────────────────────────────────────────

// TODO: replace with real AsyncPage static helpers when ported
const AsyncPageStatic = {
  PROPERTY: { SECTION_ID: 'sectionId', SECTION_CATEGORY: 'sectionCategory' },
  genRefSectionFac: (sectionId: string): string => `section-fac-${sectionId}`,
  getOverallSectionList: (oSettings: { pageMeta: PageMeta }): SectionMeta[] => {
    const { pageMeta } = oSettings
    let list: SectionMeta[] = []
    if (pageMeta.tabMetaList) { for (const t of pageMeta.tabMetaList) if (t.sectionMetaList) list = list.concat(t.sectionMetaList) }
    if (pageMeta.sectionMetaList) list = list.concat(pageMeta.sectionMetaList)
    return list
  },
  genBasicTabClass: (_tabMeta: TabMeta): string => '',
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
  hidden?: boolean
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

export interface PageHeaderCache {
  pageTitle: string
  pageHeaderContent: string
}

// ── Props ─────────────────────────────────────────────────────────────────────

const props = defineProps<{
  pageMeta: PageMeta
}>()

// ── Internal state ────────────────────────────────────────────────────────────

const coreUUID = ref('')

/** Page-header data bound to the `<page-header-union>` component. */
const cache = ref<{ pageHeader: PageHeaderCache }>({
  pageHeader: {
    pageTitle: '',
    pageHeaderContent: '',
  },
})

// ── Computed ──────────────────────────────────────────────────────────────────

/** Dynamic `ref` name for the page-header union component instance. */
const comRefPageHeader = computed(() => `pageHeader-${coreUUID.value}`)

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
// TODO: ensure async-edit-section, process-button-array, page-header-union
//       are registered in the consuming app.
initCoreUUID()

// ── Methods ───────────────────────────────────────────────────────────────────

/** Generates and stores a random UUID for DOM id namespacing. */
function initCoreUUID(): void {
  // TODO: replace with genRamdomPostIndex() when ported
  coreUUID.value = Math.random().toString(36).slice(2, 10)
}

/**
 * Returns the page-header union component instance via its dynamic ref name.
 * @returns The page-header component ref, or `undefined`.
 */
function getRefPageHeader(): Record<string, unknown> | undefined {
  const instance = getCurrentInstance()
  return instance?.refs?.[comRefPageHeader.value] as Record<string, unknown> | undefined
}

/**
 * Returns the base UUID from the top-level parent Vue instance.
 * @returns The base UUID string, or `undefined`.
 */
function getBaseUUID(): string | undefined {
  return props.pageMeta?.parentVue?.getBaseUUID?.()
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
 * Returns `true` if the tab header row should be rendered.
 */
function renderTabFlag(): boolean {
  return !!(props.pageMeta?.tabMetaList && props.pageMeta.tabMetaList.length > 1)
}

/**
 * Returns the CSS selector scoping the busy-loader effect to the page container.
 */
function getPageContainer(): string {
  return `${comPageId.value} .container`
}

/**
 * Returns the service-manager instance from the top-level parent Vue controller.
 */
function getServiceManager(): unknown {
  return props.pageMeta?.parentVue?.getServiceManager?.()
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
 * Returns `true` if the given tab index is active.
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
 * @param tabMeta - Tab metadata.
 */
function genTabPaneClass(index: number, pageMeta: PageMeta, tabMeta: TabMeta): string {
  const active = checkActiveTab(index, pageMeta) ? 'active ' : ''
  return active + AsyncPageStatic.genBasicTabClass(tabMeta)
}

/**
 * Generates the CSS class for a tab pane `<div>` content element.
 * @param index - Zero-based tab index.
 * @param pageMeta - Page metadata.
 */
function genTargetTabPaneClass(index: number, pageMeta: PageMeta): string {
  return checkActiveTab(index, pageMeta) ? 'active' : ''
}

/** Returns the `href` fragment for a tab pane anchor. */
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

/** Returns the busy-loader component instance. */
function getBusyLoader(): Record<string, unknown> | null {
  const instance = getCurrentInstance()
  return (instance?.refs?.[comRefBusyLoader.value] as Record<string, unknown>) ?? null
}

/** Shows the busy-loading overlay. */
function showBusyLoading(): void {
  const loader = getBusyLoader() as Record<string, () => void> | null
  loader?.showBusyLoading()
}

/** Hides the busy-loading overlay and cleans up the page background blur. */
function hideBusyLoading(): void {
  const loader = getBusyLoader() as Record<string, () => void> | null
  loader?.hideBusyLoading()
  // TODO: replace with Vue nextTick / BusyLoader when ported
  Promise.resolve().then(() => BusyLoader.cleanPageBackground())
}

// ── Expose public API ─────────────────────────────────────────────────────────

defineExpose({
  coreUUID,
  cache,
  comRefPageHeader,
  comPageId,
  comRefBusyLoader,
  comRefProcessModel,
  comRefDocAction,
  computedTabColClass,
  getRefPageHeader,
  getBaseUUID,
  checkDocActionModal,
  checkPopPanelCompensateSection,
  renderTabFlag,
  getPageContainer,
  getServiceManager,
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
  getBusyLoader,
  showBusyLoading,
  hideBusyLoading,
})
</script>

<template>
  <div :id="comPageId">
    <!-- Busy loader overlay -->
    <busy-loader :ref="comRefBusyLoader" model="3" :parent-element="getPageContainer()" />

    <div class="container init">
      <!-- Message area -->
      <div class="message-container main" />

      <!-- Page header with title and breadcrumb -->
      <page-header-union
        :ref="comRefPageHeader"
        :page-header-title="cache.pageHeader.pageTitle"
        :page-header-content="cache.pageHeader.pageHeaderContent"
      />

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

      <!-- Spacers shown when tabs are visible -->
      <div v-if="renderTabFlag()" class="space-sep" />
      <div v-if="renderTabFlag()" class="space-sep" />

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

      <!-- Doc-action modal -->
      <doc-action-modal v-if="checkDocActionModal()" :ref="comRefDocAction" />
    </div>

    <!-- Right-bar doc-flow sidebar -->
    <div id="rightBarHoc">
      <right-bar-doc-flow
        ref="rightbarDocFlow"
        :label="(pageMeta.labelObject as Record<string, unknown>)?.rightBar"
        active-tab="tab1"
      />
    </div>
  </div>
</template>

<style scoped>
</style>
