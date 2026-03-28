<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'

/**
 * Input Field Union: InputFieldUnion
 * Converted from Vue 2 Options API (Vue.extend) to Vue 3
 * Composition API (<script setup lang="ts">).
 *
 * InputFieldUnion is a smart wrapper that dynamically renders the correct
 * field component (input-field, select2-field, type-ahead-field, etc.) based
 * on `fieldMeta.fieldType`.  It also exposes a unified public API (clearValue,
 * postUpdate, loadMetaData, checkValidateSave, checkValidateSubmit) that
 * delegates to the inner field via a template ref.
 *
 * Legacy service globals are stubbed with TODO comments until the
 * corresponding utilities are ported to this project.
 */

// ── Types ────────────────────────────────────────────────────────────────────

export interface FieldMeta {
  fieldName?: string
  fieldKey?: string
  fieldLabel?: string
  fieldType?: string
  required?: string | boolean
  requiredSubmit?: string | boolean
  settings?: Record<string, unknown>
  fieldValue?: unknown
  highFieldName?: string
  lowFieldName?: string
  postFieldMeta?: FieldMeta[]
}

export interface PageMeta {
  parentVue?: unknown
  serviceManager?: unknown
}

/** Public API exposed by every inner field component (AbsInput derivatives). */
export interface InnerFieldRef {
  clearValue?: (oSettings?: unknown) => void
  postUpdate?: (oSettings?: unknown) => void
  loadMetaData?: (oSettings?: unknown) => void
  checkValidateSave?: (oSettings?: unknown) => unknown
  checkValidateSubmit?: (oSettings?: unknown) => unknown
  getCoreInputField?: () => unknown
}

// ── Stub: FIELD_TYPE constants — remove when ported ──────────────────────────
// TODO: replace with AbsInput.FIELDTYPE when ported
const FIELDTYPE = {
  Input: 'input-field',
  Select2: 'select2-field',
  TextArea: 'text-area-field',
  TypeAhead: 'type-ahead-field',
  ModalSelect2: 'modal-select2-field',
  MultipleValue: 'multiple-value-field',
  MessageTitle: 'message-title-field',
}

// TODO: replace with AsyncSection.fieldMetaHead.FILED_TYPE when ported
const FIELD_META_HEAD_FILED_TYPE = 'fieldType'

// ── Props & emits ─────────────────────────────────────────────────────────────

const props = defineProps<{
  parentContent?: object | unknown[]
  disabled?: object | ((...args: unknown[]) => boolean) | string | boolean
  pageMeta?: PageMeta
  fieldMeta?: FieldMeta
  /** Additional CSS class applied to the inner field element. */
  inputClass?: string
  requiredSubmit?: string | boolean
  /** If set, this union represents the LOW end of a range field. */
  lowFieldName?: string
  /** If set, this union represents the HIGH end of a range field. */
  highFieldName?: string
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: unknown): void
  (e: 'input', value: unknown): void
}>()

// ── Internal state ────────────────────────────────────────────────────────────

const coreUUID = ref('')

// ── Template ref ──────────────────────────────────────────────────────────────

/** Ref to the dynamically resolved inner field component. */
const subFieldRef = ref<InnerFieldRef | null>(null)

// ── Lifecycle (created) ───────────────────────────────────────────────────────

initCoreUUID()

// NOTE: initSubComponents() in the original registered Vue 2 global components.
// In Vue 3 SFC, child components are imported and registered automatically.
// TODO: import AbsInputVue, InputFieldVue, Select2FieldVue, TypeAheadFieldVue,
//       TextAreaFieldVue, MultipleValueFieldVue, ModalSelect2FieldVue as needed.

// ── Computed ──────────────────────────────────────────────────────────────────

/**
 * Reads the current field value from `parentContent` using the resolved field
 * name, falling back to `fieldMeta.fieldValue` when explicitly configured.
 * When set, delegates to `setFieldValueWrapper`.
 */
