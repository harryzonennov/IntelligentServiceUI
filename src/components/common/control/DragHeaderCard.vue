<script setup lang="ts">
import { computed } from 'vue'

/**
 * DragHeaderCard – a draggable portlet card that displays a title and icon in
 * a header-card layout.  Converted from Vue 2 Options API (Vue.extend) to
 * Vue 3 Composition API (<script setup lang="ts">).
 *
 * The `v-drag-and-drop` directive referenced in the original template is
 * a custom directive that must be registered globally (or imported) when
 * porting the drag-and-drop plugin to Vue 3.
 * TODO: register / import the v-drag-and-drop custom directive when ported.
 */

// ── Types ─────────────────────────────────────────────────────────────────────

export interface DragHeaderCardProps {
  /** Display text shown in the card header */
  text?: string
  /** CSS class(es) applied to the icon element */
  iconClass?: string
  /** Override column class; defaults to 'col-lg-2 m-l-15' */
  colClass?: string
}

// ── Props ─────────────────────────────────────────────────────────────────────

const props = defineProps<DragHeaderCardProps>()

// ── Computed ──────────────────────────────────────────────────────────────────

/**
 * Returns the column class for the card container.
 * Defaults to 'col-lg-2 m-l-15' when no override is provided.
 */
const comColClass = computed<string>(() => props.colClass ?? 'col-lg-2 m-l-15')

// ── Expose public API ──────────────────────────────────────────────────────────

defineExpose({
  comColClass,
})
</script>

<template>
  <!--
    TODO: v-drag-and-drop is a custom Vue 2 directive.
    Register / import the Vue 3 equivalent before using this component.
  -->
  <div class="portlet-card" :class="comColClass" v-drag-and-drop>
    <div class="row">
      <h5 class="portlet-title">
        <i :class="iconClass"></i>
        {{ text }}
      </h5>
    </div>
    <div class="clearfix"></div>
  </div>
</template>

<style scoped>
</style>
