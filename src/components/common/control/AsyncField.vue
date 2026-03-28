<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ServiceUtilityHelper } from '@/utils/ServiceUtilityHelper.ts'
import { ServiceCollectionsHelper } from '@/utils/ServiceCollectionsHelper.ts'
import { AsyncPageStatic as AsyncPage } from '@/components/common/page/AsyncPage.vue'
import { ServiceVueUtility } from '@/utils/ServiceVueUtility'
import { fieldMetaHead } from '@/components/common/page/AsyncSection.vue'

/**
 * AsyncField – renders a dynamic list of field-meta descriptors into rows of
 * typed input elements.  Converted from Vue 2 Options API (Vue.extend) to
 * Vue 3 Composition API (<script setup lang="ts">).
 *
 * Legacy service globals are stubbed with TODO comments until the
 * corresponding utilities are ported to this project.
 */

// ── TODO stubs ────────────────────────────────────────────────────────────────
// TODO: replace with real implementations when each helper is ported.

/** @stub ServiceFieldMetaUtility – field meta processor */
const ServiceFieldMetaUtility = {
  processFieldMetaWatchList: (_s: unknown) => undefined,
}

/** @stub AbsInputEle element type registry — ELETYPE is not yet exported from AbsInputEle.vue */
const ELETYPE = {
  Input: 'input-ele',
  Select2: 'select2-ele',
  TypeAhead: 'type-ahead-ele',
  TextArea: 'textarea-ele',
  MultipleValue: 'multiple-value-ele',
  MessageTitle: 'message-title-ele',
  ModalSelect2: 'modal-select2-ele',
}

/** @stub MaterialStockKeepUnitManager – price calculation manager */
const MaterialStockKeepUnitManager = {
  calculatePrice: (_s: unknown) => undefined,
}

// ── Types ─────────────────────────────────────────────────────────────────────

export interface FieldMeta {
  fieldName?: string
  fieldKey?: string
  fieldLabel?: string
  fieldType?: string
  colClass?: string
  labelClass?: string
  inputClass?: string
  disabled?: unknown
  hidden?: unknown
  hiddenDisplay?: unknown
  newRow?: boolean
  foreField?: boolean
  rowNumber?: number
  updatePrice?: { fieldName: string }
  refControl?: { id: string; paras?: unknown }
  postFieldMeta?: FieldMeta[]
  popupConfigure?: unknown
  highFieldName?: string
  lowFieldName?: string
  [key: string]: unknown
}

export interface PageMeta {
  parentVue?: unknown
  serviceManager?: unknown
  callbackTemplateList?: unknown[]
}

export interface ExpandAreaConfig {
  startRow: number
  rowLength: number
}

interface InternalMeta {
  controlAreaArray: string[]
  hiddenFieldMetaList: FieldMeta[]
}

// ── Props & emits ─────────────────────────────────────────────────────────────

const props = defineProps<{
  fieldMetaList?: FieldMeta[] | string | ((...args: unknown[]) => FieldMeta[])
  disabled?: object | ((...args: unknown[]) => boolean) | string | boolean
  pageMeta?: PageMeta
  parentContent?: object | unknown[]
  labelObject?: object
  /** Optional override class wrapping the entire field group */
  unionClass?: string
  /** Optional default column class applied to all fields (default: col-md-4) */
  colClass?: string
  /** Optional default label class applied to all fields */
  labelClass?: string
  /** Optional default input class applied to all fields */
  inputClass?: string
  /** Optional expand-area configuration object */
  expandAreaConfig?: ExpandAreaConfig
  /** Optional parent map meta passed down to ref-control */
  parentMapMeta?: object
}>()

const emit = defineEmits<{
  (e: 'updatePrice', payload: { value: unknown; fieldName: string }): void
}>()

// ── Internal state ────────────────────────────────────────────────────────────

const meta = reactive<InternalMeta>({
  controlAreaArray: ['.area0'],
  hiddenFieldMetaList: [],
})

// ── Computed ──────────────────────────────────────────────────────────────────

/**
 * Returns the union wrapper class to be applied to the root element.
 */
const comUnionClass = computed(() => props.unionClass)

/**
 * Computes the high-value accessor from parentContent using fieldMeta.highFieldName.
 * TODO: this mirrors the original comment "TODO error here" – validate path logic.
 */
