<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ServiceUtilityHelper } from '@/utils/ServiceUtilityHelper'
import { ServiceVueUtility } from '@/utils/ServiceVueUtility'
import { ServiceValidatorHelper } from '@/utils/ServiceValidatorHelper'

/**
 * AsyncCustomerContactSection
 * Wraps a customer-contact-union inside standard section portlet chrome.
 * Initialises the control on mount and exposes save/submit validation hooks.
 * Converted from Vue 2 Options API (Vue.extend / mixins: [AsyncSection]) to Vue 3 Composition API.
 *
 * Legacy globals stubbed with TODO comments:
 *   AsyncPage, ServiceUtilityHelper, ServiceVueUtility, ServiceValidatorHelper,
 *   genRamdomPostIndex
 */

// ── TODO stubs ────────────────────────────────────────────────────────────────
// TODO: replace AsyncPage with ported module
const AsyncPage = {
  METHOD: {
    POST_UPDATE: 'postUpdate',
    LOAD_META_DATA: 'loadMetaData',
    INIT_LOAD: 'initLoad',
  },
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
  titleIconClass?: string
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
  accountObjectType?: unknown
  prefixLabel?: unknown
  helpConfigureList?: unknown[]
  customerRequired?: unknown
  parentContentPath?: string
  requiredSubmit?: unknown
  [key: string]: unknown
}

export interface PageMeta {
  parentVue?: Record<string, unknown>
  serviceManager?: unknown
  pageCategory?: string
}

// ── Props & emits ─────────────────────────────────────────────────────────────

const props = defineProps<{
  parentContent?: Record<string, unknown>
  parentVue?: Record<string, unknown>
  pageMeta?: PageMeta
  parentCompensation?: object
  tabMeta?: { tabId?: string; [key: string]: unknown }
  sectionMeta?: SectionMeta
  labelObject?: Record<string, string>
  hidden?: boolean | string | ((...args: unknown[]) => boolean)
  /** Path (or object) used to resolve the customer-contact configMeta from parentVue. */
  configMetaPath?: object | string
  errorHandle?: Function | object | string
  labelClass?: string
  colClass?: string
  inputClass?: string
}>()

// ── Internal state ────────────────────────────────────────────────────────────

const coreUUID = ref(genRamdomPostIndex())

// ── Lifecycle ─────────────────────────────────────────────────────────────────

onMounted(() => {
  initLoadControl()
})

// ── Computed ──────────────────────────────────────────────────────────────────

/** Section column class defaulting to col-md-12. */
const computedSecColClass = computed(() => props.sectionMeta?.sectionColClass ?? 'col-md-12')

/** Bootstrap collapse panel id. */
const computedBgId = computed(() => 'bg_' + (props.sectionMeta?.titleLabelKey ?? '') + coreUUID.value)

/** Template ref name for portlet header. */
const comRefHeader = computed(() => 'header-' + coreUUID.value)

/** Template ref name for core union (customer-contact-union). */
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
 * Title icon for the customer-contact section.
 * Delegates to the titleIconClass on sectionMeta, or tries to retrieve
 * the default icon from the customer-contact-union child.
 */
const comTitleIcon = computed(() => props.sectionMeta?.titleIconClass ?? genDefaultIconTitle())

/** Label class for the contact union, defaulting to col-md-3. */
const comLabelClass = computed(() => props.labelClass ?? 'col-md-3 control-label')

/** Template ref name for the customer-contact-union. */
const comRefCustomer = computed(() => 'refCustomer' + coreUUID.value)

/** Column class for the contact union, defaulting to col-md-12. */
const comColClass = computed(() => props.colClass ?? 'col-md-12')

/** Input class for the contact union, defaulting to col-md-8. */
const comInputClass = computed(() => props.inputClass ?? 'col-md-8')

