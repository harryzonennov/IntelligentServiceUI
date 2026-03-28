<script setup lang="ts">
import { computed } from 'vue'
import { ServiceUtilityHelper } from '@/utils/ServiceUtilityHelper.ts'
import { ServiceCollectionsHelper } from '@/utils/ServiceCollectionsHelper.ts'
import { AsyncPageStatic as AsyncPage } from '@/components/common/page/AsyncPage.vue'

/**
 * AsyncForeField – renders the subset of field-meta entries that are marked as
 * "fore-fields" (i.e. `fieldMeta.foreField === true`).  These are displayed
 * before the main fields area inside a portlet-body.
 *
 * In Vue 2 this component used `mixins: [AsyncField]` to inherit all of
 * AsyncField's props and methods.  In Vue 3 composition-API there is no mixin
 * mechanism; instead we import and re-use the exported helpers directly from
 * AsyncField.vue and re-declare the full prop surface here.
 *
 * Converted from Vue 2 Options API (Vue.extend) to Vue 3 Composition API
 * (<script setup lang="ts">).
 *
 * Legacy service globals are stubbed with TODO comments until the
 * corresponding utilities are ported to this project.
 */

// ── Import shared helpers from AsyncField ─────────────────────────────────────
// NOTE: We cannot "mixin" AsyncField in Vue 3.  The logic that was inherited
// is inlined / re-used here via direct imports.
import type { FieldMeta, PageMeta, ExpandAreaConfig } from './AsyncField.vue'
import { fieldMetaHead } from '@/components/common/page/AsyncSection.vue'

// ── TODO stubs ────────────────────────────────────────────────────────────────
// TODO: replace with real implementations when each helper is ported.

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

// ── Props ─────────────────────────────────────────────────────────────────────
// Full prop surface inherited from AsyncField mixin, re-declared explicitly.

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

// ── Computed ──────────────────────────────────────────────────────────────────

/**
 * Returns the computed high-value accessor (stub – path logic requires review).
 * TODO: review path logic; original code had a likely bug on highFieldName path.
 */
const comValueHigh = computed(() => undefined)

/**
 * Filters the fieldMetaList down to only fore-field entries and returns them
 * as a flat array suitable for the template.
 */
const computedForeFieldMetaList = computed<FieldMeta[]>(() =>
  filterForeFieldMetaList(props.fieldMetaList as FieldMeta[]),
)

// ── Methods ───────────────────────────────────────────────────────────────────

/**
 * Wraps the static filterForeFieldsList helper for use within the component.
 * @param fieldMetaList - Raw flat list of field meta descriptors.
 * @returns Array containing only fore-field entries.
 */
function filterForeFieldMetaList(fieldMetaList: FieldMeta[]): FieldMeta[] {
  return filterForeFieldsList(fieldMetaList)
}

/**
 * Returns true when there is at least one fore-field in the current list.
 * Used as a v-if guard on the wrapper element.
 */
function displayForeFieldList(): boolean {
  const foreFieldList = filterForeFieldMetaList(props.fieldMetaList as FieldMeta[])
  return ServiceCollectionsHelper.checkNullList(foreFieldList) === false
}

/**
 * Returns true when the given fieldMeta represents a fore-field entry.
 * Delegates to the static helper exported below.
 * @param fieldMeta - The field metadata descriptor.
 */
function checkForeField(fieldMeta: FieldMeta): boolean {
  return checkForeFieldStatic(fieldMeta)
}

/**
 * Returns true when a field should be rendered in the DOM.
 * A field with `hidden` evaluating to true is excluded from rendering.
 * @param fieldMeta - The field metadata descriptor.
 */
function checkRenderField(fieldMeta: FieldMeta): boolean | undefined {
  // TODO: replace AsyncPage.getValueOrFunction / ServiceUtilityHelper.checkEqualsTrue when ported
  const hiddenValue = AsyncPage.getValueOrFunction(fieldMeta.hidden)
  if (ServiceUtilityHelper.checkEqualsTrue(hiddenValue)) return undefined
  return true
}

/**
 * Returns true when a field should be visible (not hidden via CSS/display).
 * Note: the field is still rendered in the DOM even when not visible.
 * @param fieldMeta - The field metadata descriptor.
 */
