<script setup lang="ts">
import { computed } from 'vue'

/**
 * LabelEle — renders a field label in one of three modes:
 *   1. Popup label  — when `popupConfigure` is provided
 *   2. Help-icon label — when `helpKey` is provided (no popup)
 *   3. Plain label  — fallback
 *
 * Legacy globals (AsyncPage, ServiceClassCheck, ServiceUtilityHelper,
 * PopupLabel, LabelHelpIcon) are stubbed with TODO comments until
 * the corresponding utilities are ported to this project.
 */

// ── Types ─────────────────────────────────────────────────────────────────────

export interface PopupConfigure {
  /** CSS class applied to the popup label element. */
  popupLabelClass?: string
  /** Explicit document type for the popup. Takes priority over `documentTypePath`. */
  documentType?: string
  /** Path into `parentContent` to resolve the document type dynamically. */
  documentTypePath?: string
  /** Function reference describing the document's behaviour inside the popup. */
  documentFunction?: unknown
  /** Explicit popup window title. Takes priority over `popupTitlePath`. */
  popupTitle?: string
  /** Path into `labelObject` to resolve the popup title dynamically. */
  popupTitlePath?: string
  /** Explicit popup header title. Takes priority over `headerTitlePath`. */
  headerTitle?: string
  /** Path into `labelObject` to resolve the header title dynamically. */
  headerTitlePath?: string
  /** Explicit target UID passed to the popup. Takes priority over `targetUidPath`. */
  targetUid?: string | number | unknown[]
  /** Path into `parentContent` to resolve the target UID dynamically. */
  targetUidPath?: string
  /** Raw HTML string rendered as the post-action slot content. */
  postAction?: string
  /** Callback invoked when the post-action slot is clicked. */
  postActionMethod?: () => void
}

// ── Props ─────────────────────────────────────────────────────────────────────

const props = defineProps<{
  /** Icon shown to the left of the label text. Accepts a CSS class string or a function returning one. */
  leftIcon?: string | ((...args: unknown[]) => string)
  /** Icon shown to the right of the label text (reserved for future use). */
  rightIcon?: string
  /** The data object this label is associated with (used for path resolution). */
  labelObject?: object
  /** The parent document/form content (used for path resolution in popup helpers). */
  parentContent?: object | unknown[]
  /** The visible label text. */
  labelValue?: string
  /** When true or "true", renders a required marker (*) next to the label. */
  required?: string | boolean
  /** Help topic key — when present, renders the label with a help icon. */
  helpKey?: string
  /** CSS class(es) applied to the label element. Defaults to 'col-md-4 control-label'. */
  labelClass?: string
  /** When provided, switches the component into popup-label mode. */
  popupConfigure?: PopupConfigure
  /** Target UID forwarded to the popup (top-level shorthand for popupConfigure.targetUid). */
  targetUid?: string | number | unknown[]
}>()

// ── Computed ──────────────────────────────────────────────────────────────────

/** The resolved label text, or undefined if not provided. */
const comLabelValue = computed(() => props.labelValue ?? undefined)

/** The resolved label CSS class, falling back to the Bootstrap default. */
const computedLabelClass = computed(() =>
  props.labelClass ?? 'col-md-4 control-label'
)

/**
 * Resolves `leftIcon` — it may be a plain CSS class string or a function
 * that computes one at runtime.
 * TODO: replace with AsyncPage.getValueOrFunction when ported.
 */
const comLeftIcon = computed(() => {
  if (!props.leftIcon) return undefined
  if (typeof props.leftIcon === 'function') return props.leftIcon()
  return props.leftIcon
})

// ── Helpers ───────────────────────────────────────────────────────────────────

/** Returns true when a popup configuration object is present. */
function checkForPopup(): boolean {
  return !!props.popupConfigure
}

/** Returns true when a help key is provided, indicating the help-icon variant should render. */
function showHelpKey(): boolean {
  return !!props.helpKey
}

/**
 * Resolves the document type for the popup.
 * Uses the explicit `documentType` value if set; otherwise walks
 * `parentContent` using the `documentTypePath` string.
 * TODO: replace path resolution with ServiceUtilityHelper.fetchObjValueByPath when ported.
 */
