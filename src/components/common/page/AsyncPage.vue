<script setup lang="ts">
import { ref, reactive, computed, getCurrentInstance } from 'vue'
import { ServiceUtilityHelper } from '@/utils/ServiceUtilityHelper'
import { ServiceCollectionsHelper } from '@/utils/ServiceCollectionsHelper'
import { ServiceClassCheck } from '@/utils/ServiceClassCheck'
import { ServiceVueUtility } from '@/utils/ServiceVueUtility'
import { ServiceExceptionHelper } from '@/utils/ServiceExceptionHelper'
import { ServiceRightBarPanelHelper } from '@/utils/ServiceRightBarPanelHelper'

/**
 * AsyncPage
 * Converted from Vue 2 Options API (AsyncPageElement.js) to Vue 3 Composition API.
 *
 * Base page component providing: tab rendering, section-factory orchestration,
 * process-button initialisation, help-document sidebar management, and
 * busy-loader control.
 *
 * Legacy service globals are stubbed with TODO comments until the corresponding
 * utilities are ported to this project.
 */

// ── Legacy stubs ─────────────────────────────────────────────────────────────

// TODO: replace with real AsyncPage static helpers when ported
export const AsyncPageStatic = {
  METHOD: {
    POST_UPDATE: 'postUpdate',
    LOAD_META_DATA: 'loadMetaData',
    CLEAR_VALUE: 'clearValue',
    CHECK_VALIDATE_SAVE: 'checkValidateSave',
    CHECK_VALIDATE_SUBMIT: 'checkValidateSubmit',
  },
  pageCategory: { EDIT: 1, LIST: 2, TREE: 3, INIT: 4, EDITPANEL: 5 },
  PROPERTY: {
    SECTION_ID: 'sectionId',
    SECTION_CATEGORY: 'sectionCategory',
  },
  /**
   * Resolves a function from the parent Vue instance by name or returns the
   * function directly if already a function.
   * @param oSettings.functionName - String method name or function reference.
   * @param oSettings.parentVue - The parent Vue controller instance.
   */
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
  /**
   * Returns `true` if value is `true`, `'true'`, or evaluates truthy via the
   * parent Vue method when value is a string method name.
   */
  equalsTrueByVueMethod: (oSettings: { value: unknown; parentVue?: Record<string, unknown> }): boolean => {
    // TODO: replace with real AsyncPage.equalsTrueByVueMethod when ported
    const { value, parentVue } = oSettings
    if (typeof value === 'boolean') return value
    if (typeof value === 'string') {
      if (value === 'true') return true
      if (parentVue && typeof parentVue[value] === 'function') {
        return !!(parentVue[value] as () => unknown)()
      }
    }
    return false
  },
  /**
   * Generates the CSS class string for a tab header `<li>` element.
   * @param tabMeta - The tab metadata object.
   * @returns A string of CSS class names.
   */
  genBasicTabClass: (_tabMeta: TabMeta): string => {
    // TODO: replace with real AsyncPage.genBasicTabClass when ported
    return ''
  },
  /**
   * Returns the overall flat list of section metas from all tabs and the page level.
   * @param oSettings.pageMeta - The page metadata.
   */
  getOverallSectionList: (oSettings: { pageMeta: PageMeta }): SectionMeta[] => {
    // TODO: replace with real AsyncPage.getOverallSectionList when ported
    const { pageMeta } = oSettings
    let list: SectionMeta[] = []
    if (pageMeta.tabMetaList) {
      for (const tab of pageMeta.tabMetaList) {
        if (tab.sectionMetaList) list = list.concat(tab.sectionMetaList)
      }
    }
    if (pageMeta.sectionMetaList) list = list.concat(pageMeta.sectionMetaList)
    return list
  },
  /**
   * Processes a button/element meta object: resolves label from the label
   * object tree and populates title from the title-path field.
   */
  processElementLabel: (oSetting: {
    elementMeta: Record<string, unknown>
    labelObject: unknown
    labelField?: string
    titleField?: string
    labelPathField?: string
    titlePathField?: string
  }): void => {
    // TODO: replace with real AsyncPage.processElementLabel when ported
    const { elementMeta, labelObject } = oSetting
    if (!labelObject || !elementMeta) return
    const labelField = oSetting.labelField ?? 'label'
    const labelPathField = oSetting.labelPathField ?? 'labelPath'
    const titleField = oSetting.titleField ?? 'title'
    const titlePathField = oSetting.titlePathField ?? 'titlePath'
    const fetchByPath = (obj: unknown, path: string): unknown =>
      path.split('.').reduce((acc: unknown, k) => (acc as Record<string, unknown>)?.[k], obj)
    if (!elementMeta[labelField] && elementMeta[labelPathField]) {
      elementMeta[labelField] = fetchByPath(labelObject, elementMeta[labelPathField] as string)
    }
    if (!elementMeta[titleField] && elementMeta[titlePathField]) {
      elementMeta[titleField] = fetchByPath(labelObject, elementMeta[titlePathField] as string)
    }
  },
}

