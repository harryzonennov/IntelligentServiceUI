<script setup lang="ts">
import { ref, computed } from 'vue'
import { AsyncPageStatic as AsyncPage } from '@/components/common/page/AsyncPage.vue'
import { ServiceUtilityHelper } from '@/utils/ServiceUtilityHelper'
import { ServiceCollectionsHelper } from '@/utils/ServiceCollectionsHelper'
import { ServiceVueUtility } from '@/utils/ServiceVueUtility'

/**
 * AsyncSearchSection
 * Extends AsyncEditSection for the search area of a page.
 * Overrides the default title icon and adds a built-in "clear search" header button.
 * Converted from Vue 2 Options API (Vue.extend / mixins: [AsyncEditSection]) to Vue 3 Composition API.
 *
 * Legacy globals stubbed with TODO comments:
 *   AsyncPage, ServiceUtilityHelper, ServiceVueUtility, ServiceCollectionsHelper,
 *   ServiceExceptionHelper, ServiceEditorControlHelper, ServiceClassCheck,
 *   AsyncSectionFactory, genRamdomPostIndex
 */

// ── TODO stubs ────────────────────────────────────────────────────────────────

// TODO: replace ServiceEditorControlHelper with ported module
const ServiceEditorControlHelper = {
  METHOD_NAME: { refreshEditView: 'refreshEditView', refreshContent: 'refreshContent' },
} as const

// TODO: replace AsyncSectionFactory with ported module
const AsyncSectionFactory = {
  checkForSection: (_o: unknown, _t: unknown) => false,
} as const

// TODO: replace genRamdomPostIndex with ported utility
function genRamdomPostIndex(): string {
  return Math.random().toString(36).slice(2, 10)
}

// ── Types (re-exported for parent use) ────────────────────────────────────────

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
  labelClass?: string
  colClass?: string
  inputClass?: string
  expandAreaConfig?: unknown
  embeddedTabMetaList?: TabMeta[]
  embedProcessButtonMeta?: unknown
  headerPostButtonArray?: unknown[]
  disabled?: string | boolean | ((...args: unknown[]) => boolean)
  editBlock?: unknown
  pageOnly?: unknown
  sectionCategory?: number
  activeTab?: number
  requiredSubmit?: unknown
  parentContentPath?: string
  [key: string]: unknown
}

export interface TabMeta {
  tabId?: string
  titleLabelKey?: string
  titleIcon?: string
  sectionCategory?: number
  [key: string]: unknown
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
  tabMeta?: TabMeta
  sectionMeta?: SectionMeta
  labelObject?: Record<string, string>
  hidden?: boolean | string | ((...args: unknown[]) => boolean)
  refreshEditView?: Function | object | string
  errorHandle?: Function | object | string
  value?: string | number | object
  required?: string
}>()

// ── Internal state ────────────────────────────────────────────────────────────

const coreUUID = ref(genRamdomPostIndex())
const meta = {} as Record<string, unknown>

// ── Computed ──────────────────────────────────────────────────────────────────

/** Section column class defaulting to col-md-12. */
const computedSecColClass = computed(() => props.sectionMeta?.sectionColClass ?? 'col-md-12')

/** Bootstrap collapse panel id. */
const computedBgId = computed(() => 'bg_' + (props.sectionMeta?.titleLabelKey ?? '') + coreUUID.value)

/** Template ref name for portlet header. */
const comRefHeader = computed(() => 'header-' + coreUUID.value)

/** Template ref name for the core union sub-component. */
const comRefCoreUnion = computed(() => 'core-union-' + coreUUID.value)

/** Returns the embedded tab list from the section metadata. */
const comSectionEmbeddedTabMetaList = computed<TabMeta[] | undefined>(() =>
  props.sectionMeta?.embeddedTabMetaList
)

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

/** Section visibility flag; hidden prop makes it invisible. */
const comVisibleFlag = computed(() => {
  if (props.hidden) {
    if (typeof props.hidden === 'boolean') return !props.hidden
    return !AsyncPage.getServiceMethod(props.pageMeta?.serviceManager, props.hidden)
  }
  return true
})

/**
 * Title icon class for search sections: defaults to search icon.
 * Overrides the edit-section default.
 */
const comTitleIcon = computed(() =>
  props.sectionMeta?.titleIcon ?? 'nmd nmd-youtube-searched-for content-portlet-title'
)

/** Localised "clear search" tooltip text from labelObject. */
const comTitleClearSearch = computed<string | undefined>(() => {
  if (props.labelObject?.clearSearchComment) return props.labelObject.clearSearchComment
  return undefined
})

// ── Methods ───────────────────────────────────────────────────────────────────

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

/**
 * Refreshes the page from this section using the default strategy.
 */