const comValueHigh = computed(() => {
  // TODO: review path logic; original has vm.fieldMeta.fieldName.highFieldName which appears buggy
  return undefined
})

/**
 * Computes the low-value accessor from parentContent using fieldMeta.lowFieldName.
 * TODO: review path logic (mirrors original bug note).
 */
const comValueLow = computed(() => {
  return undefined
})

/**
 * Converts the raw fieldMetaList prop (array, string, or function) into a
 * 2-D array of rows suitable for the template renderer.
 */
const computedFieldMetaArray = computed<FieldMeta[][]>(() =>
  convertFieldMetaArray(props.fieldMetaList as FieldMeta[]),
)

// ── Lifecycle ──────────────────────────────────────────────────────────────────

// created – equivalent of `created()` hook
initSubComponents()

onMounted(() => {
  // nothing extra to do beyond what created() already did
})

// ── Methods ───────────────────────────────────────────────────────────────────

/**
 * Registers all child Vue components required by this async-field renderer.
 * In Vue 3 components are imported directly; the Vue.component() calls are
 * removed.  The expand-button-pair guard is preserved as a runtime check.
 * TODO: import and register all concrete element components when ported.
 */
function initSubComponents(): void {
  // TODO: Vue.component() registration removed – import components as needed
  // TODO: import AbsInputEle, InputEle, Select2Ele, TypeAheadEle, TextAreaEle,
  //       MultipleValueEle, MessageTitleEle, ModalSelect2Ele, RefControl,
  //       ExpandButtonPair when each is ported to Vue 3 SFCs.
}

/**
 * Returns true when the field is a "standard" field (has a fieldName and no
 * refControl override).
 * @param fieldMeta - The field metadata descriptor.
 */
function checkStandardField(fieldMeta: FieldMeta): boolean {
  return !!(
    fieldMeta &&
    fieldMeta[fieldMetaHead.FIELD_NAME] &&
    !fieldMeta[fieldMetaHead.REF_CONTROL]
  )
}

/**
 * Returns true when the expandAreaConfig prop is supplied.
 */
function checkExpandAreaConfig(): boolean {
  return !!props.expandAreaConfig
}

/**
 * Returns true when the field is a ref-control field that should also be
 * displayed (not hidden).
 * @param fieldMeta - The field metadata descriptor.
 */
function checkRefControl(fieldMeta: FieldMeta): boolean {
  const displayFlag = checkDisplayField(fieldMeta)
  return !!(displayFlag && fieldMeta && fieldMeta[fieldMetaHead.REF_CONTROL])
}

/**
 * API: propagates a postUpdate call to all child field references.
 * @param oSettings - Arbitrary settings forwarded to child refs.
 */
function postUpdate(oSettings?: unknown): void {
  // TODO: replace ServiceUtilityHelper.extendObject / ServiceVueUtility.batchExecuteSubRefMethod when ported
  const newSettings = ServiceUtilityHelper.extendObject(oSettings as object ?? {}, {
    methodName: AsyncPage.METHOD.POST_UPDATE,
  })
  ServiceVueUtility.batchExecuteSubRefMethod(newSettings)
  // TODO: replace ServiceFieldMetaUtility.processFieldMetaWatchList when ported
  ServiceFieldMetaUtility.processFieldMetaWatchList({
    fieldMetaList: props.fieldMetaList,
    callbackTemplateList: props.pageMeta?.callbackTemplateList,
    vm: props.pageMeta?.parentVue,
    content: props.parentContent,
  })
}

/**
 * API: triggers loadMetaData on all child field references.
 * @param oSettings - Arbitrary settings forwarded to child refs.
 */
function loadMetaData(oSettings?: unknown): void {
  // TODO: replace ServiceVueUtility.batchExecuteSubRefMethod when ported
  const newSettings = ServiceUtilityHelper.extendObject(oSettings as object ?? {}, {
    methodName: AsyncPage.METHOD.LOAD_META_DATA,
  })
  ServiceVueUtility.batchExecuteSubRefMethod(newSettings)
}

/**
 * API: triggers clearValue on all child field references.
 * @param oSettings - Arbitrary settings forwarded to child refs.
 */
function clearValue(oSettings?: unknown): void {
  // TODO: replace ServiceVueUtility.batchExecuteSubRefMethod when ported
  const newSettings = ServiceUtilityHelper.extendObject(oSettings as object ?? {}, {
    methodName: AsyncPage.METHOD.CLEAR_VALUE,
  })
  ServiceVueUtility.batchExecuteSubRefMethod(newSettings)
}