// TODO: replace with real AsyncSection import when ported
const AsyncSection = {
  sectionCategory: { EDIT: 1, SEARCH: 2, ATTACHMENT: 3, DOCFLOW: 4, TREE: 5, TREELIST: 6, STOREAVAILABLE: 7, DRAGDROPDESIGN: 8, EMBEDLIST: 9, CUSTOMERCONTACT: 10 },
  /**
   * Returns the flat list of field metas for a given section meta.
   * @param sectionMeta - The section metadata.
   */
  getSectionFieldMetaList: (_sectionMeta: SectionMeta): FieldMeta[] => {
    // TODO: replace with real AsyncSection.getSectionFieldMetaList when ported
    return []
  },
  /**
   * Calculates the Bootstrap column class string for a section.
   * @param sectionColClass - Optional override column class.
   */
  calSecColClass: (_sectionColClass?: string): string => {
    // TODO: replace with real AsyncSection.calSecColClass when ported
    return 'col-md-12'
  },
}

// TODO: replace with real AsyncSectionFactory import when ported
const AsyncSectionFactoryStatic = {
  genRefSectionFac: (sectionId: string): string => `section-fac-${sectionId}`,
}

// TODO: replace with real BusyLoader import when ported
const BusyLoader = {
  cleanPageBackground: (): void => {
    // TODO: implement when porting BusyLoader
  },
}

// TODO: replace with real RightBarTemplate import when ported
const RightBarTemplate = { TABS: { tab1: 'tab1' } }

// TODO: replace with real ServiceEditorControlHelper import when ported
const ServiceEditorControlHelper = {
  METHOD_NAME: { refreshEditView: 'refreshEditView', refreshContent: 'refreshContent' },
}

// TODO: replace with real PROCESSMODE_EDIT constant when ported
const PROCESSMODE_EDIT = 2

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
    errorHandle?: unknown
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
  getDocActionNodeListURL?: string
  getDocFlowListURL?: string
  activeTab?: number
  [key: string]: unknown
}

// ── Props ─────────────────────────────────────────────────────────────────────

const props = defineProps<{
  pageMeta: PageMeta
}>()

// ── Internal state ────────────────────────────────────────────────────────────

const coreUUID = ref('')

const cache = reactive<{
  helpDocument: {
    activeKey: string
    documentList: unknown[]
    docFlowList: unknown[]
    actionCodeList: unknown[]
  }
}>({
  helpDocument: {
    activeKey: '',
    documentList: [],
    docFlowList: [],
    actionCodeList: [],
  },
})

const selectMeta = reactive<{
  helpDocument: {
    iconClassMap: Record<string, unknown>
    data: Record<string, unknown>
  }
}>({
  helpDocument: {
    iconClassMap: {},
    data: {},
  },
})

// ── Template refs ─────────────────────────────────────────────────────────────

const processButtonArrayRef = ref<Record<string, unknown> | null>(null)
const rightbarTimelineRef = ref<Record<string, unknown> | null>(null)

// ── Computed ──────────────────────────────────────────────────────────────────

/**
 * CSS column class for the tab navigation row.
 * Uses a wider column when there are more than 2 tabs.
 */
const computedTabColClass = computed<string | undefined>(() => {
  if (props.pageMeta?.tabMetaList) {
    return props.pageMeta.tabMetaList.length > 2 ? 'col-lg-12' : 'col-lg-6'
  }
  return undefined
})

/** Dynamic `ref` name for the busy-loader component instance. */
const comRefBusyLoader = computed(() => `refBusyLoader${coreUUID.value}`)

/** Dynamic DOM `id` for the root page `<div>`. */
const comPageId = computed(() => `x-page-${coreUUID.value}`)

/** Dynamic DOM `id` for the process-model row. */
const comRefProcessModel = computed(() => `process-model-${coreUUID.value}`)

/** Dynamic DOM `id` for the doc-action modal. */
const comRefDocAction = computed(() => `docActionModal-${coreUUID.value}`)

// ── Lifecycle (created equivalent) ───────────────────────────────────────────

