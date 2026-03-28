<script setup lang="ts">
import { ref, reactive, computed, watch, onMounted } from 'vue'

/**
 * Abstract Basic Field Element: AbsInput
 * Converted from Vue 2 Options API to Vue 3 Composition API.
 *
 * Legacy service globals (ServiceFieldMetaUtility, ServiceCollectionsHelper,
 * ServiceValidatorHelper, AsyncPage, etc.) are stubbed with TODO comments
 * until the corresponding utilities are ported to this project.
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

const comInputId = computed(() => `input-${coreUUID.value}`)

const comDisabledFlag = computed(() => {
  if (!props.disabled) return false
  if (typeof props.disabled === 'boolean') return props.disabled
  if (typeof props.disabled === 'function') return props.disabled()
  // TODO: replace with AsyncPage.equalsTrueByVueMethod when ported
  return props.disabled === 'true'
})

const fieldValue = computed({
  get: () => props.modelValue,
  set: (newValue) => emit('update:modelValue', newValue),
})

// ── Watchers ──────────────────────────────────────────────────────────────────

watch(fieldValue, (value) => {
  valueChangeHandler(value)
})

watch(() => props.fieldMeta, (value) => {
  meta.fieldMeta = value ?? {}
})

watch(() => props.settings, (value) => {
  meta.settings = value ?? {}
})

// ── Lifecycle ─────────────────────────────────────────────────────────────────

initSubComponents()
initCoreUUID()

onMounted(() => {
  if (props.fieldMeta?.datetime === true) {
    initDatePickerConfigure()
  }
  meta.fieldMeta = props.fieldMeta ?? {}
  meta.settings = props.settings ?? {}
})

// ── Methods ───────────────────────────────────────────────────────────────────

/** Hook for subclasses to initialise their own child components on creation. */
function initSubComponents() {
  // TODO: override in subclasses if needed
}

/** Generates and stores a random UUID used to create a unique DOM id for the input element. */
function initCoreUUID() {
  // TODO: replace with genRamdomPostIndex() when ported
  coreUUID.value = Math.random().toString(36).slice(2, 10)
}

/**
 * Entry point called whenever the field value changes.
 * Delegates to the basic input handler; subclasses can override this
 * to add specialised behaviour before or after the default handling.
 */
function valueChangeHandler(value: unknown) {
  valueChangeHandlerBasicInput(value)
}

/**
 * Default value-change handler for a basic input field.
 * Runs all registered watch handlers, then emits an `updatePrice` event
 * if `fieldMeta.updatePrice` is configured and the price-update gate is open.
 * If the gate is closed it re-opens it so the next change can propagate.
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

/** Returns the full `FieldMeta` configuration object for this field. */
function getFieldMeta(): FieldMeta | undefined {
  return props.fieldMeta
}

/** Returns the field's logical name (used as a data key). */
function getFieldName(): string | undefined {
  return props.fieldMeta?.fieldName
}

/** Returns the human-readable label shown next to the field. */
function getFieldLabel(): string | undefined {
  return props.fieldMeta?.fieldLabel
}

/** Returns the unique field key used to identify this field within a form. */
function getFieldKey(): string | undefined {
  return props.fieldMeta?.fieldKey
}

/** Returns the current value of this field. */
function getValue(): unknown {
  return fieldValue.value
}

/**
 * Programmatically sets the field value.
 * Emits `update:modelValue` so the parent's v-model binding is updated.
 */
function setValue(newValue: unknown) {
  emit('update:modelValue', newValue)
}

/**
 * Prevents the next value change from emitting an `updatePrice` event.
 * Used to suppress price recalculation during programmatic updates.
 */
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
 * @param oSettings.initValue - Optional value to restore; defaults to `undefined`.
 */
function clearValue(oSettings?: { initValue?: unknown }) {
  const initialValue = oSettings?.initValue ?? undefined
  emit('update:modelValue', initialValue)
}

/**
 * Hook called after the document content is loaded from the backend.
 * Use this to refresh derived display state that depends on the loaded data.
 * @param _oSettings - Implementation-specific options.
 */
function postUpdate(_oSettings?: unknown) {
  // TODO: implement when porting post-load metadata update logic
}

/**
 * Hook for loading or refreshing field-level metadata (e.g. dropdown options,
 * validation rules) from an external source.
 * @param _oSettings - Implementation-specific options.
 */
