<script setup lang="ts">
import { ref, reactive, computed, nextTick } from 'vue'
import { ServiceUtilityHelper } from '@/utils/ServiceUtilityHelper.ts'
import { ServiceCollectionsHelper } from '@/utils/ServiceCollectionsHelper.ts'
import { ServiceVueUtility } from '@/utils/ServiceVueUtility'
import { ServiceMessageBarHelper } from '@/utils/ServiceMessageBarHelper'
import { ServiceStepTutorialHelper } from '@/utils/ServiceStepTutorialHelper'

/**
 * StoreAvailableItemSection
 * Section for displaying and reserving warehouse store items.
 * Converted from Vue 2 Options API (Vue.extend / mixins: [AsyncSection]) to Vue 3 Composition API.
 *
 * Legacy globals stubbed with TODO comments:
 *   AsyncPage, ServiceUtilityHelper, ServiceVueUtility, ServiceCollectionsHelper,
 *   ServiceMessageBarHelper, ServiceStepTutorialHelper, StoreAvailableItemList,
 *   genRamdomPostIndex
 */

// ── TODO stubs ────────────────────────────────────────────────────────────────
// TODO: replace AsyncPage with ported module
const AsyncPage = {
  METHOD: { POST_UPDATE: 'postUpdate', LOAD_META_DATA: 'loadMetaData' },
  pageCategory: { EDITPANEL: 'EDITPANEL' },
  getVueMethod: (_o: unknown) => undefined as unknown,
  equalsTrueByVueMethod: (_o: unknown) => false,
  getServiceMethod: (_v: unknown, _m: unknown) => undefined as unknown,
  defRefreshPageFromSection: (_o: unknown) => {},
} as const


