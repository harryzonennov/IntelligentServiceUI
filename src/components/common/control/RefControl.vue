<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { ServiceUtilityHelper } from '@/utils/ServiceUtilityHelper'
import { ServiceClassCheck } from '@/utils/ServiceClassCheck'
import { ServiceVueUtility } from '@/utils/ServiceVueUtility'

/**
 * RefControl — Reference-control dispatcher component.
 * Converted from Vue 2 Options API (var RefControl = Vue.extend({...})) to Vue 3 Composition API.
 *
 * Acts as a router that renders one of several registered reference-control
 * sub-components (MaterialRegisteredUnit, WarehouseAndAreaUnion, Separator, …)
 * based on the `controlId` prop.
 * Legacy service globals are stubbed with TODO comments until ported.
 */

// ── TODO stubs ────────────────────────────────────────────────────────────────
// TODO: replace with real AsyncPage when ported
const AsyncPage = {
  METHOD: {
    POST_UPDATE: 'postUpdate',
    LOAD_META_DATA: 'loadMetaData',
    INIT_LOAD: 'initLoad',
  },
  getVueMethod: (opts: { functionName: string; parentVue: unknown }): ((...args: unknown[]) => void) | undefined => {
    // TODO: resolve method from parentVue when AsyncPage is ported
    void opts
    return undefined
  },
}

// TODO: replace with genRamdomPostIndex when ported
const genRamdomPostIndex = () => Math.random().toString(36).slice(2, 10)

// ── Types ─────────────────────────────────────────────────────────────────────

/** Parameters object passed to individual reference controls. */
export interface RefControlParas {
  ref?: string
  disabledFlag?: boolean
  fieldMetaList?: unknown[]
  class?: string
  searchModel?: unknown
  requiredFlag?: boolean
  leftIcon?: string
  fnSetWarehouseUuid?: string
  fnSetWarehouseAreaUuid?: string
  addEmptyValue?: unknown
  warehouseUidField?: string
  warehouseAreaUidField?: string
  warehouseIdField?: string
  warehouseNameField?: string
  warehouseAreaIdField?: string
  warehouseAreaNameField?: string
  hideWarehouseId?: boolean
  hideAreaName?: boolean
  inputClass?: string
  hideAreaId?: boolean
  addEmptyFlag?: boolean
  hideWarehouseName?: boolean
  selectFieldName?: string
  labelWarehouseId?: string
  labelWarehouseName?: string
  labelWarehouseNameKey?: string
  labelWarehouseIdKey?: string
  labelWarehouseIdAreaKey?: string
  subSelectFieldName?: string
  colClass?: string
  helpConfigureListWarehouse?: unknown
  [key: string]: unknown
}

export interface PageMeta {
  parentVue?: unknown
  serviceManager?: unknown
}

export interface ParentMapMeta {
  [key: string]: unknown
}

/**
 * Known control ID constants — mirrors `RefControl.Ids` in the legacy code.
 */
export const REF_CONTROL_IDS = {
  MaterialRegisteredProductUnion: 'material-registered-product-union',
  MaterialRegisteredUnit: 'material-registered-unit',
  WarehouseAndAreaUnion: 'warehouse-and-area-union',
  Separator: 'separator',
} as const

// ── Props & emits ─────────────────────────────────────────────────────────────

const props = defineProps<{
  /** Parent data content object used by the embedded reference control. */
  parentContent?: object
  /** Label object used by the embedded reference control. */
  labelObject?: object
  /**
   * Mandatory identifier that selects which reference control to render.
   * @see REF_CONTROL_IDS
   */
  controlId?: string
  /** Input parameters forwarded to the selected reference control. */
  paras?: RefControlParas
  /** Optional CSS label class applied to all sub-fields. */
  labelClass?: string
  /** Optional CSS input class applied to all sub-fields. */
  inputClass?: string
  /** Page-level meta (parentVue, serviceManager, etc.). */
  pageMeta?: PageMeta
  /** Map-level meta propagated to the reference control. */
  parentMapMeta?: ParentMapMeta
}>()

// ── Computed ──────────────────────────────────────────────────────────────────

/** CSS class for the visual horizontal separator. */
const computedSeperatedClass = computed((): string =>
  (props.paras?.class) ? (props.paras.class as string) : 'border-darkblue',
)

// ── Lifecycle ─────────────────────────────────────────────────────────────────

onMounted(() => {
  initLoadControl()
})

// ── Methods ───────────────────────────────────────────────────────────────────

/**
 * Returns `true` when `controlId` matches the MaterialRegisteredUnit control.
 */
function checkMaterialRegisterProd(): boolean {
  return props.controlId === REF_CONTROL_IDS.MaterialRegisteredUnit
}

/**
 * Returns `true` when `controlId` matches the WarehouseAndAreaUnion control.
 */
function checkWarehouseAndAreaUnion(): boolean {
  return props.controlId === REF_CONTROL_IDS.WarehouseAndAreaUnion
}

/**
 * Returns `true` when `controlId` matches the Separator control.
 */