// Vue.component registrations are removed; components should be imported and
// registered in the consuming application via the component registry.
// TODO: ensure async-section-factory, process-button-array, right-bar-timeline,
//       right-bar-doc-flow, async-edit-section, async-embedded-list-section
//       are globally or locally registered in the consuming app.
initCoreUUID()

// ── Methods ───────────────────────────────────────────────────────────────────

/** Generates and stores a random UUID for unique DOM id namespacing. */
function initCoreUUID(): void {
  // TODO: replace with genRamdomPostIndex() when ported
  coreUUID.value = Math.random().toString(36).slice(2, 10)
}

/**
 * Returns the doc-action modal component instance.
 * @returns The doc-action modal ref, or `undefined`.
 */
function getRefDocActionModel(): unknown {
  const instance = getCurrentInstance()
  return instance?.refs?.[comRefDocAction.value]
}

/**
 * [API Hook] Propagates `postUpdate` to all child section-factory refs.
 * @param oSettings - Settings forwarded to each child.
 */
function postUpdate(oSettings?: unknown): void {
  // TODO: replace with ServiceVueUtility.batchExecuteSubRefMethod when ported
  const newSettings = ServiceUtilityHelper.extendObject(oSettings as object ?? {}, {
    methodName: AsyncPageStatic.METHOD.POST_UPDATE,
  })
  ServiceVueUtility.batchExecuteSubRefMethod(newSettings)
}

/**
 * [API Hook] Propagates `loadMetaData` to all child section-factory refs.
 * @param oSettings - Settings forwarded to each child.
 */
function loadMetaData(oSettings?: unknown): void {
  // TODO: replace with ServiceVueUtility.batchExecuteSubRefMethod when ported
  const newSettings = ServiceUtilityHelper.extendObject(oSettings as object ?? {}, {
    methodName: AsyncPageStatic.METHOD.LOAD_META_DATA,
  })
  ServiceVueUtility.batchExecuteSubRefMethod(newSettings)
}

/**
 * Stores a resolved data list in the select-meta help-document cache.
 * @param key - The field help-key to store under.
 * @param resultList - The resolved data list.
 */
function updateSelectMetaData(key: string, resultList: unknown): void {
  selectMeta.helpDocument.data[key] = resultList
}

/**
 * Returns `true` if the tab header row should be rendered
 * (only when there is more than one tab).
 */
function renderTabFlag(): boolean {
  return !!(props.pageMeta?.tabMetaList && props.pageMeta.tabMetaList.length > 1)
}

/**
 * Returns the default right-bar tab identifier.
 * @returns The default tab key string.
 */
function getDefaultTab(): string {
  // TODO: replace with RightBarTemplate.TABS.tab1 when ported
  return RightBarTemplate.TABS.tab1
}

/** Runs initial tasks before the help-document sidebar is opened. */
function initTasks(): void {
  if (rightbarTimelineRef.value && typeof (rightbarTimelineRef.value as Record<string, unknown>).initTabTitle === 'function') {
    (rightbarTimelineRef.value as Record<string, () => void>).initTabTitle()
  }
}

/**
 * Returns the error-handling method, falling back to the parent Vue instance.
 * @returns The error handler function, or `undefined`.
 */
function getErrorHandleMethod(): ((...args: unknown[]) => unknown) | undefined {
  // TODO: align with AsyncPage.getVueMethod once fully ported
  const method = getVueMethod((props.pageMeta as unknown as Record<string, unknown>)['errorHandle'])
  if (method) return method
  return props.pageMeta?.parentVue?.errorHandle as ((...args: unknown[]) => unknown) | undefined
}

/**
 * Resolves a method from the top-level parent Vue instance by name or direct
 * function reference.
 *
 * @param functionName - String method name or function reference.
 * @returns The resolved function, or `undefined`.
 */
function getVueMethod(functionName: unknown): ((...args: unknown[]) => unknown) | undefined {
  // TODO: replace with AsyncPage.getVueMethod when ported
  return AsyncPageStatic.getVueMethod({
    functionName,
    parentVue: props.pageMeta?.parentVue as Record<string, unknown> | undefined,
  })
}

/**
 * Sets the active key in the help-document cache (used to highlight the
 * active document in the right-bar timeline).
 *
 * @param key - The document key to mark as active.
 */
function setActiveKey(key: string): void {
  cache.helpDocument.activeKey = key
}

/**
 * Traverses the full page metadata tree to build a flat list of all field metas
 * across every tab and section.
 *
 * @returns Flat array of all `FieldMeta` objects in the page.
 */
