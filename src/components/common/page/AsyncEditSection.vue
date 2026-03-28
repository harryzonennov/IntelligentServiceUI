<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { AsyncPageStatic as AsyncPage } from '@/components/common/page/AsyncPage.vue'
import { ServiceUtilityHelper } from '@/utils/ServiceUtilityHelper'
import { ServiceCollectionsHelper } from '@/utils/ServiceCollectionsHelper'
import { ServiceVueUtility } from '@/utils/ServiceVueUtility'
import { ServiceExceptionHelper } from '@/utils/ServiceExceptionHelper'
import { METHOD_NAME as EditorMethodName } from '@/components/common/controller/ServiceEditorControlHelper'

// ── Local constants ───────────────────────────────────────────────────────────
const PROCESSMODE_EDIT_LOCAL = 2 // mirrors legacy PROCESSMODE_EDIT global
const genRamdomPostIndex = () => Math.random().toString(36).slice(2, 10)

// ── Types ─────────────────────────────────────────────────────────────────────

export interface SectionMeta {
  sectionId?: string
  sectionColClass?: string
  titleLabelKey?: string
  titleLabel?: string
  titleIcon?: string
  titleHelpKey?: string
  titleHelpPath?: string
  headerAction?: unknown
  updatedByUidPath?: string
  updatedByNamePath?: string
  updatedDatePath?: string
  messageResponsePath?: string
  labelClass?: string
  colClass?: string
  inputClass?: string
  expandAreaConfig?: unknown
  embeddedTabMetaList?: TabMeta[]
  embedProcessButtonMeta?: EmbedProcessButtonMeta
  headerPostButtonArray?: unknown[]
  disabled?: string | boolean | ((...args: unknown[]) => boolean)
  editBlock?: unknown
  pageOnly?: unknown
  sectionCategory?: number
  activeTab?: number
  requiredSubmit?: unknown
  parentContentPath?: string
  flowDocConfigure?: unknown
  postRefreshContent?: unknown
  postRefresh?: unknown
  editModule?: unknown
  editModuleModal?: unknown
  deleteModule?: unknown
  editModuleModalFlag?: unknown
  editModuleFlag?: unknown
  deleteModuleFlag?: unknown
  url?: string
  refItemName?: string
  detailedPageUrl?: string
  deleteModuleUrl?: string
  customActionMetaList?: unknown[]
  treeContent?: unknown
  sectionScrollX?: boolean
  dragDropMeta?: DragDropMeta
}

export interface TabMeta {
  tabId?: string
  titleLabelKey?: string
  titleIcon?: string
  titleLabel?: string
  sectionCategory?: number
  activeTab?: number
  [key: string]: unknown
}

export interface PageMeta {
  parentVue?: Record<string, unknown>
  serviceManager?: unknown
  pageCategory?: string
}

export interface EmbedProcessButtonMeta {
  addDisableFlag?: unknown
  addTitle?: string
  addLabel?: string
  addCallback?: unknown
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

export interface DragDropMeta {
  [key: string]: unknown
}

// ── Props & emits ─────────────────────────────────────────────────────────────

const props = defineProps<{
  parentContent?: object | unknown[]
  parentVue?: Record<string, unknown>
  pageMeta?: PageMeta
  parentCompensation?: object
  tabMeta?: TabMeta
  sectionMeta?: SectionMeta
  labelObject?: Record<string, string>
  hidden?: boolean | string | ((...args: unknown[]) => boolean)
  refreshEditView?: Function | object | string
  errorHandle?: Function | object | string
  value?: string | number | object
  required?: string
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: unknown): void
}>()

// ── Internal state ────────────────────────────────────────────────────────────

const coreUUID = ref('')
const meta = reactive<Record<string, unknown>>({})

// ── Setup (created) ───────────────────────────────────────────────────────────

initSubComponents()
initCoreUUID()

// ── Computed ──────────────────────────────────────────────────────────────────

/** Calculates the section column class, defaulting to col-md-12. */
const computedSecColClass = computed(() =>
  props.sectionMeta?.sectionColClass ?? 'col-md-12'
)

