<script setup lang="ts">
import { ref, computed } from 'vue'
import { ServiceUtilityHelper } from '@/utils/ServiceUtilityHelper'
import { AsyncPageStatic as AsyncPage } from '@/components/common/page/AsyncPage.vue'
import { ServiceClassCheck } from '@/utils/ServiceClassCheck'
import { ServiceVueUtility } from '@/utils/ServiceVueUtility'
import { sectionCategory as AsyncSectionCategory } from '@/components/common/page/AsyncSection.vue'

/**
 * AsyncSectionFactory
 * Converted from Vue 2 Options API (AsyncPageElement.js) to Vue 3 Composition API.
 *
 * Acts as a factory/router component that renders the correct section component
 * (edit, search, attachment, doc-flow, tree, embedded-list, etc.) based on
 * `sectionMeta.sectionCategory`.
 *
 * Legacy service globals are stubbed with TODO comments until the corresponding
 * utilities are ported to this project.
 */

// ── Legacy stubs ─────────────────────────────────────────────────────────────

// TODO: remove once AsyncSectionFactory static helpers are in a shared util
const PROCESSMODE_EDIT = 2

// ── Types ────────────────────────────────────────────────────────────────────

export interface SectionMeta {
  sectionId: string
  sectionCategory: number
  parentContentPath?: string
  labelPath?: string
  errorHandle?: unknown
  editBlock?: unknown
  settings?: {
    refreshEditView?: unknown
    configMetaPath?: unknown
    reservedUidPath?: unknown
    reservedDocTypePath?: unknown
  }
  [key: string]: unknown
}

export interface TabMeta {
  tabId: string
  [key: string]: unknown
}

export interface PageMeta {
  parentVue?: Record<string, unknown> & { processMode?: number; getBaseUUID?: () => string }
  pageCategory?: number
  parentContent?: unknown
  labelObject?: unknown
  [key: string]: unknown
}

// ── Props ─────────────────────────────────────────────────────────────────────

const props = defineProps<{
  sectionMeta: SectionMeta
  pageMeta: PageMeta
  tabMeta?: TabMeta
  parentContent?: object
  parentVue?: object
  parentCompensation?: object
  labelObject?: object
}>()

// ── Internal state ────────────────────────────────────────────────────────────

const coreUUID = ref('')

// ── Computed refs ─────────────────────────────────────────────────────────────

const computedRefEditSection = computed(() => `editSection${coreUUID.value}`)
const computedRefSearchSection = computed(() => `searchSection${coreUUID.value}`)
const computedRefAttachmentSection = computed(() => `attachmentSection${coreUUID.value}`)
const computedRefDocFlowSection = computed(() => `docFlowSection${coreUUID.value}`)
const computedRefTreeSection = computed(() => `treeSection${coreUUID.value}`)
const computedRefTreeListSection = computed(() => `treeSectionList${coreUUID.value}`)
const computedRefDragDropDesignSection = computed(() => `dragDropDesign${coreUUID.value}`)
const computedStoreAvialableSection = computed(() => `storeAvialable${coreUUID.value}`)
const computedRefCustomerContactSection = computed(() => `customerContactSection${coreUUID.value}`)
const computedRefEmbeddedListSection = computed(() => `embeddedList${coreUUID.value}`)

// ── Template refs (one per conditional section) ───────────────────────────────

const editSectionRef = ref<Record<string, unknown> | null>(null)
const searchSectionRef = ref<Record<string, unknown> | null>(null)
const attachmentSectionRef = ref<Record<string, unknown> | null>(null)
const docFlowSectionRef = ref<Record<string, unknown> | null>(null)
const treeSectionRef = ref<Record<string, unknown> | null>(null)
const treeListSectionRef = ref<Record<string, unknown> | null>(null)
const dragDropDesignSectionRef = ref<Record<string, unknown> | null>(null)
const storeAvailableSectionRef = ref<Record<string, unknown> | null>(null)
const customerContactSectionRef = ref<Record<string, unknown> | null>(null)
const embeddedListSectionRef = ref<Record<string, unknown> | null>(null)

// ── Lifecycle (created equivalent) ───────────────────────────────────────────

initCoreUUID()

// ── Methods ───────────────────────────────────────────────────────────────────

/** Generates a random UUID used for unique ref names on child section elements. */
function initCoreUUID(): void {
  // TODO: replace with genRamdomPostIndex() when ported
  coreUUID.value = Math.random().toString(36).slice(2, 10)
}