function getOverallFieldMetaList(): FieldMeta[] {
  const pageMeta = props.pageMeta
  let fieldMetaList: FieldMeta[] = []
  if (pageMeta && !ServiceCollectionsHelper.checkNullList(pageMeta.tabMetaList)) {
    ServiceCollectionsHelper.traverseList(pageMeta.tabMetaList!, (tabMeta) => {
      if (!ServiceCollectionsHelper.checkNullList(tabMeta.sectionMetaList)) {
        ServiceCollectionsHelper.traverseList(tabMeta.sectionMetaList!, (sectionMeta) => {
          const rawFieldMetaList = AsyncSection.getSectionFieldMetaList(sectionMeta)
          if (!ServiceCollectionsHelper.checkNullList(rawFieldMetaList)) {
            fieldMetaList = fieldMetaList.concat(rawFieldMetaList)
          }
        })
      }
    })
  }
  if (!ServiceCollectionsHelper.checkNullList(pageMeta.sectionMetaList)) {
    ServiceCollectionsHelper.traverseList(pageMeta.sectionMetaList!, (sectionMeta) => {
      const rawFieldMetaList = AsyncSection.getSectionFieldMetaList(sectionMeta)
      if (!ServiceCollectionsHelper.checkNullList(rawFieldMetaList)) {
        fieldMetaList = fieldMetaList.concat(rawFieldMetaList)
      }
    })
  }
  return fieldMetaList
}

/**
 * Returns the flat list of all section metas in this page (across all tabs).
 * @returns Array of `SectionMeta`.
 */
function getOverallSectionList(): SectionMeta[] {
  // TODO: replace with AsyncPage.getOverallSectionList when ported
  return AsyncPageStatic.getOverallSectionList({ pageMeta: props.pageMeta })
}

/**
 * Returns the DOM `ref` id for the bottom-compensation section of the given tab.
 * @param tabId - The tab identifier.
 * @returns The compensation ref id string.
 */
function getTabBottomCompensationId(tabId: string): string {
  return `compensation-${tabId}${coreUUID.value}`
}

/**
 * Returns the Vue component instance of the bottom-compensation section for
 * the given tab.
 *
 * @param tabId - The tab identifier.
 * @returns The compensation section instance, or `undefined`.
 */
function getTabBottomCompensationInstance(tabId: string): unknown {
  const instance = getCurrentInstance()
  const refsArray = instance?.refs?.[getTabBottomCompensationId(tabId)] as unknown[] | unknown
  return Array.isArray(refsArray) ? refsArray[0] : undefined
}

/**
 * Returns the DOM `ref` id for the bottom-compensation section at the page level.
 * @param pageId - The page identifier.
 * @returns The compensation ref id string.
 */
function getPageBottomCompensationId(pageId: string): string {
  return `compensation-${pageId}${coreUUID.value}`
}

/**
 * Returns the Vue component instance of the bottom-compensation section for
 * the current page.
 *
 * @param pageId - The page identifier.
 * @returns The compensation section instance, or `undefined`.
 */
function getPageBottomCompensationInstance(pageId: string): unknown {
  const instance = getCurrentInstance()
  const refsArray = instance?.refs?.[getPageBottomCompensationId(pageId)] as unknown[] | unknown
  if (ServiceCollectionsHelper.checkArrayFlag(refsArray)) return (refsArray as unknown[])[0]
  return refsArray
}

/**
 * Returns the `AsyncSectionFactory` component ref for the given section id.
 * @param sectionId - The section identifier.
 * @returns The ref id string.
 */
function getRefSectionsFactory(sectionId: string): string {
  return AsyncSectionFactoryStatic.genRefSectionFac(sectionId)
}

/**
 * Returns the section-factory component instance(s) for the given section id.
 * @param sectionId - The section identifier.
 * @returns The component instance or array of instances, or `undefined`.
 */
function getAsyncSectionFactoryById(sectionId: string): unknown {
  const instance = getCurrentInstance()
  const refSectionFacId = getRefSectionsFactory(sectionId)
  return instance?.refs?.[refSectionFacId]
}

/**
 * Returns the first section-factory instance in the page.
 * @returns The first section-factory instance.
 */
function getFirstSection(): unknown {
  const sectionMetaList = getOverallSectionList()
  const firstSectionMeta = sectionMetaList[0]
  const sections = getAsyncSectionFactoryById(firstSectionMeta.sectionId) as unknown[]
  return sections[0]
}

/**
 * Returns the message container from the first section on the page.
 * @returns The section message container, or `undefined`.
 */
function getFirstSectionMessageContainer(): unknown {
  const firstSection = getFirstSection() as Record<string, unknown> | undefined
  if (firstSection) {
    const fn = firstSection['getSectionMessageContainer'] as (() => unknown) | undefined
    return fn?.()
  }
}

