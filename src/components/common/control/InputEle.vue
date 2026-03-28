<script setup lang="ts">
import { ref, reactive, computed, watch, nextTick } from 'vue'
import { AsyncPageStatic as AsyncPage } from '@/components/common/page/AsyncPage.vue'
import { ServiceUtilityHelper } from '@/utils/ServiceUtilityHelper'
import { ServiceCollectionsHelper } from '@/utils/ServiceCollectionsHelper'
import { ServiceExceptionHelper } from '@/utils/ServiceExceptionHelper'
import { ServiceVueUtility } from '@/utils/ServiceVueUtility'

/**
 * InputEle — Basic Field Element: Input element wrapper.
 * Converted from Vue 2 Options API (var InputEle = Vue.extend({...})) to Vue 3 Composition API.
 *
 * Inherits layout logic from AbsInputEle (mixin in legacy code).
 * Legacy service globals are stubbed with TODO comments until ported.
 */

// ── TODO stubs ────────────────────────────────────────────────────────────────

// TODO: replace with InputFieldUnion when ported
const InputFieldUnion = {
  fetchFieldValueWrapper: (opts: { vm: { fieldMeta: FieldMeta; parentContent: unknown } }): unknown => {
    const { vm } = opts
    const fieldName = vm.fieldMeta.fieldName ?? vm.fieldMeta.fieldKey ?? ''
    return ServiceUtilityHelper.fetchObjValueByPath(vm.parentContent, fieldName)
  },
  setFieldValueWrapper: (opts: { vm: unknown; newValue: unknown; fieldName?: string; blockEvent?: boolean }) => {
    void opts
  },
}
// TODO: replace with genRamdomPostIndex when ported
const genRamdomPostIndex = () => Math.random().toString(36).slice(2, 10)
// TODO: replace with ServicePriceUtility when ported
const ServicePriceUtility = {
  calculatePriceLeftIcon: (_cfg: unknown): string => '',
}
// TODO: replace with AsyncSection when ported
const AsyncSection = {
  fieldMetaHead: { FILED_TYPE: 'fieldType' },
}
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

// ── Types ─────────────────────────────────────────────────────────────────────

export interface FieldMeta {
  fieldName?: string
  fieldKey?: string
  fieldLabel?: string
  fieldType?: string
  leftIcon?: string
  priceConfig?: unknown
  helpKey?: string
  required?: string | boolean
  requiredSubmit?: string | boolean
  highFieldName?: string
  lowFieldName?: string
  postFieldMeta?: FieldMeta[]
  settings?: Record<string, unknown>
  popupConfigure?: PopupConfigure
  fieldValue?: unknown
  fieldKeyValue?: unknown
  rowNumber?: string | number
  collapseAble?: string | boolean
}

export interface PopupConfigure {
  popupLabelClass?: string
  documentType?: string
  documentTypePath?: string
  popupTitle?: string
  popupTitlePath?: string
  headerTitle?: string
  headerTitlePath?: string
  targetUid?: string | number | unknown[]
  targetUidPath?: string
  postAction?: string
  postActionMethod?: () => void
  documentFunction?: unknown
}

export interface PageMeta {
  parentVue?: unknown
  serviceManager?: unknown
  panelButtonUseCase?: number
}

// ── Props & emits ─────────────────────────────────────────────────────────────

const props = defineProps<{
  labelObject?: Record<string, unknown>
  parentContent?: object | unknown[]
  labelValue?: string
  disabled?: object | ((...args: unknown[]) => boolean) | string | boolean
  pageMeta?: PageMeta
  fieldMeta?: FieldMeta
  valueHigh?: string | number | object
  colClass?: string
  labelClass?: string
  inputClass?: string
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: unknown): void
}>()

// ── Internal state ─────────────────────────────────────────────────────────────

const coreUUID = ref(genRamdomPostIndex())

// ── Computed ──────────────────────────────────────────────────────────────────

/** Computed field value — delegates to InputFieldUnion helper. */
const comFieldValue = computed({
  get: (): unknown => {
    if (props.fieldMeta?.settings?.valueCallback) {
      return (props.fieldMeta.settings.valueCallback as () => unknown)()
    }
    return InputFieldUnion.fetchFieldValueWrapper({
      vm: { fieldMeta: props.fieldMeta ?? {}, parentContent: props.parentContent },
    })
  },
  set: (newValue: unknown) => {
    InputFieldUnion.setFieldValueWrapper({ vm: { parentContent: props.parentContent, fieldMeta: props.fieldMeta }, newValue })
    emit('update:modelValue', newValue)
  },
})

