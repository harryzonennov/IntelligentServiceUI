<script setup lang="ts">
import { ref, reactive, computed, watch, onMounted } from 'vue'

/**
 * Basic Field Element: MessageTitleField
 * Converted from Vue 2 Options API (Vue.extend + mixin AbsInput) to Vue 3
 * Composition API (<script setup lang="ts">).
 *
 * MessageTitleField renders a dismissable error/warning title banner.  It
 * is shown when the parent has a positive `leftAmount` cache value.  All core
 * field lifecycle behaviour is inlined from the AbsInput mixin.
 *
 * NOTE: The original template referenced `cache.leftAmount` and
 * `warnMessageTitle` which are expected to be injected/provided by the
 * surrounding page component.  These are preserved as props/inject stubs below.
 *
 * Legacy service globals are stubbed with TODO comments until the
 * corresponding utilities are ported to this project.
 */

// ── Types ────────────────────────────────────────────────────────────────────

export interface FieldMeta {
  fieldName?: string
  fieldLabel?: string
  fieldKey?: string
  validType?: unknown
  updatePrice?: { fieldName: string }
  datetime?: boolean
}

export interface PageMeta {
  parentVue?: unknown
  serviceManager?: unknown
}

interface WatchHandler {
  templateId: string
  enableFlag?: boolean
  [key: string]: unknown
}

// ── Props & emits ─────────────────────────────────────────────────────────────

const props = defineProps<{
  modelValue?: string | number | object | unknown[]
  parentContent?: object | unknown[]
  pageMeta?: PageMeta
  fieldMeta?: FieldMeta
  disabled?: string | boolean | ((...args: unknown[]) => boolean)
  required?: string | boolean
  requiredSubmit?: string | boolean
  settings?: object
  /**
   * The warning/error message title to display inside the banner.
   * Maps to the legacy `warnMessageTitle` template binding.
   */
  warnMessageTitle?: string
  /**
   * Controls banner visibility.  The banner is shown when `leftAmount > 0`.
   * Maps to the legacy `cache.leftAmount` binding.
   */
  leftAmount?: number
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: unknown): void
  (e: 'updatePrice', payload: { value: unknown; fieldName: string }): void
}>()

// ── Internal state ────────────────────────────────────────────────────────────

const coreUUID = ref('')

const meta = reactive<{
  fieldMeta: FieldMeta
  settings: object
  canUpdatePrice: boolean
  watchHandlerList: WatchHandler[]
  submitHandlerList: WatchHandler[]
}>({
  fieldMeta: {},
  settings: {},
  canUpdatePrice: true,
  watchHandlerList: [],
  submitHandlerList: [],
})

// ── Computed ──────────────────────────────────────────────────────────────────

/** Unique DOM id for the wrapper element. */
const comInputId = computed(() => `input-${coreUUID.value}`)

/** Resolves the disabled prop to a boolean. */
const comDisabledFlag = computed(() => {
  if (!props.disabled) return false
  if (typeof props.disabled === 'boolean') return props.disabled
  if (typeof props.disabled === 'function') return props.disabled()
  // TODO: replace with AsyncPage.equalsTrueByVueMethod when ported
  return props.disabled === 'true'
})

/** Two-way binding bridging Vue 3 v-model. */
const fieldValue = computed({
  get: () => props.modelValue,
  set: (newValue) => emit('update:modelValue', newValue),
})

/**
 * Resolves the list of values to render (mirrors the original `comListValue`
 * computed — retained for API parity with the AbsInput mixin).
 */
const comListValue = computed(() => (props.modelValue ? props.modelValue : null))

/**
 * Controls visibility of the banner.
 * Mirrors the original `v-show="cache.leftAmount > 0"` binding.
 */
const showBanner = computed(() => (props.leftAmount ?? 0) > 0)

// ── Watchers ──────────────────────────────────────────────────────────────────

watch(fieldValue, (value) => {
  valueChangeHandler(value)
})

watch(() => props.fieldMeta, (value) => {
  meta.fieldMeta = (value ?? {}) as FieldMeta
})

watch(() => props.settings, (value) => {
  meta.settings = value ?? {}
})

// ── Lifecycle (created) ───────────────────────────────────────────────────────

initCoreUUID()