/**
 * API: collects and returns save-validation results from all child fields.
 * @param oSettings - Arbitrary settings forwarded to child refs.
 * @returns Array of validation error objects from all children.
 */
function checkValidateSave(oSettings?: unknown): unknown[] {
  // TODO: replace ServiceVueUtility.batchExecuteSubRefMethod when ported
  const newSettings = ServiceUtilityHelper.extendObject(oSettings as object ?? {}, {
    methodName: AsyncPage.METHOD.CHECK_VALIDATE_SAVE,
  })
  return ServiceVueUtility.batchExecuteSubRefMethod(newSettings) as unknown[]
}

/**
 * API: collects and returns submit-validation results from all child fields.
 * @param oSettings - Arbitrary settings forwarded to child refs.
 * @returns Array of validation error objects from all children.
 */
function checkValidateSubmit(oSettings?: unknown): unknown[] {
  // TODO: replace ServiceVueUtility.batchExecuteSubRefMethod when ported
  const newSettings = ServiceUtilityHelper.extendObject(oSettings as object ?? {}, {
    methodName: AsyncPage.METHOD.CHECK_VALIDATE_SUBMIT,
  })
  return ServiceVueUtility.batchExecuteSubRefMethod(newSettings) as unknown[]
}

/**
 * Resolves the human-readable label for a field.
 * Falls back to fieldMeta.fieldLabel after attempting label-object lookup.
 * @param fieldMeta - The field metadata descriptor.
 */
function getFieldLabelValue(fieldMeta: FieldMeta): string | undefined {
  // TODO: replace ServiceUtilityHelper.getDefLabelFieldMeta when ported
  ServiceUtilityHelper.getDefLabelFieldMeta({
    labelObject: props.labelObject,
    fieldMeta,
  })
  return fieldMeta.fieldLabel
}

/**
 * Determines the column class for a field.
 * Priority: fieldMeta.colClass → prop colClass → default 'col-md-4'.
 * @param fieldMeta - The field metadata descriptor.
 */
function getFieldColClass(fieldMeta: FieldMeta): string {
  const colClass = fieldMeta.colClass ?? props.colClass
  return colClass ?? 'col-md-4'
}

/**
 * Determines the label class for a field.
 * Priority: fieldMeta.labelClass → prop labelClass.
 * @param fieldMeta - The field metadata descriptor.
 */
function getFieldLabelClass(fieldMeta: FieldMeta): string | undefined {
  return fieldMeta.labelClass ?? props.labelClass
}

/**
 * Determines the input class for a field.
 * Priority: fieldMeta.inputClass → prop inputClass.
 * @param fieldMeta - The field metadata descriptor.
 */
function getFieldInputClass(fieldMeta: FieldMeta): string | undefined {
  return fieldMeta.inputClass ?? props.inputClass
}

/**
 * Converts the flat fieldMetaList into a 2-D row array used by the template.
 * Also populates meta.hiddenFieldMetaList with fields that are not rendered.
 * @param fieldMetaList - Raw flat list of field meta descriptors.
 * @returns 2-D array where each inner array represents one rendered row.
 */
function convertFieldMetaArray(fieldMetaList: FieldMeta[]): FieldMeta[][] {
  // TODO: replace ServiceCollectionsHelper helpers when ported
  if (ServiceCollectionsHelper.checkNullList(fieldMetaList)) {
    return []
  }
  const fieldMetaArray: FieldMeta[][] = []
  let tmpFieldList: FieldMeta[] = []
  let tmpStandardFieldList: FieldMeta[] = []
  let rowIndex = 0
  const hiddenFieldMetaList: FieldMeta[] = []

  ServiceCollectionsHelper.traverseListInterrupt(fieldMetaList, (rawFieldMeta) => {
    const fieldMeta = rawFieldMeta as FieldMeta
    const renderFlag = checkRenderField(fieldMeta)
    if (renderFlag !== true) {
      hiddenFieldMetaList.push(fieldMeta)
      return true
    }
    if (checkRowClass(fieldMeta, tmpStandardFieldList.length)) {
      tmpFieldList = [fieldMeta]
      if (checkStandardField(fieldMeta)) {
        tmpStandardFieldList = [fieldMeta]
      }
      if (!ServiceCollectionsHelper.checkNullList(tmpFieldList)) {
        fieldMetaArray.push(tmpFieldList)
        const rowClass = getComRowClass(rowIndex)
        if (rowClass) {
          ServiceCollectionsHelper.mergeArray(meta.controlAreaArray, ['.' + rowClass])
        }
        rowIndex++
      }
    } else {
      if (checkStandardField(fieldMeta)) {
        tmpStandardFieldList.push(fieldMeta)
      }
      tmpFieldList.push(fieldMeta)
    }
    return true
  })

  // update hidden list – direct assignment replaces this.$set(vm, 'meta', hiddenFieldMetaList)
  meta.hiddenFieldMetaList = hiddenFieldMetaList
  return fieldMetaArray
}

