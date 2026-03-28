<script setup lang="ts">
import { ref, computed } from 'vue'
import { AsyncPageStatic as AsyncPage } from '@/components/common/page/AsyncPage.vue'
import { ServiceUtilityHelper } from '@/utils/ServiceUtilityHelper'
import { ServiceVueUtility } from '@/utils/ServiceVueUtility'

/**
 * TextAreaEle — Basic Element: textarea element wrapper.
 * Converted from Vue 2 Options API (var TextAreaEle = Vue.extend({...})) to Vue 3 Composition API.
 *
 * Extends AbsInputEle with a textarea-specific template that supports
 * optional collapsible behaviour and a row count driven by `fieldMeta.rowNumber`.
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

// ── Types ─────────────────────────────────────────────────────────────────────

export interface FieldMeta {
  fieldName?: string
  fieldKey?: string
  fieldLabel?: string
  leftIcon?: string
  helpKey?: string
  required?: string | boolean
  requiredSubmit?: string | boolean
  settings?: { valueCallback?: () => unknown; [key: string]: unknown }
  popupConfigure?: Record<string, unknown>
  rowNumber?: string | number
  collapseAble?: string | boolean
  fieldValue?: unknown
  fieldKeyValue?: unknown
}

export interface PageMeta {
  parentVue?: unknown
  serviceManager?: unknown
}

// ── Props & emits ─────────────────────────────────────────────────────────────

const props = defineProps<{
  labelObject?: Record<string, unknown>
  parentContent?: object | unknown[]
  labelValue?: string
  disabled?: object | ((...args: unknown[]) => boolean) | string | boolean
  pageMeta?: PageMeta
  fieldMeta?: FieldMeta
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
      return props.fieldMeta.settings.valueCallback()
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

/** Number of textarea rows — defaults to 5 when not configured. */
const comRowNumber = computed((): string | number =>
  props.fieldMeta?.rowNumber ? props.fieldMeta.rowNumber : 5,
)

/**
 * Optional multi-value search comment shown as help text beneath the field.
 * Reads from `labelObject.multiValueSearchComment`.
 */
const comLabelMultiValueSearchComment = computed((): unknown => {
  if (props.labelObject) return props.labelObject['multiValueSearchComment']
})

/** Ref id used to address the textarea sub-component. */
const comRefTextAreaUnion = computed(() => `text-area-${coreUUID.value}`)

/** Template-ref id for the main input-field-union child. */
const comRefInputFieldUnion = computed(() => `input-field-${coreUUID.value}`)

/** Column wrapper class. */
const computedColClass = computed((): string =>
  props.colClass ? props.colClass : 'col-md-4 ',
)

/** Label class. */
const computedLabelClass = computed((): string =>
  props.labelClass ? props.labelClass : 'col-md-4 control-label',
)

/**
 * Input column class — appends the collapse CSS class when `collapseAble` is active.
 */
const computedInputClass = computed((): string => {
  const inputClass = props.inputClass ? props.inputClass : 'col-md-7'
  if (checkCollapseAble()) {
    return `${inputClass} ${genCollapseClass()}`
  }
  return inputClass
})

// ── Methods ───────────────────────────────────────────────────────────────────

/** Returns `true` when this textarea supports collapsing. */
function checkCollapseAble(): boolean {
  return !!props.fieldMeta?.collapseAble
}

/** Generates the unique CSS class name used as the collapse target identifier. */
function genCollapseCore(): string {
  return `multiValue${coreUUID.value}`
}

/** Returns the full collapse CSS class string (identifier + `collapse`). */
function genCollapseClass(): string {
  return `${genCollapseCore()} collapse`
}

/** Returns the expanded variant of the input column class (with `in`). */
function genCollapseInClass(): string {
  return `${computedInputClass.value} in`
}

/** Returns the href selector used to target the collapse element. */
function genHrefCollapseClass(): string {
  return `.${genCollapseCore()}`
}

/**
 * Toggles the expand/collapse icon when the user clicks the toggle anchor.
 * @param event - the DOM click event on the toggle anchor
 */
function switchMultiValueIcon(event: Event): void {
  // TODO: replace jQuery toggle with reactive CSS class state when ported
  const target = event.target as HTMLElement
  target.classList.toggle('ion-plus-round')
  target.classList.toggle('ion-minus-round')
}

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
        <!-- Label with optional collapse toggle -->
        <!-- TODO: replace with <LabelEle> component when ported -->
        <label :class="computedLabelClass">
          <i v-if="fieldMeta?.leftIcon" :class="fieldMeta.leftIcon"></i>
          <span v-show="fieldMeta?.required" class="text-required">*</span>
          {{ labelValue }}
          <!-- Collapse toggle anchor inserted into the right slot of the label -->
          <a
            v-if="checkCollapseAble()"
            :href="genHrefCollapseClass()"
            data-toggle="collapse"
            @click="switchMultiValueIcon"
          >
            <i class="ion-plus-round"></i>
          </a>
        </label>

        <!-- Collapsible layout: search input + textarea stacked -->
        <span v-if="checkCollapseAble()">
          <div :class="genCollapseInClass()">
            <!-- TODO: replace with <InputField> (input-field) sub-component when ported -->
            <input
              type="text"
              class="form-control"
              :disabled="!!disabled"
              v-model="comFieldValue as string"
            />
            <span class="help-block">
              <small v-text="comLabelMultiValueSearchComment"></small>
            </span>
          </div>
          <div :class="computedInputClass">
            <!-- TODO: replace with <TextAreaField> sub-component when ported -->
            <textarea
              class="form-control"
              :disabled="!!disabled"
              :rows="comRowNumber"
              v-model="comFieldValue as string"
            ></textarea>
            <span class="help-block">
              <small v-text="comLabelMultiValueSearchComment"></small>
            </span>
          </div>
        </span>

        <!-- Non-collapsible layout: textarea only -->
        <div v-else :class="computedInputClass">
          <!-- TODO: replace with <TextAreaField> sub-component when ported -->
          <textarea
            class="form-control"
            :disabled="!!disabled"
            :rows="comRowNumber"
            v-model="comFieldValue as string"
          ></textarea>
        </div>
      </div>
    </form>
  </div>
</template>

<style scoped>
</style>
