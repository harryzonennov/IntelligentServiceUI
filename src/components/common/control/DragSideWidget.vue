<script setup lang="ts">
import { computed } from 'vue'

/**
 * DragSideWidget – a draggable widget card that displays a summary item with a
 * title, value, reference link, admin info, and a date.
 *
 * Converted from Vue 2 Options API (Vue.extend) to Vue 3 Composition API
 * (<script setup lang="ts">).
 *
 * Notes:
 * - The original template contained several hard-coded strings (a UUID-style
 *   href, a Chinese name, a date) that are clearly placeholder / sample data.
 *   These have been preserved faithfully in the template below and annotated
 *   with TODO comments so that future implementors can replace them with
 *   dynamic bindings.
 * - The `comColClass` computed was present in the original component's data but
 *   was NOT used in the original template (the template hard-codes `col-md-3`).
 *   It is retained here for API compatibility; the template uses the hard-coded
 *   class to match the original rendering exactly.
 *   TODO: decide whether the template root should use comColClass or stay fixed.
 * - `showHeaderLeftIcon`, `editCallback`, `editModalCallback` are inherited
 *   from the same prop shape as DragSideCard; they are defined here for
 *   completeness but are not used in the original template.
 *   TODO: wire them into the template once the intended UX is clarified.
 */

// ── Types ─────────────────────────────────────────────────────────────────────

export interface DragSideWidgetProps {
  /** Title text shown in the widget header */
  headerTitle?: string
  /** CSS class(es) for the right-side header icon */
  headerIconClass?: string
  /** CSS class(es) for the left-side header icon */
  headerLeftIconClass?: string
  /** CSS class(es) applied to the card header wrapper */
  headerClass?: string
  /** Body value text shown in the widget */
  text?: string
  /** CSS class(es) for the body icon */
  iconClass?: string
  /** Override column class; defaults to 'col-lg-2 m-l-15' */
  colClass?: string
  /**
   * Controls visibility of the left header icon.
   * May be a boolean string ('true'/'false') or a function returning boolean.
   * TODO: this prop is not used in the original template; wire up when needed.
   */
  showHeaderLeftIcon?: string | ((...args: unknown[]) => boolean)
  /**
   * Callback invoked when an edit action is triggered.
   * TODO: this prop is not used in the original template; wire up when needed.
   */
  editCallback?: string | ((...args: unknown[]) => void)
  /**
   * Callback invoked when a modal-edit action is triggered.
   * TODO: this prop is not used in the original template; wire up when needed.
   */
  editModalCallback?: string | ((...args: unknown[]) => void)
}

// ── Props ─────────────────────────────────────────────────────────────────────

const props = defineProps<DragSideWidgetProps>()

// ── Computed ──────────────────────────────────────────────────────────────────

/**
 * Returns the column class for the card container.
 * Defaults to 'col-lg-2 m-l-15' when no override is provided.
 * NOTE: the original template does not use this computed; the root element is
 * hard-coded to `col-md-3`.  Kept for API compatibility.
 * TODO: align the template to use comColClass if that was the original intent.
 */
const comColClass = computed<string>(() => props.colClass ?? 'col-lg-2 m-l-15')

// ── Expose public API ──────────────────────────────────────────────────────────

defineExpose({
  comColClass,
})
</script>

<template>
  <!--
    NOTE: The original template hard-codes `col-md-3` rather than comColClass.
    This is preserved faithfully below.  See the TODO in the script block above.

    Several values inside this template are hard-coded sample/placeholder data
    from the original source:
      - The href UUID  → TODO: bind to a real document UUID prop.
      - "PUQ20220321001" → TODO: bind to a real document number prop.
      - "谢欣恒" (person name) → TODO: bind to a real owner/admin prop.
      - "2024-01-05" (date) → TODO: bind to a real date prop.
      - The widget DOM id "widget-union-98c01" → TODO: bind to a dynamic id prop.
  -->
  <div class="col-md-3">
    <div id="widget-union-98c01" class="widget-simple card-box active">
      <div class="clearfix">
        <!-- Header: title -->
        <div class="pull-left">
          <h4 class="popItem-label">
            <i class="fa fa-bookmark content-lightblue"></i>&nbsp;{{ headerTitle }}
          </h4>
        </div>

        <!-- Body: value text + reference document link -->
        <div class="pull-left m-l-15">
          <p>
            <i class="nmd nmd-add-shopping-cart content-green"></i>
            <span class="value-content content-darkblue">{{ text }}</span>
          </p>
          <p>
            <span class="popover-info">
              <i class="md md-chat content-greyblue"></i>
              <!--
                TODO: replace hard-coded href and link text with dynamic bindings.
                Original href:
                  PurchaseRequestMaterialItemEditor.html?&processMode=2&uuid=3914ce4b-e796-463f-b051-b266ab86528f
              -->
              <a
                href="PurchaseRequestMaterialItemEditor.html?&amp;processMode=2&amp;uuid=3914ce4b-e796-463f-b051-b266ab86528f"
                target="_blank"
              >
                PUQ20220321001
              </a>
            </span>
          </p>
        </div>

        <!-- Right column: admin/owner and date -->
        <div class="pull-right m-r-10">
          <p class="cs-admin-union">
            <!-- TODO: replace with dynamic admin/owner prop binding -->
            <i class="md md-perm-contact-cal content-darkblue"></i>
            <span class="value-content content-darkblue">谢欣恒</span>
          </p>
          <p class="cs-admin-union">
            <!-- TODO: replace with dynamic date prop binding -->
            <i class="md md-history content-orange"></i>
            <span class="value-content content-darkblue">2024-01-05</span>
          </p>
        </div>
      </div>

      <div class="lean-hr-seperate border-linkblue"></div>
    </div>
  </div>
</template>

<style scoped>
</style>
