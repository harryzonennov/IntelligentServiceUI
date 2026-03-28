<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { AsyncPageStatic as AsyncPage } from '@/components/common/page/AsyncPage.vue'

/**
 * Abstract Basic Field Element: AbsInputEle
 * Converted from Vue 2 Options API (Vue.extend) to Vue 3
 * Composition API (<script setup lang="ts">).
 *
 * AbsInputEle is the full form-row wrapper that combines a `<label-ele>` with
 * one or more `<input-field-union>` widgets.  It handles:
 *   - Single-field rows
 *   - Range (low–high) rows
 *   - Multi-value post-field rows
 *   - Left-icon resolution (price config and explicit icon)
 *
 * Sub-classes (Select2Ele, TypeAheadEle, etc.) can override computed
 * properties such as `comLeftIcon` and `computedColClass`.
 *
 * Legacy service globals are stubbed with TODO comments until the
 * corresponding utilities are ported to this project.
 */

// ── Types ────────────────────────────────────────────────────────────────────

export interface FieldMeta {
  fieldName?: string
  fieldKey?: string
  fieldLabel?: string
  fieldKeyValue?: unknown
  fieldType?: string
  required?: string | boolean
  requiredSubmit?: string | boolean
  settings?: Record<string, unknown> & { valueCallback?: () => unknown }
  fieldValue?: unknown
  highFieldName?: string
  lowFieldName?: string
  postFieldMeta?: FieldMeta[]
  helpKey?: string
  leftIcon?: string
  priceConfig?: unknown
  popupConfigure?: PopupConfigure
}

export interface PageMeta {
  parentVue?: unknown
  serviceManager?: unknown
}

export interface PopupConfigure {
  postAction?: string
  postActionMethod?: () => void
  documentType?: string
  documentTypePath?: string
  popupTitle?: string
  popupTitlePath?: string
  headerTitle?: string
  headerTitlePath?: string
  targetUid?: string | number | unknown[]
  targetUidPath?: string
  popupLabelClass?: string
  documentFunction?: unknown
  [key: string]: unknown
}

/** Public API shared by InputFieldUnion and AbsInput derivative refs. */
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
  /** Label object containing display metadata (e.g. multiValueSearchComment). */
  labelObject?: Record<string, unknown>
  parentContent?: object | unknown[]
  /** Explicit label text; overrides `fieldMeta.fieldLabel` when provided. */
  labelValue?: string
  disabled?: object | ((...args: unknown[]) => boolean) | string | boolean
  pageMeta?: PageMeta
  fieldMeta?: FieldMeta
  /** Value for the HIGH end of a range field. */
  valueHigh?: string | number | object
  /** Bootstrap column class applied to the whole row. */
  colClass?: string
  /** Bootstrap column class applied to the label. */
  labelClass?: string
  /** Bootstrap column class applied to the input group. */
  inputClass?: string
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: unknown): void
  (e: 'input', value: unknown): void
}>()

// ── Internal state ────────────────────────────────────────────────────────────

const coreUUID = ref('')

// ── Template refs ─────────────────────────────────────────────────────────────

/** Ref to the primary (or low-range) InputFieldUnion instance. */
const primaryFieldRef = ref<InnerFieldRef | null>(null)

/** Ref to the high-range InputFieldUnion instance (range fields only). */
const highFieldRef = ref<InnerFieldRef | null>(null)

// ── Lifecycle (created) ───────────────────────────────────────────────────────

initCoreUUID()

// NOTE: initSubComponents() registered Vue 2 global components for label-ele
//       and input-field-union — not needed in Vue 3 SFC.
// TODO: import LabelEle and InputFieldUnion SFCs when available.

// ── Computed ──────────────────────────────────────────────────────────────────

/**
 * Reads the field value from `parentContent` by path, falling back to
 * `fieldMeta.fieldValue` when configured, or calling `valueCallback` when set.
 * Writes back through `setFieldValueWrapper`.
 */
