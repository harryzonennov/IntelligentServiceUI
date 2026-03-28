<script setup lang="ts">
import { ref, reactive, computed, watch, onMounted, nextTick } from 'vue'

/**
 * Basic Field Element: ModalSelect2Field
 * Converted from Vue 2 Options API (Vue.extend + mixin Select2Field → AbsInput)
 * to Vue 3 Composition API (<script setup lang="ts">).
 *
 * ModalSelect2Field renders a <select> element together with a dynamically
 * resolved modal-selector component.  When the user triggers the selector the
 * modal opens, the selected object is written back through `setToValue`, and
 * both the v-model binding and any `fieldList` mappings are updated.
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
  settings?: ModalSelect2Settings
}

export interface PageMeta {
  parentVue?: unknown
  serviceManager?: unknown
}

export interface ModalSelect2Settings {
  uuidField?: string
  selectorType?: string
  fieldList?: unknown
  setValueCallback?: (objectValue: Record<string, unknown>) => void
  postLoadUrl?: string
  postSubModule?: unknown
  postLoadHandleModule?: unknown
  postCallback?: (result: { value: unknown }) => void
  getMetaDataUrl?: string | (() => string)
  method?: string
  requestData?: unknown
  addEmptyFlag?: boolean
  emptyId?: unknown
  multiple?: boolean
  fnSetInitKey?: (initValue: unknown) => void
  fnSetInitKeyForInvalid?: unknown
  formatMeta?: unknown
  formatMetaCallback?: unknown
  idField?: string
  textField?: string
  listSubPath?: string
  excludeExist?: {
    keyName: string
    keyPath: string
    existDataListPath: string
    parentVue: Record<string, unknown>
  }
  customMeta?: boolean | string
  excludeSrcKeyList?: unknown[]
  processEmptyCallback?: unknown
  processSelectOptions?: (rawResultList: unknown[]) => unknown[]
  valueCallback?: () => unknown
}

interface WatchHandler {
  templateId: string
  enableFlag?: boolean
  [key: string]: unknown
}

// ── Stub: ServiceModelSelector – remove when ported ───────────────────────────
// TODO: replace with real ServiceModelSelector when ported
const ServiceModelSelector = {
  SELECTOR_TYPE: {
    MaterialSkuSelect: 'material-sku-select',
  },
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
  settings?: ModalSelect2Settings
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: unknown): void
  (e: 'updatePrice', payload: { value: unknown; fieldName: string }): void
}>()

// ── Template ref ──────────────────────────────────────────────────────────────

/** Ref to the inner modal-selector component (bound via :ref="refCoreSelect"). */
const refCoreSelect = ref<{ initSelectModal?: () => void } | null>(null)

// ── Internal state ────────────────────────────────────────────────────────────

const coreUUID = ref('')

const meta = reactive<{
  fieldMeta: FieldMeta
  settings: ModalSelect2Settings | object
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
 * Resolves the <select> element's DOM id.
 * Strips a leading '#' if present so the id can be used in CSS selectors.
 */
const comSelectedId = computed(() => {
  const selectedId =
    props.fieldMeta?.selectId
      ? props.fieldMeta.selectId
      : `x_select2_${coreUUID.value}`
  if (!selectedId) return undefined
  return selectedId[0] === '#' ? selectedId.slice(1) : selectedId
})

/** Unique DOM id for the underlying <input> element (AbsInput fallback). */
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
  meta.settings = (value ?? {}) as ModalSelect2Settings
})

// ── Lifecycle (created) ───────────────────────────────────────────────────────

initCoreUUID()
// NOTE: initSubComponentsModal() registered Vue 2 global components — not needed in Vue 3 SFC.
// TODO: import and register MaterialTypeSelect, MaterialSkuSelect, MessageTemplateSelect,
//       WarehouseSelect when ServiceClassCheck helpers are ported.

// ── Lifecycle (mounted) ───────────────────────────────────────────────────────

onMounted(() => {
  meta.fieldMeta = (props.fieldMeta ?? {}) as FieldMeta
  meta.settings = (props.settings ?? {}) as ModalSelect2Settings
  checkFieldMetaConfig()
})

// ── AbsInput methods (inlined from mixin) ─────────────────────────────────────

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

/**
 * Returns the effective field key, preferring `settings.uuidField` over
 * `fieldMeta.fieldKey` or `fieldMeta.fieldName`.
 */
function getFieldKey(): string | undefined {
  const settings = getSelect2Settings()
  if (settings && (settings as ModalSelect2Settings).uuidField) {
    return (settings as ModalSelect2Settings).uuidField
  }
  return props.fieldMeta?.fieldKey ?? props.fieldMeta?.fieldName
}

/**
 * Returns the current display value, falling back to the key value stored in
 * `parentContent` when `fieldValue` is not yet set.
 */
function getValue(): unknown {
  return fieldValue.value ?? getFieldKeyValue()
}

/**
 * Programmatically sets the field value and triggers the Select2 widget.
 * @param newValue - Value to assign.
 */
