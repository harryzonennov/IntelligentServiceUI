<script setup lang="ts">
import { ref, getCurrentInstance } from 'vue'
import { AsyncPageStatic as AsyncPage } from '@/components/common/page/AsyncPage.vue'
import { ServiceUtilityHelper } from '@/utils/ServiceUtilityHelper'
import { ServiceCollectionsHelper } from '@/utils/ServiceCollectionsHelper'
import { ServiceVueUtility } from '@/utils/ServiceVueUtility'
import { ServiceClassCheck } from '@/utils/ServiceClassCheck'

/**
 * AsyncListPage
 * Converted from Vue 2 Options API (AsyncPageElement.js) to Vue 3 Composition API.
 *
 * Extends AsyncPage behaviour with list-specific helpers: resolving the main
 * search section and delegating `searchModule` calls to the appropriate
 * table-list or tree-list sections.
 *
 * Because Vue 3 does not support `mixins` in `<script setup>`, the shared
 * AsyncPage logic is composed by re-exporting it and calling `useAsyncPage()`
 * internally. Until the full mixin pattern is replaced, AsyncPage functionality
 * is re-invoked here through direct composition.
 *
 * Legacy service globals are stubbed with TODO comments until the corresponding
 * utilities are ported to this project.
 */

// ── Legacy stubs ─────────────────────────────────────────────────────────────

// TODO: replace with real AsyncSection import when ported
const AsyncSection = {
  sectionCategory: {
    EDIT: 1,
    SEARCH: 2,
    ATTACHMENT: 3,
    DOCFLOW: 4,
    TREE: 5,
    TREELIST: 6,
    STOREAVAILABLE: 7,
    DRAGDROPDESIGN: 8,
    EMBEDLIST: 9,
    CUSTOMERCONTACT: 10,
  },
  calSecColClass: (_sectionColClass?: string): string => 'col-md-12',
  getSectionFieldMetaList: (_sectionMeta: SectionMeta): FieldMeta[] => [],
}

const PROCESSMODE_EDIT = 2

// TODO: replace with real BusyLoader import when ported
const BusyLoader = { cleanPageBackground: (): void => {} }

// ── Types ────────────────────────────────────────────────────────────────────

export interface FieldMeta {
  fieldName?: string
  fieldLabel?: string
  helpKey?: string
  iconArray?: unknown
  settings?: { getMetaDataUrl?: string }
  [key: string]: unknown
}

export interface SectionMeta {
  sectionId: string
  sectionCategory?: number
  sectionColClass?: string
  targetTableSectionId?: string
  targetTreeSectionId?: string
  editBlock?: unknown
  [key: string]: unknown
}