const comFieldValue = computed({
  get: (): unknown => {
    if (props.fieldMeta?.settings?.valueCallback) {
      return props.fieldMeta.settings.valueCallback()
    }
    return fetchFieldValueWrapper()
  },
  set: (newValue: unknown) => {
    setFieldValueWrapper({ newValue })
  },
})

/**
 * Resolves the left icon class for the label.
 * Prefers `fieldMeta.leftIcon`, then falls back to price-config icon logic.
 */
const comLeftIcon = computed((): string | undefined => {
  if (props.fieldMeta?.leftIcon) return props.fieldMeta.leftIcon
  // TODO: replace with ServicePriceUtility.calculatePriceLeftIcon when ported
  return undefined
})

/**
 * Resolves the key value for the field from `parentContent`.
 * Uses `fieldMeta.fieldKeyValue` when set, otherwise fetches by path.
 */
const comFieldKeyValue = computed((): unknown => {
  if (props.fieldMeta?.fieldKeyValue !== undefined) return props.fieldMeta.fieldKeyValue
  const fieldKey = props.fieldMeta?.fieldKey ?? props.fieldMeta?.fieldName
  if (!fieldKey || !props.parentContent) return undefined
  // TODO: replace with ServiceUtilityHelper.fetchObjValueByPath when ported
  return (props.parentContent as Record<string, unknown>)[fieldKey]
})

/** Resolves the Bootstrap column class for the row container. Defaults to `col-md-4`. */
const computedColClass = computed((): string =>
  props.colClass ? props.colClass : 'col-md-4 '
)

/** Resolves the Bootstrap column class for the label. Defaults to `col-md-4 control-label`. */
const computedLabelClass = computed((): string =>
  props.labelClass ? props.labelClass : 'col-md-4 control-label'
)

/**
 * Resolves the Bootstrap column class for the input group.
 * Adjusts automatically for range fields and post-field arrays.
 */
const computedInputClass = computed((): string => {
  let defInputClass = 'col-md-7'
  if (checkHighValue()) defInputClass = 'col-md-8'

  const postFieldMeta = props.fieldMeta?.postFieldMeta
  const hasPostFields = postFieldMeta && postFieldMeta.length > 0
  if (hasPostFields) defInputClass = 'col-md-8'

  const singleInputClass = props.inputClass ? props.inputClass : defInputClass
  if (!hasPostFields) return singleInputClass

  // Distribute column width across multiple sub-fields
  // TODO: replace with ServiceUtilityHelper.parseColSize / updateColSize when ported
  const fieldSize = (postFieldMeta?.length ?? 0) + 1
  const currentColMatch = defInputClass.match(/col-md-(\d+)/)
  const currentColSize = currentColMatch ? parseInt(currentColMatch[1]) : 7
  const newColSize = Math.floor(currentColSize / fieldSize)
  return singleInputClass.replace(/col-md-\d+/, `col-md-${newColSize}`)
})

/** Stable ref id for the primary InputFieldUnion. */
const comRefInputFieldUnion = computed(() => `input-field-${coreUUID.value}`)

/** Stable ref id for the high-range InputFieldUnion. */
const comRefInputFieldUnionHigh = computed(() => `input-field-high-${coreUUID.value}`)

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
 * Resolves the correct field name, respecting high/low range overrides.
 * @param fieldMeta - The field meta to resolve the name from.
 */