/**
 * Generates a unique template-ref id for a child field element.
 * @param fieldMeta - The field metadata descriptor.
 * @returns A string ref id of the form `subField-<type>-<random>`.
 */
function genSubFieldRefId(fieldMeta: FieldMeta): string {
  const fieldType = getElementType(fieldMeta)
  // TODO: replace genRamdomPostIndex() when ported
  const randomId = Math.random().toString(36).slice(2, 10)
  return `subField-${fieldType}-${randomId}`
}

/**
 * Returns the CSS row class for a given row index when expandAreaConfig is set.
 * Returns undefined when no expand config is provided.
 * @param rowIndex - Zero-based row index.
 */
function getComRowClass(rowIndex: number): string | undefined {
  if (!props.expandAreaConfig) return undefined
  const localRowIndex = rowIndex * 1
  const diffRow = localRowIndex - props.expandAreaConfig.startRow
  if (diffRow >= 0) {
    return 'area' + diffRow / props.expandAreaConfig.rowLength
  }
  return undefined
}

/**
 * Returns the effective disabled value for a field, preferring the field-level
 * setting over the component-level prop.
 * @param fieldMeta - The field metadata descriptor.
 */
function disabledField(fieldMeta: FieldMeta): unknown {
  return fieldMeta.disabled ?? props.disabled
}

/**
 * Executes a named method on the parent Vue instance via pageMeta.
 * @param functionName - Name of the method to call on pageMeta.parentVue.
 */
function executeVueMethod(functionName: string): unknown {
  // TODO: replace AsyncPage.executeVueMethod when ported
  return AsyncPage.executeVueMethod({
    functionName,
    parentVue: props.pageMeta?.parentVue,
  })
}

/**
 * Returns true when a field should be rendered in the DOM.
 * A field with `hidden` evaluating to true is excluded from rendering.
 * @param fieldMeta - The field metadata descriptor.
 */
function checkRenderField(fieldMeta: FieldMeta): boolean | undefined {
  // TODO: replace AsyncPage.getValueOrFunction / ServiceUtilityHelper.checkEqualsTrue when ported
  const hiddenValue = AsyncPage.getValueOrFunction(fieldMeta.hidden)
  if (ServiceUtilityHelper.checkEqualsTrue(hiddenValue)) {
    return undefined
  }
  return true
}

/**
 * Returns true when a field should be visible (not hidden via CSS/display).
 * Note: the field is still rendered in the DOM even when hidden.
 * @param fieldMeta - The field metadata descriptor.
 */
function checkDisplayField(fieldMeta: FieldMeta): boolean | undefined {
  // TODO: replace AsyncPage.getValueOrFunction / ServiceUtilityHelper.checkEqualsTrue when ported
  const hiddenDisplayValue = AsyncPage.getValueOrFunction(fieldMeta.hiddenDisplay)
  if (ServiceUtilityHelper.checkEqualsTrue(hiddenDisplayValue)) {
    return undefined
  }
  return true
}

/**
 * Handles an updatePrice event emitted by a child field.
 * Looks up unit/item price field instances and triggers a price recalculation.
 * @param _updatePriceEvent - The event payload from the child field.
 */
function updatePriceHandler(_updatePriceEvent: unknown): void {
  // TODO: replace MaterialStockKeepUnitManager.calculatePrice when ported
  // TODO: replace ServiceVueUtility.filterSubRefListRecursive when ported
  // TODO: replace ServiceCollectionsHelper.traverseListInterrupt when ported
  console.warn('[AsyncField] updatePriceHandler – MaterialStockKeepUnitManager not yet ported')
}

