<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ServiceUtilityHelper } from '@/utils/ServiceUtilityHelper.ts'
import { ServiceCollectionsHelper } from '@/utils/ServiceCollectionsHelper.ts'
import { AsyncPageStatic as AsyncPage } from '@/components/common/page/AsyncPage.vue'
import { ServiceExceptionHelper } from '@/utils/ServiceExceptionHelper'
import { ServiceVueUtility } from '@/utils/ServiceVueUtility'

/**
 * ModalSelect2Ele — Basic Field Element: modal-select2 element wrapper.
 * Converted from Vue 2 Options API (var ModalSelect2Ele = Vue.extend({...})) to Vue 3 Composition API.
 *
 * Extends AbsInputEle.  On mount, validates that `fieldMeta.popupConfigure` is present.
 * Injects a default postAction HTML snippet and postActionMethod into popupConfigure when absent.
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

// ── Types ─────────────────────────────────────────────────────────────────────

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

// Ref to the core modal-select sub-component (e.g. MaterialSkuSelect).
// TODO: replace with strongly-typed ref once sub-component is ported
const refCoreSelect = ref<{ initSelectModal?: () => void } | null>(null)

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

/** Input column class. */
const computedInputClass = computed((): string => {
  let defInputClass = 'col-md-7'
  if (!ServiceCollectionsHelper.checkNullList(props.fieldMeta?.postFieldMeta)) defInputClass = 'col-md-8'
  return props.inputClass ? props.inputClass : defInputClass
})

// ── Lifecycle ─────────────────────────────────────────────────────────────────

onMounted(() => {
  checkFieldMetaConfig()
})

// ── Methods ───────────────────────────────────────────────────────────────────

/**
 * Validates that `fieldMeta.popupConfigure` is present.
 * Raises a console exception (stubbed) if it is missing.
 */
function checkFieldMetaConfig(): void {
  try {
    if (!props.fieldMeta?.popupConfigure) {
      // TODO: replace with real ServiceExceptionHelper.raiseException when ported
      ServiceExceptionHelper.raiseException({
        exceptionType: ServiceExceptionHelper.EXCEPTION_TYPE.AsyncControlException,
        errorCode: 'para2MissPopupConfigureField',
        paras: [props.fieldMeta?.fieldName, 'popupConfigure'],
      })
    }
  } catch (ex) {
    ServiceExceptionHelper.handleException({
      handleCategory: ServiceExceptionHelper.HANDLE_CATEGORY.CONSOLE,
      exception: ex,
    })
  }
}

/**
 * Returns the popup configure object, injecting default `postAction` and
 * `postActionMethod` if they are not already set.
 */
function getFieldPopupConfigure(): PopupConfigure | undefined {
  if (props.fieldMeta?.popupConfigure) {
    const cfg = props.fieldMeta.popupConfigure
    if (!cfg.postAction) {
      cfg.postAction = getPostActionSlot()
    }
    if (!cfg.postActionMethod) {
      cfg.postActionMethod = postActionMethod
    }
    return cfg
  }
}

/**
 * Default post-action: opens the modal-select dialog on the core select sub-component.
 */
function postActionMethod(): void {
  // TODO: replace with getCoreInputField().selectSelector() when sub-component is ported
  refCoreSelect.value?.initSelectModal?.()
}

/**
 * Returns the default HTML string used for the post-action icon slot in the label.
 */
function getPostActionSlot(): string {
  return (
    ' <span  class=" item-quick-action lean-vertical-seperate border-lightblue"></span>' +
    '<i class="nmd nmd-find-replace post-label-action content-green m-l-3"  ></i>'
  )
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
  getFieldPopupConfigure,
  postActionMethod,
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
        <!-- Label with popup configure -->
        <!-- TODO: replace with <LabelEle :popup-configure="getFieldPopupConfigure()"> when ported -->
        <label :class="computedLabelClass">
          <i v-if="comLeftIcon" :class="comLeftIcon"></i>
          <span v-show="fieldMeta?.required" class="text-required">*</span>
          {{ labelValue }}
          <!-- Post-action icon slot (raw HTML from legacy) -->
          <!-- eslint-disable-next-line vue/no-v-html -->
          <span v-if="getFieldPopupConfigure()?.postAction" v-html="getFieldPopupConfigure()?.postAction" @click="postActionMethod"></span>
        </label>

        <div :class="computedInputClass">
          <!--
            TODO: replace with dynamic <service-model-selector :is="selectorType" ref="refCoreSelect">
            once ServiceModelSelector and sub-components (MaterialSkuSelect etc.) are ported.
          -->
          <!-- TODO: modal-select2 core selector placeholder -->
          <select class="form-control" :disabled="!!disabled" v-model="comFieldValue"></select>
        </div>
      </div>
    </form>
  </div>
</template>

<style scoped>
</style>
