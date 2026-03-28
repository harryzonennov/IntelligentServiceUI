/**
 * ServiceItemListControlHelper
 *
 * Converted from legacy Vue 2 JavaScript mixin (ServiceItemListControlHelper.js).
 * This file is NOT a Vue component — it exports a Vue 2 Options API mixin
 * configuration object for incremental migration.
 *
 * All methods are preserved faithfully from the original source.
 * Legacy globals that are not yet ported are stubbed as `unknown` with TODO
 * comments so TypeScript compilation does not fail.
 */

import { ServiceCollectionsHelper } from '@/utils/ServiceCollectionsHelper'
import { ServiceListControlHelper } from '@/components/common/controller/ServiceListControlHelper'

// ── defControlMinxin ──────────────────────────────────────────────────────────

/**
 * Vue 2 Options API mixin configuration for service item list page controllers.
 *
 * Extends `ServiceListControlHelper.defControlMixin` and overrides the i18n
 * config method to merge the `DocMatItemNode` foundation config from the
 * item-level service manager.
 *
 * All `this.$set` calls have been replaced with direct assignment. All
 * `this.$emit` and `this.$nextTick` calls are replaced with stubs.
 */
export const defControlMinxin: Record<string, unknown> = {
  mixins: [
    (ServiceListControlHelper as Record<string, unknown> | undefined)?.['defControlMixin'],
  ],

  methods: {
    /**
     * Returns the i18n configuration for the item list controller, merging the
     * `DocMatItemNode` foundation config into the config list from the service
     * manager.
     */
    getI18nConfig(this: Record<string, unknown>): Record<string, unknown> {
      const vm = this as unknown as {
        getServiceManager(): Record<string, (() => Record<string, unknown>) | undefined>
      }
      const serviceManager = vm.getServiceManager()
      if (serviceManager && serviceManager['getI18nItemConfig']) {
        const i18nItemConfig = (
          serviceManager['getI18nItemConfig'] as () => Record<string, unknown>
        )()
        i18nItemConfig['configList'] = ServiceCollectionsHelper.directMergeArray(
          i18nItemConfig['configList'] as unknown[],
          [{ path: 'foundation/', name: 'DocMatItemNode' }],
        )
        return i18nItemConfig
      }
      return {}
    },
  },
}

// ── Namespace export (drop-in replacement for legacy global) ──────────────────

/**
 * Namespace object matching the legacy `ServiceItemListControlHelper.xxx` call style.
 * Import this when existing code references `ServiceItemListControlHelper` as a whole.
 *
 * Prefer importing `defControlMinxin` directly where possible.
 */
export const ServiceItemListControlHelper = {
  defControlMinxin,
} as const