/**
 * Core check that evaluates whether the given `sectionCategory` matches
 * `targetSection`, respecting the `editBlock` and `pageCategory` constraints.
 *
 * @param sectionCategory - Numeric category of the section being evaluated.
 * @param targetSection - Numeric target category to match against.
 * @returns `true` when the section should be displayed.
 */
function checkForSectionCore(sectionCategory: number, targetSection: number): boolean {
  const pageCategory = props.pageMeta?.pageCategory
  if (pageCategory && pageCategory * 1 > 0) {
    if (pageCategory * 1 === AsyncPage.pageCategory.EDITPANEL) {
      // TODO: align with AsyncSectionFactory.checkForSectionCore pageOnly logic when ported
      return false
    }
  }
  return sectionCategory * 1 === targetSection
}

/**
 * Returns `true` when the section should be displayed for the current process mode.
 *
 * @param editBlock - Truthy value if this section is restricted to edit mode.
 * @returns `true` when the section should be shown.
 */
function checkDisplaySectionByProcessMode(editBlock: unknown): boolean {
  if (ServiceUtilityHelper.checkEqualsTrue({ value: editBlock })) {
    // TODO: replace PROCESSMODE_EDIT with real constant when ported
    return props.pageMeta?.parentVue?.processMode === PROCESSMODE_EDIT
  }
  return true
}

/**
 * Combined check: section category matches AND process mode allows display.
 *
 * @param sectionCategory - Section category from `sectionMeta`.
 * @param targetSection - Target section category constant.
 */
function checkForSection(sectionCategory: number, targetSection: number): boolean {
  return (
    checkForSectionCore(sectionCategory, targetSection) &&
    checkDisplaySectionByProcessMode(props.sectionMeta.editBlock)
  )
}

/** Returns `true` when the section is an edit section. */
function checkForEditSection(sectionCategory: number): boolean {
  return checkForSection(sectionCategory, AsyncSectionCategory.EDIT)
}

/** Returns `true` when the section is a search section. */
function checkForSearchSection(sectionCategory: number): boolean {
  return checkForSection(sectionCategory, AsyncSectionCategory.SEARCH)
}

/** Returns `true` when the section is a customer-contact section. */
function checkForCustomerContactSection(sectionCategory: number): boolean {
  return checkForSection(sectionCategory, AsyncSectionCategory.CUSTOMERCONTACT)
}

/** Returns `true` when the section is an attachment section. */
function checkForAttachmentSection(sectionCategory: number): boolean {
  return checkForSection(sectionCategory, AsyncSectionCategory.ATTACHMENT)
}

/** Returns `true` when the section is a doc-flow section. */
function checkForDocFlowSection(sectionCategory: number): boolean {
  return checkForSection(sectionCategory, AsyncSectionCategory.DOCFLOW)
}

/** Returns `true` when the section is a tree section. */
function checkForTreeSection(sectionCategory: number): boolean {
  return checkForSection(sectionCategory, AsyncSectionCategory.TREE)
}

/** Returns `true` when the section is a tree-list section. */
function checkForTreeListSection(sectionCategory: number): boolean {
  return checkForSection(sectionCategory, AsyncSectionCategory.TREELIST)
}

/** Returns `true` when the section is a store-available section. */
function checkForStoreAvailable(sectionCategory: number): boolean {
  return checkForSection(sectionCategory, AsyncSectionCategory.STOREAVAILABLE)
}

/** Returns `true` when the section is a drag-drop-design section. */
function checkForDragDropDesignSection(sectionCategory: number): boolean {
  return checkForSection(sectionCategory, AsyncSectionCategory.DRAGDROPDESIGN)
}

/** Returns `true` when the section is an embedded-list section. */
function checkForEmbeddedListSection(sectionCategory: number): boolean {
  return checkForSection(sectionCategory, AsyncSectionCategory.EMBEDLIST)
}

/**
 * Returns the sub-slice of `parentContent` that applies to the current section,
 * honouring `sectionMeta.parentContentPath` when set.
 */
function getSectionParentContent(): unknown {
  if (props.sectionMeta.parentContentPath) {
    return ServiceUtilityHelper.fetchObjValueByPath(props.parentContent, props.sectionMeta.parentContentPath)
  }
  return props.parentContent
}

/**
 * Returns the base UUID from the top-level parent Vue instance.
 * Used by child sections that need a stable DOM namespace.
 */