/** Builds the Bootstrap collapse panel id from the title label key and UUID. */
const computedBgId = computed(() =>
  'bg_' + (props.sectionMeta?.titleLabelKey ?? '') + coreUUID.value
)

/** Template ref name for the section portlet header component. */
const comRefHeader = computed(() => 'header-' + coreUUID.value)

/** Template ref name for the core union sub-component. */
const comRefCoreUnion = computed(() => 'core-union-' + coreUUID.value)

/** Returns the embedded tab list from the section metadata, if any. */
const comSectionEmbeddedTabMetaList = computed<TabMeta[] | undefined>(() => {
  const sm = props.sectionMeta
  if (!sm?.embeddedTabMetaList) return undefined
  return sm.embeddedTabMetaList
})

/** Path-resolved "updated by" UID for the portlet header. */
const computedUpdateByUid = computed(() => {
  if (props.parentContent && props.sectionMeta?.updatedByUidPath) {
    // TODO: replace with ServiceUtilityHelper.fetchObjValueByPath when ported
    return ServiceUtilityHelper.fetchObjValueByPath(props.parentContent, props.sectionMeta.updatedByUidPath)
  }
})

/** Path-resolved "updated by" name for the portlet header. */
const computedUpdateByName = computed(() => {
  if (props.parentContent && props.sectionMeta?.updatedByNamePath) {
    return ServiceUtilityHelper.fetchObjValueByPath(props.parentContent, props.sectionMeta.updatedByNamePath)
  }
})

/** Path-resolved last-updated date for the portlet header. */
const computedUpdateDate = computed(() => {
  if (props.parentContent && props.sectionMeta?.updatedDatePath) {
    return ServiceUtilityHelper.fetchObjValueByPath(props.parentContent, props.sectionMeta.updatedDatePath)
  }
})

/** Path-resolved message-response metadata for the portlet header. */
const computedMessageMeta = computed(() => {
  if (props.parentVue && props.sectionMeta?.messageResponsePath) {
    return ServiceUtilityHelper.fetchObjValueByPath(props.parentContent, props.sectionMeta.messageResponsePath)
  }
})

/** Returns false when hidden is truthy, making the section invisible. */
const comVisibleFlag = computed(() => {
  if (props.hidden) {
    if (typeof props.hidden === 'boolean') return !props.hidden
    // TODO: replace with AsyncPage.getServiceMethod when ported
    return !AsyncPage.getServiceMethod(props.pageMeta?.serviceManager, props.hidden)
  }
  return true
})

/** Title icon class: falls back to material-design paste icon. */
const comTitleIcon = computed(() =>
  props.sectionMeta?.titleIcon ?? 'md md-content-paste content-portlet-title'
)

/** Template ref name for the embedded list union. */
const comRefEmbedListUnion = computed(() => comRefCoreUnion.value + '-embeddedList')

/** Template ref name for the embedded tree-list union. */
const comRefEmbedTreeListUnion = computed(() => comRefCoreUnion.value + '-embeddedTreeList')

/** Template ref name for the embedded edit union. */
const comRefEmbedEditUnion = computed(() => comRefCoreUnion.value + '-embeddedEdit')

/** Template ref name for the sync-field child component. */
const comFieldRefId = computed(() => 'syncField-' + coreUUID.value)

// ── Methods ───────────────────────────────────────────────────────────────────

/** Initialises sub-components. Override in subclasses to register additional child components. */
function initSubComponents() {
  // TODO: replace Vue.component registrations with direct imports when children are ported
}

/** Generates and stores a random UUID for unique DOM ids. */
function initCoreUUID() {
  coreUUID.value = genRamdomPostIndex()
}

/** Returns the DOM element id for this section. */
function getSectionElementId(): string {
  return 'async-section-' + (props.sectionMeta?.sectionId ?? '')
}

/** Returns the message-container jQuery selector for this section. */
function getDefaultSectionMessageContainer(): string {
  // TODO: replace jQuery selector with Vue ref approach when ported
  const id = getSectionElementId()
  return `${id}.async-section .message-container`
}

