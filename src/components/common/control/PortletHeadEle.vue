<script setup lang="ts">
import { ref } from 'vue'
import { ServiceUtilityHelper } from '@/utils/ServiceUtilityHelper.ts'
import { ServiceClassCheck } from '@/utils/ServiceClassCheck'

/**
 * PortletHeadEle — Portlet heading component.
 * Converted from Vue 2 Options API (var PortletHeadEle = Vue.extend({...})) to Vue 3 Composition API.
 *
 * Renders the standard portlet header bar with title, admin-data union,
 * message union, optional post-buttons, and collapse/remove controls.
 * Legacy service globals are stubbed with TODO comments until ported.
 */

// ── TODO stubs ────────────────────────────────────────────────────────────────
// TODO: replace with genRamdomPostIndex when ported
const genRamdomPostIndex = () => Math.random().toString(36).slice(2, 10)

// ── Types ─────────────────────────────────────────────────────────────────────

/** Button definition used in `postButtonMetaArray`. */
export interface PostButtonMeta {
  btnTitle?: string
  iconClass?: string
  btnClass?: string
  callback?: (...args: unknown[]) => void
}

export interface PageMeta {
  parentVue?: unknown
  serviceManager?: unknown
  panelButtonUseCase?: number
}

// ── Props ─────────────────────────────────────────────────────────────────────

const props = defineProps<{
  /** Icon class for the portlet title area. */
  titleIcon?: string
  /** Direct title string — takes precedence over titleLabelKey. */
  titleLabel?: string
  /** Object whose keys include labels (used with titleLabelKey). */
  labelObject?: object
  /** Key path into labelObject to resolve the title. */
  titleLabelKey?: string
  /** Help icon key for the portlet title. */
  helpKey?: string
  /** CSS id of the collapsible panel body element. */
  collapseId?: string
  /** UID of the user who last updated this document. */
  updatedByUid?: string
  /** Name of the user who last updated this document. */
  updatedByName?: string
  /** Date/time of the last update to this document. */
  updatedDate?: string
  /** Backend message/response object rendered by the message-data-union sub-component. */
  messageResponse?: object
  /** Page-level meta (parentVue, serviceManager, etc.). */
  pageMeta?: PageMeta
  /** Array of additional button definitions rendered after the message union. */
  postButtonMetaArray?: object | unknown[]
}>()

// ── Internal state ─────────────────────────────────────────────────────────────

const coreUUID = ref(genRamdomPostIndex())

// ── Methods ───────────────────────────────────────────────────────────────────

/**
 * Returns `true` when the `DocAdminDataUnion` sub-component class is available.
 * Used to conditionally render the admin-data block.
 */
function checkDocAdminDataUnion(): boolean {
  // TODO: replace with ServiceClassCheck.checkDocAdminDataUnion when ported
  return ServiceClassCheck.checkDocAdminDataUnion()
}

/**
 * Resolves and returns the title string for this portlet heading.
 * Prefers `titleLabel`; falls back to resolving `titleLabelKey` within `labelObject`.
 */
function getTitleLabel(): string | undefined {
  if (props.titleLabel) return props.titleLabel
  if (props.labelObject && props.titleLabelKey) {
    return ServiceUtilityHelper.fetchObjValueByPath(props.labelObject, props.titleLabelKey) as string | undefined
  }
}

/**
 * Returns the `href` target for the Bootstrap collapse toggle.
 * Prepends `#` to the configured `collapseId`.
 */
function getTargetCollapseId(): string {
  return `#${props.collapseId}`
}

// ── Expose public API ─────────────────────────────────────────────────────────

defineExpose({
  checkDocAdminDataUnion,
  getTitleLabel,
  getTargetCollapseId,
})
</script>

<template>
  <div class="portlet-heading bg-lightgrey">
    <!--
      TODO: replace with <PortTitleHelpIcon> once ported.
      Renders the title icon + label + optional help icon.
    -->
    <span class="portlet-title">
      <i v-if="titleIcon" :class="titleIcon"></i>
      <span class="caption-subject">{{ getTitleLabel() }}</span>
      <!-- TODO: render LabelHelpIcon / PortTitleHelpIcon for helpKey when ported -->
    </span>

    <!--
      TODO: replace with <DocAdminDataUnion> once ported.
      Shows updated-by uid/name and date.
    -->
    <span v-if="checkDocAdminDataUnion()" class="doc-admin-data-union-placeholder">
      <!-- updatedByUid={{ updatedByUid }} updatedByName={{ updatedByName }} updatedDate={{ updatedDate }} -->
    </span>

    <!--
      TODO: replace with <MessageDataUnion> once ported.
      Renders a backend message response block.
    -->
    <span v-if="messageResponse" class="message-data-union-placeholder">
      <!-- messageResponse stub -->
    </span>

    <!-- Post buttons -->
    <span v-if="postButtonMetaArray">
      <!--
        TODO: replace with <ButtonCore> once ported.
        Renders each button in postButtonMetaArray.
      -->
      <button
        v-for="(buttonMeta, i) in (postButtonMetaArray as PostButtonMeta[])"
        :key="i"
        type="button"
        :class="['btn', buttonMeta.btnClass]"
        :title="buttonMeta.btnTitle"
        @click="buttonMeta.callback && buttonMeta.callback()"
      >
        <i v-if="buttonMeta.iconClass" :class="buttonMeta.iconClass"></i>
      </button>
    </span>

    <!-- Portlet widget controls (reload / collapse / remove) -->
    <div class="portlet-widgets">
      <a href="javascript:;" data-toggle="reload">
        <i class="ion-refresh"></i>
      </a>
      <span class="divider"></span>
      <a :href="getTargetCollapseId()" data-toggle="collapse">
        <i class="ion-minus-round"></i>
      </a>
      <span class="divider"></span>
      <a href="#" data-toggle="remove">
        <i class="ion-close-round"></i>
      </a>
    </div>

    <div class="clearfix"></div>
  </div>
</template>

<style scoped>
</style>