/**
 * Returns the quick-action handler from the first section on the page.
 * @returns The quick-action handler, or `undefined`.
 */
function getItemQuickAction(): unknown {
  const firstSection = getFirstSection() as Record<string, unknown> | undefined
  if (firstSection && typeof firstSection['getItemQuickAction'] === 'function') {
    return (firstSection['getItemQuickAction'] as () => unknown)()
  }
}

/**
 * Filters the overall section list returning only sections whose `sectionId`
 * matches the supplied value or array.
 *
 * @param sectionId - A single section id or array of section ids.
 * @returns Array of matching `SectionMeta` objects.
 */
function filterSectionListById(sectionId: string | string[]): SectionMeta[] {
  return filterSectionList(AsyncPageStatic.PROPERTY.SECTION_ID, sectionId)
}

/**
 * Filters the overall section list by checking that the given property key
 * equals the supplied value or any value in the supplied array.
 *
 * @param key - Property key to match on each `SectionMeta`.
 * @param keyValue - Single value or array of values to match.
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
 * Returns the help-document name from `pageMeta`, if configured.
 * @returns The help-document name string, or `undefined`.
 */
function getHelpDocumentName(): string | undefined {
  return props.pageMeta?.helpDocumentName
}

/**
 * Returns the i18n path from `pageMeta`, if configured.
 * @returns The i18n path string, or `undefined`.
 */
function getI18nPath(): string | undefined {
  return props.pageMeta?.i18nPath
}

/**
 * Returns the label object from `pageMeta`.
 * @returns The label object, or `undefined`.
 */
function getLabelObject(): unknown {
  return props.pageMeta?.labelObject
}

/**
 * Returns the doc-action node list URL from `pageMeta` or `parentVue`.
 * @returns The URL string, or `undefined`.
 */
function getDocActionNodeListURL(): string | undefined {
  if (props.pageMeta?.getDocActionNodeListURL) return props.pageMeta.getDocActionNodeListURL
  return props.pageMeta?.parentVue?.getDocActionNodeListURL as string | undefined
}

/**
 * Returns the doc-flow list URL from `pageMeta` or `parentVue`.
 * @returns The URL string, or `undefined`.
 */
function getDocFlowListURL(): string | undefined {
  if (props.pageMeta?.getDocFlowListURL) return props.pageMeta.getDocFlowListURL
  return props.pageMeta?.parentVue?.getDocFlowListURL as string | undefined
}

/**
 * Returns `true` when the pop-panel compensate section feature is enabled.
 * @returns Feature flag boolean.
 */
function checkPopPanelCompensateSection(): boolean {
  // TODO: replace with real ServiceClassCheck.checkPopPanelCompensateSection when ported
  return ServiceClassCheck.checkPopPanelCompensateSection()
}

/**
 * Returns the DOM `id` of a tab pane element.
 * @param tabMeta - The tab metadata object.
 * @returns The tab pane id string.
 */
function genTabElement(tabMeta: TabMeta): string {
  return tabMeta.tabId
}

/**
 * Returns the `href` fragment pointing at the tab pane element.
 * @param tabMeta - The tab metadata object.
 * @returns A hash-prefixed id string.
 */
function genTabTargetElement(tabMeta: TabMeta): string {
  return `#${tabMeta.tabId}`
}

/**
 * Retrieves the translated title for a tab header entry.
 * @param tabMeta - The tab metadata.
 * @param pageMeta - The page metadata (provides the label object).
 * @returns The tab title string, or `undefined`.
 */
function getTabTitle(tabMeta: TabMeta, pageMeta: PageMeta): unknown {
  return ServiceUtilityHelper.fetchObjValueByPath(pageMeta.labelObject, tabMeta.titleLabelKey ?? '')
}

/**
 * Returns the busy-loader component instance.
 * @returns The busy-loader ref instance.
 */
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
  // TODO: replace with Vue.nextTick / nextTick when porting BusyLoader
  Promise.resolve().then(() => BusyLoader.cleanPageBackground())
}

/**
 * Initialises all process buttons on the page from `pageMeta.processButtonMeta`.
 * Resolves labels, disabled callbacks, action callbacks, and format classes,
 * then delegates to `processButtonArrayRef` for final UI rendering.
 *
 * @param oSettings - Optional settings; may contain `actionConfigurePromise`
 *   and `actionCodeMatrix` for doc-action button initialisation.
 */