function defRefreshPageFromSection() {
  AsyncPage.defRefreshPageFromSection({ vm: { props } })
}

/**
 * Resolves the error-handling method.
 * @returns The resolved error-handle method or undefined.
 */
function getErrorHandleMethod(): unknown {
  const handler = AsyncPage.getVueMethod({ functionName: props.errorHandle, parentVue: props.parentVue })
  if (!handler && props.parentVue) return (props.parentVue as Record<string, unknown>).errorHandle
  return handler
}

/** Returns the base UUID from the root page Vue instance. */
function getBaseUUID(): unknown {
  return (props.pageMeta?.parentVue as Record<string, unknown> | undefined)?.getBaseUUID?.()
}

/**
 * Evaluates a method name / boolean for a disabled flag.
 * @param methodName - Method name or function to evaluate.
 */
function disabledByMethodName(methodName: unknown): boolean {
  return AsyncPage.equalsTrueByVueMethod({ value: methodName, parentVue: props.parentVue })
}

/** Returns true when the section is disabled. */
function disabledSection(): boolean {
  return disabledByMethodName(props.sectionMeta?.disabled)
}

/** Returns any header post-button arrays, including the default clear-search button. */
function getHeaderPostButtonArray(): unknown[] {
  let result: unknown[] = []
  if (ServiceCollectionsHelper.checkArrayFlag(props.sectionMeta?.headerPostButtonArray)) {
    result = result.concat(props.sectionMeta!.headerPostButtonArray!)
  }
  const def = getDefHeaderPostButtonArray()
  if (ServiceCollectionsHelper.checkArrayFlag(def)) result = result.concat(def)
  return result
}

/**
 * Default header post-button array for search sections:
 * a single "clear search" button that calls clearValue.
 * @returns Array containing the clear-search button descriptor.
 */
function getDefHeaderPostButtonArray(): unknown[] {
  return [{
    btnClass: 'btn btn-green content-red btn-rounded-embed-search btn-success-reverse embed-secHeaderLeft embed-secHeader waves-effect waves-light',
    iconClass: 'fa fa-trash-o',
    callback: clearValue,
    btnTitle: comTitleClearSearch.value,
  }]
}

/**
 * [API Hook] Post-update hook: propagates to child components.
 * @param oSettings - Settings from the caller.
 */
function postUpdate(oSettings?: unknown) {
  const newSettings = ServiceUtilityHelper.extendObject(oSettings, {
    vm: { $refs: {} },
    methodName: AsyncPage.METHOD.POST_UPDATE,
  })
  ServiceVueUtility.batchExecuteSubRefMethod(newSettings)
}

/**
 * [API Hook] Refreshes field-level metadata.
 * @param oSettings - Settings from the caller.
 */
function loadMetaData(oSettings?: unknown) {
  const newSettings = ServiceUtilityHelper.extendObject(oSettings, {
    vm: { $refs: {} },
    methodName: AsyncPage.METHOD.LOAD_META_DATA,
  })
  ServiceVueUtility.batchExecuteSubRefMethod(newSettings)
}

/**
 * [API] Clears all field values in the section.
 * @param oSettings - Settings from the caller.
 */
function clearValue(oSettings?: unknown) {
  const newSettings = ServiceUtilityHelper.extendObject(oSettings, {
    vm: { $refs: {} },
    methodName: AsyncPage.METHOD.CLEAR_VALUE,
  })
  ServiceVueUtility.batchExecuteSubRefMethod(newSettings)
}

/**
 * Validates all fields before a save operation.
 * @param oSettings - Settings from the caller.
 * @returns Validation error array or empty array when valid.
 */
function checkValidateSave(oSettings?: unknown): unknown {
  return ServiceVueUtility.batchExecuteSubRefMethod(
    ServiceUtilityHelper.extendObject(oSettings, {
      vm: { $refs: {} },
      methodName: AsyncPage.METHOD.CHECK_VALIDATE_SAVE,
    })
  )
}

/**
 * Validates all fields before a submit operation.
 * @param oSettings - Settings from the caller.
 * @returns Validation error array or empty array when valid.
 */
function checkValidateSubmit(oSettings?: unknown): unknown {
  return ServiceVueUtility.batchExecuteSubRefMethod(
    ServiceUtilityHelper.extendObject(oSettings, {
      vm: { $refs: {} },
      methodName: AsyncPage.METHOD.CHECK_VALIDATE_SUBMIT,
    })
  )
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
  getSectionElementId,
  disabledSection,
  defRefreshPageFromSection,
  getBaseUUID,
  getErrorHandleMethod,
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
      <!-- Portlet header — TODO: replace tag with imported PortletHeadEle / ControlPortletHead -->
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

          <!-- Core search union — TODO: replace tag with imported AsyncSearchUnion when ported -->
          <async-search-union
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
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
</style>
