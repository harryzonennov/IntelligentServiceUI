<script setup lang="ts">
import { ref, computed, getCurrentInstance } from 'vue'
import { ServiceUtilityHelper } from '@/utils/ServiceUtilityHelper'
import { ServiceCollectionsHelper } from '@/utils/ServiceCollectionsHelper'
import { ServiceClassCheck } from '@/utils/ServiceClassCheck'
import { ServiceVueUtility } from '@/utils/ServiceVueUtility'

/**
 * AsyncEditorControl
 * Converted from Vue 2 Options API (AsyncPageElement.js) to Vue 3 Composition API.
 *
 * A lean control-panel variant of AsyncPage that renders only the tab-content
 * form area (no full page header, no right-bar sidebar).  Designed to be
 * embedded inside a modal or panel overlay rather than a full page.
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
}

// TODO: replace with real AsyncSection import when ported
const AsyncSection = {
  calSecColClass: (_sectionColClass?: string): string => 'col-md-12',
}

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
  activeTab?: number
  [key: string]: unknown
}

// ── Props ─────────────────────────────────────────────────────────────────────

const props = defineProps<{
  pageMeta: PageMeta
}>()

// ── Internal state ────────────────────────────────────────────────────────────

const coreUUID = ref('')

// ── Computed ──────────────────────────────────────────────────────────────────

/** Dynamic DOM `id` for the editor-control root `<div>`. */
const comControlId = computed(() => `x-editor-control-${coreUUID.value}`)

/** Dynamic `ref` name for the doc-action modal instance. */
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
// TODO: ensure async-edit-section, process-button-array, doc-action-modal
//       are registered in the consuming app.
initCoreUUID()

// ── Methods ───────────────────────────────────────────────────────────────────

/** Generates and stores a random UUID for DOM id namespacing. */
function initCoreUUID(): void {
  // TODO: replace with genRamdomPostIndex() when ported
  coreUUID.value = Math.random().toString(36).slice(2, 10)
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
 * Only rendered when there is more than one tab.
 */
function renderTabFlag(): boolean {
  return !!(props.pageMeta?.tabMetaList && props.pageMeta.tabMetaList.length > 1)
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
 * Generates the CSS class for a tab pane `<div>` content element.
 * @param index - Zero-based tab index.
 * @param pageMeta - Page metadata.
 */
function genTargetTabPaneClass(index: number, pageMeta: PageMeta): string {
  return checkActiveTab(index, pageMeta) ? 'active' : ''
}

/** Returns the DOM `id` for a tab pane element. */
function genTabElement(tabMeta: TabMeta): string {
  return tabMeta.tabId
}

/** Returns the translated title for a tab header entry. */
function getTabTitle(tabMeta: TabMeta, pageMeta: PageMeta): unknown {
  return ServiceUtilityHelper.fetchObjValueByPath(pageMeta.labelObject, tabMeta.titleLabelKey ?? '')
}

/** Returns the `href` fragment for a tab pane anchor. */
function genTabTargetElement(tabMeta: TabMeta): string {
  return `#${tabMeta.tabId}`
}

/** Generates the CSS class for a tab nav `<li>` element. */
function genTabPaneClass(index: number, pageMeta: PageMeta, _tabMeta: TabMeta): string {
  return checkActiveTab(index, pageMeta) ? 'active' : ''
}

// ── Expose public API ─────────────────────────────────────────────────────────

defineExpose({
  coreUUID,
  comControlId,
  comRefDocAction,
  computedTabColClass,
  getBaseUUID,
  checkDocActionModal,
  checkPopPanelCompensateSection,
  renderTabFlag,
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
  <div :id="comControlId">
    <!-- Tab content only (no page header / busy-loader / right-bar) -->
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
</template>

<style scoped>
</style>