function initProcessButtonFromPageMeta(oSettings?: {
  actionConfigurePromise?: Promise<unknown[]>
  actionCodeMatrix?: unknown
}): void {
  const pageMeta = props.pageMeta
  const _initCore = (inputPara?: { actionCodeList?: unknown[]; actionCodeMatrix?: unknown }): void => {
    if (pageMeta?.processButtonMeta) {
      processProcessButtonMeta(pageMeta, pageMeta.processButtonMeta)
      processProcessButtonGroupArray(pageMeta, pageMeta.processButtonGroupArray)
      if (processButtonArrayRef.value) {
        const ref = processButtonArrayRef.value as Record<string, unknown & { convertButtonMetaToArray: (o: unknown) => void }>
        ref.convertButtonMetaToArray({
          processButtonMetaArray: pageMeta.processButtonMeta,
          processButtonGroupArray: pageMeta.processButtonGroupArray,
          actionCodeList: inputPara?.actionCodeList,
          actionCodeMatrix: inputPara?.actionCodeMatrix,
          parentVue: pageMeta.parentVue,
          labelObject: getLabelObject(),
        })
      }
    }
    // TODO: replace with ServiceVueUtility.batchExecuteSubRefMethod when ported
    ServiceVueUtility.batchExecuteSubRefMethod({ methodName: 'initSectionProcessButton' })
  }

  const actionConfigurePromise = oSettings?.actionConfigurePromise
  if (actionConfigurePromise) {
    actionConfigurePromise.then((actionCodeList) => {
      _initCore({ actionCodeList, actionCodeMatrix: oSettings?.actionCodeMatrix })
    })
  } else {
    _initCore()
  }
}

/**
 * Iterates over all process button metas and resolves their label, disabled
 * state, callback, and formatClass properties from the parent Vue instance.
 *
 * @param pageMeta - The page metadata (provides label object and parentVue).
 * @param processButtonMeta - Map of button-key to button-meta objects.
 */
function processProcessButtonMeta(
  pageMeta: PageMeta,
  processButtonMeta: Record<string, { value: Record<string, unknown> }>,
): void {
  ServiceUtilityHelper.traverseObjProperties(processButtonMeta, (processButton) => {
    // TODO: replace with AsyncPage.processElementLabel when ported
    AsyncPageStatic.processElementLabel({
      elementMeta: processButton.value as Record<string, unknown>,
      labelObject: pageMeta.labelObject,
      titleField: 'btnTitle',
    })
    const btnValue = processButton.value as Record<string, unknown>
    btnValue['disabled'] = AsyncPageStatic.getVueMethod({ functionName: btnValue['disabled'], parentVue: pageMeta.parentVue as Record<string, unknown> })
    btnValue['callback'] = AsyncPageStatic.getVueMethod({ functionName: btnValue['callback'], parentVue: pageMeta.parentVue as Record<string, unknown> })
    btnValue['formatClass'] = AsyncPageStatic.getVueMethod({ functionName: btnValue['formatClass'], parentVue: pageMeta.parentVue as Record<string, unknown> })
  })
}

/**
 * Processes the button-group array by resolving labels for the group button
 * and each entry in its `buttonGroup` array.
 *
 * @param pageMeta - The page metadata.
 * @param processButtonGroupArray - Array of button-group meta objects.
 */
function processProcessButtonGroupArray(
  pageMeta: PageMeta,
  processButtonGroupArray?: Array<{ button: Record<string, unknown>; buttonGroup: Record<string, unknown>[] }>,
): void {
  if (!ServiceCollectionsHelper.checkArrayFlag(processButtonGroupArray)) return
  const group = processButtonGroupArray![0]
  AsyncPageStatic.processElementLabel({ elementMeta: group.button, labelObject: pageMeta.labelObject, titleField: 'btnTitle' })
  ServiceCollectionsHelper.traverseList(group.buttonGroup, (buttonMeta) => {
    AsyncPageStatic.processElementLabel({ elementMeta: buttonMeta, labelObject: pageMeta.labelObject, titleField: 'btnTitle' })
  })
}

/**
 * Returns `true` when the given tab index is the currently active tab.
 * @param index - Zero-based tab index.
 * @param pageMeta - The page metadata (may carry an `activeTab` override).
 */
function checkActiveTab(index: number, pageMeta: PageMeta): boolean {
  if (pageMeta.activeTab !== undefined) return index === pageMeta.activeTab
  return index === 0
}

/**
 * Generates the CSS class string for a tab `<li>` element in the nav-tab row.
 * @param index - Zero-based tab index.
 * @param pageMeta - Page metadata.
 * @param tabMeta - Tab metadata.
 * @returns CSS class string.
 */
function genTabPaneClass(index: number, pageMeta: PageMeta, tabMeta: TabMeta): string {
  const active = checkActiveTab(index, pageMeta) ? 'active ' : ''
  return active + AsyncPageStatic.genBasicTabClass(tabMeta)
}

