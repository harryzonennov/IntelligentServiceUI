/**
 * SerDocumentControlHelper
 *
 * Converted from legacy Vue 2 JavaScript mixin (SerDocumentControlHelper.js).
 * This file is NOT a Vue component — it exports a Vue 2 Options API mixin
 * configuration object for document-level controller components during
 * incremental migration.
 *
 * All methods are preserved faithfully from the original source.
 * Legacy globals that are not yet ported are stubbed as `unknown` with TODO
 * comments so TypeScript compilation does not fail.
 */

import { ServiceUtilityHelper } from '@/utils/ServiceUtilityHelper'
import { ServiceCollectionsHelper } from '@/utils/ServiceCollectionsHelper'
import { DocumentConstants } from '@/utils/DocumentConstants'
import { DocumentManagerFactory } from '@/utils/DocumentManagerFactory'
import { ServiceStepTutorialHelper } from '@/utils/ServiceStepTutorialHelper'

/** @todo Replace with real jQuery ($) import or remove when DOM access is migrated */
const $ = undefined as unknown

// Suppress unused-variable warnings on stubs referenced only in TODO comments
void ServiceUtilityHelper
void ServiceCollectionsHelper
void $

// ── defControlMinxin ───────────────────────────────────────────────────────────

/**
 * Vue 2 Options API mixin configuration for service document controller
 * components.
 *
 * Inherits from ServiceEditorControlHelper.defControlMinxin and adds document
 * action lifecycle methods, display helpers, and URL initialisation.
 *
 * All `this.$nextTick` calls delegate to the component's own `$nextTick`.
 * All stubs that depend on unported modules are marked with TODO comments.
 */