export interface TabMeta {
  tabId: string
  titleLabelKey?: string
  sectionMetaList?: SectionMeta[]
  hidden?: boolean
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

// ── Props ─────────────────────────────────────────────────────────────────────

const props = defineProps<{
  pageMeta: PageMeta
}>()

// ── Internal state ────────────────────────────────────────────────────────────

const coreUUID = ref('')

// ── Lifecycle (created equivalent) ───────────────────────────────────────────

// Vue.component registrations are removed; see AsyncPage.vue for full comment.
// TODO: ensure async-section-factory, process-button-array are globally registered.
initCoreUUID()

// ── Shared AsyncPage helpers (re-composed from AsyncPage mixin) ───────────────
// TODO: once AsyncPage is fully converted these should be extracted to a composable
//       and imported here rather than duplicated.

/** Generates and stores a random UUID for DOM id namespacing. */
function initCoreUUID(): void {
  // TODO: replace with genRamdomPostIndex() when ported
  coreUUID.value = Math.random().toString(36).slice(2, 10)
}

/**
 * Returns the flat list of all section metas across all tabs and the page level.
 * @returns Array of `SectionMeta`.
 */
function getOverallSectionList(): SectionMeta[] {
  return AsyncPageStatic.getOverallSectionList({ pageMeta: props.pageMeta })
}

/**
 * Returns the `AsyncSectionFactory` component ref id for a given section id.
 * @param sectionId - The section identifier.
 * @returns The ref id string.
 */
function getRefSectionsFactory(sectionId: string): string {
  return AsyncPageStatic.genRefSectionFac(sectionId)
}

/**
 * Returns the section-factory component instance(s) for the given section id.
 * @param sectionId - The section identifier.
 * @returns The component instance, array, or `undefined`.
 */
function getAsyncSectionFactoryById(sectionId: string): unknown {
  const instance = getCurrentInstance()
  return instance?.refs?.[getRefSectionsFactory(sectionId)]
}

/**
 * Filters the overall section list by matching a given property key/value.
 * @param key - Property key to match.
 * @param keyValue - Single value or array of values.
 * @returns Array of matching `SectionMeta` objects.
 */
function filterSectionList(key: string, keyValue: string | string[]): SectionMeta[] {
  const sectionMetaList = getOverallSectionList()
  if (!keyValue || !key) return []
  let subSectionMetaList: SectionMeta[] = []
  if (ServiceCollectionsHelper.checkArrayFlag(keyValue)) {
    ServiceCollectionsHelper.traverseList(keyValue as string[], (tmpValue) => {
      const tmpSubList = ServiceCollectionsHelper.filterList(sectionMetaList, (s) => tmpValue === s[key])
      if (!ServiceCollectionsHelper.checkNullList(tmpSubList)) {
        subSectionMetaList = subSectionMetaList.concat(tmpSubList)
      }
    })
  } else {
    subSectionMetaList = ServiceCollectionsHelper.filterList(sectionMetaList, (s) => keyValue === s[key])
  }
  return subSectionMetaList
}

/**
 * Filters sections by `sectionId`.
 * @param sectionId - Single or array of section ids.
 * @returns Matching `SectionMeta` objects.
 */
function filterSectionListById(sectionId: string | string[]): SectionMeta[] {
  return filterSectionList(AsyncPageStatic.PROPERTY.SECTION_ID, sectionId)
}

// ── List-specific methods ─────────────────────────────────────────────────────

/**
 * Returns the first search-type section meta in the page, used as the default
 * search section when no explicit `searchSectionId` is provided to `searchModule`.
 *
 * @returns The first SEARCH-category `SectionMeta`, or `undefined`.
 */
function getMainSearchSectionMeta(): SectionMeta | undefined {
  const searchTypeSectionList = filterSectionList(
    AsyncPageStatic.PROPERTY.SECTION_CATEGORY,
    String(AsyncSection.sectionCategory.SEARCH),
  )
  if (!ServiceCollectionsHelper.checkNullList(searchTypeSectionList)) {
    return searchTypeSectionList[0]
  }
}

/**
 * Triggers the search operation on the target table-list and tree-list sections
 * that are linked to the given (or default main) search section.
 *
 * The search section references its target table via `targetTableSectionId` and
 * its target tree via `targetTreeSectionId`.
 *
 * @param searchSectionId - Optional id of the search section to use; defaults
 *   to the main search section.
 * @param oSettings - Optional settings forwarded to the underlying
 *   `searchModule` call on each target section.
 */
function searchModule(searchSectionId?: string, oSettings?: unknown): void {
  let searchTypeSection: SectionMeta | undefined
  if (searchSectionId) {
    searchTypeSection = filterSectionListById(searchSectionId)[0]
  } else {
    searchTypeSection = getMainSearchSectionMeta()
  }
  if (!searchTypeSection) return

  // Trigger search on linked table-list section(s)
  const targetTableSectionList = getAsyncSectionFactoryById(searchTypeSection.targetTableSectionId ?? '')
  if (ServiceCollectionsHelper.checkArrayFlag(targetTableSectionList)) {
    ServiceCollectionsHelper.traverseList(
      targetTableSectionList as Array<Record<string, unknown>>,
      (refTableSecFactory) => {
        const fn = refTableSecFactory['executeSectionMethod'] as ((n: string, s?: unknown) => void) | undefined
        fn?.('searchModule', oSettings)
      },
    )
  } else if (targetTableSectionList) {
    const fn = (targetTableSectionList as Record<string, unknown>)['executeSectionMethod'] as
      | ((n: string, s?: unknown) => void)
      | undefined
    fn?.('searchModule', oSettings)
  }

  // Trigger search on linked tree-list section(s)
  const targetTreeSectionList = getAsyncSectionFactoryById(searchTypeSection.targetTreeSectionId ?? '')
  if (ServiceCollectionsHelper.checkArrayFlag(targetTreeSectionList)) {
    ServiceCollectionsHelper.traverseList(
      targetTreeSectionList as Array<Record<string, unknown>>,
      (refTableSecFactory) => {
        const fn = refTableSecFactory['executeSectionMethod'] as ((n: string, s?: unknown) => void) | undefined
        fn?.('searchModule', oSettings)
      },
    )
  } else if (targetTreeSectionList) {
    const fn = (targetTreeSectionList as Record<string, unknown>)['executeSectionMethod'] as
      | ((n: string, s?: unknown) => void)
      | undefined
    fn?.('searchModule', oSettings)
  }
}

// ── Expose public API ─────────────────────────────────────────────────────────

defineExpose({
  coreUUID,
  getOverallSectionList,
  getRefSectionsFactory,
  getAsyncSectionFactoryById,
  filterSectionList,
  filterSectionListById,
  getMainSearchSectionMeta,
  searchModule,
})
</script>

<template>
  <!--
    AsyncListPage delegates rendering to AsyncPage.
    The consumer should embed <AsyncPage :page-meta="pageMeta" /> and wire the
    searchModule API through a template ref.
    TODO: render full AsyncPage template inline once mixin is replaced by composable.
  -->
  <async-page :page-meta="pageMeta" v-bind="$attrs" />
</template>

<style scoped>
</style>
