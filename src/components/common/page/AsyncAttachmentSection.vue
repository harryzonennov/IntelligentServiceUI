<script setup lang="ts">
import { ref, computed } from 'vue'
import { ServiceUtilityHelper } from '@/utils/ServiceUtilityHelper'
import { ServiceVueUtility } from '@/utils/ServiceVueUtility'

/**
 * AsyncAttachmentSection
 * Wraps the attachment-union component inside the standard section portlet chrome.
 * Converted from Vue 2 Options API (Vue.extend / mixins: [AsyncSection]) to Vue 3 Composition API.
 *
 * Legacy globals stubbed with TODO comments:
 *   AsyncPage, ServiceUtilityHelper, ServiceVueUtility, genRamdomPostIndex
 */

// ── TODO stubs ────────────────────────────────────────────────────────────────
// TODO: replace AsyncPage with ported module
const AsyncPage = {
  pageCategory: { EDITPANEL: 'EDITPANEL' },
  getVueMethod: (_o: unknown) => undefined as unknown,
  equalsTrueByVueMethod: (_o: unknown) => false,
  getServiceMethod: (_v: unknown, _m: unknown) => undefined as unknown,
  defRefreshPageFromSection: (_o: unknown) => {},
} as const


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
  /** Path (or object) used to resolve the attachment-union configMeta from parentVue. */
  configMetaPath?: object | string
  attachmentList?: unknown[]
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

/** Template ref name for core union (attachment-union). */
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

/**
 * Resolves the attachment-union configMeta by fetching from parentVue
 * along the configMetaPath.
 */
const computedConfigMeta = computed(() => {
  if (props.parentVue && props.configMetaPath) {
    // TODO: replace with ServiceUtilityHelper.fetchObjValueByPath when ported
    return ServiceUtilityHelper.fetchObjValueByPath(props.parentVue, props.configMetaPath)
  }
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
 * Default strategy: refresh the page from this section via AsyncPage.
 */
function defRefreshPageFromSection() {
  // TODO: replace with AsyncPage.defRefreshPageFromSection when ported
  AsyncPage.defRefreshPageFromSection({ vm: { props } })
}

/** Returns the base UUID from the root page Vue instance. */
function getBaseUUID(): unknown {
  return (props.pageMeta?.parentVue as Record<string, unknown> | undefined)?.getBaseUUID?.()
}

/**
 * Resolves the error-handling method from props or parent Vue instance.
 * @returns The resolved error handler or undefined.
 */
function getErrorHandleMethod(): unknown {
  const handler = AsyncPage.getVueMethod({ functionName: props.errorHandle, parentVue: props.parentVue })
  if (!handler && props.parentVue) return (props.parentVue as Record<string, unknown>).errorHandle
  return handler
}

/**
 * [API Hook] Post-update hook: propagates to child components.
 * @param oSettings - Settings from the caller.
 */
function postUpdate(oSettings?: unknown) {
  ServiceVueUtility.batchExecuteSubRefMethod(
    ServiceUtilityHelper.extendObject(oSettings, {
      vm: { $refs: {} },
      methodName: 'postUpdate',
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
      methodName: 'loadMetaData',
    })
  )
}

/**
 * No-op: attachment section has no default header post-buttons.
 * Override in a subclass if additional header buttons are needed.
 */
function getDefHeaderPostButtonArray(): unknown[] {
  return []
}

// ── Expose public API ─────────────────────────────────────────────────────────

defineExpose({
  coreUUID,
  postUpdate,
  loadMetaData,
  getSectionElementId,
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
      :title-label="sectionMeta?.titleLabel"
      :title-label-key="sectionMeta?.titleLabelKey"
      :help-key="sectionMeta?.titleHelpKey"
      :post-button-meta-array="getDefHeaderPostButtonArray()"
      :header-action="sectionMeta?.headerAction"
      :page-meta="pageMeta"
      v-bind="$attrs"
    />

    <!-- Attachment union — TODO: replace tag with imported AttachmentUnion when ported -->
    <attachment-union
      :ref="comRefCoreUnion"
      :config-meta="computedConfigMeta"
      :refresh-edit-view="defRefreshPageFromSection"
      :error-handle="getErrorHandleMethod()"
      :base-uid="getBaseUUID()"
      :label-object="labelObject"
      :attachment-list="attachmentList"
    />
  </div>
</template>

<style scoped>
</style>
