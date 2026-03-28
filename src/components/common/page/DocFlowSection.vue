<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { AsyncPageStatic as AsyncPage } from '@/components/common/page/AsyncPage.vue'
import { ServiceUtilityHelper } from '@/utils/ServiceUtilityHelper'
import { ServiceVueUtility } from '@/utils/ServiceVueUtility'
import { ServiceExceptionHelper } from '@/utils/ServiceExceptionHelper'
import { SystemStandrdMetadataProxy } from '@/utils/SystemStandrdMetadataProxy'
import { ServiceStringHelper } from '@/utils/ServiceStringHelper'
import { DocumentManagerFactory } from '@/utils/DocumentManagerFactory'
import { DocumentConstants } from '@/utils/DocumentConstants'

/**
 * DocFlowSection
 * Displays document-flow relationships (reserved / previous / next documents)
 * alongside an editable field set and a doc-flow widget array.
 * Converted from Vue 2 Options API (Vue.extend / mixins: [AsyncEditSection]) to Vue 3 Composition API.
 *
 * Legacy globals stubbed with TODO comments:
 *   AsyncPage, ServiceUtilityHelper, ServiceVueUtility, ServiceExceptionHelper,
 *   SystemStandrdMetadataProxy, ServiceStringHelper, DocumentManagerFactory,
 *   DocumentConstants, AbsInput, genRamdomPostIndex
 */

// ── TODO stubs ────────────────────────────────────────────────────────────────

// TODO: replace AbsInput with ported module
const AbsInput = {
  FIELDTYPE: { Select2: 'Select2' },
} as const

// TODO: replace genRamdomPostIndex with ported utility
function genRamdomPostIndex(): string {
  return Math.random().toString(36).slice(2, 10)
}

// TODO: replace getUrlVar with a Vue Router or URL utility when ported
function getUrlVar(_name: string): string | undefined {
  return undefined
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
  embeddedTabMetaList?: unknown[]
  headerPostButtonArray?: unknown[]
  disabled?: string | boolean | ((...args: unknown[]) => boolean)
  flowDocConfigure?: FlowDocConfigure
  [key: string]: unknown
}