/** Left icon — from fieldMeta or price config. */
const comLeftIcon = computed((): string => {
  if (props.fieldMeta?.leftIcon) return props.fieldMeta.leftIcon
  return ServicePriceUtility.calculatePriceLeftIcon(props.fieldMeta?.priceConfig)
})

/** Key value for the field (used for select/label population). */
const comFieldKeyValue = computed((): unknown => {
  if (props.fieldMeta?.fieldKeyValue) return props.fieldMeta.fieldKeyValue
  const fieldKey = props.fieldMeta?.fieldKey ?? props.fieldMeta?.fieldName ?? ''
  return ServiceUtilityHelper.fetchObjValueByPath(props.parentContent, fieldKey)
})

/** Column wrapper class. */
const computedColClass = computed((): string =>
  props.colClass ? props.colClass : 'col-md-4 ',
)

/** Label class. */
const computedLabelClass = computed((): string =>
  props.labelClass ? props.labelClass : 'col-md-4 control-label',
)

/** Input column class, adjusted for high-value or post-field layouts. */
const computedInputClass = computed((): string => {
  let defInputClass = 'col-md-7'
  if (checkHighValue()) defInputClass = 'col-md-8'
  if (!ServiceCollectionsHelper.checkNullList(props.fieldMeta?.postFieldMeta)) defInputClass = 'col-md-8'
  const singleInputClass = props.inputClass ? props.inputClass : defInputClass
  if (ServiceCollectionsHelper.checkNullList(props.fieldMeta?.postFieldMeta)) {
    return singleInputClass
  }
  const fieldSize = (props.fieldMeta?.postFieldMeta?.length ?? 0) + 1
  const newColSize = ServiceUtilityHelper.parseColSize(defInputClass) / fieldSize
  return ServiceUtilityHelper.updateColSize(singleInputClass, newColSize)
})

/** Template-ref id for the main input-field-union child. */
const comRefInputFieldUnion = computed(() => `input-field-${coreUUID.value}`)

/** Template-ref id for the high-value input-field-union child. */
const comRefInputFieldUnionHigh = computed(() => `input-field-high-${coreUUID.value}`)

// ── Methods ───────────────────────────────────────────────────────────────────

/** Returns `true` if a high/range value input is required. */
function checkHighValue(): boolean {
  return !!props.fieldMeta?.highFieldName
}

/** Returns the field-meta object with `fieldName` replaced by `highFieldName`. */
function getHighFieldMeta(): FieldMeta {
  const highFieldMeta = ServiceUtilityHelper.cloneObj(props.fieldMeta ?? {}) as FieldMeta
  highFieldMeta.fieldName = props.fieldMeta?.highFieldName
  return highFieldMeta
}

/** Returns the field-meta object with `fieldName` replaced by `lowFieldName`. */
function getLowFieldMeta(): FieldMeta {
  const lowFieldMeta = ServiceUtilityHelper.cloneObj(props.fieldMeta ?? {}) as FieldMeta
  lowFieldMeta.fieldName = props.fieldMeta?.lowFieldName
  return lowFieldMeta
}

/**
 * Returns the component type string for the given field meta.
 * Falls back to the default `input-field` type.
 */
function getFieldType(fieldMeta: FieldMeta): string {
  const fieldType = (fieldMeta as Record<string, unknown>)[AsyncSection.fieldMetaHead.FILED_TYPE] as string | undefined
  return fieldType ?? FIELDTYPE.Input
}

/** Returns the popupConfigure from fieldMeta if set. */
function getFieldPopupConfigure(): PopupConfigure | undefined {
  if (props.fieldMeta?.popupConfigure) return props.fieldMeta.popupConfigure
}

/** Returns the template-ref id for a post-field union at index `i`. */
function getRefPostFieldUnion(i: number): string {
  return `post-field-${coreUUID.value}-${i}`
}

/**
 * Returns the current field meta.
 */
function getFieldMeta(): FieldMeta | undefined {
  return props.fieldMeta
}