const comFieldValue = computed({
  get: (): unknown => {
    if (props.fieldMeta?.settings?.valueCallback) {
      // TODO: replace with fieldMeta.settings.valueCallback() when ported
      return (props.fieldMeta.settings.valueCallback as () => unknown)()
    }
    return fetchFieldValueWrapper()
  },
  set: (newValue: unknown) => {
    setFieldValueWrapper({ newValue, blockEvent: true })
  },
})

/** Stable ref-id string for the dynamic sub-field component. */
const comSubFieldRefId = computed(() => genSubFieldRefId())

// ── Methods ───────────────────────────────────────────────────────────────────

/** Generates and stores a random UUID used to create unique ref ids. */
function initCoreUUID() {
  // TODO: replace with genRamdomPostIndex() when ported
  coreUUID.value = Math.random().toString(36).slice(2, 10)
}

/** Returns the full FieldMeta configuration for this field. */
function getFieldMeta(): FieldMeta | undefined {
  return props.fieldMeta
}

/**
 * Resolves the correct field name for this union, honouring
 * `highFieldName` / `lowFieldName` range overrides.
 * @param fieldMeta - The field meta to resolve the name from.
 */
function fetchFieldName(fieldMeta?: FieldMeta): string | undefined {
  if (checkHighFlag()) return props.highFieldName
  if (checkLowFlag()) return props.lowFieldName
  return fieldMeta?.fieldName ?? fieldMeta?.fieldKey
}

/**
 * Reads the field value from `parentContent` by following the resolved field
 * name path.
 */
function fetchFieldValueWrapper(): unknown {
  const fieldMeta = props.fieldMeta
  if (fieldMeta?.fieldValue !== undefined) return fieldMeta.fieldValue
  const fieldName = fieldMeta ? (fieldMeta.fieldName ?? fieldMeta.fieldKey) : undefined
  if (!fieldName || !props.parentContent) return undefined
  // TODO: replace with ServiceUtilityHelper.fetchObjValueByPath when ported
  return (props.parentContent as Record<string, unknown>)[fieldName]
}

/**
 * Writes a new value to `parentContent` and optionally emits an input event.
 * @param oSettings.newValue - The value to write.
 * @param oSettings.fieldName - Override field name; defaults to resolved name.
 * @param oSettings.fieldMeta - Override field meta.
 * @param oSettings.parentContent - Override parent content object.
 * @param oSettings.blockEvent - When `true`, suppresses the `input` emit.
 */
function setFieldValueWrapper(oSettings: {
  newValue: unknown
  fieldName?: string
  fieldMeta?: FieldMeta
  parentContent?: object | unknown[]
  blockEvent?: boolean
}) {
  const { newValue, blockEvent } = oSettings
  const fieldMeta = oSettings.fieldMeta ?? props.fieldMeta
  const parentContent = (oSettings.parentContent ?? props.parentContent) as Record<string, unknown> | undefined
  const fieldName = oSettings.fieldName ?? fetchFieldName(fieldMeta)

  if (fieldName && parentContent) {
    // TODO: replace with ServiceUtilityHelper.setFieldValueWrapper when ported
    parentContent[fieldName] = newValue
  }

  if (!blockEvent) {
    emit('update:modelValue', newValue)
    emit('input', newValue)
  }
}

/**
 * Clears the field value via the inner field's `clearValue` API.
 * @param oSettings - Passed through to the inner field.
 */
function clearValue(oSettings?: unknown) {
  // TODO: replace with ServiceVueUtility.batchExecuteSubRefMethod when ported
  subFieldRef.value?.clearValue?.(oSettings)
}

/**
 * Triggers a post-update refresh on the inner field.
 * @param oSettings - Passed through to the inner field.
 */
function postUpdate(oSettings?: unknown) {
  // TODO: replace with ServiceVueUtility.batchExecuteSubRefMethod when ported
  // TODO: AsyncPage.METHOD.POST_UPDATE when ported
  subFieldRef.value?.postUpdate?.(oSettings)
}

/**
 * Triggers a metadata reload on the inner field.
 * @param oSettings - Passed through to the inner field.
 */
function loadMetaData(oSettings?: unknown) {
  // TODO: replace with ServiceVueUtility.batchExecuteSubRefMethod when ported
  // TODO: AsyncPage.METHOD.LOAD_META_DATA when ported
  subFieldRef.value?.loadMetaData?.(oSettings)
}