export const defControlMinxin: Record<string, unknown> = {
  mixins: [
    // TODO: import ServiceEditorControlHelper.defControlMinxin and reference here
    // ServiceEditorControlHelper.defControlMinxin
  ],

  /**
   * Reactive data factory.
   * Returns the default state for document controller components.
   */
  data(): Record<string, unknown> {
    return {
      docActionConfigureList: [] as unknown[],
      getDocActionConfigureListURL: '' as string,
      getActionCodeMapURL: '' as string,
    }
  },

  computed: {},

  /** Initialises sub-components, sets default execution URLs, and loads the doc action list. */
  created(this: Record<string, unknown>): void {
    const vm = this as unknown as {
      initSubComponents(): void
      initDefaultDocExecutionURL(): void
      initDocActionConfigureList(): void
    }
    vm.initSubComponents()
    vm.initDefaultDocExecutionURL()
    vm.initDocActionConfigureList()
  },

  /** Runs optional select configure setup after the DOM is ready. */
  mounted(this: Record<string, unknown>): void {
    this['$nextTick'](function (this: Record<string, unknown>) {
      const vm = this as unknown as {
        initSelectConfigure?: () => void
      }
      if (vm.initSelectConfigure) { vm.initSelectConfigure() }
    })
  },

  methods: {
    /**
     * Initialises all required sub-components for this document controller.
     */
    initSubComponents(this: Record<string, unknown>): void {
      const vm = this as unknown as { initSubComponentService(): void }
      vm.initSubComponentService()
    },

    /**
     * Builds the step-tutorial configuration from the action code matrix and
     * initialises the step tutorial widget.
     *
     * @todo Replace `DocumentManagerFactory.DISPLAY_CLASS.DISPLAY` and
     *   `ServiceStepTutorialHelper.initStepTutorial` stubs with real imports.
     * @todo Replace `$(vm.getDefMessageContainer())` with a Vue 3 ref.
     */
    initDocumentStepTutorial(this: Record<string, unknown>): void {
      const vm = this as unknown as {
        getActionCodeMatrix(): Record<string, Record<string, unknown>>
        getDefActionCodeMatrix(): Record<string, Record<string, unknown>>
        displayForActionCodeCore(header: string, opts: Record<string, unknown>): unknown
        getStatus(): string | number
        getDefMessageContainer(): string
        label: Record<string, unknown>
      }

      const actionCodeMatrix = vm.getActionCodeMatrix()
      const keys = Object.keys(actionCodeMatrix)
      const length = keys.length
      const stepTutorialConfig: { configs: Record<string, unknown>[] } = { configs: [] }

      for (let i = 0; i < length; i++) {
        const actionCodeUnion = actionCodeMatrix[keys[i]]
        const defActionCodeUnit = vm.getDefActionCodeMatrix()[keys[i]]

        const notifyLabelKeyInGuide =
          actionCodeUnion['notifyLabelKeyInGuide'] ??
          (defActionCodeUnit ? defActionCodeUnit['notifyLabelKeyInGuide'] : undefined)
        const focusButtonInGuide =
          actionCodeUnion['focusButtonInGuide'] ??
          (defActionCodeUnit ? defActionCodeUnit['focusButtonInGuide'] : undefined)

        if (!notifyLabelKeyInGuide && !focusButtonInGuide) { continue }

        const configureUnit: Record<string, unknown> = {}
        configureUnit['actionCodeHeader'] = keys[i]

        // Arrow function not used here to preserve `this` binding matching the
        // original's `function()` — `this.actionCodeHeader` is the config unit.
        configureUnit['activeCallback'] = function (this: Record<string, unknown>) {
          // TODO: replace DocumentManagerFactory.DISPLAY_CLASS.DISPLAY stub
          const dmf = DocumentManagerFactory as Record<string, Record<string, unknown>> | undefined
          const displayClass = dmf?.['DISPLAY_CLASS']?.['DISPLAY']
          const checkResult = vm.displayForActionCodeCore(
            this['actionCodeHeader'] as string,
            {},
          )
          return checkResult === displayClass
        }

        if (notifyLabelKeyInGuide) {
          configureUnit['notificationMessages'] = []
          ;(configureUnit['notificationMessages'] as unknown[]).push({
            labelKey: notifyLabelKeyInGuide,
            context: notifyLabelKeyInGuide,
          })
        }
        if (focusButtonInGuide) {
          configureUnit['focusButtonArray'] = []
          ;(configureUnit['focusButtonArray'] as unknown[]).push(keys[i])
        }

        stepTutorialConfig.configs.push(configureUnit)
      }

      // TODO: replace ServiceStepTutorialHelper stub with real import
      ;(ServiceStepTutorialHelper as Record<string, (o: unknown) => void> | undefined)
        ?.initStepTutorial({
          stepTutorialConfig,
          labelObj: (vm.label as Record<string, unknown>)['actionNode'],
          getStatus: vm.getStatus,
          // TODO: replace $ stub with a Vue 3 template ref approach
          defaultMessageContainer: ($ as ((sel: string) => unknown) | undefined)?.(
            vm.getDefMessageContainer(),
          ),
        })
    },

    /**
     * Runs post-update UI model logic inside a `$nextTick` flush: calls the
     * base post-update and then refreshes the step tutorial widget.
     */
    postUpdateUIModel(this: Record<string, unknown>): void {
      const vm = this as unknown as {
        postUpdateUIModelBasic(): void
        initDocumentStepTutorial(): void
      }
      this['$nextTick'](function () {
        vm.postUpdateUIModelBasic()
        vm.initDocumentStepTutorial()
      })
    },

    /**
     * Sets i18n properties for the component by delegating to
     * `setDefI18nProperties`.
     *
     * @param fnCallback - Optional callback invoked once i18n setup is complete.
     */
    setI18nProperties(
      this: Record<string, unknown>,
      fnCallback?: () => void,
    ): void {
      const vm = this as unknown as { setDefI18nProperties(cb?: () => void): void }
      vm.setDefI18nProperties(fnCallback)
    },

    /**
     * Triggers the submit document action via the action code matrix.
     * @todo Replace DocumentConstants stub with real import.
     */
    submitService(this: Record<string, unknown>): void {
      const vm = this as unknown as { executeDocActionCore(header: unknown): void }
      vm.executeDocActionCore(
        DocumentConstants.StandardProperty?.DefDocActionCodeHeader?.['ACTION_SUBMIT'],
      )
    },

    /**
     * Triggers the revoke-submit document action via the action code matrix.
     * @todo Replace DocumentConstants stub with real import.
     */
    revokeSubmitService(this: Record<string, unknown>): void {
      const vm = this as unknown as { executeDocActionCore(header: unknown): void }
      vm.executeDocActionCore(
        DocumentConstants.StandardProperty?.DefDocActionCodeHeader?.['ACTION_REVOKE_SUBMIT'],
      )
    },

    /**
     * Triggers the reject-approve document action via the action code matrix.
     * @todo Replace DocumentConstants stub with real import.
     */
    rejectApproveService(this: Record<string, unknown>): void {
      const vm = this as unknown as { executeDocActionCore(header: unknown): void }
      vm.executeDocActionCore(
        DocumentConstants.StandardProperty?.DefDocActionCodeHeader?.['ACTION_REJECT_APPROVE'],
      )
    },

    /**
     * Triggers the approve document action via the action code matrix.
     * @todo Replace DocumentConstants stub with real import.
     */
    approveService(this: Record<string, unknown>): void {
      const vm = this as unknown as { executeDocActionCore(header: unknown): void }
      vm.executeDocActionCore(
        DocumentConstants.StandardProperty?.DefDocActionCodeHeader?.['ACTION_APPROVE'],
      )
    },

    /**
     * Triggers the count-approve document action via the action code matrix.
     * @todo Replace DocumentConstants stub with real import.
     */
    countApproveService(this: Record<string, unknown>): void {
      const vm = this as unknown as { executeDocActionCore(header: unknown): void }
      vm.executeDocActionCore(
        DocumentConstants.StandardProperty?.DefDocActionCodeHeader?.['ACTION_COUNTAPPROVE'],
      )
    },

    /**
     * Returns the display class string for the approve action, considering the
     * current render model and involved task status.
     *
     * @returns Display class value from `displayForActionCodeCore`.
     */
    displayForApprove(this: Record<string, unknown>): unknown {
      const vm = this as unknown as {
        displayForActionCodeCore(header: unknown, opts: Record<string, unknown>): unknown
        involveTaskStatus: unknown
      }
      return vm.displayForActionCodeCore(
        DocumentConstants.StandardProperty?.DefDocActionCodeHeader?.['ACTION_APPROVE'],
        { renderModel: { approve: {} }, involveTaskStatus: vm.involveTaskStatus },
      )
    },

    /**
     * Returns the display class string for the submit action.
     *
     * @returns Display class value from `displayForActionCodeCore`.
     */
    displayForSubmit(this: Record<string, unknown>): unknown {
      const vm = this as unknown as {
        displayForActionCodeCore(header: unknown, opts?: Record<string, unknown>): unknown
      }
      return vm.displayForActionCodeCore(
        DocumentConstants.StandardProperty?.DefDocActionCodeHeader?.['ACTION_SUBMIT'],
      )
    },

    /**
     * Returns the display class string for the delivery-complete action,
     * considering the current render model and involved task status.
     *
     * @returns Display class value from `displayForActionCodeCore`.
     */
    displayForDeliveryComplete(this: Record<string, unknown>): unknown {
      const vm = this as unknown as {
        displayForActionCodeCore(header: unknown, opts: Record<string, unknown>): unknown
        involveTaskStatus: unknown
      }
      return vm.displayForActionCodeCore(
        DocumentConstants.StandardProperty?.DefDocActionCodeHeader?.['ACTION_DELIVERY_DONE'],
        { renderModel: { deliveryDoneBy: {} }, involveTaskStatus: vm.involveTaskStatus },
      )
    },

    /**
     * Returns the display class string for the process-complete action.
     *
     * @returns Display class value from `displayForActionCodeCore`.
     */
    displayForComplete(this: Record<string, unknown>): unknown {
      const vm = this as unknown as {
        displayForActionCodeCore(header: unknown, opts: Record<string, unknown>): unknown
      }
      return vm.displayForActionCodeCore(
        DocumentConstants.StandardProperty?.DefDocActionCodeHeader?.['ACTION_PROCESS_DONE'],
        { renderModel: { processDone: {} } },
      )
    },

    /**
     * Returns the display class string for the revoke-submit action.
     *
     * @returns Display class value from `displayForActionCodeCore`.
     */
    displayForRevokeSubmit(this: Record<string, unknown>): unknown {
      const vm = this as unknown as {
        displayForActionCodeCore(header: unknown, opts?: Record<string, unknown>): unknown
      }
      return vm.displayForActionCodeCore(
        DocumentConstants.StandardProperty?.DefDocActionCodeHeader?.['ACTION_REVOKE_SUBMIT'],
      )
    },

    /**
     * Returns the display class string for the reject-approve action,
     * considering the current render model.
     *
     * @returns Display class value from `displayForActionCodeCore`.
     */
    displayForRejectApprove(this: Record<string, unknown>): unknown {
      const vm = this as unknown as {
        displayForActionCodeCore(header: unknown, opts: Record<string, unknown>): unknown
      }
      return vm.displayForActionCodeCore(
        DocumentConstants.StandardProperty?.DefDocActionCodeHeader?.['ACTION_REJECT_APPROVE'],
        { renderModel: { approve: {} } },
      )
    },

    /**
     * Returns the display class string for the count-approve action.
     *
     * @returns Display class value from `displayForActionCodeCore`.
     */
    displayForCountApprove(this: Record<string, unknown>): unknown {
      const vm = this as unknown as {
        displayForActionCodeCore(header: unknown, opts?: Record<string, unknown>): unknown
      }
      return vm.displayForActionCodeCore(
        DocumentConstants.StandardProperty?.DefDocActionCodeHeader?.['ACTION_COUNTAPPROVE'],
      )
    },

    /**
     * Sets `getDocActionConfigureListURL` and `executeDocActionURL` to their
     * default paths derived from `getPrefixURL()` if they have not already been
     * set by the consuming component.
     */
    initDefaultDocExecutionURL(this: Record<string, unknown>): void {
      const vm = this as unknown as {
        getDocActionConfigureListURL: string
        executeDocActionURL: string | undefined
        getPrefixURL(): string | undefined
      }
      if (!vm.getDocActionConfigureListURL) {
        vm.getDocActionConfigureListURL =
          '../' + vm.getPrefixURL() + '/getDocActionConfigureList.html'
      }
      if (!vm.executeDocActionURL) {
        vm.executeDocActionURL =
          '../' + vm.getPrefixURL() + '/executeDocAction.html'
      }
    },
  },
}

// ── Namespace export (drop-in replacement for legacy global) ──────────────────

/**
 * Namespace object matching the legacy `SerDocumentControlHelper.xxx` call style.
 * Import this when existing code references `SerDocumentControlHelper` as a whole.
 *
 * Prefer importing `defControlMinxin` directly where possible.
 */
export const SerDocumentControlHelper = {
  defControlMinxin,
} as const