// ── Lifecycle (mounted) ───────────────────────────────────────────────────────

onMounted(() => {
  if (props.fieldMeta?.datetime === true) {
    initDatePickerConfigure()
  }
  meta.fieldMeta = (props.fieldMeta ?? {}) as FieldMeta
  meta.settings = props.settings ?? {}
})

// ── Methods ───────────────────────────────────────────────────────────────────

/** Generates and stores a random UUID used as part of the DOM id. */
function initCoreUUID() {
  // TODO: replace with genRamdomPostIndex() when ported
  coreUUID.value = Math.random().toString(36).slice(2, 10)
}

/**
 * Entry point called whenever the field value changes.
 * @param value - The new field value.
 */
function valueChangeHandler(value: unknown) {
  valueChangeHandlerBasicInput(value)
}

/**
 * Default value-change handler.
 * Runs registered watch handlers then conditionally emits `updatePrice`.
 * @param value - The new field value.
 */
function valueChangeHandlerBasicInput(value: unknown) {
  executeWatchHandlerList()
  if (props.fieldMeta?.updatePrice) {
    if (checkUpdatePrice()) {
      emit('updatePrice', {
        value,
        fieldName: props.fieldMeta.updatePrice.fieldName,
      })
    } else {
      enableUpdatePrice()
    }
  }
}

/** Returns the full FieldMeta configuration for this field. */
function getFieldMeta(): FieldMeta | undefined {
  return props.fieldMeta
}

/** Returns the field's logical data key name. */
function getFieldName(): string | undefined {
  return props.fieldMeta?.fieldName
}

/** Returns the human-readable label text. */
function getFieldLabel(): string | undefined {
  return props.fieldMeta?.fieldLabel
}

/** Returns the unique field key. */
function getFieldKey(): string | undefined {
  return props.fieldMeta?.fieldKey
}

/** Returns the current value of this field. */
function getValue(): unknown {
  return fieldValue.value
}

/**
 * Programmatically sets the field value.
 * @param newValue - Value to assign.
 */
function setValue(newValue: unknown) {
  emit('update:modelValue', newValue)
}

/** Prevents the next value change from emitting an `updatePrice` event. */
function blockUpdatePrice() {
  meta.canUpdatePrice = false
}

/** Re-enables price-update propagation after it was blocked. */
function enableUpdatePrice() {
  meta.canUpdatePrice = true
}

/** Returns `true` if the price-update gate is currently open. */
function checkUpdatePrice(): boolean {
  return meta.canUpdatePrice === true
}

/**
 * Resets the field to an empty or caller-supplied initial value.
 * @param oSettings - Optional; `initValue` is used as the reset value.
 */
function clearValue(oSettings?: { initValue?: unknown }) {
  const initialValue = oSettings?.initValue ?? undefined
  emit('update:modelValue', initialValue)
}

/**
 * Hook called after the document content is loaded from the backend.
 * @param _oSettings - Implementation-specific options.
 */
function postUpdate(_oSettings?: unknown) {
  // TODO: implement when porting post-load metadata update logic
}

/**
 * Hook for loading or refreshing field-level metadata from an external source.
 * @param _oSettings - Implementation-specific options.
 */
function loadMetaData(_oSettings?: unknown) {
  // TODO: implement when porting metadata loading logic
}

/**
 * Updates the runtime configuration of this field.
 * @param _oSettings - Implementation-specific configuration patch.
 */
function updateConfig(_oSettings?: unknown) {
  // TODO: implement when porting field configuration update logic
}

/** Returns the DOM `id` of the wrapper element. */
function getElementId(): string {
  return comInputId.value
}

/** Returns `true` if the given watch handler should currently fire. */
function checkHandlerEnable(watchHandler: WatchHandler): boolean {
  // TODO: replace with ServiceFieldMetaUtility.checkHandlerEnable when ported
  return watchHandler.enableFlag !== false
}

/** Iterates over all registered watch handlers and executes each enabled one. */
function executeWatchHandlerList() {
  for (const watchHandler of meta.watchHandlerList) {
    if (checkHandlerEnable(watchHandler)) {
      try {
        // TODO: replace with ServiceFieldMetaUtility.executeWatchHandlerUnion when ported
        void watchHandler
      } catch (ex) {
        // TODO: replace with ServiceExceptionHelper.handleException when ported
        console.error(ex)
      }
    }
  }
}

