<script setup lang="ts">
import { ref, reactive, computed, watch, onMounted, nextTick } from 'vue'

/**
 * Basic Field Element: TypeAheadField
 * Converted from Vue 2 Options API (Vue.extend + mixin AbsInput) to Vue 3
 * Composition API (<script setup lang="ts">).
 *
 * TypeAheadField wraps a text <input> enhanced by a typeahead jQuery plugin.
 * It extends AbsInput behaviour (inlined here) with typeahead-specific
 * configuration and metadata loading.
 *
 * NOTE: The original component contains a hard-coded reference to
 * `vm.content.materialUIModel` inside `initSelectConfigure` which is marked
 * TODO in the source.  That logic is preserved as a stub below.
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
  selectId?: string
}

export interface PageMeta {
  parentVue?: unknown
  serviceManager?: unknown
}

export interface TypeAheadSettings {
  getMetaDataUrl?: string
  [key: string]: unknown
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
  settings?: TypeAheadSettings
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: unknown): void
  (e: 'updatePrice', payload: { value: unknown; fieldName: string }): void
}>()

// ── Internal state ────────────────────────────────────────────────────────────

const coreUUID = ref('')

const meta = reactive<{
  fieldMeta: FieldMeta
  settings: TypeAheadSettings | object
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

/**
 * Resolves the <input> element's DOM id for the typeahead plugin.
 * Strips a leading '#' if present.
 */
const comSelectedId = computed(() => {
  const selectedId =
    props.fieldMeta?.selectId
      ? props.fieldMeta.selectId
      : `x_type_ahead_${coreUUID.value}`
  if (!selectedId) return undefined
  return selectedId[0] === '#' ? selectedId.slice(1) : selectedId
})

/** Unique fallback DOM id (AbsInput). */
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

// ── Watchers ──────────────────────────────────────────────────────────────────

watch(fieldValue, (value) => {
  valueChangeHandler(value)
})

watch(() => props.fieldMeta, (value) => {
  meta.fieldMeta = (value ?? {}) as FieldMeta
})

watch(() => props.settings, (value) => {
  meta.settings = (value ?? {}) as TypeAheadSettings
})

// ── Lifecycle (created) ───────────────────────────────────────────────────────

initCoreUUID()

// ── Lifecycle (mounted) ───────────────────────────────────────────────────────

onMounted(() => {
  meta.fieldMeta = (props.fieldMeta ?? {}) as FieldMeta
  meta.settings = (props.settings ?? {}) as TypeAheadSettings
})

// ── AbsInput methods (inlined) ────────────────────────────────────────────────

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
  return props.fieldMeta?.fieldKey ?? props.fieldMeta?.fieldName
}

/** Returns the current value of this field. */
function getValue(): unknown {
  return fieldValue.value
}

/**
 * Programmatically sets the field value and triggers the typeahead widget.
 * @param newValue - Value to assign.
 */
function setValue(newValue: unknown) {
  emit('update:modelValue', newValue)
  // TODO: replace with ServiceUtilityHelper.triggerTypeaheadSelect when ported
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
 * Clears the typeahead widget state.
 * @param _oSettings - Optional; unused in typeahead variant.
 */
function clearValue(_oSettings?: { initValue?: unknown }) {
  // TODO: replace with clearDefSearchSelectElements(['#' + comSelectedId.value]) when ported
  emit('update:modelValue', undefined)
}

/**
 * Re-initialises the typeahead widget after backend data is loaded.
 * @param _oSettings - Implementation-specific options.
 */
function postUpdate(_oSettings?: unknown) {
  nextTick(() => {
    if (props.settings) {
      initSelectConfigure()
      loadMetaData()
    }
  })
}

/**
 * Hook for loading or refreshing field-level metadata from an external source.
 */
function loadMetaData() {
  if (!props.settings) return
  const settings = props.settings as TypeAheadSettings
  if (settings.getMetaDataUrl) {
    // TODO: replace with ServiceUtilityHelper.loadTypeAheadRequest when ported
    console.warn('[TypeAheadField] loadMetaData: ServiceUtilityHelper.loadTypeAheadRequest not yet ported', {
      url: settings.getMetaDataUrl,
      element: `#${comSelectedId.value}`,
    })
  }
}

/**
 * Updates the runtime configuration of this field.
 * @param _oSettings - Implementation-specific configuration patch.
 */
function updateConfig(_oSettings?: unknown) {
  // TODO: implement when porting field configuration update logic
}

/** Returns the DOM `id` of the typeahead <input> element (overrides AbsInput). */
function getElementId(): string {
  return comSelectedId.value ?? comInputId.value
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
 * Returns the handler list for the given trigger type.
 * @param trigger - 'watch' or 'submit'.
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
 * Disables a specific handler by its `templateId`.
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
 * Re-enables a previously disabled handler.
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

// ── TypeAhead-specific methods ────────────────────────────────────────────────

/**
 * Validates that required TypeAhead settings are present, logging a console
 * error if they are missing.
 */
function checkFieldMetaConfig() {
  if (!props.settings) {
    // TODO: replace with ServiceExceptionHelper.raiseException when ported
    console.error(
      '[TypeAheadField] checkFieldMetaConfig: missing "settings" for field',
      getFieldName(),
    )
  }
}

/**
 * Initialises (or re-initialises) the typeahead jQuery plugin on the element.
 *
 * NOTE: The original source contained a TODO comment noting the hard-coded
 * reference to `vm.content.materialUIModel` was incorrect.  The typeahead
 * `selected` event handler below preserves that intent but delegates to the
 * stub helpers until a proper implementation is ported.
 */
function initSelectConfigure() {
  const fieldKey = props.fieldMeta?.fieldKey ?? props.fieldMeta?.fieldName
  try {
    checkFieldMetaConfig()
  } catch (ex) {
    // TODO: replace with ServiceExceptionHelper.handleException when ported
    console.error(ex)
  }
  // TODO: replace jQuery typeahead:selected binding with a Vue-native solution
  // Original: $('#' + comSelectedId).on('typeahead:selected', function(evt, item) {
  //   vm.$set(vm.content.materialUIModel, 'mainMaterialUnitName', item.text);
  //   vm.$set(vm.content.materialUIModel, 'mainMaterialUnit', item.id);
  // });
  // TODO: TypeAheadHelper.init when ported
  console.warn('[TypeAheadField] initSelectConfigure: TypeAheadHelper / jQuery not yet ported', {
    element: `#${comSelectedId.value}`,
    fieldKey,
  })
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
  initSelectConfigure,
})
</script>

<template>
  <input
    :id="comSelectedId"
    type="text"
    class="form-control"
    :disabled="comDisabledFlag"
    v-model="fieldValue"
  />
</template>

<style scoped>
</style>