/**
 * Generates the CSS class string for a tab pane `<div>` content element.
 * @param index - Zero-based tab index.
 * @param pageMeta - Page metadata.
 * @returns `'active'` or `''`.
 */
function genTargetTabPaneClass(index: number, pageMeta: PageMeta): string {
  return checkActiveTab(index, pageMeta) ? 'active' : ''
}

/**
 * Returns `true` when a given tab should be shown.
 * Tabs with `editBlock` are only displayed in edit-process mode.
 *
 * @param tabMeta - The tab metadata.
 * @returns `true` if the tab is visible.
 */
function displayTab(tabMeta: TabMeta): boolean {
  if (ServiceUtilityHelper.checkEqualsTrue({ value: tabMeta.editBlock })) {
    return props.pageMeta?.parentVue?.processMode === PROCESSMODE_EDIT
  }
  return true
}

/**
 * Propagates `checkValidateSave` to all child section-factory refs.
 * @param oSettings - Settings forwarded to each child.
 * @returns Aggregated validation results.
 */
function checkValidateSave(oSettings?: unknown): unknown {
  // TODO: replace with ServiceVueUtility.batchExecuteSubRefMethod when ported
  const newSettings = ServiceUtilityHelper.extendObject(oSettings as object ?? {}, {
    methodName: AsyncPageStatic.METHOD.CHECK_VALIDATE_SAVE,
  })
  return ServiceVueUtility.batchExecuteSubRefMethod(newSettings)
}

/**
 * Propagates `checkValidateSubmit` to all child section-factory refs.
 * @param oSettings - Settings forwarded to each child.
 * @returns Aggregated validation results.
 */
function checkValidateSubmit(oSettings?: unknown): unknown {
  // TODO: replace with ServiceVueUtility.batchExecuteSubRefMethod when ported
  const newSettings = ServiceUtilityHelper.extendObject(oSettings as object ?? {}, {
    methodName: AsyncPageStatic.METHOD.CHECK_VALIDATE_SUBMIT,
  })
  return ServiceVueUtility.batchExecuteSubRefMethod(newSettings)
}

/**
 * Returns the CSS selector used to scope the busy-loader effect to the page container.
 * @returns CSS selector string.
 */
function getPageContainer(): string {
  return `${comPageId.value} .container`
}

/**
 * Groups a raw flat section-meta list into rows by accumulating Bootstrap column
 * sizes until a row is full (≥ 12 columns), then starting a new row.
 *
 * @param rawSectionMetaList - Flat array of `SectionMeta` objects.
 * @returns Two-dimensional array; each inner array is one row of sections.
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
    let occupiedSize = 0
    if (rowSizeList.length > 0) {
      occupiedSize = rowSizeList[rowSizeList.length - 1]
      if (occupiedSize >= 12 || occupiedSize + elementSize > 12) {
        rowSizeList.push(elementSize)
        resultSectionMetaList.push([sectionMeta])
      } else {
        rowSizeList[rowSizeList.length - 1] = occupiedSize + elementSize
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
 * Returns the service-manager instance from the top-level parent Vue controller.
 * @returns The service-manager instance.
 */