function checkDisplayField(fieldMeta: FieldMeta): boolean | undefined {
  // TODO: replace AsyncPage.getValueOrFunction / ServiceUtilityHelper.checkEqualsTrue when ported
  const hiddenDisplayValue = AsyncPage.getValueOrFunction(fieldMeta.hiddenDisplay)
  if (ServiceUtilityHelper.checkEqualsTrue(hiddenDisplayValue)) return undefined
  return true
}

/**
 * Resolves the element type tag for a given field meta.
 * Falls back to 'input-ele' when no fieldType is specified.
 * @param fieldMeta - The field metadata descriptor.
 */
function getElementType(fieldMeta: FieldMeta): string {
  // TODO: replace AbsInput.FIELDTYPE lookup when ported
  const fieldType = fieldMeta[fieldMetaHead.FILED_TYPE] as string | undefined
  if (!fieldType) return ELETYPE.Input
  return (ELETYPE as Record<string, string>)[fieldType] ?? ELETYPE.Input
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
 * Resolves the human-readable label for a field.
 * Falls back to fieldMeta.fieldLabel after attempting label-object lookup.
 * @param fieldMeta - The field metadata descriptor.
 */
function getFieldLabelValue(fieldMeta: FieldMeta): string | undefined {
  // TODO: replace ServiceUtilityHelper.getDefLabelFieldMeta when ported
  ServiceUtilityHelper.getDefLabelFieldMeta({ labelObject: props.labelObject, fieldMeta })
  return fieldMeta.fieldLabel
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
 * Returns the effective disabled value for a field, preferring the field-level
 * setting over the component-level prop.
 * @param fieldMeta - The field metadata descriptor.
 */
function disabledField(fieldMeta: FieldMeta): unknown {
  return fieldMeta.disabled ?? props.disabled
}

// ── Static helpers (exported for consumers) ────────────────────────────────────

/**
 * Filters a flat fieldMetaList down to only fore-field entries.
 * A fore-field is any entry whose `foreField` property is truthy.
 * @param fieldMetaList - Raw flat list of field meta descriptors.
 * @returns Array of fore-field entries only.
 */
export function filterForeFieldsList(fieldMetaList: FieldMeta[]): FieldMeta[] {
  const foreFieldMetaList: FieldMeta[] = []
  // TODO: replace ServiceCollectionsHelper.traverseListInterrupt when ported
  ServiceCollectionsHelper.traverseListInterrupt(fieldMetaList ?? [], (rawFieldMeta) => {
    const fieldMeta = rawFieldMeta as FieldMeta
    if (checkForeFieldStatic(fieldMeta)) {
      foreFieldMetaList.push(fieldMeta)
    }
    return true
  })
  return foreFieldMetaList
}

/**
 * Returns true when the given fieldMeta is a fore-field entry.
 * The check relies on fieldMetaHead.FOREFIELD_NAME ('foreField').
 * @param fieldMeta - The field metadata descriptor.
 */
export function checkForeFieldStatic(fieldMeta: FieldMeta): boolean {
  return !!(fieldMeta && fieldMeta[fieldMetaHead.FOREFIELD_NAME])
}

// ── Expose public API ──────────────────────────────────────────────────────────

defineExpose({
  filterForeFieldMetaList,
  displayForeFieldList,
  checkForeField,
  filterForeFieldsList,
  checkForeFieldStatic,
})
</script>

<template>
  <div v-if="displayForeFieldList()" class="async-fore-field">
    <div
      v-for="(fieldMeta, index) in computedForeFieldMetaList"
      :key="`fore-${index}`"
    >
      <!-- Fore fields: rendered and optionally displayed -->
      <span v-if="checkForeField(fieldMeta)">
        <!--
          TODO: replace <component :is="..."> with concrete SFC import once
          AbsInputEle is ported to Vue 3.
        -->
        <component
          :is="getElementType(fieldMeta)"
          v-if="checkRenderField(fieldMeta)"
          v-show="checkDisplayField(fieldMeta)"
          :ref="genSubFieldRefId(fieldMeta)"
          :label-value="getFieldLabelValue(fieldMeta)"
          :rowNumber="fieldMeta.rowNumber"
          :label-class="getFieldLabelClass(fieldMeta)"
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
    </div>
  </div>
</template>

<style scoped>
</style>