/**
 * Resolves the element type tag for a given field meta.
 * Falls back to 'input-ele' when no fieldType is specified.
 * @param fieldMeta - The field metadata descriptor.
 * @returns The element type string (e.g. 'select2-ele', 'type-ahead-ele').
 */
function getElementType(fieldMeta: FieldMeta): string {
  // TODO: replace AbsInput.FIELDTYPE lookup when ported
  const fieldType = fieldMeta[fieldMetaHead.FILED_TYPE] as string | undefined
  if (!fieldType) {
    return ELETYPE.Input
  }
  let fieldElement = ELETYPE.Input
  ServiceUtilityHelper.traverseObjProperties(ELETYPE, ({ key, value }) => {
    if (value === fieldType) {
      fieldElement = ELETYPE[key as keyof typeof ELETYPE]
    }
  })
  return fieldElement
}

/**
 * Determines whether a new row should be started for the given fieldMeta.
 * Returns "row" when a new row is needed, undefined otherwise.
 * @param fieldMeta - The field metadata descriptor.
 * @param index - Current count of standard fields in the current row.
 */
function checkRowClass(fieldMeta: FieldMeta, index: number): string | undefined {
  const newRow = fieldMeta[fieldMetaHead.NEW_ROW]
  if ((newRow && newRow === true) || checkRefControl(fieldMeta) === true) {
    return 'row'
  }
  const colClass = getFieldColClass(fieldMeta)
  // TODO: replace ServiceUtilityHelper.calculateRowSize when ported
  const colSize = ServiceUtilityHelper.calculateRowSize(colClass)
  if ((index * 1) % colSize === 0) {
    return 'row'
  }
  return undefined
}

// ── Static helpers (exported for consumers) ────────────────────────────────────

/**
 * Price-field name constants used when configuring updatePrice matrices.
 */
export const updatePriceField = {
  refMaterialSKUUUID: 'refMaterialSKUUUID',
  amount: 'amount',
  refUnitUUID: 'refUnitUUID',
  itemPrice: 'itemPrice',
  itemPriceDisplay: 'itemPriceDisplay',
  unitPrice: 'unitPrice',
  unitPriceDisplay: 'unitPriceDisplay',
} as const

/**
 * Field-header key constants used when traversing fieldMetaList.
 */
export const fieldHeader = {
  fieldName: 'fieldName',
  fieldKey: 'fieldKey',
  postFieldMeta: 'postFieldMeta',
} as const

/**
 * Filters a flat fieldMetaList for a single entry matching keyValue on keyName.
 * If not found at the root level, searches each entry's postFieldMeta list.
 * @param keyValue - The value to match.
 * @param keyName - The property name to match against.
 * @param fieldMetaList - The list to search.
 */
export function filterFieldMetaList(
  keyValue: unknown,
  keyName: string,
  fieldMetaList: FieldMeta[],
): FieldMeta | undefined {
  // TODO: replace ServiceCollectionsHelper.filterArray when ported
  const fieldMeta = ServiceCollectionsHelper.filterArray(keyValue, keyName, fieldMetaList) as
    | FieldMeta
    | undefined
  if (fieldMeta) return fieldMeta

  let targetFieldMeta: FieldMeta | undefined
  ServiceCollectionsHelper.traverseListInterrupt(fieldMetaList, (rawFieldMeta) => {
    const fm = rawFieldMeta as FieldMeta
    if (!fm[fieldHeader.postFieldMeta]) return true
    const subFieldMeta = ServiceCollectionsHelper.filterArray(
      keyValue,
      keyName,
      fm[fieldHeader.postFieldMeta] as FieldMeta[],
    ) as FieldMeta | undefined
    if (subFieldMeta) {
      targetFieldMeta = subFieldMeta
      return true
    }
  })
  return targetFieldMeta
}

/**
 * Merges two field-meta lists using fieldName as the deduplication key.
 * When two entries share the same fieldName their properties are deep-merged;
 * postFieldMeta sub-lists are also merged recursively.
 * @param defFieldMetaList - Base / default field meta list (mutated in place).
 * @param configFieldMetaList - Override / configuration field meta list.
 * @returns The mutated defFieldMetaList with config overrides applied.
 */
