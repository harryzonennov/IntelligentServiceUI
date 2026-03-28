<script setup lang="ts">
/**
 * AsyncSearchUnion
 * Manages the search fields area within the core area of the page section
 * inside the <portlet-body> area. This is a search-specific variant of
 * AsyncEditUnion; in the original Vue 2 code it was a zero-config mixin
 * extension of AsyncEditUnion.
 *
 * All AsyncEditUnion logic is delegated to the AsyncEditUnion component via
 * a named slot. This thin wrapper exists so that consumers that reference
 * 'async-search-union' by name continue to work.
 *
 * Legacy service globals inherited from AsyncEditUnion are stubbed there:
 *   AsyncPage, ServiceUtilityHelper, ServiceVueUtility, ServiceCollectionsHelper,
 *   ServiceExceptionHelper, genRamdomPostIndex, AsyncSection
 */

// ── Types (re-exported for parents) ──────────────────────────────────────────

export interface SectionMeta {
  sectionId?: string
  titleLabelKey?: string
  embedProcessButtonMeta?: EmbedProcessButtonMeta
  [key: string]: unknown
}

export interface EmbedProcessButtonMeta {
  addDisableFlag?: unknown
  addTitle?: string
  addCallback?: unknown
  addLabel?: string
  postButtonMetaArray?: PostButtonMeta[]
  [key: string]: unknown
}

export interface PostButtonMeta {
  button: { callback?: unknown; btnTitle?: string; [key: string]: unknown }
  buttonGroup: { callback?: unknown; btnTitle?: string; [key: string]: unknown }[]
}

export interface PageMeta {
  parentVue?: unknown
  serviceManager?: unknown
  pageCategory?: string
}

export interface TabMeta {
  tabId?: string
  [key: string]: unknown
}

// ── Props ─────────────────────────────────────────────────────────────────────

const props = defineProps<{
  parentContent?: object | unknown[]
  parentVue?: object
  pageMeta?: PageMeta
  parentCompensation?: object
  tabMeta?: TabMeta
  sectionMeta?: SectionMeta
  labelObject?: object
  hidden?: boolean | string | ((...args: unknown[]) => boolean)
  refreshEditView?: ((...args: unknown[]) => unknown) | object | string
  errorHandle?: ((...args: unknown[]) => unknown) | object | string
  disabled?: boolean | string | ((...args: unknown[]) => boolean)
  unionClass?: string
  colClass?: string
  labelClass?: string
  inputClass?: string
  expandAreaConfig?: object
  parentMapMeta?: object
  modelValue?: string | number | object
  required?: string
}>()

// ── Expose (no additional public API beyond AsyncEditUnion) ───────────────────

defineExpose({})
</script>

<template>
  <!--
    AsyncSearchUnion is a thin alias of AsyncEditUnion scoped to the search
    union use-case.

    TODO: Replace this pass-through slot with a direct import of AsyncEditUnion
    once component registration is handled locally.
    The original source: var AsyncSearchUnion = Vue.extend({ mixins: [AsyncEditUnion] })
    with no additional properties.
  -->
  <span class="async-search-union">
    <slot />
  </span>
</template>

<style scoped>
</style>