/**
 * Clears the value of all sub-fields.
 * @param oSettings - optional settings forwarded to sub-components
 */
function clearValue(oSettings?: unknown): void {
  // TODO: replace with ServiceVueUtility.batchExecuteSubRefMethod when ported
  const newSettings = ServiceUtilityHelper.extendObject(oSettings, {
    methodName: AsyncPage.METHOD.CLEAR_VALUE,
  })
  ServiceVueUtility.batchExecuteSubRefMethod(newSettings)
}

/**
 * Post-update hook — refreshes sub-field state after backend data load.
 * @param oSettings - optional settings forwarded to sub-components
 */
function postUpdate(oSettings?: unknown): void {
  // TODO: replace with ServiceVueUtility.batchExecuteSubRefMethod when ported
  const newSettings = ServiceUtilityHelper.extendObject(oSettings, {
    methodName: AsyncPage.METHOD.POST_UPDATE,
  })
  ServiceVueUtility.batchExecuteSubRefMethod(newSettings)
}

/**
 * Loads or refreshes field-level metadata (dropdown options, validation rules, etc.).
 * @param oSettings - optional settings forwarded to sub-components
 */
function loadMetaData(oSettings?: unknown): void {
  // TODO: replace with ServiceVueUtility.batchExecuteSubRefMethod when ported
  const newSettings = ServiceUtilityHelper.extendObject(oSettings, {
    methodName: AsyncPage.METHOD.LOAD_META_DATA,
  })
  ServiceVueUtility.batchExecuteSubRefMethod(newSettings)
}

/**
 * Validates the field before save.
 * @param oSettings - optional settings forwarded to sub-components
 */
function checkValidateSave(oSettings?: unknown): unknown {
  const newSettings = ServiceUtilityHelper.extendObject(oSettings, {
    methodName: AsyncPage.METHOD.CHECK_VALIDATE_SAVE,
  })
  return ServiceVueUtility.batchExecuteSubRefMethod(newSettings)
}

/**
 * Validates the field before submit.
 * @param oSettings - optional settings forwarded to sub-components
 */
function checkValidateSubmit(oSettings?: unknown): unknown {
  const newSettings = ServiceUtilityHelper.extendObject(oSettings, {
    methodName: AsyncPage.METHOD.CHECK_VALIDATE_SUBMIT,
  })
  return ServiceVueUtility.batchExecuteSubRefMethod(newSettings)
}

// ── Expose public API ─────────────────────────────────────────────────────────

defineExpose({
  getFieldMeta,
  clearValue,
  postUpdate,
  loadMetaData,
  checkValidateSave,
  checkValidateSubmit,
})
</script>

<template>
  <div :class="computedColClass">
    <form action="#" class="form-horizontal" role="form">
      <div class="form-group">
        <!-- Label -->
        <!-- TODO: replace with <LabelEle> component when ported -->
        <label
          :class="computedLabelClass"
        >
          <i v-if="comLeftIcon" :class="comLeftIcon"></i>
          <span v-show="fieldMeta?.required" class="text-required">*</span>
          {{ labelValue }}
        </label>

        <!-- High/low range layout -->
        <div v-if="checkHighValue()" :class="computedInputClass">
          <span class="input-group">
            <!-- TODO: replace with <InputFieldUnion> when ported -->
            <input
              class="form-control"
              :disabled="!!disabled"
              v-model="comFieldValue as string"
            />
            <span class="input-group-addon bg-normal b-0 text-white">到</span>
            <input
              class="form-control"
              :disabled="!!disabled"
            />
          </span>
        </div>

        <!-- Single field layout -->
        <span v-else>
          <div :class="computedInputClass">
            <!-- TODO: replace with <InputFieldUnion> when ported -->
            <input
              class="form-control"
              :disabled="!!disabled"
              v-model="comFieldValue as string"
            />
          </div>
          <span v-for="(pFieldMeta, j) in fieldMeta?.postFieldMeta" :key="j">
            <div :class="computedInputClass">
              <!-- TODO: replace with <InputFieldUnion> for postFieldMeta[j] when ported -->
              <input class="form-control" :disabled="!!disabled" />
            </div>
          </span>
        </span>
      </div>
    </form>
  </div>
</template>

<style scoped>
</style>