/**
 * Refreshes the page from this section using the default strategy:
 * delegates to AsyncPage.defRefreshPageFromSection.
 */
function defRefreshPageFromSection() {
  // TODO: replace with AsyncPage.defRefreshPageFromSection when ported
  AsyncPage.defRefreshPageFromSection({ vm: { defRefreshPageFromSection, props } })
}

/**
 * Retrieves the service manager from the root page Vue instance.
 * @returns The service manager instance.
 */
function getServiceManager() {
  return (props.pageMeta?.parentVue as Record<string, unknown> | undefined)?.getServiceManager?.()
}

/**
 * Resolves a Vue method by function name or definition from the parent Vue instance.
 * @param functionName - Method name string or function reference.
 */
function getVueMethod(functionName: unknown): unknown {
  // TODO: replace with AsyncPage.getVueMethod when ported
  return AsyncPage.getVueMethod({ functionName, parentVue: props.parentVue })
}

/**
 * Executes a method from the parent Vue by name or function reference.
 * @param functionName - Method name string or function reference.
 */
function executeVueMethod(functionName: unknown): unknown {
  const vueMethod = getVueMethod(functionName)
  if (typeof vueMethod === 'function') return vueMethod()
}

/**
 * Resolves the method used to refresh the edit view.
 * @returns The resolved refresh method, or undefined.
 */
function getRefreshEditViewMethod(): unknown {
  if (props.refreshEditView) {
    return getVueMethod(props.refreshEditView)
  }
  return getVueMethod(EditorMethodName.refreshEditView)
}

/**
 * Resolves the method used to refresh page content without a full reload.
 * @returns The resolved refresh-content method, or undefined.
 */
function getRefreshContentMethod(): unknown {
  return getVueMethod(EditorMethodName.refreshContent)
}

/**
 * Resolves the error-handling method, falling back to the parent Vue's handler.
 * @returns The resolved error-handle method.
 */
function getErrorHandleMethod(): unknown {
  let handler = getVueMethod(props.errorHandle)
  if (!handler && props.parentVue) handler = (props.parentVue as Record<string, unknown>).errorHandle
  return handler
}

/**
 * Returns the base UUID from the root page Vue instance.
 * @returns The UUID string.
 */
function getBaseUUID(): unknown {
  return (props.pageMeta?.parentVue as Record<string, unknown> | undefined)?.getBaseUUID?.()
}

/**
 * Returns the tab container CSS selector.
 * @returns A CSS selector string for the current tab.
 */
function getTabContainer(): string | undefined {
  if (props.tabMeta) return `. ${props.tabMeta.tabId}`
}

/**
 * Looks up a label string by dot-path from the labelObject prop.
 * @param labelPath - Dot-delimited path into labelObject.
 */
function getSectionLabel(labelPath: unknown): unknown {
  if (props.labelObject) {
    return ServiceUtilityHelper.fetchObjValueByPath(props.labelObject, labelPath)
  }
}

/** Returns true when the section has an embedProcessButtonMeta configuration. */
function checkSectionProcessButtonArray(): boolean {
  return !!(props.sectionMeta?.embedProcessButtonMeta)
}

/**
 * Returns true when the given value (or the result of the named Vue method) is truthy.
 * @param value - A boolean, string, or function name to evaluate.
 */
function checkEqualsTrue(value: unknown): boolean {
  // TODO: replace with AsyncPage.equalsTrueByVueMethod when ported
  return AsyncPage.equalsTrueByVueMethod({ value, parentVue: props.parentVue })
}

/**
 * Evaluates a method name (string or function) for a disabled flag.
 * @param methodName - Method name or function to evaluate.
 */
function disabledByMethodName(methodName: unknown): boolean {
  return AsyncPage.equalsTrueByVueMethod({ value: methodName, parentVue: props.parentVue })
}

/** Returns true when the section is disabled, by evaluating sectionMeta.disabled. */
function disabledSection(): boolean {
  return disabledByMethodName(props.sectionMeta?.disabled)
}

