<script setup lang="ts">
import { ref, reactive, computed, nextTick } from 'vue'
import { ServiceCollectionsHelper } from '@/utils/ServiceCollectionsHelper.ts'

/**
 * PanelProcessButtonArray — Process button strip component.
 * Converted from Vue 2 Options API (var PanelProcessButtonArray = Vue.extend({...})) to Vue 3 Composition API.
 *
 * Renders a row of action buttons whose metadata is either supplied directly
 * via `buttonMetaArray` or generated from a predefined `useCase` constant.
 * Legacy service globals are stubbed with TODO comments until ported.
 */

// ── TODO stubs ────────────────────────────────────────────────────────────────
// TODO: replace with real AsyncPage when ported
const AsyncPage = {
  getValueOrFunction: (value: unknown): unknown => {
    if (typeof value === 'function') return (value as () => unknown)()
    return value
  },
  getVueMethod: (opts: { functionName: string; parentVue: unknown }): ((...args: unknown[]) => void) | undefined => {
    // TODO: resolve method from parentVue when AsyncPage is ported
    void opts
    return undefined
  },
}
// TODO: replace with ProcessButtonArray when ported
const ProcessButtonArray = {
  convertButtonMetaToArray: (localSettings: Record<string, unknown>): ButtonMeta[] => {
    // TODO: real implementation delegates to ProcessButtonArray.convertButtonMetaToArray
    const processButtonMetaArray = localSettings.processButtonMetaArray as Record<string, RawButtonMeta> | undefined
    if (!processButtonMetaArray) return []
    return Object.entries(processButtonMetaArray).map(([id, meta]) => ({
      id,
      ...meta,
    }))
  },
}

// ── Types ─────────────────────────────────────────────────────────────────────

/** Raw shape of a single button definition as it arrives in buttonMetaArray. */
export interface RawButtonMeta {
  formatClass?: string
  callback?: string | ((...args: unknown[]) => void)
  btnTitle?: string
  iconClass?: string
  labelKey?: string
  label?: string
  btnClass?: string
  disableFlag?: boolean
}

/** Processed button meta as stored in the `cache.buttonMetaArray`. */
export interface ButtonMeta extends RawButtonMeta {
  id: string
  callback?: ((...args: unknown[]) => void) | undefined
}

export interface PageMeta {
  parentVue?: unknown
  serviceManager?: unknown
  panelButtonUseCase?: number
}

/** Use-case constants mirroring `PanelProcessButtonArray.USE_CASE`. */
export const USE_CASE = {
  EDIT_SAVE: 1,
  EXECUTE_CONFIRM: 2,
} as const

// ── Props & emits ─────────────────────────────────────────────────────────────

const props = defineProps<{
  /** Direct button meta object — when provided, skips use-case generation. */
  buttonMetaArray?: object | unknown[]
  /** Label object used to resolve `labelKey` entries in button metas. */
  label?: object
  /** Page-level meta (parentVue, serviceManager, etc.). */
  pageMeta?: PageMeta
  /**
   * Use-case constant that drives automatic button generation when
   * `buttonMetaArray` is not provided.
   * 1 = EDIT_SAVE, 2 = EXECUTE_CONFIRM
   */
  useCase?: number
}>()

// ── Internal state ─────────────────────────────────────────────────────────────

const coreUUID = ref<string | undefined>(undefined)
const constantBtnClass = ref('')

const cache = reactive<{
  processButtonMetaArray: Record<string, RawButtonMeta>
  buttonMetaArray: ButtonMeta[]
}>({
  processButtonMetaArray: {},
  buttonMetaArray: [],
})

// ── Initialise on creation (replaces `created` + `mounted`) ───────────────────

// TODO: remove Vue.component("panel-process-button-core", PanelProcessButtonCore) registration
postUpdate()
// `nextTick` equivalent for initial render — convertButtonMetaToArray is called inside postUpdate

// ── Computed ──────────────────────────────────────────────────────────────────

// (No extra computed properties beyond what is derived inside methods)

// ── Methods ───────────────────────────────────────────────────────────────────

/**
 * Generates the button metadata object for the current use case or from the
 * supplied `buttonMetaArray` prop.
 * @returns a record of button id → RawButtonMeta
 */
function generateButtonMeta(): Record<string, RawButtonMeta> {
  if (props.buttonMetaArray) {
    return props.buttonMetaArray as Record<string, RawButtonMeta>
  }
  const useCaseValue = props.useCase ?? USE_CASE.EDIT_SAVE
  if (useCaseValue === USE_CASE.EDIT_SAVE) {
    return genDefButtonMetaEditSave()
  }
  if (useCaseValue === USE_CASE.EXECUTE_CONFIRM) {
    return genDefButtonMetaExeConfirm()
  }
  return {}
}

/**
 * Returns the default button metadata for the Edit/Save use case.
 * Provides `save` and `navToEdit` buttons.
 */
function genDefButtonMetaEditSave(): Record<string, RawButtonMeta> {
  return {
    save: {
      formatClass: 'displayForEdit',
      callback: 'saveModule',
      iconClass: 'nmd nmd-sd-card content-green embedIcon',
      labelKey: 'save',
      btnClass: 'btn-lightblue1 save embed-secHeaderLeft',
    },
    navToEdit: {
      callback: 'navToEdit',
      labelKey: 'navToEdit',
      iconClass: 'nmd nmd-open-in-browser content-green embedIcon',
      btnClass: 'btn-lightblue1 nav-to-edit focus-info',
    },
  }
}