function getPopupDocType(popupConfigure: PopupConfigure): unknown {
  if (popupConfigure.documentType) return popupConfigure.documentType
  if (popupConfigure.documentTypePath) {
    // TODO: replace with ServiceUtilityHelper.fetchObjValueByPath when ported
    return undefined
  }
}

/**
 * Resolves the popup window title.
 * Uses the explicit `popupTitle` value if set; otherwise walks
 * `labelObject` using the `popupTitlePath` string.
 * TODO: replace path resolution with ServiceUtilityHelper.fetchObjValueByPath when ported.
 */
function getPopupTitle(popupConfigure: PopupConfigure): unknown {
  if (popupConfigure.popupTitle) return popupConfigure.popupTitle
  if (popupConfigure.popupTitlePath) {
    // TODO: replace with ServiceUtilityHelper.fetchObjValueByPath when ported
    return undefined
  }
}

/**
 * Resolves the popup header title.
 * Uses the explicit `headerTitle` value if set; otherwise walks
 * `labelObject` using the `headerTitlePath` string.
 * TODO: replace path resolution with ServiceUtilityHelper.fetchObjValueByPath when ported.
 */
function getPopupHeaderTitle(popupConfigure: PopupConfigure): unknown {
  if (popupConfigure.headerTitle) return popupConfigure.headerTitle
  if (popupConfigure.headerTitlePath) {
    // TODO: replace with ServiceUtilityHelper.fetchObjValueByPath when ported
    return undefined
  }
}

/**
 * Resolves the target UID for the popup.
 * Uses the explicit `targetUid` value if set; otherwise walks
 * `parentContent` using the `targetUidPath` string.
 * TODO: replace path resolution with ServiceUtilityHelper.fetchObjValueByPath when ported.
 */
function getPopupTargetUid(popupConfigure: PopupConfigure): unknown {
  if (popupConfigure.targetUid) return popupConfigure.targetUid
  if (popupConfigure.targetUidPath) {
    // TODO: replace with ServiceUtilityHelper.fetchObjValueByPath when ported
    return undefined
  }
}

/**
 * Invokes the post-action callback defined in `popupConfigure`, if present.
 * Called when the user clicks the post-action slot area inside the popup label.
 */
function clickInPostAction(popupConfigure: PopupConfigure) {
  popupConfigure.postActionMethod?.()
}
</script>

<template>
  <span>

    <!-- Mode 1: popup label -->
    <span v-if="checkForPopup()">
      <!--
        TODO: replace with <PopupLabel> component import when ported.
        ServiceClassCheck.checkPopupLabel() guard from Vue 2 is dropped —
        in Vue 3 the component is either imported or it isn't.
      -->
      <popup-label
        :popup-label-class="popupConfigure!.popupLabelClass"
        :label-value="comLabelValue"
        :required-flag="required"
        :left-icon="comLeftIcon"
        :document-type="getPopupDocType(popupConfigure!)"
        :popup-title="getPopupTitle(popupConfigure!)"
        :target-uid="getPopupTargetUid(popupConfigure!)"
        :document-function="popupConfigure!.documentFunction"
        :header-title="getPopupHeaderTitle(popupConfigure!)"
        :label-class="computedLabelClass"
      >
        <template #postAction>
          <span
            v-if="popupConfigure!.postAction"
            v-html="popupConfigure!.postAction"
            @click="clickInPostAction(popupConfigure!)"
          />
        </template>
      </popup-label>
    </span>

    <!-- Mode 2 & 3: plain or help-icon label -->
    <span v-else>

      <!-- Mode 2: label with help icon -->
      <!--
        TODO: replace with <LabelHelpIcon> component import when ported.
        ServiceClassCheck.checkLabelHelpIcon() guard from Vue 2 is dropped.
      -->
      <label-help-icon
        v-if="showHelpKey()"
        :class="computedLabelClass"
        :left-icon="leftIcon"
        :label="comLabelValue"
        :required="required"
        :help-key="helpKey"
      />

      <!-- Mode 3: plain label -->
      <label v-else :class="computedLabelClass">
        <i v-if="leftIcon" :class="comLeftIcon" />
        <span v-show="required" class="text-required">*</span>
        {{ comLabelValue }}
        <slot name="rightContent" />
      </label>

    </span>

  </span>
</template>

<style scoped>
</style>