/** Returns the portlet header component name based on page category. */
function getPortletHeadCls(): string {
  if (props.pageMeta?.pageCategory === AsyncPage.pageCategory.EDITPANEL) {
    return 'control-portlet-head'
  }
  return 'portlet-head-ele'
}

/** Retrieves the portlet head component instance from the template ref. */
function getPortletHead(): unknown {
  // Exposed via templateRef in parent - to be accessed via $refs[comRefHeader]
  // TODO: expose correctly when parent is ported
  return undefined
}

/** Returns any item-quick-action sub-component from the portlet header. */
function getItemQuickAction(): unknown {
  // TODO: access via template ref when child components are ported
  return undefined
}

/**
 * Returns default header post-button array to be rendered in the section header.
 * Override in sub-sections to provide custom buttons.
 */
function getDefHeaderPostButtonArray(): unknown[] | undefined {
  return undefined
}

/**
 * Combines sectionMeta.headerPostButtonArray with the default post-button array.
 * @returns The merged header post-button array.
 */
function getHeaderPostButtonArray(): unknown[] {
  let result: unknown[] = []
  if (ServiceCollectionsHelper.checkArrayFlag(props.sectionMeta?.headerPostButtonArray)) {
    result = result.concat(props.sectionMeta!.headerPostButtonArray!)
  }
  const def = getDefHeaderPostButtonArray()
  if (ServiceCollectionsHelper.checkArrayFlag(def)) result = result.concat(def!)
  return result
}

/** Returns the section message-container element. */
function getSectionMessageContainer(): string {
  return getDefaultSectionMessageContainer()
}

/** Hook: override in sub-sections to initialise any step tutorial. */
function initSectionStepTutorial() {
  // TODO: implement when ServiceStepTutorialHelper is ported
}

/** Hook: override in sub-sections to provide step-tutorial configuration. */
function getSectionStepTutorialConfigure(): unknown {
  return undefined
}

/**
 * [API Hook] Post-update hook called after business data loads from the backend.
 * Propagates to all child sub-ref components.
 * @param oSettings - Settings passed by the caller.
 */
function postUpdate(oSettings?: unknown) {
  const newSettings = ServiceUtilityHelper.extendObject(oSettings, {
    vm: { $refs: {} }, // TODO: pass actual template refs when ported
    methodName: AsyncPage.METHOD.POST_UPDATE,
  })
  ServiceVueUtility.batchExecuteSubRefMethod(newSettings)
}

/**
 * [API Hook] Refreshes / loads field-level metadata.
 * @param oSettings - Settings passed by the caller.
 */
function loadMetaData(oSettings?: unknown) {
  const newSettings = ServiceUtilityHelper.extendObject(oSettings, {
    vm: { $refs: {} },
    methodName: AsyncPage.METHOD.LOAD_META_DATA,
  })
  ServiceVueUtility.batchExecuteSubRefMethod(newSettings)
}

/**
 * [API] Clears all field values in the section by propagating to child components.
 * @param oSettings - Settings passed by the caller.
 */
function clearValue(oSettings?: unknown) {
  const newSettings = ServiceUtilityHelper.extendObject(oSettings, {
    vm: { $refs: {} },
    methodName: AsyncPage.METHOD.CLEAR_VALUE,
  })
  ServiceVueUtility.batchExecuteSubRefMethod(newSettings)
}

/**
 * Validates all fields in the section before a save operation.
 * @param oSettings - Settings passed by the caller.
 * @returns Array of validation-error objects, or empty when valid.
 */
function checkValidateSave(oSettings?: unknown): unknown {
  const newSettings = ServiceUtilityHelper.extendObject(oSettings, {
    vm: { $refs: {} },
    methodName: AsyncPage.METHOD.CHECK_VALIDATE_SAVE,
  })
  return ServiceVueUtility.batchExecuteSubRefMethod(newSettings)
}

