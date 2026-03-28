/**
 * ServiceItemEditorHelper
 *
 * Converted from legacy Vue 2 JavaScript mixin (ServiceItemEditorHelper.js).
 * This file is NOT a Vue component — it exports a Vue 2 Options API mixin
 * configuration object for incremental migration.
 *
 * All methods are preserved faithfully from the original source.
 * Legacy globals that are not yet ported are stubbed as `unknown` with TODO
 * comments so TypeScript compilation does not fail.
 */

import { ServiceCollectionsHelper } from '@/utils/ServiceCollectionsHelper'
import { ServiceEditorControlHelper } from '@/components/common/controller/ServiceEditorControlHelper'

// ── defControlMinxin ──────────────────────────────────────────────────────────

/**
 * Vue 2 Options API mixin configuration for service item editor page controllers.
 *
 * Extends `ServiceEditorControlHelper.defControlMinxin` and overrides methods
 * to resolve URLs and i18n config from the item-level service manager.
 *
 * All `this.$set` calls have been replaced with direct assignment. All
 * `this.$emit` and `this.$nextTick` calls are replaced with stubs.
 */
export const defControlMinxin: Record<string, unknown> = {
  mixins: [
    (ServiceEditorControlHelper as Record<string, unknown> | undefined)?.['defControlMinxin'],
  ],

  /** Initialises item-specific sub-components on creation. */
  created(this: Record<string, unknown>): void {
    const vm = this as unknown as { initSubComponentsItem(): void }
    vm.initSubComponentsItem()
  },

  methods: {
    /**
     * Initialises all sub-components for the item editor (service-specific and basic).
     */
    initSubComponentsItem(this: Record<string, unknown>): void {
      const vm = this as unknown as {
        initSubComponentService(): void
        initSubComponentBasic(): void
      }
      vm.initSubComponentService()
      vm.initSubComponentBasic()
    },

    /**
     * Returns the URL prefix (item node instance ID) from the service manager.
     */
    getPrefixURL(this: Record<string, unknown>): string | undefined {
      const vm = this as unknown as {
        getServiceManager(): Record<string, (() => string) | undefined>
      }
      const serviceManager = vm.getServiceManager()
      if (serviceManager && serviceManager['getItemNodeInstId']) {
        return (serviceManager['getItemNodeInstId'] as () => string)()
      }
      return undefined
    },

    /**
     * Returns the default document item editor page URL from the service manager.
     */
    getEditPageURL(this: Record<string, unknown>): string | undefined {
      const vm = this as unknown as {
        getServiceManager(): Record<string, (() => string) | undefined>
      }
      const serviceManager = vm.getServiceManager()
      if (serviceManager && serviceManager['getDefaultDocumentItemEditorPage']) {
        return (serviceManager['getDefaultDocumentItemEditorPage'] as () => string)()
      }
      return undefined
    },

    /**
     * Returns the i18n configuration for the item editor, merging the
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

    /**
     * Initialises the help document list for the item editor using the
     * `initHelpDocumentWithDocFlow` method on the page ref.
     */
    initHelpDocumentList(this: Record<string, unknown>): void {
      const vm = this as unknown as {
        getBaseUUID(): string | undefined
        getPageRef(): Record<string, (uuid: string) => void>
      }
      const baseUUID = vm.getBaseUUID()
      if (baseUUID) {
        vm.getPageRef().initHelpDocumentWithDocFlow(vm.getBaseUUID()!)
      }
    },
  },
}

// ── Namespace export (drop-in replacement for legacy global) ──────────────────

/**
 * Namespace object matching the legacy `ServiceItemEditorHelper.xxx` call style.
 * Import this when existing code references `ServiceItemEditorHelper` as a whole.
 *
 * Prefer importing `defControlMinxin` directly where possible.
 */
export const ServiceItemEditorHelper = {
  defControlMinxin,
} as const
