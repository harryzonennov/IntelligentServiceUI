<script setup lang="ts">
import { computed } from 'vue'

/**
 * DragSideCard – a draggable portlet card displayed in a side-panel layout.
 * It shows a header with optional left/right icons, an edit action row, and a
 * body text line with an icon.
 *
 * Converted from Vue 2 Options API (Vue.extend) to Vue 3 Composition API
 * (<script setup lang="ts">).
 *
 * Notes:
 * - The `v-drag-and-drop` directive and the `dragObject` implicit variable
 *   referenced in the original template are from a custom drag-and-drop plugin.
 *   TODO: register / import the v-drag-and-drop directive when ported to Vue 3.
 * - `dragObject` was used directly in the original template without being
 *   declared; it is exposed as a slot or directive context value.
 *   TODO: clarify how dragObject is provided (directive binding, inject, etc.)
 *   and wire it up once the drag-and-drop plugin is ported.
 * - `showHeaderLeftIcon` and `editCallback` / `editModalCallback` are typed as
 *   String | Function to preserve the original flexibility; callers may pass
 *   either a boolean-evaluable string or a callable.
 */

// ── Types ─────────────────────────────────────────────────────────────────────

export interface DragSideCardProps {
  /** Title text shown in the card header */
  headerTitle?: string
  /** CSS class(es) for the right-side header icon */
  headerIconClass?: string
  /** CSS class(es) for the left-side header icon */
  headerLeftIconClass?: string
  /** CSS class(es) applied to the card header wrapper */
  headerClass?: string
  /** Body text shown beneath the header */
  text?: string
  /** CSS class(es) for the body icon */
  iconClass?: string
  /** Override column class; defaults to 'col-lg-2 m-l-15' */
  colClass?: string
  /**
   * Controls visibility of the left header icon.
   * May be a boolean string ('true'/'false') or a function returning boolean.
   * TODO: normalise to a plain boolean once callers are updated.
   */
  showHeaderLeftIcon?: string | ((...args: unknown[]) => boolean)
  /**
   * Callback invoked when the edit (pencil) action icon is clicked.
   * Receives the drag-object as its first argument.
   * TODO: type the dragObject argument once the drag-and-drop plugin is ported.
   */
  editCallback?: string | ((...args: unknown[]) => void)
  /**
   * Callback invoked when the settings (gear) action icon is clicked.
   * Receives the drag-object as its first argument.
   * TODO: type the dragObject argument once the drag-and-drop plugin is ported.
   */
  editModalCallback?: string | ((...args: unknown[]) => void)
}

// ── Props ─────────────────────────────────────────────────────────────────────

const props = defineProps<DragSideCardProps>()

// ── Computed ──────────────────────────────────────────────────────────────────

/**
 * Returns the column class for the card container.
 * Defaults to 'col-lg-2 m-l-15' when no override is provided.
 */
const comColClass = computed<string>(() => props.colClass ?? 'col-lg-2 m-l-15')

// ── Methods ───────────────────────────────────────────────────────────────────

/**
 * Invokes the editCallback prop (if it is a function) with the given drag object.
 * String-valued callbacks are not resolved here; call-site should pass functions.
 * @param dragObject - The draggable item context provided by the drag-and-drop directive.
 * TODO: resolve string callbacks via AsyncPage.getServiceMethod when ported.
 */
function handleEditCallback(dragObject: unknown): void {
  if (typeof props.editCallback === 'function') {
    props.editCallback(dragObject)
  }
  // TODO: handle string callback via AsyncPage.executeVueMethod when ported
}

/**
 * Invokes the editModalCallback prop (if it is a function) with the given drag object.
 * @param dragObject - The draggable item context provided by the drag-and-drop directive.
 * TODO: resolve string callbacks via AsyncPage.getServiceMethod when ported.
 */
function handleEditModalCallback(dragObject: unknown): void {
  if (typeof props.editModalCallback === 'function') {
    props.editModalCallback(dragObject)
  }
  // TODO: handle string callback via AsyncPage.executeVueMethod when ported
}

// ── Expose public API ──────────────────────────────────────────────────────────

defineExpose({
  comColClass,
  handleEditCallback,
  handleEditModalCallback,
})
</script>

<template>
  <!--
    TODO: v-drag-and-drop is a custom Vue 2 directive.
    Register / import the Vue 3 equivalent and wire up the dragObject context
    before using this component.

    Original: v-on:dragstart="(dragObject, $event)"
    In Vue 3, native dragstart events are handled with @dragstart.
    The dragObject context from the custom directive needs a directive-level
    binding – stubbed below with a dragstart placeholder.
  -->
  <div
    class="portlet-card"
    :class="headerClass"
    v-drag-and-drop
    @dragstart="(e) => e"
  >
    <div>
      <h5 class="portlet-title">
        <!-- Optional left icon -->
        <i v-show="showHeaderLeftIcon" :class="headerLeftIconClass"></i>
        <i :class="headerIconClass"></i>
        {{ headerTitle }}
      </h5>

      <!-- Edit action icons -->
      <div class="portlet-embeddAction">
        <!--
          TODO: replace null drag object with the real dragObject once the
          drag-and-drop directive is ported and provides context.
        -->
        <a @click="handleEditCallback(null)">
          <i class="md md-create content-green"></i>
        </a>
        <a @click="handleEditModalCallback(null)">
          <i class="fa fa-gear content-lightblue"></i>
        </a>
      </div>
    </div>

    <!-- Body row -->
    <div class="row">
      <p class="text-muted">
        <i :class="iconClass"></i>
        {{ text }}
      </p>
    </div>
  </div>
</template>

<style scoped>
</style>