/**
 * Validates all fields in the section before a submit (doc-flow commit) operation.
 * @param oSettings - Settings passed by the caller.
 * @returns Array of validation-error objects, or empty when valid.
 */
function checkValidateSubmit(oSettings?: unknown): unknown {
  const newSettings = ServiceUtilityHelper.extendObject(oSettings, {
    vm: { $refs: {} },
    methodName: AsyncPage.METHOD.CHECK_VALIDATE_SUBMIT,
  })
  return ServiceVueUtility.batchExecuteSubRefMethod(newSettings)
}

// ── Section-type guard helpers ─────────────────────────────────────────────────

/** @internal Shared helper that evaluates whether a section should render. */
function checkForSectionRender(sm: SectionMeta | undefined, targetSection: number): boolean {
  const oSettings = {
    processMode: (props.pageMeta?.parentVue as Record<string, unknown> | undefined)?.processMode,
    editBlock: sm?.editBlock,
    pageCategory: props.pageMeta?.pageCategory,
    pageOnly: sm?.pageOnly,
    sectionCategory: sm?.sectionCategory,
  }
  if (!oSettings.sectionCategory) return false
  if (oSettings.editBlock && oSettings.processMode !== PROCESSMODE_EDIT_LOCAL) return false
  return oSettings.sectionCategory * 1 === targetSection
}

/** Returns true when the given sectionMeta represents an edit section. */
function checkForEditSection(sm: SectionMeta): boolean { return checkForSectionRender(sm, 1) }
/** Returns true when the given sectionMeta represents a search section. */
function checkForSearchSection(sm: SectionMeta): boolean { return checkForSectionRender(sm, 4) }
/** Returns true when the given sectionMeta represents a customer-contact section. */
function checkForCustomerContactSection(sm: SectionMeta): boolean { return checkForSectionRender(sm, 7) }
/** Returns true when the given sectionMeta represents an attachment section. */
function checkForAttachmentSection(sm: SectionMeta): boolean { return checkForSectionRender(sm, 6) }
/** Returns true when the given sectionMeta represents a doc-flow section. */
function checkForDocFlowSection(sm: SectionMeta): boolean { return checkForSectionRender(sm, 8) }
/** Returns true when the given sectionMeta represents a store-available section. */
function checkForStoreAvailable(sm: SectionMeta): boolean { return checkForSectionRender(sm, 10) }
/** Returns true when the given sectionMeta represents a tree section. */
function checkForTreeSection(sm: SectionMeta): boolean { return checkForSectionRender(sm, 3) }
/** Returns true when the given sectionMeta represents a tree-list section. */
function checkForTreeListSection(sm: SectionMeta): boolean { return checkForSectionRender(sm, 12) }
/** Returns true when the given sectionMeta represents an embedded-list section. */
function checkForEmbeddedListSection(sm: SectionMeta): boolean { return checkForSectionRender(sm, 5) }
/** Returns true when the given sectionMeta represents an embedded tree-list section. */
function checkForEmbeddedTreeListSection(sm: SectionMeta): boolean { return checkForSectionRender(sm, 12) }

/**
 * Returns true when the given embedded-tab sectionMeta represents a normal (edit/search) sub-section.
 * @param sm - The embedded tab's section meta.
 */
function checkForNormalSubSection(sm: SectionMeta): boolean {
  if (sm && !sm.sectionCategory) return true
  return checkForEditSection(sm) || checkForSearchSection(sm)
}

// ── Embedded-tab helpers ──────────────────────────────────────────────────────

/**
 * Returns true when the tab at the given index should be marked active.
 * @param index - Zero-based tab index.
 * @param sm - The parent sectionMeta carrying activeTab config.
 */
function checkEmbeddedActiveTab(index: number, sm: SectionMeta): boolean {
  if (sm.activeTab !== undefined) return index * 1 === sm.activeTab * 1
  return index === 0
}

/**
 * Builds the CSS class string for an embedded-tab nav <li> element.
 * @param index - Tab index.
 * @param tabMeta - The individual tab's metadata.
 */