function getBaseUUID(): string | undefined {
  return props.pageMeta?.parentVue?.getBaseUUID?.()
}

/**
 * Resolves the label object for the given `sectionMeta`, navigating the
 * `labelObject` tree via `sectionMeta.labelPath` when defined.
 *
 * @param sectionMeta - The section metadata whose label object is needed.
 * @returns The resolved label object, or `undefined` if none is configured.
 */
function getSectionLabelObject(sectionMeta: SectionMeta): unknown {
  if (props.labelObject) {
    const labelObj = sectionMeta.labelPath
      ? ServiceUtilityHelper.fetchObjValueByPath(props.labelObject, sectionMeta.labelPath as string)
      : props.labelObject
    if (typeof labelObj === 'string') {
      console.log('string type label:' + labelObj)
    }
    return labelObj
  }
}

/**
 * Returns the active core section ref instance, selecting among edit / search /
 * attachment / doc-flow / tree / tree-list / drag-drop / customer-contact /
 * store-available / embedded-list based on `sectionMeta.sectionCategory`.
 */
function getCoreSection(): Record<string, unknown> | null {
  const cat = props.sectionMeta.sectionCategory
  if (checkForEditSection(cat)) return editSectionRef.value
  if (checkForSearchSection(cat)) return searchSectionRef.value
  if (checkForEmbeddedListSection(cat)) return embeddedListSectionRef.value
  if (checkForAttachmentSection(cat)) return attachmentSectionRef.value
  if (checkForDocFlowSection(cat)) return docFlowSectionRef.value
  if (checkForTreeSection(cat)) return treeSectionRef.value
  if (checkForTreeListSection(cat)) return treeListSectionRef.value
  if (checkForDragDropDesignSection(cat)) return dragDropDesignSectionRef.value
  if (checkForCustomerContactSection(cat)) return customerContactSectionRef.value
  if (checkForStoreAvailable(cat)) return storeAvailableSectionRef.value
  return null
}

/**
 * Retrieves the quick-action handler from the active core section, if available.
 * @returns The quick-action handler, or `undefined`.
 */
function getItemQuickAction(): unknown {
  const coreSection = getCoreSection()
  if (coreSection && typeof (coreSection as Record<string, unknown>).getItemQuickAction === 'function') {
    return (coreSection as Record<string, unknown & { getItemQuickAction(): unknown }>).getItemQuickAction()
  }
}

/**
 * Returns the message container from the active core section.
 * @returns The section message container element, or `undefined`.
 */
function getSectionMessageContainer(): unknown {
  const coreSection = getCoreSection()
  if (coreSection && typeof (coreSection as Record<string, unknown>).getDefaultSectionMessageContainer === 'function') {
    return (coreSection as Record<string, unknown & { getDefaultSectionMessageContainer(): unknown }>).getDefaultSectionMessageContainer()
  }
}

/**
 * Delegates a method call by name to the active core section (or its core union
 * if the section does not directly expose the method).
 *
 * @param methodName - Name of the method to invoke.
 * @param oSettings - Optional settings forwarded to the method.
 */
function executeSectionMethod(methodName: string, oSettings?: unknown): void {
  const coreSection = getCoreSection() as Record<string, unknown> | null
  if (!coreSection) return
  if (typeof coreSection[methodName] === 'function') {
    ;(coreSection[methodName] as (s?: unknown) => void)(oSettings)
  } else {
    // TODO: replace with ServiceVueUtility coreUnion lookup when ported
    const getRefCoreUnion = coreSection['getRefCoreUnion'] as (() => Record<string, unknown>) | undefined
    const coreUnion = getRefCoreUnion?.()
    if (coreUnion && typeof coreUnion[methodName] === 'function') {
      ;(coreUnion[methodName] as (s?: unknown) => void)(oSettings)
    }
  }
}

/** Delegates `initSectionProcessButton` to the active section. */
function initSectionProcessButton(): void {
  executeSectionMethod('initSectionProcessButton')
}

/**
 * [API Hook] Propagates `postUpdate` downward through all child section refs
 * after backend data has been loaded.
 *
 * @param oSettings - Settings forwarded to each child's `postUpdate`.
 */
function postUpdate(oSettings?: unknown): void {
  // TODO: replace with ServiceVueUtility.batchExecuteSubRefMethod when ported
  const newSettings = ServiceUtilityHelper.extendObject(oSettings, {
    methodName: AsyncPage.METHOD.POST_UPDATE,
  })
  ServiceVueUtility.batchExecuteSubRefMethod(newSettings)
}