/**
 * Returns the default button metadata for the Execute/Confirm use case.
 * Provides `confirm` and `exit` buttons.
 */
function genDefButtonMetaExeConfirm(): Record<string, RawButtonMeta> {
  return {
    confirm: {
      formatClass: 'displayForEdit',
      callback: 'confirmToExecute',
      btnTitle: 'confirmToExecuteTitle',
      iconClass: 'md-play-circle-fill content-green embedIcon',
      labelKey: 'confirm',
      btnClass: 'btn-lightblue1  execute embed-secHeaderLeft ',
    },
    exit: {
      callback: 'exitModule',
      btnTitle: 'exitModuleTitle',
      labelKey: 'exit',
      iconClass: 'nmd nmd-cancel content-peach-red',
      btnClass: 'btn-lightblue1  exit btn-success-reverse',
    },
  }
}

/**
 * Refreshes `cache.processButtonMetaArray` from the current button meta source,
 * then schedules a conversion to the flat array used by the template.
 */
function postUpdate(): void {
  const processButtonMetaArray = generateButtonMeta()
  cache.processButtonMetaArray = processButtonMetaArray
  // TODO: merge custom buttonMetaArray into cache.processButtonMetaArray when logic is ported
  nextTick(() => {
    convertButtonMetaToArray()
  })
}

/**
 * Loads or refreshes button metadata (API hook).
 * @param oSettings - implementation-specific options (unused in stub)
 */
function loadMetaData(_oSettings?: unknown): void {
  const processButtonMetaArray = generateButtonMeta()
  cache.processButtonMetaArray = processButtonMetaArray
  // TODO: merge custom buttonMetaArray into cache.processButtonMetaArray when logic is ported
  nextTick(() => {
    convertButtonMetaToArray()
  })
}

/**
 * Returns the resolved CSS class or value for a button's `formatClass` property.
 * Delegates to `AsyncPage.getValueOrFunction`.
 * @param formatClass - raw formatClass from button meta (string or function)
 */
function itemFormatClass(formatClass: unknown): unknown {
  // TODO: replace with AsyncPage.getValueOrFunction when ported
  return AsyncPage.getValueOrFunction(formatClass)
}

/**
 * Returns the display title (tooltip) for the given button meta.
 * @param buttonMeta - the button meta object
 */
function getBtnTitle(buttonMeta: RawButtonMeta | undefined): string | undefined {
  if (!buttonMeta) return undefined
  return buttonMeta.btnTitle
}

/**
 * Returns the resolved display label for the given button meta.
 * Looks up `labelKey` in the `label` prop, then falls back to `buttonMeta.label`.
 * @param buttonMeta - the button meta object
 */
function getBtnLabel(buttonMeta: RawButtonMeta | undefined): string | undefined {
  if (!buttonMeta) return undefined
  if (buttonMeta.labelKey && props.label) {
    return (props.label as Record<string, string>)[buttonMeta.labelKey]
  }
  return buttonMeta.label
}

/**
 * Converts `cache.processButtonMetaArray` (object) into `cache.buttonMetaArray` (flat array).
 * Resolves each button's `callback` string to a Vue method on the parent page.
 * @param oSettings - optional overrides for processButtonMetaArray and label
 */
function convertButtonMetaToArray(oSettings?: {
  processButtonMetaArray?: Record<string, RawButtonMeta>
  labelContent?: unknown
  labelObject?: unknown
}): void {
  const localSettings: Record<string, unknown> = oSettings ? { ...oSettings } : {}
  localSettings.processButtonMetaArray = localSettings.processButtonMetaArray ?? cache.processButtonMetaArray
  localSettings.labelContent = localSettings.labelContent ?? props.label
  localSettings.labelObject = localSettings.labelObject ?? props.label

  // TODO: replace with ProcessButtonArray.convertButtonMetaToArray when ported
  const buttonMetaArray = ProcessButtonArray.convertButtonMetaToArray(localSettings as Record<string, unknown>)

  ServiceCollectionsHelper.traverseListInterrupt(buttonMetaArray, (buttonMetaRaw) => {
    const buttonMeta = buttonMetaRaw as ButtonMeta
    if (typeof buttonMeta.callback === 'string') {
      // TODO: replace with AsyncPage.getVueMethod when ported
      buttonMeta.callback = AsyncPage.getVueMethod({
        functionName: buttonMeta.callback,
        parentVue: props.pageMeta?.parentVue,
      }) ?? undefined
    }
  })

  cache.buttonMetaArray = buttonMetaArray
}

// ── Expose public API ─────────────────────────────────────────────────────────

defineExpose({
  postUpdate,
  loadMetaData,
  convertButtonMetaToArray,
})
</script>

<template>
  <span class="panel-process-button-array">
    <!--
      TODO: replace with <PanelProcessButtonCore> once that component is ported.
      Each button is rendered with its resolved label, icon, class, callback, and title.
    -->
    <template v-for="(buttonMeta, index) in cache.buttonMetaArray" :key="index">
      <button
        v-if="buttonMeta.id"
        type="button"
        :class="['btn', buttonMeta.btnClass]"
        :disabled="!!buttonMeta.disableFlag"
        :title="getBtnTitle(buttonMeta)"
        @click="buttonMeta.callback && buttonMeta.callback()"
      >
        <i v-if="buttonMeta.iconClass" :class="buttonMeta.iconClass"></i>
        {{ getBtnLabel(buttonMeta) }}
      </button>
    </template>
  </span>
</template>

<style scoped>
</style>
