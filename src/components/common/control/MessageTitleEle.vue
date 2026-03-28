<script setup lang="ts">
import { ref, computed } from 'vue'
import { AsyncPageStatic as AsyncPage } from '@/components/common/page/AsyncPage.vue'
import { ServiceUtilityHelper } from '@/utils/ServiceUtilityHelper.ts'
import { ServiceVueUtility } from '@/utils/ServiceVueUtility'

/**
 * MessageTitleEle — Basic Field Element: message-title element wrapper.
 * Converted from Vue 2 Options API (var MessageTitleEle = Vue.extend({...})) to Vue 3 Composition API.
 *
 * Renders a styled message/alert banner driven by a field value.
 * Extends AbsInputEle with a full-width column class and message-style computeds.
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
  fieldType?: string
  leftIcon?: string
  required?: string | boolean
  settings?: {
    messageClass?: string
    messageTitleClass?: string
    valueCallback?: () => unknown
    [key: string]: unknown
  }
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

/**
 * Full-width column class override.
 * MessageTitleEle always takes the full column width.
 */
const computedColClass = computed((): string =>
  props.colClass ? props.colClass : 'col-md-12 ',
)

/** The text shown as the message title. */
const comMessageTitle = computed((): unknown => comFieldValue.value)

/**
 * CSS class applied to the message box container.
 * Uses `fieldMeta.settings.messageClass` when provided, otherwise defaults to error styling.
 */
const comMessageClass = computed((): string => {
  if (props.fieldMeta?.settings?.messageClass) {
    return props.fieldMeta.settings.messageClass as string
  }
  return 'background-messageError'
})

/**
 * CSS class applied to the outer message-title wrapper element.
 * Uses `fieldMeta.settings.messageTitleClass` when provided.
 */
const comMessageTitleClass = computed((): string => {
  if (props.fieldMeta?.settings?.messageTitleClass) {
    return props.fieldMeta.settings.messageTitleClass as string
  }
  return 'message-container'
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
  <div class="message-title-ele" :class="comMessageTitleClass">
    <div class="row message-title">
      <div :class="computedColClass">
        <div class="message-title-box" :class="comMessageClass">
          <i class="md md-close content-red"></i>
          <span class="page-title" v-text="comMessageTitle"></span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
</style>
