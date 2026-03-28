<script setup lang="ts">
import { ref } from 'vue'
import { ServiceUtilityHelper } from '@/utils/ServiceUtilityHelper.ts'
import { ServiceVueUtility } from '@/utils/ServiceVueUtility'

/**
 * StoreAvailableItemUnit
 * Wraps a store-available-item-list component and exposes its data-update event
 * upward. Provides helper methods to resolve the reserved material item UID
 * and document type from the content prop.
 *
 * Converted from Vue 2 Options API to Vue 3 Composition API.
 *
 * Legacy service globals are stubbed with TODO comments until the corresponding
 * utilities are ported to this project:
 *   AsyncPage, ServiceUtilityHelper, ServiceVueUtility,
 *   StoreAvailableItemList
 */

// ── TODO stubs ────────────────────────────────────────────────────────────────

/** @todo Replace with the real AsyncPage helper once ported. */
const AsyncPage = {
  METHOD: {
    POST_UPDATE: 'postUpdate',
    LOAD_META_DATA: 'loadMetaData',
  },
} as const


// ── Types (re-exported for parents) ──────────────────────────────────────────

export interface StoreAvailableItemUnitContent {
  uuid?: string
  homeDocumentType?: string
  [key: string]: unknown
}

// ── Props & emits ─────────────────────────────────────────────────────────────

const props = defineProps<{
  /** Dot-separated path inside `content` pointing to the reserved UID field. */
  reservedUidPath?: string
  /** Dot-separated path inside `content` pointing to the document type field. */
  reservedDocTypePath?: string
  /** Method name or function called after a refresh operation. */
  postRefresh?: ((...args: unknown[]) => unknown) | string
  /** The parent content object from which the reserved UID/doc-type are resolved. */
  content?: StoreAvailableItemUnitContent
}>()

const emit = defineEmits<{
  /** Forwarded from the inner store-available-item-list when its data is updated. */
  (e: 'dataUpdate', event: unknown): void
}>()

// ── Template ref ──────────────────────────────────────────────────────────────

/** Ref to the inner StoreAvailableItemList component instance. */
const availableItemListRef = ref<{
  postUpdate?: (opts: unknown) => void
  loadMetaData?: (opts: unknown) => void
} | null>(null)

// ── Lifecycle (created equivalent) ───────────────────────────────────────────

initSubComponents()

// ── Methods ───────────────────────────────────────────────────────────────────

/**
 * Registers sub-components.
 * @todo Replace Vue.component call with a local import of StoreAvailableItemList.
 */
function initSubComponents() {
  // TODO: register StoreAvailableItemList via local import instead
}

/**
 * [API Hook] Updates metadata or runs handling logic after business data is
 * loaded from the backend. Delegates to the inner store-available-item-list.
 * @param oSettings - Settings object.
 */
function postUpdate(oSettings?: unknown) {
  const newSettings = ServiceUtilityHelper.extendObject(oSettings, {
    vm: { postUpdate, loadMetaData },
    methodName: AsyncPage.METHOD.POST_UPDATE,
    reservedMatItemUUID: getReservedItemUid(),
    reservedDocType: getReservedDocType(),
  })
  ServiceVueUtility.batchExecuteSubRefMethod(newSettings)
}

/**
 * [API Hook] Refreshes and loads metadata. Delegates to child refs.
 * @param oSettings - Settings object.
 */
function loadMetaData(oSettings?: unknown) {
  const newSettings = ServiceUtilityHelper.extendObject(oSettings, {
    vm: { postUpdate, loadMetaData },
    methodName: AsyncPage.METHOD.LOAD_META_DATA,
  })
  ServiceVueUtility.batchExecuteSubRefMethod(newSettings)
}

/**
 * Returns the reserved material-item UID by reading the configured path (or
 * the default path "uuid") from the content prop.
 * @returns The UID value, or undefined.
 */
function getReservedItemUid(): unknown {
  const targetUidPath = props.reservedUidPath ?? 'uuid'
  return ServiceUtilityHelper.fetchObjValueByPath(props.content, targetUidPath)
}

/**
 * Returns the reserved document type by reading the configured path (or
 * the default path "homeDocumentType") from the content prop.
 * @returns The document-type value, or undefined.
 */
function getReservedDocType(): unknown {
  const targetDocTypePath = props.reservedDocTypePath ?? 'homeDocumentType'
  return ServiceUtilityHelper.fetchObjValueByPath(props.content, targetDocTypePath)
}

/**
 * Handles the dataUpdate event emitted by the inner StoreAvailableItemList and
 * forwards it to the parent component.
 * @param oEvent - The event payload from the child.
 */
function handlerDataUpdated(oEvent: unknown) {
  emit('dataUpdate', oEvent)
}

// ── Expose public API ─────────────────────────────────────────────────────────

defineExpose({
  availableItemListRef,
  postUpdate,
  loadMetaData,
  getReservedItemUid,
  getReservedDocType,
  handlerDataUpdated,
})
</script>

<template>
  <!--
    TODO: Replace this slot with a direct usage of StoreAvailableItemList once
    it is imported locally. The original template bound:
      :reserved-mat-item-uid="getReservedItemUid()"
      :reserved-doc-type="getReservedDocType()"
      @dataUpdate="handlerDataUpdated"
      :post-refresh="postRefresh"
      :content="content"
  -->
  <slot
    :reserved-mat-item-uid="getReservedItemUid()"
    :reserved-doc-type="getReservedDocType()"
    :post-refresh="postRefresh"
    :content="content"
    :on-data-update="handlerDataUpdated"
  />
</template>

<style scoped>
</style>