function genEmbeddedTabPaneClass(index: number, tabMeta: TabMeta): string {
  const active = checkEmbeddedActiveTab(index, props.sectionMeta ?? {}) ? 'active ' : ''
  // TODO: replace AsyncPage.genBasicTabClass when ported
  return active + AsyncPage.genBasicTabClass(tabMeta)
}

/**
 * Returns the href target element selector for the given tab.
 * @param tabMeta - The individual tab's metadata.
 */
function genEmbeddedTabTargetElement(tabMeta: TabMeta): string {
  return '#' + tabMeta.tabId
}

/**
 * Looks up the localised title for an embedded tab.
 * @param tabMeta - The individual tab's metadata.
 */
function getEmbeddedTabTitle(tabMeta: TabMeta): string | undefined {
  if (!props.labelObject) return undefined
  return ServiceUtilityHelper.fetchObjValueByPath(props.labelObject, tabMeta.titleLabelKey) as string
}

/**
 * Returns the "active" CSS class for an embedded tab-pane based on its index.
 * @param index - Tab index.
 */
function genEmbeddedTargetTabPaneClass(index: number): string {
  return checkEmbeddedActiveTab(index, props.sectionMeta ?? {}) ? 'active' : ''
}

/**
 * Returns the tabId string to use as the DOM id of the tab-pane element.
 * @param tabMeta - The individual tab's metadata.
 */
function genEmbeddedTabElement(tabMeta: TabMeta): string | undefined {
  return tabMeta.tabId
}

/**
 * Returns the icon CSS class for the given tab.
 * @param tabMeta - The individual tab's metadata.
 */
function getEmbeddedIconclass(tabMeta: TabMeta): string | undefined {
  return tabMeta.titleIcon
}

// ── Expose public API ─────────────────────────────────────────────────────────