function loadMetaData(_oSettings?: unknown) {
  // TODO: implement when porting metadata loading logic
}

/**
 * Updates the runtime configuration of this field (e.g. visibility,
 * editability, validation rules) without re-mounting the component.
 * @param _oSettings - Implementation-specific configuration patch.
 */
function updateConfig(_oSettings?: unknown) {
  // TODO: implement when porting field configuration update logic
}

/**
 * Returns `true` if the given watch handler should currently fire.
 * A handler is considered enabled unless its `enableFlag` is explicitly `false`.
 */
function checkHandlerEnable(watchHandler: WatchHandler): boolean {
  // TODO: replace with ServiceFieldMetaUtility.checkHandlerEnable when ported
  return watchHandler.enableFlag !== false
}

/**
 * Iterates over all registered watch handlers and executes each one that
 * is currently enabled. Errors in individual handlers are caught and logged
 * so that a failing handler does not block the remaining ones.
 */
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
 * Returns the handler list for the given trigger type (`'watch'` or `'submit'`).
 * Returns an empty array for unknown trigger types.
 */
function getHandlerListByTrigger(trigger: string): WatchHandler[] {
  // TODO: align trigger keys with ServiceFieldMetaUtility.TRIGGERS when ported
  if (trigger === 'watch') return meta.watchHandlerList
  if (trigger === 'submit') return meta.submitHandlerList
  return []
}

/** Replaces the entire handler list for the given trigger type. */
function setHandlerListByTrigger(newHandlerList: WatchHandler[], trigger: string) {
  if (trigger === 'watch') meta.watchHandlerList = newHandlerList
  if (trigger === 'submit') meta.submitHandlerList = newHandlerList
}

/**
 * Adds a handler to the list for the given trigger type.
 * If a handler with the same `templateId` already exists it is replaced,
 * ensuring the list contains no duplicates.
 */
function addHandler(handler: WatchHandler, trigger: string) {
  const existing = getHandlerListByTrigger(trigger)
  // TODO: replace with ServiceCollectionsHelper.mergeList when ported (dedupes by templateId)
  const merged = [
    ...existing.filter(h => h.templateId !== handler.templateId),
    handler,
  ]
  setHandlerListByTrigger(merged, trigger)
}

/**
 * Disables a specific handler by its `templateId` without removing it.
 * The handler remains in the list but will be skipped by `executeWatchHandlerList`.
 */
function disableHandler(templateId: string, trigger: string) {
  // TODO: how to use this — see original comment
  const list = getHandlerListByTrigger(trigger)
  const handler = list.find(h => h.templateId === templateId)
  if (handler) handler.enableFlag = false
}

/**
 * Re-enables a previously disabled handler identified by its `templateId`.
 * The handler will be included in subsequent `executeWatchHandlerList` calls.
 */
function enableWatchHandler(templateId: string, trigger: string) {
  // TODO: how to use this — see original comment
  const list = getHandlerListByTrigger(trigger)
  const handler = list.find(h => h.templateId === templateId)
  if (handler) handler.enableFlag = true
}

/**
 * Runs pre-save validation for this field.
 * Returns an array of validation error objects, or an empty array if valid.
 */
function checkValidateSave(oSettings?: unknown) {
  return checkValidateInput(oSettings)
}

/**
 * Runs pre-submit validation for this field.
 * Returns an array of validation error objects, or an empty array if valid.
 */
function checkValidateSubmit(oSettings?: unknown) {
  return checkValidateInput(oSettings)
}

/**
 * Core validation logic shared by save and submit checks.
 * Validates the current value against `required` and `fieldMeta.validType` rules.
 * Returns an array of error objects (`{ field, message }`), or empty if valid.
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
 * Initialises a date-picker widget on the underlying `<input>` element.
 * Called during `onMounted` when `fieldMeta.datetime` is `true`.
 */
function initDatePickerConfigure() {
  // TODO: replace with ServiceDataPickerHelper.initDatePicker when ported
}

/** Returns the DOM `id` attribute of this field's `<input>` element. */
function getElementId(): string {
  return comInputId.value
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
  <input
    :id="comInputId"
    type="text"
    class="form-control"
    :disabled="comDisabledFlag"
    v-model="fieldValue"
  />
</template>

<style scoped>
</style>