/**
 * Runs pre-save validation on the inner field.
 * @param oSettings - Passed through to the inner field.
 * @returns Validation result from the inner field.
 */
function checkValidateSave(oSettings?: unknown): unknown {
  // TODO: replace with ServiceVueUtility.batchExecuteSubRefMethod when ported
  return subFieldRef.value?.checkValidateSave?.(oSettings)
}

/**
 * Runs pre-submit validation on the inner field.
 * @param oSettings - Passed through to the inner field.
 * @returns Validation result from the inner field.
 */
function checkValidateSubmit(oSettings?: unknown): unknown {
  // TODO: replace with ServiceVueUtility.batchExecuteSubRefMethod when ported
  return subFieldRef.value?.checkValidateSubmit?.(oSettings)
}

/**
 * Resolves the `fieldType` string from the fieldMeta, falling back to
 * the default `input-field` type.
 * @param fieldMeta - The field meta to inspect.
 */
function getFieldType(fieldMeta?: FieldMeta): string {
  // TODO: replace FIELD_META_HEAD_FILED_TYPE with AsyncSection.fieldMetaHead.FILED_TYPE when ported
  const fieldType = fieldMeta?.[FIELD_META_HEAD_FILED_TYPE as keyof FieldMeta] as string | undefined
  if (!fieldType) return FIELDTYPE.Input
  return fieldType
}

/** Returns `true` when this union represents the LOW end of a range field. */
function checkLowFlag(): boolean {
  return !!props.lowFieldName
}

/** Returns `true` when this union represents the HIGH end of a range field. */
function checkHighFlag(): boolean {
  return !!props.highFieldName
}

/**
 * Generates a unique ref id string for the inner sub-field component.
 * Incorporates HIGH / LOW prefixes when applicable.
 */
function genSubFieldRefId(): string {
  const fieldType = getFieldType(props.fieldMeta)
  let prefix = 'sub-'
  if (checkHighFlag()) prefix += 'high-'
  if (checkLowFlag()) prefix += 'low-'
  // TODO: replace with genRamdomPostIndex() when ported
  return `${prefix}${fieldType}-${Math.random().toString(36).slice(2, 10)}`
}

/**
 * Returns the core inner field component instance (e.g. the Select2 element)
 * held by the sub-field ref.
 */
function getCoreInputField(): unknown {
  return subFieldRef.value?.getCoreInputField?.()
}

// ── Expose public API to parent via template refs ─────────────────────────────

defineExpose({
  getFieldMeta,
  clearValue,
  postUpdate,
  loadMetaData,
  checkValidateSave,
  checkValidateSubmit,
  getCoreInputField,
  fetchFieldName,
  getFieldType,
  setFieldValueWrapper,
})
</script>

<template>
  <!--
    The original component used Vue 2's dynamic :is on <abs-input>.
    In Vue 3 we use <component :is="..."> for the same behaviour.

    TODO: import and wire up the concrete field SFCs (InputField, Select2Field,
          TypeAheadField, TextAreaField, MultipleValueField, ModalSelect2Field)
          once they are available as local imports, then replace the string
          component name with the imported component reference.

    NOTE: v-on="$listeners" is Vue 2 only.  In Vue 3 fallthrough attributes
          handle most listener forwarding automatically.  Explicit events that
          the inner component should forward (e.g. updatePrice) should be added
          to defineEmits and bound individually.
  -->
  <component
    :is="getFieldType(fieldMeta)"
    :disabled="disabled"
    :required="fieldMeta?.required"
    :parent-content="parentContent"
    :page-meta="pageMeta"
    :field-meta="fieldMeta"
    :settings="fieldMeta?.settings"
    :required-submit="fieldMeta?.requiredSubmit"
    v-model="comFieldValue"
    :ref="comSubFieldRefId"
    @vue:mounted="(instance: InnerFieldRef) => { (subFieldRef as unknown as Record<string, unknown>)[comSubFieldRefId] = instance }"
  />
</template>

<style scoped>
</style>