/**
 * Returns the handler list for the given trigger type ('watch' or 'submit').
 * @param trigger - Trigger key.
 */
function getHandlerListByTrigger(trigger: string): WatchHandler[] {
  // TODO: align trigger keys with ServiceFieldMetaUtility.TRIGGERS when ported
  if (trigger === 'watch') return meta.watchHandlerList
  if (trigger === 'submit') return meta.submitHandlerList
  return []
}

/**
 * Replaces the handler list for the given trigger type.
 * @param newHandlerList - Replacement list.
 * @param trigger - Trigger key.
 */
function setHandlerListByTrigger(newHandlerList: WatchHandler[], trigger: string) {
  if (trigger === 'watch') meta.watchHandlerList = newHandlerList
  if (trigger === 'submit') meta.submitHandlerList = newHandlerList
}

/**
 * Adds a handler, replacing any existing one with the same `templateId`.
 * @param handler - The handler descriptor to add.
 * @param trigger - Trigger key.
 */
function addHandler(handler: WatchHandler, trigger: string) {
  const existing = getHandlerListByTrigger(trigger)
  // TODO: replace with ServiceCollectionsHelper.mergeList when ported
  const merged = [
    ...existing.filter(h => h.templateId !== handler.templateId),
    handler,
  ]
  setHandlerListByTrigger(merged, trigger)
}

/**
 * Disables a specific handler by its `templateId` without removing it.
 * @param templateId - The handler to disable.
 * @param trigger - Trigger key.
 */
function disableHandler(templateId: string, trigger: string) {
  // TODO: how to use this — see original comment
  const list = getHandlerListByTrigger(trigger)
  const handler = list.find(h => h.templateId === templateId)
  if (handler) handler.enableFlag = false
}

/**
 * Re-enables a previously disabled handler by its `templateId`.
 * @param templateId - The handler to re-enable.
 * @param trigger - Trigger key.
 */
function enableWatchHandler(templateId: string, trigger: string) {
  // TODO: how to use this — see original comment
  const list = getHandlerListByTrigger(trigger)
  const handler = list.find(h => h.templateId === templateId)
  if (handler) handler.enableFlag = true
}

/**
 * Runs pre-save validation for this field.
 * @param oSettings - Optional validation settings.
 */
function checkValidateSave(oSettings?: unknown) {
  return checkValidateInput(oSettings)
}

/**
 * Runs pre-submit validation for this field.
 * @param oSettings - Optional validation settings.
 */
function checkValidateSubmit(oSettings?: unknown) {
  return checkValidateInput(oSettings)
}

/**
 * Core validation logic shared by save and submit checks.
 * @param _oSettings - Optional validation settings.
 */
function checkValidateInput(_oSettings?: unknown): unknown {
  // TODO: replace with ServiceValidatorHelper / ServiceUtilityHelper when ported
  if (props.required || props.fieldMeta?.validType) {
    const value = getValue()
    if (value === undefined || value === null || value === '') {
      return [{ field: getFieldLabel(), message: `${getFieldLabel()} is required` }]
    }
  }
  // TODO: Check by submitHandler
  return []
}

/**
 * Initialises a date-picker widget on the element.
 * Called during `onMounted` when `fieldMeta.datetime` is `true`.
 */
function initDatePickerConfigure() {
  // TODO: replace with ServiceDataPickerHelper.initDatePicker when ported
}

// ── Expose public API to parent via template refs ─────────────────────────────

defineExpose({
  getFieldMeta,
  getFieldName,
  getFieldLabel,
  getFieldKey,
  getValue,
  setValue,
  clearValue,
  blockUpdatePrice,
  enableUpdatePrice,
  addHandler,
  disableHandler,
  enableWatchHandler,
  checkValidateSave,
  checkValidateSubmit,
  postUpdate,
  loadMetaData,
  updateConfig,
  getElementId,
})
</script>

<template>
  <div class="message-container2 serialIdInput" v-show="showBanner">
    <div class="row message-title">
      <div class="col-sm-12">
        <div class="message-title-box background-messageError">
          <i class="md md-close content-red"></i>
          <span class="page-title" v-text="warnMessageTitle"></span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
</style>