function getServiceManager(): unknown {
  return props.pageMeta?.parentVue?.getServiceManager?.()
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
 * Builds the selectMeta request array for help-document fields that have
 * `helpKey`, `iconArray`, and `settings.getMetaDataUrl` configured.
 *
 * @param oSettings.fieldMetaList - All field metas for this page.
 * @returns Array of `{ key, data }` promise entries.
 */
function generateHelpMeta(oSettings: { fieldMetaList: FieldMeta[] }): Array<{ key: string; data: Promise<unknown> }> {
  const { fieldMetaList } = oSettings
  const selectMetaRequest: Array<{ key: string; data: Promise<unknown> }> = []
  ServiceCollectionsHelper.traverseList(fieldMetaList, (fieldMeta) => {
    if (fieldMeta.helpKey && fieldMeta.iconArray && fieldMeta.settings?.getMetaDataUrl) {
      // TODO: replace with AsyncPage.getServiceMethod when ported
      const iconArrayFunc = typeof fieldMeta.iconArray === 'function' ? fieldMeta.iconArray : undefined
      const iconArray = iconArrayFunc ? (iconArrayFunc as () => unknown)() : fieldMeta.iconArray
      selectMeta.helpDocument.iconClassMap[fieldMeta.helpKey] = iconArray
      selectMeta.helpDocument.data[fieldMeta.helpKey] = ''
      const dataPromise = ServiceUtilityHelper.loadMetaRequest({
        url: fieldMeta.settings.getMetaDataUrl,
        // TODO: replace $http stub with real HTTP client when ported
      })
      selectMetaRequest.push({ key: fieldMeta.helpKey, data: dataPromise as Promise<unknown> })
    }
  })
  return selectMetaRequest
}

/**
 * Initialises the help-document sidebar with doc-action buttons (timeline variant).
 * @param uuid - The base UUID for the right-bar panel.
 */
function initHelpDocumentWithAction(uuid: string): void {
  const fieldMetaList = getOverallFieldMetaList()
  const helpDocumentName = getHelpDocumentName()
  if (!helpDocumentName) return
  const selectMetaRequest = generateHelpMeta({ fieldMetaList })
  // TODO: replace with real ServiceRightBarPanelHelper.initHelpDocumentWithAction when ported
  ServiceRightBarPanelHelper.initHelpDocumentWithAction({
    uuid,
    vm: { cache, selectMeta },
    label: getLabelObject(),
    getDocActionNodeListURL: getDocActionNodeListURL(),
    errorHandle: getErrorHandleMethod(),
    selectMeta: selectMeta.helpDocument,
    parentCache: cache.helpDocument,
    i18nPath: getI18nPath(),
    helpDocumentName,
    metaArray: selectMetaRequest,
  })
}

/**
 * Initialises the help-document sidebar with doc-flow data (doc-flow variant).
 * @param uuid - The base UUID for the right-bar panel.
 */
function initHelpDocumentWithDocFlow(uuid: string): void {
  const fieldMetaList = getOverallFieldMetaList()
  const helpDocumentName = getHelpDocumentName()
  if (!helpDocumentName) return
  const selectMetaRequest = generateHelpMeta({ fieldMetaList })
  // TODO: replace with real ServiceRightBarPanelHelper.initHelpDocumentWithDocFlow when ported
  ServiceRightBarPanelHelper.initHelpDocumentWithDocFlow({
    uuid,
    vm: { cache, selectMeta },
    label: getLabelObject(),
    getDocFlowListURL: getDocFlowListURL(),
    errorHandle: (ex: unknown) => {
      ServiceExceptionHelper.handleException({
        handleCategory: ServiceExceptionHelper.HANDLE_CATEGORY.CONSOLE,
        exception: ex,
      })
    },
    selectMeta: selectMeta.helpDocument,
    parentCache: cache.helpDocument,
    i18nPath: getI18nPath(),
    helpDocumentName,
    metaArray: selectMetaRequest,
  })
}

// ── Expose public API ─────────────────────────────────────────────────────────

defineExpose({
  coreUUID,
  cache,
  selectMeta,
  comRefBusyLoader,
  comPageId,
  comRefProcessModel,
  comRefDocAction,
  computedTabColClass,
  postUpdate,
  loadMetaData,
  checkValidateSave,
  checkValidateSubmit,
  renderTabFlag,
  initTasks,
  getDefaultTab,
  getErrorHandleMethod,
  getVueMethod,
  setActiveKey,
  getOverallFieldMetaList,
  getOverallSectionList,
  getTabBottomCompensationId,
  getTabBottomCompensationInstance,
  getPageBottomCompensationId,
  getPageBottomCompensationInstance,
  getAsyncSectionFactoryById,
  getRefSectionsFactory,
  getFirstSection,
  getFirstSectionMessageContainer,
  getItemQuickAction,
  filterSectionListById,
  filterSectionList,
  getHelpDocumentName,
  getI18nPath,
  getLabelObject,
  checkPopPanelCompensateSection,
  genTabElement,
  genTabTargetElement,
  getTabTitle,
  getBusyLoader,
  showBusyLoading,
  hideBusyLoading,
  initProcessButtonFromPageMeta,
  genTabPaneClass,
  genTargetTabPaneClass,
  displayTab,
  getPageContainer,
  groupRowSectionList,
  getServiceManager,
  checkDocActionModal,
  generateHelpMeta,
  initHelpDocumentWithAction,
  initHelpDocumentWithDocFlow,
  updateSelectMetaData,
  getRefDocActionModel,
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

    <!-- Right-bar help/timeline sidebar -->
    <div id="rightBarHoc">
      <right-bar-timeline
        ref="rightbarTimeline"
        :label="pageMeta.labelObject?.rightBar"
        :action-code-list="cache.helpDocument.actionCodeList"
        :document-list="cache.helpDocument.documentList"
        active-tab="tab1"
        :active-key="cache.helpDocument.activeKey"
      />
    </div>
  </div>
</template>

<style scoped>
</style>