/** Resolved configMeta from parentVue via configMetaPath. */
const computedConfigMeta = computed(() => {
  if (props.parentVue && props.configMetaPath) {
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

/** Returns the disabled flag function for the customer-contact-union. */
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
 * Returns the tab container CSS selector.
 * @returns CSS selector string for the current tab, or undefined.
 */
function getTabContainer(): string | undefined {
  if (props.tabMeta) return `. ${props.tabMeta.tabId}`
  return undefined
}

/**
 * Retrieves the customer-contact-union child instance via its template ref.
 * @returns The component instance or undefined before mount.
 */
function getRefCustomerContact(): Record<string, unknown> | undefined {
  // TODO: access via Vue 3 useTemplateRef when child component is ported
  return undefined
}

/**
 * Retrieves the default icon title from the customer-contact-union child.
 * @returns The icon CSS class string, or undefined.
 */
function genDefaultIconTitle(): string | undefined {
  // TODO: access via Vue 3 useTemplateRef when child is ported
  return undefined
}

/**
 * Builds the initial parameters object passed to the customer-contact-union on load.
 * @returns Object with parentMapMeta and fieldMetaList.
 */
function getInitParameters(): Record<string, unknown> {
  const defFieldMeta = getRefCustomerContact()?.getFieldMetaConfig?.() as Record<string, unknown> | undefined
  return {
    parentMapMeta: props.sectionMeta,
    fieldMetaList: defFieldMeta?.fieldMetaList,
  }
}

/**
 * Initialises the customer-contact-union by calling its initLoad method.
 * Called during onMounted.
 */
function initLoadControl() {
  const initialParameters = getInitParameters()
  // TODO: replace AsyncPage.METHOD.INIT_LOAD with direct method call when child is ported
  const ref = getRefCustomerContact()
  if (ref) {
    const fn = ref[AsyncPage.METHOD.INIT_LOAD] as ((p: unknown) => void) | undefined
    fn?.(initialParameters)
  }
}

/**
 * [API Hook] Post-update hook: propagates to child components.
 * @param oSettings - Settings from the caller.
 */
function postUpdate(oSettings?: unknown) {
  const initialParameters = getInitParameters()
  initialParameters.vm = { $refs: {} }
  ServiceVueUtility.batchExecuteSubRefMethod(
    ServiceUtilityHelper.extendObject(oSettings, initialParameters)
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
 * Validates the customer field before a save operation.
 * Checks the refUUID value in parentContent when customerRequired is set.
 * @returns Validation error array, or empty array when valid.
 */
function checkValidateSave(): unknown[] {
  if (ServiceUtilityHelper.checkEqualsTrue({ value: props.sectionMeta?.customerRequired })) {
    // TODO: replace with ServiceValidatorHelper.getDefValidateCheckArray when ported
    return ServiceValidatorHelper.getDefValidateCheckArray({
      configList: [{
        valueContainer: '#' + (getRefCustomerContact() as Record<string, unknown> | undefined)?.eleRefCustomerUUID,
        errorMessagePrefix: props.labelObject?.partyName,
        validType: { defType: ServiceValidatorHelper.DEF_VALID_TYPE.NON_EMPTY },
        context: (props.sectionMeta?.parentContentPath ?? '') + '.refUUID',
        value: props.parentContent?.refUUID,
      }],
    })
  }
  return []
}

/**
 * Validates the customer field before a submit (doc-flow) operation.
 * Checks the refUUID value when requiredSubmit is set.
 * @returns Validation error array, or empty array when valid.
 */
function checkValidateSubmit(): unknown[] {
  if (ServiceUtilityHelper.checkEqualsTrue({ value: props.sectionMeta?.requiredSubmit })) {
    return ServiceValidatorHelper.getDefValidateCheckArray({
      configList: [{
        valueContainer: '#' + getTabContainer(),
        errorMessagePrefix: props.labelObject?.partyName,
        validType: { defType: ServiceValidatorHelper.DEF_VALID_TYPE.NON_EMPTY },
        context: (props.sectionMeta?.parentContentPath ?? '') + '.refUUID',
        value: props.parentContent?.refUUID,
      }],
    })
  }
  return []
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
  getRefCustomerContact,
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

          <!-- Customer contact union — TODO: replace tag with imported CustomerContactUnion when ported -->
          <customer-contact-union
            :ref="comRefCoreUnion"
            :label-class="comLabelClass"
            :input-class="comInputClass"
            :col-class="comColClass"
            :account-object-type="sectionMeta?.accountObjectType"
            :prefix-label="sectionMeta?.prefixLabel"
            :value-content="parentContent"
            :help-configure-list="sectionMeta?.helpConfigureList"
            :page-meta="pageMeta"
            :label-object="labelObject"
            :disabled-flag="disabledSection"
            :parent-vue="parentVue"
            :customer-required="sectionMeta?.customerRequired"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
</style>