/**
 * [API Hook] Propagates `loadMetaData` downward to refresh section metadata.
 *
 * @param oSettings - Settings forwarded to each child's `loadMetaData`.
 */
function loadMetaData(oSettings?: unknown): void {
  // TODO: replace with ServiceVueUtility.batchExecuteSubRefMethod when ported
  const newSettings = ServiceUtilityHelper.extendObject(oSettings, {
    methodName: AsyncPage.METHOD.LOAD_META_DATA,
  })
  ServiceVueUtility.batchExecuteSubRefMethod(newSettings)
}

/**
 * [API Hook] Propagates `checkValidateSave` downward; returns aggregated results.
 *
 * @param oSettings - Settings forwarded to each child's `checkValidateSave`.
 * @returns Aggregated validation results.
 */
function checkValidateSave(oSettings?: unknown): unknown {
  // TODO: replace with ServiceVueUtility.batchExecuteSubRefMethod when ported
  const newSettings = ServiceUtilityHelper.extendObject(oSettings, {
    methodName: AsyncPage.METHOD.CHECK_VALIDATE_SAVE,
  })
  return ServiceVueUtility.batchExecuteSubRefMethod(newSettings)
}

/**
 * [API Hook] Propagates `checkValidateSubmit` downward; returns aggregated results.
 *
 * @param oSettings - Settings forwarded to each child's `checkValidateSubmit`.
 * @returns Aggregated validation results.
 */
function checkValidateSubmit(oSettings?: unknown): unknown {
  // TODO: replace with ServiceVueUtility.batchExecuteSubRefMethod when ported
  const newSettings = ServiceUtilityHelper.extendObject(oSettings, {
    methodName: AsyncPage.METHOD.CHECK_VALIDATE_SUBMIT,
  })
  return ServiceVueUtility.batchExecuteSubRefMethod(newSettings)
}

/**
 * [API] Propagates `clearValue` downward to all child sections.
 *
 * @param oSettings - Settings forwarded to each child's `clearValue`.
 */
function clearValue(oSettings?: unknown): void {
  // TODO: replace with ServiceVueUtility.batchExecuteSubRefMethod when ported
  const newSettings = ServiceUtilityHelper.extendObject(oSettings, {
    methodName: AsyncPage.METHOD.CLEAR_VALUE,
  })
  ServiceVueUtility.batchExecuteSubRefMethod(newSettings)
}

// ── Expose public API ─────────────────────────────────────────────────────────

defineExpose({
  postUpdate,
  loadMetaData,
  clearValue,
  checkValidateSave,
  checkValidateSubmit,
  initSectionProcessButton,
  getCoreSection,
  getItemQuickAction,
  getSectionMessageContainer,
  executeSectionMethod,
  getBaseUUID,
})
</script>

