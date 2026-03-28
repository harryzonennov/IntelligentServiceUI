<script setup lang="ts">
import { ref, computed } from 'vue'
import { AsyncPageStatic as AsyncPage } from '@/components/common/page/AsyncPage.vue'
import { ServiceUtilityHelper } from '@/utils/ServiceUtilityHelper'
import { ServiceCollectionsHelper } from '@/utils/ServiceCollectionsHelper'
import { ServiceVueUtility } from '@/utils/ServiceVueUtility'

/**
 * AsyncTreeListSection
 * Wraps async-tree-list-union inside standard section portlet chrome.
 * Extends AsyncTreeSection by substituting the tree-list union for the plain tree union.
 * Converted from Vue 2 Options API (Vue.extend / mixins: [AsyncTreeSection]) to Vue 3 Composition API.
 *
 * Legacy globals stubbed with TODO comments:
 *   AsyncPage, ServiceUtilityHelper, ServiceVueUtility, ServiceCollectionsHelper,
 *   genRamdomPostIndex
 */

// ── TODO stubs ────────────────────────────────────────────────────────────────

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
  labelClass?: string
  colClass?: string
  inputClass?: string
  expandAreaConfig?: unknown
  headerPostButtonArray?: unknown[]
  disabled?: string | boolean | ((...args: unknown[]) => boolean)
  treeContent?: unknown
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
  tabMeta?: object
  sectionMeta?: SectionMeta
  labelObject?: Record<string, string>
  hidden?: boolean | string | ((...args: unknown[]) => boolean)
  refreshEditView?: Function | object | string
  errorHandle?: Function | object | string
}>()

// ── Internal state ────────────────────────────────────────────────────────────

const coreUUID = ref(genRamdomPostIndex())

// ── Computed ──────────────────────────────────────────────────────────────────

/** Section column class defaulting to col-md-12. */
const computedSecColClass = computed(() => props.sectionMeta?.sectionColClass ?? 'col-md-12')

/** Bootstrap collapse panel id. */
const computedBgId = computed(() => 'bg_' + (props.sectionMeta?.titleLabelKey ?? '') + coreUUID.value)

/** Template ref name for portlet header. */
const comRefHeader = computed(() => 'header-' + coreUUID.value)

/** Template ref name for core tree-list-union. */
const comRefCoreUnion = computed(() => 'core-union-' + coreUUID.value)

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

/** Title icon class, defaulting to the edit-section paste icon. */
const comTitleIcon = computed(() =>
  props.sectionMeta?.titleIcon ?? 'md md-content-paste content-portlet-title'
)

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

/** Refreshes the page from this section using the default strategy. */
function defRefreshPageFromSection() {
  AsyncPage.defRefreshPageFromSection({ vm: { props } })
}

/** Returns the base UUID from the root page Vue instance. */
function getBaseUUID(): unknown {
  return (props.pageMeta?.parentVue as Record<string, unknown> | undefined)?.getBaseUUID?.()
}

/**
 * Resolves the error-handling method.
 * @returns The resolved error handler or undefined.
 */
function getErrorHandleMethod(): unknown {
  const handler = AsyncPage.getVueMethod({ functionName: props.errorHandle, parentVue: props.parentVue })
  if (!handler && props.parentVue) return (props.parentVue as Record<string, unknown>).errorHandle
  return handler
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

/** Returns any header post-button arrays. */
function getHeaderPostButtonArray(): unknown[] {
  return ServiceCollectionsHelper.checkArrayFlag(props.sectionMeta?.headerPostButtonArray)
    ? props.sectionMeta!.headerPostButtonArray!
    : []
}

/**
 * [API Hook] Post-update hook: propagates to child components.
 * @param oSettings - Settings from the caller.
 */
function postUpdate(oSettings?: unknown) {
  ServiceVueUtility.batchExecuteSubRefMethod(
    ServiceUtilityHelper.extendObject(oSettings, {
      vm: { $refs: {} },
      methodName: AsyncPage.METHOD.POST_UPDATE,
    })
  )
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

/**
 * Validates all fields before a save operation.
 * @param oSettings - Settings from the caller.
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
  postUpdate,
  loadMetaData,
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
      <!-- Portlet header — TODO: replace tag with imported PortletHeadEle when ported -->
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
        <div class="portlet-body treeContainer">
          <div class="message-container" />
          <div class="clearfix" />

          <!-- Tree list union — TODO: replace tag with imported AsyncTreeListUnion when ported -->
          <async-tree-list-union
            :ref="comRefCoreUnion"
            :disabled="disabledSection()"
            :col-class="sectionMeta?.colClass"
            :section-meta="sectionMeta"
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
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
</style>