export interface FlowDocConfigure {
  showReservedDoc?: unknown
  showPrevDoc?: unknown
  showPrevProfDoc?: unknown
  showNextDoc?: unknown
  showNextProfDoc?: unknown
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

const cache = reactive<{
  flowDocFieldList: unknown[]
}>({
  flowDocFieldList: [],
})

const meta = reactive<{
  flowDocConfigure: FlowDocConfigure | string
}>({
  flowDocConfigure: '',
})

/** URL for fetching document type map data. */
const getDocumentTypeMapURL = '../serviceDocumentSetting/getDocumentTypeMap.html'

// ── Lifecycle ─────────────────────────────────────────────────────────────────

onMounted(() => {
  initFlowDocFields(props.sectionMeta?.flowDocConfigure ?? undefined)
  getRefDocFlowArray()?.initLoadDocFlow?.({
    getDocFlowListURL: getDocFlowListURL(),
    errorHandle(ex: unknown) {
      // TODO: replace with ServiceExceptionHelper.handleException when ported
      ServiceExceptionHelper.handleException({
        handleCategory: ServiceExceptionHelper.HANDLE_CATEGORY.CONSOLE,
        exception: ex,
      })
    },
  })
})

// ── Computed ──────────────────────────────────────────────────────────────────

/** Section column class defaulting to col-md-12. */
const computedSecColClass = computed(() => props.sectionMeta?.sectionColClass ?? 'col-md-12')

/** Bootstrap collapse panel id. */
const computedBgId = computed(() => 'bg_' + (props.sectionMeta?.titleLabelKey ?? '') + coreUUID.value)

/** Template ref name for portlet header. */
const comRefHeader = computed(() => 'header-' + coreUUID.value)

/** Template ref name for the async-field child component. */
const comFieldRefId = computed(() => 'syncField-' + coreUUID.value)

/** Template ref name for the doc-flow-widget-array child component. */
const comRefDocFlow = computed(() => 'ref-doc-flow-' + coreUUID.value)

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

/** Title icon class: defaults to ion-merge icon for doc-flow sections. */
const comTitleIcon = computed(() => props.sectionMeta?.titleIcon ?? 'ion-merge content-portlet-title')

/** Returns true when the reserved-doc column should be hidden. */
const comHiddenReservedDoc = computed(() => convertFlowDocConfigureProperty('showReservedDoc'))

/** Returns true when the previous-doc column should be hidden. */
const comHiddenPrevDoc = computed(() => convertFlowDocConfigureProperty('showPrevDoc'))

/** Returns true when the previous-professional-doc column should be hidden. */
const comHiddenPrevProfDoc = computed(() => convertFlowDocConfigureProperty('showPrevProfDoc'))

/** Returns true when the next-doc column should be hidden. */
const comHiddenNextDoc = computed(() => convertFlowDocConfigureProperty('showNextDoc'))

/** Returns true when the next-professional-doc column should be hidden. */
const comHiddenNextProfDoc = computed(() => convertFlowDocConfigureProperty('showNextProfDoc'))

/**
 * Returns true when all individual doc-flow columns are hidden,
 * collapsing the entire doc-flow field area.
 */
const comHiddenDocFlow = computed(() =>
  comHiddenReservedDoc.value === true &&
  comHiddenPrevDoc.value === true &&
  comHiddenPrevProfDoc.value === true &&
  comHiddenNextDoc.value === true &&
  comHiddenNextProfDoc.value === true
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

/**
 * Returns truthy (undefined → hidden) when the given property is enabled
 * in flowDocConfigure, or true (shown) when the property is absent / falsy.
 * @param propertyName - Property name in the flowDocConfigure object.
 */
function convertFlowDocConfigureProperty(propertyName: string): true | undefined {
  const cfg = meta.flowDocConfigure
  if (cfg && typeof cfg === 'object' && ServiceUtilityHelper.checkEqualsTrue({ value: (cfg as FlowDocConfigure)[propertyName] })) {
    return undefined // show field
  }
  return true // hide field
}

/**
 * Returns the base UUID, falling back to the URL query param when the
 * parent vue does not provide one yet.
 * @returns The UUID string.
 */
function getBaseUUID(): unknown {
  let baseUUID = (props.pageMeta?.parentVue as Record<string, unknown> | undefined)?.getBaseUUID?.()
  if (!baseUUID) {
    // TODO: replace getUrlVar with a Vue Router utility when ported
    baseUUID = getUrlVar('uuid')
  }
  return baseUUID
}

/**
 * Returns the doc-flow list URL from the root page Vue instance.
 * @returns URL string or undefined.
 */
function getDocFlowListURL(): unknown {
  return (props.pageMeta?.parentVue as Record<string, unknown> | undefined)?.getDocFlowListURL
}

/**
 * Returns the doc-flow-widget-array component instance via its template ref.
 * @returns The component instance, or undefined before mount.
 */
function getRefDocFlowArray(): Record<string, unknown> | undefined {
  // TODO: access via Vue 3 useTemplateRef when child component is ported
  return undefined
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

/** Refreshes the page from this section using the default strategy. */
function defRefreshPageFromSection() {
  AsyncPage.defRefreshPageFromSection({ vm: { props } })
}

/**
 * Initialises the flow-doc field list from the given configuration.
 * Stores the resolved field-meta list into the reactive cache.
 * @param flowDocConfigure - The doc-flow configuration from sectionMeta.
 */
function initFlowDocFields(flowDocConfigure?: unknown) {
  if (!flowDocConfigure) return
  meta.flowDocConfigure = flowDocConfigure as FlowDocConfigure
  const docFlowFieldConfigure = getDefFlowDocFields()
  cache.flowDocFieldList = docFlowFieldConfigure.fieldMetaList
}

/**
 * Builds the three-field row (docType, docId, docName) for a single doc-flow direction.
 * @param oSettings.docFlowDirection - One of the DocumentConstants.StandardDocFlowDirection values.
 * @returns Array of three field-meta descriptors.
 */
function getSingleRowDocFields(oSettings: { docFlowDirection: string }): unknown[] {
  const docFlowDirection = oSettings.docFlowDirection
  // TODO: replace with SystemStandrdMetadataProxy calls when ported
  const leftIcon = SystemStandrdMetadataProxy.formatDocFlowDirectionIconClass(docFlowDirection)
  const prefix = SystemStandrdMetadataProxy.formatDocFlowDirectionPrefix(docFlowDirection)
  const midPrefix = ServiceStringHelper.headerToUpperCase(prefix)
  // Dynamically derive the computed-property name for this direction's hidden flag
  const hiddenMethodMap: Record<string, unknown> = {
    Reserved: comHiddenReservedDoc.value,
    Prev: comHiddenPrevDoc.value,
    PrevProf: comHiddenPrevProfDoc.value,
    Next: comHiddenNextDoc.value,
    NextProf: comHiddenNextProfDoc.value,
  }
  const hiddenValue = hiddenMethodMap[midPrefix]

  return [
    {
      fieldName: prefix + 'DocType',
      // TODO: replace AbsInput.FIELDTYPE with imported FieldType enum when ported
      fieldType: AbsInput.FIELDTYPE.Select2,
      disabled: true,
      hidden: hiddenValue,
      leftIcon,
      settings: {
        getMetaDataUrl: getDocumentTypeMapURL,
        addEmptyFlag: true,
        // TODO: replace DocumentManagerFactory.formatDocumentType when ported
        formatMeta: DocumentManagerFactory.formatDocumentType,
      },
    },
    {
      fieldName: prefix + 'DocId',
      fieldKey: prefix + 'DocMatItemUUID',
      disabled: true,
      hidden: hiddenValue,
      popupConfigure: {
        documentTypePath: prefix + 'DocType',
        documentFunction: 'getDocItemPopoverContent',
        targetUidPath: prefix + 'DocMatItemUUID',
      },
    },
    {
      fieldName: prefix + 'DocName',
      hidden: hiddenValue,
      disabled: true,
    },
  ]
}

/**
 * Builds the complete field-meta list for all five doc-flow directions.
 * @returns Object with a fieldMetaList property.
 */
function getDefFlowDocFields(): { fieldMetaList: unknown[] } {
  // TODO: replace DocumentConstants.StandardProperty.StandardDocFlowDirection when ported
  const d = DocumentConstants.StandardProperty.StandardDocFlowDirection
  let fieldMetaList: unknown[] = []
  fieldMetaList = fieldMetaList.concat(getSingleRowDocFields({ docFlowDirection: d.RESERVED_BY }))
  fieldMetaList = fieldMetaList.concat(getSingleRowDocFields({ docFlowDirection: d.DIREC_PREV }))
  fieldMetaList = fieldMetaList.concat(getSingleRowDocFields({ docFlowDirection: d.DIREC_PREV_PROF }))
  fieldMetaList = fieldMetaList.concat(getSingleRowDocFields({ docFlowDirection: d.DIREC_NEXT }))
  fieldMetaList = fieldMetaList.concat(getSingleRowDocFields({ docFlowDirection: d.DIREC_NEXT_PROF }))
  return { fieldMetaList }
}

/** Returns any header post-button arrays. */
function getHeaderPostButtonArray(): unknown[] {
  return Array.isArray(props.sectionMeta?.headerPostButtonArray)
    ? props.sectionMeta!.headerPostButtonArray!
    : []
}

/**
 * [API Hook] Post-update hook: initialises flow-doc fields.
 * @param _oSettings - Settings from the caller (unused here).
 */
function postUpdate(_oSettings?: unknown) {
  initFlowDocFields(props.sectionMeta?.flowDocConfigure)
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

// ── Expose public API ─────────────────────────────────────────────────────────

defineExpose({
  coreUUID,
  cache,
  meta,
  postUpdate,
  loadMetaData,
  getSectionElementId,
  getBaseUUID,
  getErrorHandleMethod,
  defRefreshPageFromSection,
  getRefDocFlowArray,
  initFlowDocFields,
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
        <!-- Doc-flow field area (hidden when all directions are hidden) -->
        <div v-show="!comHiddenDocFlow" class="portlet-body">
          <!-- Async field — TODO: replace tag with imported AsyncField when ported -->
          <async-field
            :ref="comFieldRefId"
            :field-meta-list="cache.flowDocFieldList"
            :parent-content="parentContent"
            :label-object="labelObject"
            :col-class="sectionMeta?.colClass"
            :page-meta="pageMeta"
            :disabled="true"
            :label-class="sectionMeta?.labelClass"
            :input-class="sectionMeta?.inputClass"
          />
        </div>

        <!-- Doc-flow widget area -->
        <div class="portlet-body docFlowContainer">
          <div class="message-container" />

          <!-- Doc-flow widget array — TODO: replace tag with imported DocFlowWidgetArray when ported -->
          <doc-flow-widget-array
            :ref="comRefDocFlow"
            :error-handle="getErrorHandleMethod()"
            :col-class="sectionMeta?.sectionColClass"
            :base-uid="getBaseUUID()"
            :label-object="labelObject"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
</style>
