<script setup lang="ts">
import { ref, computed } from 'vue'
import { AsyncPageStatic as AsyncPage } from '@/components/common/page/AsyncPage.vue'
import { ServiceUtilityHelper } from '@/utils/ServiceUtilityHelper.ts'
import { ServiceCollectionsHelper } from '@/utils/ServiceCollectionsHelper.ts'
import { ServiceVueUtility } from '@/utils/ServiceVueUtility'

/**
 * MultipleValueEle — Basic Field Element: multiple-value element wrapper.
 * Converted from Vue 2 Options API (var MultipleValueEle = Vue.extend({...})) to Vue 3 Composition API.
 *
 * Inherits layout logic from AbsInputEle (mixin in legacy code).
 * Renders its value list via the parent AbsInputEle template.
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
  setFieldValueWrapper: (opts: { vm: unknown; newValue: unknown }) => { void opts },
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
const FIELDTYPE = { Input: 'input-field' }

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
  popupConfigure?: Record<string, unknown>
  fieldValue?: unknown
  fieldKeyValue?: unknown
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

/**
 * List of values derived from comFieldValue.
 * Returns `null` if there is no value.
 */
const comListValue = computed((): unknown[] | null =>
  comFieldValue.value ? (comFieldValue.value as unknown[]) : null,
)

/** Left icon — from fieldMeta or price config. */
const comLeftIcon = computed((): string => {
  if (props.fieldMeta?.leftIcon) return props.fieldMeta.leftIcon
  return ServicePriceUtility.calculatePriceLeftIcon(props.fieldMeta?.priceConfig)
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
  if (!ServiceCollectionsHelper.checkNullList(props.fieldMeta?.postFieldMeta)) defInputClass = 'col-md-8'
  return props.inputClass ? props.inputClass : defInputClass
})

// ── Methods ───────────────────────────────────────────────────────────────────

/** Returns the current field meta. */
function getFieldMeta(): FieldMeta | undefined {
  return props.fieldMeta
}

/**
 * Clears the value of all sub-fields.
 * @param oSettings - optional settings forwarded to sub-components
 */
function clearValue(oSettings?: unknown): void {
  // TODO: replace with ServiceVueUtility.batchExecuteSubRefMethod when ported
  ServiceVueUtility.batchExecuteSubRefMethod(
    ServiceUtilityHelper.extendObject(oSettings, { methodName: AsyncPage.METHOD.CLEAR_VALUE }),
  )
}

/**
 * Post-update hook — refreshes sub-field state after backend data load.
 * @param oSettings - optional settings forwarded to sub-components
 */
function postUpdate(oSettings?: unknown): void {
  // TODO: replace with ServiceVueUtility.batchExecuteSubRefMethod when ported
  ServiceVueUtility.batchExecuteSubRefMethod(
    ServiceUtilityHelper.extendObject(oSettings, { methodName: AsyncPage.METHOD.POST_UPDATE }),
  )
}

/**
 * Loads or refreshes field-level metadata.
 * @param oSettings - optional settings forwarded to sub-components
 */
function loadMetaData(oSettings?: unknown): void {
  // TODO: replace with ServiceVueUtility.batchExecuteSubRefMethod when ported
  ServiceVueUtility.batchExecuteSubRefMethod(
    ServiceUtilityHelper.extendObject(oSettings, { methodName: AsyncPage.METHOD.LOAD_META_DATA }),
  )
}

/**
 * Validates the field before save.
 * @param oSettings - optional settings forwarded to sub-components
 */
function checkValidateSave(oSettings?: unknown): unknown {
  return ServiceVueUtility.batchExecuteSubRefMethod(
    ServiceUtilityHelper.extendObject(oSettings, { methodName: AsyncPage.METHOD.CHECK_VALIDATE_SAVE }),
  )
}

/**
 * Validates the field before submit.
 * @param oSettings - optional settings forwarded to sub-components
 */
function checkValidateSubmit(oSettings?: unknown): unknown {
  return ServiceVueUtility.batchExecuteSubRefMethod(
    ServiceUtilityHelper.extendObject(oSettings, { methodName: AsyncPage.METHOD.CHECK_VALIDATE_SUBMIT }),
  )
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
        <label :class="computedLabelClass">
          <i v-if="comLeftIcon" :class="comLeftIcon"></i>
          <span v-show="fieldMeta?.required" class="text-required">*</span>
          {{ labelValue }}
        </label>

        <!-- Multiple-value chip list -->
        <div :class="computedInputClass">
          <!-- TODO: replace with <InputFieldUnion :is="multiple-value-field"> when ported -->
          <span>
            <div v-for="(singleValue, index) in comListValue" :key="index">
              <div class="selection_choice">&nbsp;{{ singleValue }}</div>
            </div>
          </span>
        </div>
      </div>
    </form>
  </div>
</template>

<style scoped>
</style>