function setValue(newValue: unknown) {
  emit('update:modelValue', newValue)
  // TODO: replace with ServiceUtilityHelper.triggerSelect when ported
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
 * Clears the field value, the key in `parentContent`, and the Select2 widget.
 * @param oSettings - Optional; `initValue` is used as the reset value.
 */
function clearValue(oSettings?: { initValue?: unknown }) {
  const initialValue = oSettings?.initValue ?? undefined
  emit('update:modelValue', initialValue)
  const fieldKey = getFieldKey()
  if (props.parentContent && fieldKey) {
    // TODO: replace with ServiceUtilityHelper / reactive mutation when ported
    ;(props.parentContent as Record<string, unknown>)[fieldKey] = initialValue
  }
  // TODO: replace with clearDefSearchSelectElements(['#' + comSelectedId.value]) when ported
}

/**
 * Triggers re-initialisation of the Select2 configuration after backend data
 * is loaded.
 * @param _oSettings - Implementation-specific options.
 */
function postUpdate(_oSettings?: unknown) {
  updateConfig()
}

/**
 * Updates the field configuration and re-initialises the Select2 widget.
 * @param oSettings - Optional settings / fieldMeta patch.
 */
function updateConfig(oSettings?: { fieldMeta?: FieldMeta; settings?: ModalSelect2Settings }) {
  if (oSettings) {
    if (oSettings.fieldMeta) {
      // TODO: replace with ServiceUtilityHelper.extendObject when ported
      meta.fieldMeta = { ...meta.fieldMeta, ...oSettings.fieldMeta } as FieldMeta
    }
    const newSettings = oSettings.settings ?? (oSettings.fieldMeta as FieldMeta | undefined)?.settings
    if (newSettings) {
      meta.settings = { ...meta.settings, ...newSettings }
    }
  }
  initSelectConfigure()
  nextTick(() => {
    loadMetaData()
  })
}

/** Returns the DOM `id` of the <select> element. */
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

// ── Select2 methods (inlined from Select2Field mixin) ─────────────────────────

/**
 * Returns the active Select2 settings, preferring `meta.settings` over
 * `meta.fieldMeta.settings` for faster rendering scenarios.
 */
function getSelect2Settings(): ModalSelect2Settings | undefined {
  return (Object.keys(meta.settings).length > 0
    ? meta.settings
    : (meta.fieldMeta as FieldMeta).settings) as ModalSelect2Settings | undefined
}

/**
 * Returns the key value stored in `parentContent` for the resolved field key.
 * Used as the initial selection value for the Select2 widget.
 */
function getFieldKeyValue(): unknown {
  const fieldKey = getFieldKey()
  if (!fieldKey || !props.parentContent) return undefined
  // TODO: replace with ServiceUtilityHelper.fetchObjValueByPath when ported
  return (props.parentContent as Record<string, unknown>)[fieldKey]
}

/**
 * Initialises (or re-initialises) the Select2 jQuery plugin on the <select>
 * element using the resolved settings.
 */
function initSelectConfigure() {
  const fieldKey = getFieldKey()
  const settings = getSelect2Settings()
  if (!settings) return
  // TODO: replace with ServiceUtilityHelper.initSelectConfig when ported
  console.warn('[ModalSelect2Field] initSelectConfigure: ServiceUtilityHelper not yet ported', {
    element: `#${comSelectedId.value}`,
    fieldKey,
    settings,
  })
}

/**
 * Default handler invoked when the key value is updated after a selection.
 * @param result - Selection result containing the new value.
 */
function setDefaultKeyHandler(result: { value: unknown }) {
  const fieldKey = getFieldKey()
  // TODO: replace with InputFieldUnion.setFieldValueWrapper when ported
  if (fieldKey && props.parentContent) {
    ;(props.parentContent as Record<string, unknown>)[fieldKey] = result.value
  }
  emit('update:modelValue', result.value)
}

/**
 * Default handler for the initial key value when the widget first renders.
 * @param initValue - The initial selection value.
 */
function setDefaultInitKeyHandler(initValue: unknown) {
  const fieldKey = getFieldKey()
  // TODO: replace with InputFieldUnion.setFieldValueWrapper when ported
  if (fieldKey && props.parentContent) {
    ;(props.parentContent as Record<string, unknown>)[fieldKey] = initValue
  }
}

/**
 * Resolves the correct `fnInitSetKey` function for metadata loading.
 * @param oSettings - Settings object that may supply a custom init-key handler.
 */
function getInitKeyHandlerWrapper(
  oSettings: ModalSelect2Settings,
): (initValue: unknown) => void {
  if (oSettings.fnSetInitKey) return oSettings.fnSetInitKey
  return setDefaultInitKeyHandler
}

/**
 * Loads metadata from the backend and populates the Select2 dropdown options.
 */
function loadMetaData() {
  const settings = getSelect2Settings()
  if (!settings) return
  if (!settings.getMetaDataUrl) return

  // TODO: replace with AsyncPage.getValueOrFunction when ported
  const requestUrl =
    typeof settings.getMetaDataUrl === 'function'
      ? settings.getMetaDataUrl()
      : settings.getMetaDataUrl

  if (settings.idField && settings.textField) {
    loadModelMetaWrapper({ url: requestUrl })
  } else {
    // TODO: replace with ServiceUtilityHelper.loadMetaRequest when ported
    console.warn('[ModalSelect2Field] loadMetaData: ServiceUtilityHelper.loadMetaRequest not yet ported', {
      url: requestUrl,
      settings,
    })
  }
}

/**
 * Special logic to load model-type metadata, with optional exclusion of
 * already-selected items.
 * @param oSettings - Contains the resolved `url` to fetch from.
 */
function loadModelMetaWrapper(oSettings: { url: string }) {
  const initValue = getFieldKeyValue()
  const settings = getSelect2Settings()
  if (!settings || !oSettings.url) return

  if (settings.excludeExist) {
    // TODO: replace with ServiceCollectionsHelper.traverseListInterrupt / filterArrayIndex when ported
    settings.processSelectOptions = (rawResultList: unknown[]) => {
      console.warn('[ModalSelect2Field] loadModelMetaWrapper: excludeExist processing not yet ported')
      return rawResultList
    }
  }

  // TODO: replace with ServiceUtilityHelper.loadMetaWithCustomReq / loadModelMetaRequest when ported
  console.warn('[ModalSelect2Field] loadModelMetaWrapper: ServiceUtilityHelper not yet ported', {
    url: oSettings.url,
    initValue,
    settings,
  })
}

// ── ModalSelect2 specific methods ─────────────────────────────────────────────

/**
 * Validates that required ModalSelect2 settings are present.
 * Logs errors for missing `settings` and `settings.uuidField`.
 */
function checkFieldMetaConfig() {
  const settings = getSelect2Settings()
  try {
    if (!settings) {
      // TODO: replace with ServiceExceptionHelper.raiseException when ported
      console.error('[ModalSelect2Field] checkFieldMetaConfig: missing "settings" for field', getFieldName())
    } else if (!settings.uuidField) {
      // TODO: replace with ServiceExceptionHelper.raiseException when ported
      console.error('[ModalSelect2Field] checkFieldMetaConfig: missing "settings.uuidField" for field', getFieldName())
    }
  } catch (ex) {
    // TODO: replace with ServiceExceptionHelper.handleException when ported
    console.error(ex)
  }
}

/**
 * Opens the modal selector by calling `initSelectModal` on the child ref.
 * Should be triggered by the user clicking the selector icon.
 */
function selectSelector() {
  refCoreSelect.value?.initSelectModal?.()
}

/**
 * Callback invoked when the user confirms a selection in the modal.
 * Writes the selected object's uuid field back through v-model and applies
 * any configured `fieldList` mappings.
 * @param objectValue - The selected model object returned by the modal.
 */
function setToValue(objectValue: Record<string, unknown>) {
  const settings = getSelect2Settings()
  if (!settings?.uuidField) return

  const newValue = objectValue[settings.uuidField]

  // TODO: replace with InputFieldUnion.setFieldValueWrapper when ported
  emit('update:modelValue', newValue)

  // Set value to select2 widget
  setValue(newValue)

  if (settings.setValueCallback) {
    settings.setValueCallback(objectValue)
  } else if (settings.fieldList && props.parentContent) {
    // TODO: replace with ServiceUtilityHelper.setSelect2ModelValue when ported
    console.warn('[ModalSelect2Field] setToValue: ServiceUtilityHelper.setSelect2ModelValue not yet ported', {
      uiModel: objectValue,
      parentContent: props.parentContent,
      fieldList: settings.fieldList,
    })
  }
}

/**
 * Resolves the modal selector component type from `settings.selectorType`.
 * Falls back to `ServiceModelSelector.SELECTOR_TYPE.MaterialSkuSelect`.
 */
function getModelSelectorType(): string {
  const settings = getSelect2Settings()
  const selectorType = settings?.selectorType
  if (!selectorType) {
    return ServiceModelSelector.SELECTOR_TYPE.MaterialSkuSelect
  }
  return selectorType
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
  setDefaultKeyHandler,
  setDefaultInitKeyHandler,
  selectSelector,
  setToValue,
})
</script>

<template>
  <span>
    <!--
      TODO: Replace :is="getModelSelectorType()" with an explicit <component :is="...">
            once MaterialTypeSelect / MaterialSkuSelect / etc. are imported as SFCs.
            The @selectResult event maps to the Vue 2 v-on:selectResult binding.
    -->
    <component
      :is="getModelSelectorType()"
      ref="refCoreSelect"
      @selectResult="setToValue"
    />
    <select
      :id="comSelectedId"
      class="form-control"
      :disabled="comDisabledFlag"
      v-model="fieldValue"
    ></select>
  </span>
</template>

<style scoped>
</style>