export function mergeFieldConfigure(
  defFieldMetaList: FieldMeta[],
  configFieldMetaList: FieldMeta[],
): FieldMeta[] {
  // TODO: replace ServiceCollectionsHelper.mergeList / ServiceUtilityHelper.extendObject when ported
  for (const configMeta of configFieldMetaList) {
    const idx = defFieldMetaList.findIndex((d) => d.fieldName === configMeta.fieldName)
    if (idx === -1) {
      defFieldMetaList.push(configMeta)
    } else {
      const base = defFieldMetaList[idx]
      let postFieldMeta: FieldMeta[] = []
      if (base.postFieldMeta && configMeta.postFieldMeta) {
        postFieldMeta = mergeFieldConfigure(
          [...(base.postFieldMeta ?? [])],
          configMeta.postFieldMeta,
        )
      }
      defFieldMetaList[idx] = Object.assign({}, base, configMeta)
      if (postFieldMeta.length) defFieldMetaList[idx].postFieldMeta = postFieldMeta
    }
  }
  return defFieldMetaList
}

// ── Expose public API ──────────────────────────────────────────────────────────

defineExpose({
  postUpdate,
  loadMetaData,
  clearValue,
  checkValidateSave,
  checkValidateSubmit,
  filterFieldMetaList,
  mergeFieldConfigure,
  updatePriceField,
  fieldHeader,
})
</script>

<template>
  <div :class="comUnionClass">
    <!-- Hidden fields: rendered but not displayed -->
    <div
      v-for="(fieldMeta, i) in meta.hiddenFieldMetaList"
      :key="`hidden-${i}`"
      v-show="false"
    >
      <!--
        TODO: replace <component :is="..."> with concrete SFC imports once
        AbsInputEle and friends are ported to Vue 3.
      -->
      <component
        :is="getElementType(fieldMeta)"
        @updatePrice="updatePriceHandler"
        :ref="genSubFieldRefId(fieldMeta)"
        :field-meta="fieldMeta"
        :page-meta="pageMeta"
        :parent-content="parentContent"
        :value-high="comValueHigh"
        :popup-configure="fieldMeta.popupConfigure"
      />
    </div>

    <!-- Rendered field rows -->
    <div
      v-for="(fieldMetaRow, i) in computedFieldMetaArray"
      :key="`row-${i}`"
      class="row"
      :class="getComRowClass(i)"
    >
      <span v-for="(fieldMeta, index) in fieldMetaRow" :key="`field-${index}`">
        <!-- Standard field -->
        <span v-if="checkStandardField(fieldMeta)">
          <component
            :is="getElementType(fieldMeta)"
            v-if="checkRenderField(fieldMeta)"
            v-show="checkDisplayField(fieldMeta)"
            @updatePrice="updatePriceHandler"
            :ref="genSubFieldRefId(fieldMeta)"
            :label-value="getFieldLabelValue(fieldMeta)"
            :rowNumber="fieldMeta.rowNumber"
            :label-class="getFieldLabelClass(fieldMeta)"
            :col-class="getFieldColClass(fieldMeta)"
            :input-class="getFieldInputClass(fieldMeta)"
            :label-object="labelObject"
            :disabled="disabledField(fieldMeta)"
            :field-meta="fieldMeta"
            :page-meta="pageMeta"
            :parent-content="parentContent"
            :value-high="comValueHigh"
            :popup-configure="fieldMeta.popupConfigure"
          />
        </span>

        <!-- Ref-control field -->
        <!-- TODO: replace with <ref-control> SFC import once ported -->
        <span v-if="checkRefControl(fieldMeta)" v-show="checkDisplayField(fieldMeta)">
          <component
            is="ref-control"
            :label-object="labelObject"
            :ref="genSubFieldRefId(fieldMeta)"
            :control-id="(fieldMeta.refControl as { id: string })?.id"
            :parent-content="parentContent"
            :paras="(fieldMeta.refControl as { paras?: unknown })?.paras"
            :label-class="getFieldLabelClass(fieldMeta)"
            :page-meta="pageMeta"
            :input-class="getFieldInputClass(fieldMeta)"
            :field-meta-list="fieldMetaRow"
            :parent-map-meta="parentMapMeta"
            v-bind="$attrs"
          />
        </span>
      </span>
    </div>

    <!-- Expand/collapse button pair -->
    <!-- TODO: replace with <expand-button-pair> SFC import once ported -->
    <component
      v-if="checkExpandAreaConfig()"
      is="expand-button-pair"
      :control-area-array="meta.controlAreaArray"
    />
  </div>
</template>

<style scoped>
</style>