<template>
  <span>
    <!-- Edit section -->
    <async-edit-section
      v-if="checkForEditSection(sectionMeta.sectionCategory)"
      :ref="computedRefEditSection"
      :page-meta="pageMeta"
      :parent-content="getSectionParentContent()"
      :parent-vue="parentVue"
      :parent-compensation="parentCompensation"
      :section-meta="sectionMeta"
      :label-object="getSectionLabelObject(sectionMeta)"
      :tab-meta="tabMeta"
      v-bind="$attrs"
    />

    <!-- Search section -->
    <async-search-section
      v-if="checkForSearchSection(sectionMeta.sectionCategory)"
      :ref="computedRefSearchSection"
      :page-meta="pageMeta"
      :parent-content="getSectionParentContent()"
      :parent-vue="parentVue"
      :parent-compensation="parentCompensation"
      :section-meta="sectionMeta"
      :label-object="getSectionLabelObject(sectionMeta)"
      :tab-meta="tabMeta"
      v-bind="$attrs"
    />

    <!-- Attachment section -->
    <async-attachment-section
      v-if="checkForAttachmentSection(sectionMeta.sectionCategory)"
      :ref="computedRefAttachmentSection"
      :page-meta="pageMeta"
      :parent-compensation="parentCompensation"
      :refresh-edit-view="sectionMeta.settings?.refreshEditView"
      :error-handle="sectionMeta.errorHandle"
      :config-meta-path="sectionMeta.settings?.configMetaPath"
      :section-meta="sectionMeta"
      :parent-content="getSectionParentContent()"
      :parent-vue="parentVue"
      :label-object="getSectionLabelObject(sectionMeta)"
      :attachment-list="getSectionParentContent()"
      :tab-meta="tabMeta"
      v-bind="$attrs"
    />

    <!-- Doc-flow section -->
    <doc-flow-section
      v-if="checkForDocFlowSection(sectionMeta.sectionCategory)"
      :ref="computedRefDocFlowSection"
      :page-meta="pageMeta"
      :error-handle="sectionMeta.errorHandle"
      :parent-compensation="parentCompensation"
      :section-meta="sectionMeta"
      :parent-content="getSectionParentContent()"
      :parent-vue="parentVue"
      :label-object="getSectionLabelObject(sectionMeta)"
      :tab-meta="tabMeta"
      v-bind="$attrs"
    />

    <!-- Tree section -->
    <async-tree-section
      v-if="checkForTreeSection(sectionMeta.sectionCategory)"
      :ref="computedRefTreeSection"
      :page-meta="pageMeta"
      :error-handle="sectionMeta.errorHandle"
      :parent-compensation="parentCompensation"
      :section-meta="sectionMeta"
      :parent-content="getSectionParentContent()"
      :parent-vue="parentVue"
      :label-object="getSectionLabelObject(sectionMeta)"
      :tab-meta="tabMeta"
      v-bind="$attrs"
    />

    <!-- Tree-list section -->
    <async-tree-list-section
      v-if="checkForTreeListSection(sectionMeta.sectionCategory)"
      :ref="computedRefTreeListSection"
      :page-meta="pageMeta"
      :error-handle="sectionMeta.errorHandle"
      :parent-compensation="parentCompensation"
      :section-meta="sectionMeta"
      :parent-content="getSectionParentContent()"
      :parent-vue="parentVue"
      :label-object="getSectionLabelObject(sectionMeta)"
      :tab-meta="tabMeta"
      v-bind="$attrs"
    />

    <!-- Drag-drop design section -->
    <drag-drop-design-section
      v-if="checkForDragDropDesignSection(sectionMeta.sectionCategory)"
      :ref="computedRefDragDropDesignSection"
      :page-meta="pageMeta"
      :error-handle="sectionMeta.errorHandle"
      :parent-compensation="parentCompensation"
      :section-meta="sectionMeta"
      :parent-content="getSectionParentContent()"
      :parent-vue="parentVue"
      :label-object="getSectionLabelObject(sectionMeta)"
      :tab-meta="tabMeta"
      v-bind="$attrs"
    />

    <!-- Store-available section (conditionally registered) -->
    <store-available-item-section
      v-if="checkForStoreAvailable(sectionMeta.sectionCategory)"
      :ref="computedStoreAvialableSection"
      :page-meta="pageMeta"
      :parent-compensation="parentCompensation"
      :error-handle="sectionMeta.errorHandle"
      :reserved-uid-path="sectionMeta.settings?.reservedUidPath"
      :reserved-doc-type-path="sectionMeta.settings?.reservedDocTypePath"
      :section-meta="sectionMeta"
      :parent-content="getSectionParentContent()"
      :parent-vue="parentVue"
      :label-object="getSectionLabelObject(sectionMeta)"
      :tab-meta="tabMeta"
      v-bind="$attrs"
    />

    <!-- Customer-contact section -->
    <async-customer-contact-section
      v-if="checkForCustomerContactSection(sectionMeta.sectionCategory)"
      :ref="computedRefCustomerContactSection"
      :parent-content="getSectionParentContent()"
      :parent-vue="parentVue"
      :label-object="getSectionLabelObject(sectionMeta)"
      :page-meta="pageMeta"
      :parent-compensation="parentCompensation"
      :tab-meta="tabMeta"
      :section-meta="sectionMeta"
      v-bind="$attrs"
    />

    <!-- Embedded-list section -->
    <async-embedded-list-section
      v-if="checkForEmbeddedListSection(sectionMeta.sectionCategory)"
      :ref="computedRefEmbeddedListSection"
      :section-meta="sectionMeta"
      :page-meta="pageMeta"
      :tab-meta="tabMeta"
      :parent-vue="parentVue"
      :parent-content="getSectionParentContent()"
      :parent-compensation="parentCompensation"
      :label-object="getSectionLabelObject(sectionMeta)"
      v-bind="$attrs"
    />
  </span>
</template>

<style scoped>
</style>
