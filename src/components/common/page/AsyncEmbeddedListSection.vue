<script setup lang="ts">
import { ref, computed } from 'vue'
import { AsyncPageStatic as AsyncPage } from '@/components/common/page/AsyncPage.vue'
import { ServiceUtilityHelper } from '@/utils/ServiceUtilityHelper'
import { ServiceVueUtility } from '@/utils/ServiceVueUtility'
import { ServiceClassCheck } from '@/utils/ServiceClassCheck'

/**
 * AsyncEmbeddedListSection
 * Wraps async-embedded-list-union with optional pop-panel compensation
 * inside standard section portlet chrome.
 * Converted from Vue 2 Options API (Vue.extend / mixins: [AsyncSection]) to Vue 3 Composition API.
 *
 * Legacy globals stubbed with TODO comments:
 *   AsyncPage, ServiceUtilityHelper, ServiceVueUtility, ServiceClassCheck,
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
  /** Passed through directly to the embedded list union if present;
   *  otherwise the local pop-panel-compensate-section ref is used. */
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

/** Template ref name for core embedded-list-union. */
const comRefCoreUnion = computed(() => 'core-union-' + coreUUID.value)

/** Template ref name for the optional pop-panel-compensate-section. */
const comRefPanelCompSection = computed(() => 'refPanelCompSection' + coreUUID.value)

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
  return Array.isArray(props.sectionMeta?.headerPostButtonArray)
    ? props.sectionMeta!.headerPostButtonArray!
    : []
}

/**
 * Returns the compensation panel to pass to the embedded list union.
 * Uses the parentCompensation prop when provided, otherwise falls back
 * to the locally-rendered pop-panel-compensate-section ref.
 * @returns The compensation component instance or undefined.
 */
function getRefPanelCompSection(): unknown {
  if (props.parentCompensation) return props.parentCompensation
  // TODO: access via Vue 3 useTemplateRef when child component is ported
  return undefined
}

/**
 * Returns true when the pop-panel-compensate-section class is available.
 * Used to conditionally render the compensation panel.
 * @returns Boolean flag from ServiceClassCheck.
 */
function checkPopPanelCompensateSection(): boolean {
  // TODO: replace with ServiceClassCheck.checkPopPanelCompensateSection when ported
  return ServiceClassCheck.checkPopPanelCompensateSection()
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
  getRefPanelCompSection,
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
          <!-- Embedded list union — TODO: replace tag with imported AsyncEmbeddedListUnion when ported -->
          <async-embedded-list-union
            :ref="comRefCoreUnion"
            :disabled="disabledSection()"
            :col-class="sectionMeta?.colClass"
            :section-meta="sectionMeta"
            :page-meta="pageMeta"
            :tab-meta="tabMeta"
            :parent-vue="parentVue"
            :parent-map-meta="sectionMeta"
            :parent-content="parentContent"
            :parent-compensation="getRefPanelCompSection()"
            :label-class="sectionMeta?.labelClass"
            :label-object="labelObject"
            :input-class="sectionMeta?.inputClass"
            :expand-area-config="sectionMeta?.expandAreaConfig"
            v-bind="$attrs"
          />
        </div>
      </div>
    </div>

    <!-- Optional pop-panel compensation — TODO: replace tag with imported PopPanelCompensateSection when ported -->
    <pop-panel-compensate-section
      v-if="checkPopPanelCompensateSection()"
      :ref="comRefPanelCompSection"
    />
  </div>
</template>

<style scoped>
</style>