defineExpose({
  coreUUID,
  meta,
  postUpdate,
  loadMetaData,
  clearValue,
  checkValidateSave,
  checkValidateSubmit,
  getServiceManager,
  getBaseUUID,
  getErrorHandleMethod,
  getPortletHead,
  getItemQuickAction,
  getSectionElementId,
  getSectionMessageContainer,
  disabledSection,
  disabledByMethodName,
  checkEqualsTrue,
  defRefreshPageFromSection,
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
      <!-- Portlet header — TODO: replace with imported PortletHeadEle / ControlPortletHead -->
      <component
        :is="getPortletHeadCls()"
        :ref="comRefHeader"
        :label-object="labelObject"
        :collapse-id="computedBgId"
        :updated-by-uid="computedUpdateByUid"
        :updated-by-name="computedUpdateByName"
        :updated-date="computedUpdateDate"
        :message-response="computedMessageMeta"
        :title-icon="comTitleIcon"
        :title-label="sectionMeta?.titleLabel"
        :title-label-key="sectionMeta?.titleLabelKey"
        :help-key="sectionMeta?.titleHelpKey"
        :post-button-meta-array="getHeaderPostButtonArray()"
        :header-action="sectionMeta?.headerAction"
        :page-meta="pageMeta"
        v-bind="$attrs"
      />

      <div :id="computedBgId" class="panel-collapse collapse in">
        <div class="portlet-body">
          <div class="message-container" />

          <!-- Embedded tabs nav -->
          <ul v-if="comSectionEmbeddedTabMetaList" class="nav nav-pills m-b-15">
            <li
              v-for="(embeddedTabMeta, index) in comSectionEmbeddedTabMetaList"
              :key="embeddedTabMeta.tabId ?? index"
              :class="genEmbeddedTabPaneClass(index, embeddedTabMeta)"
            >
              <a :href="genEmbeddedTabTargetElement(embeddedTabMeta)" data-toggle="tab" aria-expanded="true">
                <span class="icon" :class="getEmbeddedIconclass(embeddedTabMeta)" />
                &nbsp;
                <span class="text">{{ getEmbeddedTabTitle(embeddedTabMeta) }}</span>
              </a>
            </li>
          </ul>

          <!-- Core edit union — TODO: replace tag with imported AsyncEditUnion when ported -->
          <async-edit-union
            :ref="comRefCoreUnion"
            :disabled="disabledSection()"
            :parent-map-meta="sectionMeta"
            :label-class="sectionMeta?.labelClass"
            :col-class="sectionMeta?.colClass"
            :page-meta="pageMeta"
            :parent-content="parentContent"
            :parent-vue="parentVue"
            :parent-compensation="parentCompensation"
            :section-meta="sectionMeta"
            :label-object="labelObject"
            :input-class="sectionMeta?.inputClass"
            :expand-area-config="sectionMeta?.expandAreaConfig"
            :tab-meta="tabMeta"
            v-bind="$attrs"
          />

          <!-- Embedded tab panes -->
          <div v-if="comSectionEmbeddedTabMetaList" class="tab-content br-n pn">
            <div
              v-for="(embeddedTabMeta, index) in comSectionEmbeddedTabMetaList"
              :id="genEmbeddedTabElement(embeddedTabMeta)"
              :key="embeddedTabMeta.tabId ?? index"
              class="tab-pane"
              :class="genEmbeddedTargetTabPaneClass(index)"
            >
              <!-- Normal edit/search sub-section -->
              <async-edit-union
                v-if="checkForNormalSubSection(embeddedTabMeta as SectionMeta)"
                :ref="comRefEmbedListUnion"
                :disabled="disabledSection()"
                :col-class="sectionMeta?.colClass"
                :page-meta="pageMeta"
                :parent-content="parentContent"
                :parent-vue="parentVue"
                :parent-compensation="parentCompensation"
                :section-meta="embeddedTabMeta"
                :parent-map-meta="sectionMeta"
                :label-object="labelObject"
                :label-class="sectionMeta?.labelClass"
                :input-class="sectionMeta?.inputClass"
                :expand-area-config="sectionMeta?.expandAreaConfig"
                :tab-meta="tabMeta"
                v-bind="$attrs"
              />

              <!-- Embedded list sub-section -->
              <async-embedded-list-union
                v-if="checkForEmbeddedListSection(embeddedTabMeta as SectionMeta)"
                :ref="comRefEmbedListUnion"
                :col-class="sectionMeta?.colClass"
                :section-meta="embeddedTabMeta"
                :page-meta="pageMeta"
                :tab-meta="tabMeta"
                :parent-vue="parentVue"
                :parent-map-meta="sectionMeta"
                :parent-content="parentContent"
                :parent-compensation="parentCompensation"
                :label-class="sectionMeta?.labelClass"
                :label-object="labelObject"
                :input-class="sectionMeta?.inputClass"
                :expand-area-config="sectionMeta?.expandAreaConfig"
                v-bind="$attrs"
              />

              <!-- Store-available sub-section -->
              <store-available-item-unit
                v-if="checkForStoreAvailable(embeddedTabMeta as SectionMeta)"
                ref="availableItemUnit"
                :reserved-uid-path="(embeddedTabMeta as Record<string, unknown>).settings?.reservedUidPath"
                :reserved-doc-type-path="(embeddedTabMeta as Record<string, unknown>).settings?.reservedDocTypePath"
                :content="parentContent"
              />

              <!-- Tree-list sub-section -->
              <async-tree-list-union
                v-if="checkForEmbeddedTreeListSection(embeddedTabMeta as SectionMeta)"
                :ref="comRefEmbedTreeListUnion"
                :page-meta="pageMeta"
                :col-class="sectionMeta?.colClass"
                :error-handle="sectionMeta?.errorHandle"
                :parent-compensation="parentCompensation"
                :input-class="sectionMeta?.inputClass"
                :expand-area-config="sectionMeta?.expandAreaConfig"
                :section-meta="embeddedTabMeta"
                :parent-content="parentContent"
                :tab-meta="tabMeta"
                :parent-vue="parentVue"
                :parent-map-meta="sectionMeta"
                :label-object="labelObject"
                :label-class="sectionMeta?.labelClass"
                v-bind="$attrs"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
</style>