// TODO: replace StoreAvailableItemList with ported module
const StoreAvailableItemList = {
  displayReservedAction: (_item: unknown) => false,
  containsToReserveItem: (_list: unknown) => false,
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

/** Payload emitted from the store-available-item-unit's dataUpdate event. */
export interface DataUpdateEvent {
  data: unknown[]
  messageLabel: string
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
  /** Path into parentContent that resolves to the reserved item UID. */
  reservedUidPath?: string
  /** Path into parentContent that resolves to the reserved document type. */
  reservedDocTypePath?: string
}>()

// ── Internal state ────────────────────────────────────────────────────────────

const coreUUID = ref(genRamdomPostIndex())

const cache = reactive<{
  warehouseStoreItemUIModelList: unknown[]
  warehouseStoreItemEventMessage: string
}>({
  warehouseStoreItemUIModelList: [],
  warehouseStoreItemEventMessage: '',
})

// ── Computed ──────────────────────────────────────────────────────────────────

/** Section column class defaulting to col-md-12. */
const computedSecColClass = computed(() => props.sectionMeta?.sectionColClass ?? 'col-md-12')

/** Bootstrap collapse panel id. */
const computedBgId = computed(() => 'bg_' + (props.sectionMeta?.titleLabelKey ?? '') + coreUUID.value)

/** Template ref name for portlet header. */
const comRefHeader = computed(() => 'header-' + coreUUID.value)

/** Template ref name for core store-available-item-unit. */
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
 * Default strategy: refresh the page from this section.
 */
function defRefreshPageFromSection() {
  AsyncPage.defRefreshPageFromSection({ vm: { props } })
}

/**
 * Resolves the reserved item UID from parentContent.
 * Falls back to the "uuid" field if no custom path is configured.
 * @returns The resolved UID value.
 */
function getReservedItemUid(): unknown {
  const targetUidPath = props.reservedUidPath ?? 'uuid'
  // TODO: replace with ServiceUtilityHelper.fetchObjValueByPath when ported
  return ServiceUtilityHelper.fetchObjValueByPath(props.parentContent, targetUidPath)
}

/**
 * Resolves the reserved document type from parentContent.
 * Falls back to "homeDocumentType" if no custom path is configured.
 * @returns The resolved document-type value.
 */
function getReservedDocType(): unknown {
  const targetDocTypePath = props.reservedDocTypePath ?? 'homeDocumentType'
  return ServiceUtilityHelper.fetchObjValueByPath(props.parentContent, targetDocTypePath)
}

/**
 * Checks whether any item in the list can be reserved.
 * @param warehouseStoreItemUIModelList - List of warehouse store item UI models.
 * @returns True when at least one item is available for reservation.
 */
function checkToReserveItem(warehouseStoreItemUIModelList: unknown[]): boolean {
  if (!ServiceCollectionsHelper.checkArrayFlag(warehouseStoreItemUIModelList)) return false
  // TODO: replace with StoreAvailableItemList.displayReservedAction when ported
  return warehouseStoreItemUIModelList.some(item => StoreAvailableItemList.displayReservedAction(item) === true)
}

/**
 * Handles the dataUpdate event emitted by the store-available-item-unit.
 * Stores the updated item list and event message, then triggers the step tutorial.
 * @param oEvent - The data-update event payload.
 */
function handlerDataUpdated(oEvent: DataUpdateEvent | null) {
  if (oEvent) {
    cache.warehouseStoreItemUIModelList = oEvent.data
    cache.warehouseStoreItemEventMessage = oEvent.messageLabel
  }
  nextTick(() => {
    initSectionStepTutorial()
  })
}

/**
 * Initialises the section's step tutorial after data is updated.
 */
function initSectionStepTutorial() {
  const config = getSectionStepTutorialConfigure()
  if (config) {
    // TODO: replace with ServiceStepTutorialHelper.initStepTutorial when ported
    ServiceStepTutorialHelper.initStepTutorial({
      stepTutorialConfig: config,
      labelObj: props.labelObject,
      defaultMessageContainer: getSectionElementId() + ' .message-container',
    })
  }
}

/**
 * Provides the step-tutorial configuration for this section.
 * Two scenarios are configured: no available item, and items available to reserve.
 * @returns The step-tutorial configuration object.
 */
function getSectionStepTutorialConfigure() {
  return {
    active: true,
    configs: [
      {
        activeCallback() {
          // TODO: replace with ServiceCollectionsHelper.checkNullList when ported
          return ServiceCollectionsHelper.checkNullList(cache.warehouseStoreItemUIModelList)
        },
        notificationMessages: [{
          // TODO: replace MSG_CATEGORY with ServiceMessageBarHelper.MSG_CATEGORY when ported
          category: ServiceMessageBarHelper.MSG_CATEGORY.ERROR,
          message: cache.warehouseStoreItemEventMessage,
          context: 'noAvailableItem',
        }],
      },
      {
        activeCallback() {
          // TODO: replace with StoreAvailableItemList.containsToReserveItem when ported
          return StoreAvailableItemList.containsToReserveItem(cache.warehouseStoreItemUIModelList)
        },
        notificationMessages: [{
          message: cache.warehouseStoreItemEventMessage,
          context: 'toReserveStoreItem',
          iconArray: [{ class: 'nmd nmd-lock content-green' }],
        }],
        focusTableActionArray: ['reserve'],
      },
    ],
  }
}

/**
 * [API Hook] Post-update hook: propagates to child components, passing resolved UID and doc type.
 * @param oSettings - Settings from the caller.
 */
function postUpdate(oSettings?: unknown) {
  ServiceVueUtility.batchExecuteSubRefMethod(
    ServiceUtilityHelper.extendObject(oSettings, {
      vm: { $refs: {} },
      methodName: AsyncPage.METHOD.POST_UPDATE,
      reservedMatItemUUID: getReservedItemUid(),
      reservedDocType: getReservedDocType(),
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

// ── Expose public API ─────────────────────────────────────────────────────────

defineExpose({
  coreUUID,
  cache,
  postUpdate,
  loadMetaData,
  getSectionElementId,
  getReservedItemUid,
  getReservedDocType,
  checkToReserveItem,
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
        title-icon="md md-now-widgets content-green"
        :title-label="sectionMeta?.titleLabel"
        title-label-key="storeAvailableItemSection"
        help-key="warehouseStoreItem.storeAvailableItemSection"
        :page-meta="pageMeta"
        v-bind="$attrs"
      />

      <div :id="computedBgId" class="panel-collapse collapse in">
        <div class="portlet-body">
          <div class="message-container" />

          <!-- Store-available item unit — TODO: replace tag with imported StoreAvailableItemUnit when ported -->
          <store-available-item-unit
            :ref="comRefCoreUnion"
            :reserved-uid-path="reservedUidPath"
            :reserved-doc-type-path="reservedDocTypePath"
            :post-refresh="defRefreshPageFromSection"
            :content="parentContent"
            @dataUpdate="handlerDataUpdated"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
</style>