function checkSeparator(): boolean {
  return props.controlId === REF_CONTROL_IDS.Separator
}

/**
 * Returns the template-ref id for the rendered control.
 * Uses `paras.ref` when provided; otherwise auto-generates one.
 * @param paras - the control params object
 */
function getControlRef(paras: RefControlParas | undefined): string {
  if (paras?.ref) return paras.ref
  return `refControl-${props.controlId}${genRamdomPostIndex()}`
}

/**
 * Returns the `disabledFlag` from the control params.
 * @param paras - the control params object
 */
function disabledFlag(paras: RefControlParas | undefined): boolean | undefined {
  return paras?.disabledFlag
}

/**
 * Fetches a value from `parentContent` using the supplied UUID path.
 * Defaults to `"uuid"` when no path is provided.
 * @param uuidPath - dot-separated path to the UUID field
 */
function getBaseUUID(uuidPath?: string): unknown {
  const targetUidPath = uuidPath ?? 'uuid'
  return ServiceUtilityHelper.fetchObjValueByPath(props.parentContent, targetUidPath)
}

/**
 * Resolves a page-level method by name from the parent Vue instance.
 * Delegates to `AsyncPage.getVueMethod`.
 * @param functionName - the method name to resolve
 */
function getVueMethod(functionName: string): ((...args: unknown[]) => void) | undefined {
  // TODO: replace with AsyncPage.getVueMethod when ported
  return AsyncPage.getVueMethod({
    functionName,
    parentVue: props.pageMeta?.parentVue,
  })
}

/**
 * Initialises the reference control after mount.
 * Delegates `initLoad` to the appropriate sub-component via ServiceVueUtility.
 */
function initLoadControl(): void {
  // TODO: replace with ServiceVueUtility.batchExecuteSubRefMethod when ported
  if (checkMaterialRegisterProd() || checkWarehouseAndAreaUnion()) {
    const newSettings = ServiceUtilityHelper.extendObject(
      {
        parentMapMeta: props.parentMapMeta,
        fieldMetaList: props.paras?.fieldMetaList,
      },
      { methodName: AsyncPage.METHOD.INIT_LOAD },
    )
    ServiceVueUtility.batchExecuteSubRefMethod(newSettings)
  }
}

/**
 * Post-update hook — delegates to sub-component refs via ServiceVueUtility.
 * @param oSettings - optional settings forwarded to sub-components
 */
function postUpdate(oSettings?: unknown): void {
  // TODO: replace with ServiceVueUtility.batchExecuteSubRefMethod when ported
  ServiceVueUtility.batchExecuteSubRefMethod(
    ServiceUtilityHelper.extendObject(oSettings, { methodName: AsyncPage.METHOD.POST_UPDATE }),
  )
}

/**
 * Loads or refreshes metadata for all sub-components.
 * @param oSettings - optional settings forwarded to sub-components
 */
function loadMetaData(oSettings?: unknown): void {
  // TODO: replace with ServiceVueUtility.batchExecuteSubRefMethod when ported
  ServiceVueUtility.batchExecuteSubRefMethod(
    ServiceUtilityHelper.extendObject(oSettings, { methodName: AsyncPage.METHOD.LOAD_META_DATA }),
  )
}

// ── Expose public API ─────────────────────────────────────────────────────────

defineExpose({
  checkMaterialRegisterProd,
  checkWarehouseAndAreaUnion,
  checkSeparator,
  getBaseUUID,
  postUpdate,
  loadMetaData,
  initLoadControl,
})
</script>

<template>
  <span>
    <!--
      MaterialRegisteredUnit control slot.
      TODO: replace with <MaterialRegisteredUnit> once sub-component is ported.
    -->
    <span v-if="checkMaterialRegisterProd()">
      <!-- TODO: render MaterialRegisteredUnit with all paras props -->
      <span class="material-registered-unit-placeholder">
        <!-- :ref="getControlRef(paras)" :label-object="labelObject" :value-content="parentContent" -->
        <!-- :search-model="paras?.searchModel" :label-class="labelClass" :disabled-flag="disabledFlag(paras)" -->
        <!-- :required-flag="paras?.requiredFlag" v-model="parentContent" :page-meta="pageMeta" -->
      </span>
    </span>

    <!--
      WarehouseAndAreaUnion control slot.
      TODO: replace with <WarehouseAndAreaUnion> once sub-component is ported.
    -->
    <span v-if="checkWarehouseAndAreaUnion()">
      <!-- TODO: render WarehouseAndAreaUnion with all paras props -->
      <span class="warehouse-and-area-union-placeholder">
        <!-- :ref="getControlRef(paras)" :label-object="labelObject" :value-content="parentContent" -->
        <!-- :left-icon="paras?.leftIcon" :page-meta="pageMeta" etc. -->
      </span>
    </span>

    <!-- Separator control slot -->
    <span v-if="checkSeparator()">
      <div class="lean-hr-seperate header-offset" :class="computedSeperatedClass"></div>
    </span>
  </span>
</template>

<style scoped>
</style>