function fetchFieldName(fieldMeta?: FieldMeta): string | undefined {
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
 * Writes a new value to `parentContent` and emits an input event.
 * @param oSettings.newValue - The value to write.
 * @param oSettings.fieldName - Override field name.
 * @param oSettings.fieldMeta - Override field meta.
 * @param oSettings.parentContent - Override parent content.
 */
function setFieldValueWrapper(oSettings: {
  newValue: unknown
  fieldName?: string
  fieldMeta?: FieldMeta
  parentContent?: object | unknown[]
}) {
  const { newValue } = oSettings
  const fieldMeta = oSettings.fieldMeta ?? props.fieldMeta
  const parentContent = (oSettings.parentContent ?? props.parentContent) as Record<string, unknown> | undefined
  const fieldName = oSettings.fieldName ?? fetchFieldName(fieldMeta)

  if (fieldName && parentContent) {
    // TODO: replace with ServiceUtilityHelper.setFieldValueWrapper when ported
    parentContent[fieldName] = newValue
  }
  emit('update:modelValue', newValue)
  emit('input', newValue)
}

/**
 * Clears the field value by delegating to the inner field ref.
 * @param oSettings - Passed through to the inner field.
 */
function clearValue(oSettings?: unknown) {
  // TODO: replace with ServiceVueUtility.batchExecuteSubRefMethod when ported
  // TODO: AsyncPage.METHOD.CLEAR_VALUE when ported
  primaryFieldRef.value?.clearValue?.(oSettings)
  highFieldRef.value?.clearValue?.(oSettings)
}

/**
 * Triggers a post-update refresh on the inner field ref.
 * @param oSettings - Passed through to the inner field.
 */
function postUpdate(oSettings?: unknown) {
  // TODO: replace with ServiceVueUtility.batchExecuteSubRefMethod when ported
  // TODO: AsyncPage.METHOD.POST_UPDATE when ported
  primaryFieldRef.value?.postUpdate?.(oSettings)
  highFieldRef.value?.postUpdate?.(oSettings)
}

/**
 * Triggers a metadata reload on the inner field ref.
 * @param oSettings - Passed through to the inner field.
 */
function loadMetaData(oSettings?: unknown) {
  // TODO: replace with ServiceVueUtility.batchExecuteSubRefMethod when ported
  // TODO: AsyncPage.METHOD.LOAD_META_DATA when ported
  primaryFieldRef.value?.loadMetaData?.(oSettings)
  highFieldRef.value?.loadMetaData?.(oSettings)
}

/**
 * Runs pre-save validation on the inner field ref.
 * @param oSettings - Passed through to the inner field.
 */
function checkValidateSave(oSettings?: unknown): unknown {
  // TODO: replace with ServiceVueUtility.batchExecuteSubRefMethod when ported
  return primaryFieldRef.value?.checkValidateSave?.(oSettings)
}

/**
 * Runs pre-submit validation on the inner field ref.
 * @param oSettings - Passed through to the inner field.
 */
function checkValidateSubmit(oSettings?: unknown): unknown {
  // TODO: replace with ServiceVueUtility.batchExecuteSubRefMethod when ported
  return primaryFieldRef.value?.checkValidateSubmit?.(oSettings)
}

/**
 * Returns `true` when this field has a configured high-range field name.
 * Used to switch between single-field and range-field layouts.
 */
function checkHighValue(): boolean {
  return !!props.fieldMeta?.highFieldName
}

/**
 * Builds a FieldMeta for the high-range sub-field by cloning `fieldMeta`
 * and overwriting `fieldName` with `highFieldName`.
 */
function getHighFieldMeta(): FieldMeta {
  // TODO: replace with ServiceUtilityHelper.cloneObj when ported
  const highFieldMeta: FieldMeta = { ...props.fieldMeta }
  highFieldMeta.fieldName = props.fieldMeta?.highFieldName
  return highFieldMeta
}

/**
 * Builds a FieldMeta for the low-range sub-field by cloning `fieldMeta`
 * and overwriting `fieldName` with `lowFieldName`.
 */
function getLowFieldMeta(): FieldMeta {
  // TODO: replace with ServiceUtilityHelper.cloneObj when ported
  const lowFieldMeta: FieldMeta = { ...props.fieldMeta }
  lowFieldMeta.fieldName = props.fieldMeta?.lowFieldName
  return lowFieldMeta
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

/**
 * Returns the core input field from the primary InputFieldUnion.
 * Used by ModalSelect2Ele to call `selectSelector`.
 */
function getCoreInputField(): unknown {
  return primaryFieldRef.value?.getCoreInputField?.()
}

/**
 * Returns the popup configure for this field, if defined.
 * Used to pass popup metadata to the label component.
 */
function getFieldPopupConfigure(): PopupConfigure | undefined {
  if (props.fieldMeta?.popupConfigure) {
    return props.fieldMeta.popupConfigure
  }
  return undefined
}

/**
 * Returns the stable ref id for a post-field InputFieldUnion at the given
 * index.
 * @param i - Zero-based index into `fieldMeta.postFieldMeta`.
 */
function getRefPostFieldUnion(i: number): string {
  return `post-field-${coreUUID.value}-${i}`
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
  getHighFieldMeta,
  getLowFieldMeta,
  checkHighValue,
  getFieldPopupConfigure,
})
</script>

<template>
  <div :class="computedColClass">
    <form action="#" class="form-horizontal" role="form">
      <div class="form-group">
        <!--
          TODO: Replace string-tag <label-ele> with the imported LabelEle SFC
                once it is available as a local import.
        -->
        <label-ele
          :label-class="computedLabelClass"
          :parent-content="parentContent"
          :label-object="labelObject"
          :left-icon="comLeftIcon"
          :help-key="fieldMeta?.helpKey"
          :target-uid="comFieldKeyValue"
          :required="fieldMeta?.required"
          :label-value="labelValue"
          :popup-configure="getFieldPopupConfigure()"
        />

        <!-- Range (low-high) layout -->
        <div :class="computedInputClass" v-if="checkHighValue()">
          <span class="input-group">
            <!--
              TODO: Replace string-tag <input-field-union> with the imported
                    InputFieldUnion SFC once available as a local import.
            -->
            <input-field-union
              :disabled="disabled"
              :parent-content="parentContent"
              :low-field-name="fieldMeta?.lowFieldName"
              :page-meta="pageMeta"
              :field-meta="getLowFieldMeta()"
              v-model="comFieldValue"
              :ref="comRefInputFieldUnion"
              @vue:mounted="(inst: InnerFieldRef) => { primaryFieldRef = inst }"
            />
            <span class="input-group-addon bg-normal b-0 text-white">到</span>
            <input-field-union
              :disabled="disabled"
              :parent-content="parentContent"
              :high-field-name="fieldMeta?.highFieldName"
              :page-meta="pageMeta"
              :field-meta="getHighFieldMeta()"
              v-model="comFieldValue"
              :ref="comRefInputFieldUnionHigh"
              @vue:mounted="(inst: InnerFieldRef) => { highFieldRef = inst }"
            />
          </span>
        </div>

        <!-- Single / multi-post-field layout -->
        <span v-else>
          <div :class="computedInputClass">
            <input-field-union
              :disabled="disabled"
              :parent-content="parentContent"
              :page-meta="pageMeta"
              :field-meta="fieldMeta"
              v-model="comFieldValue"
              :ref="comRefInputFieldUnion"
              @vue:mounted="(inst: InnerFieldRef) => { primaryFieldRef = inst }"
            />
          </div>
          <!-- Post-field(s) appended after the primary input -->
          <span
            v-for="(pFieldMeta, j) in fieldMeta?.postFieldMeta"
            :key="j"
          >
            <div :class="computedInputClass">
              <input-field-union
                :disabled="disabled"
                :parent-content="parentContent"
                :page-meta="pageMeta"
                :field-meta="pFieldMeta"
                v-model="comFieldValue"
                :ref="getRefPostFieldUnion(j)"
              />
            </div>
          </span>
        </span>
      </div>
    </form>
  </div>
</template>

<style scoped>
</style>
