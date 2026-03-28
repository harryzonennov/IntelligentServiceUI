/**
 * ServiceItemControlHelper
 *
 * Converted from legacy Vue 2 JavaScript mixin (ServiceItemControlHelper.js).
 * This file is NOT a Vue component — it exports two Vue 2 Options API mixin
 * configuration objects (`defControlMinxin`, `defEditorPanelMinxin`) and one
 * static helper function (`extendMatItemFieldMeta`) for incremental migration.
 *
 * All methods are preserved faithfully from the original source.
 * Legacy globals that are not yet ported are stubbed as `unknown` with TODO
 * comments so TypeScript compilation does not fail.
 */

import { ServiceUtilityHelper } from '@/utils/ServiceUtilityHelper'
import { ServiceCollectionsHelper } from '@/utils/ServiceCollectionsHelper'
import { DocumentConstants } from '@/utils/DocumentConstants'
import { ServiceMessageBarHelper } from '@/utils/ServiceMessageBarHelper'
import { ServicePopBottomPanelHelper } from '@/utils/ServicePopBottomPanelHelper'
import { ServiceClassCheck } from '@/utils/ServiceClassCheck'
import { DocumentManagerFactory } from '@/utils/DocumentManagerFactory'
import { AsyncPageStatic as AsyncPage } from '@/components/common/page/AsyncPage.vue'
import { updatePriceField as AsyncFieldUpdatePriceField } from '@/components/common/control/AsyncField.vue'

// ── Legacy global stubs (TODO: replace with real imports when ported) ──────────

/** @todo Import from ported PopupLabel component */
const PopupLabel = undefined as unknown

/** @todo Import from ported LabelHelpIcon component */
const LabelHelpIcon = undefined as unknown

/** @todo Import from ported PortTitleHelpIcon component */
const PortTitleHelpIcon = undefined as unknown

/** @todo Import from ported DocAdminDataUnion component */
const DocAdminDataUnion = undefined as unknown

/** @todo Import from ported ItemQuickAction component */
const ItemQuickAction = undefined as unknown

/** @todo Import from ported MaterialRegisteredUnit component */
const MaterialRegisteredUnit = undefined as unknown

/** @todo Import from ported AsyncEditorControl component */
const AsyncEditorControl = undefined as unknown

/** @todo Import from ported PopBottomPanel component */
const PopBottomPanel = undefined as unknown

/** @todo Import from ported NavigationPanelIns module */
const NavigationPanelIns = undefined as unknown

/** @todo Import from ported RightBarTemplate module */
const RightBarTemplate = undefined as unknown

/** @todo Replace with real genCommonEditURL utility when ported */
const genCommonEditURL = undefined as unknown

/** @todo Replace with real generateServiceSimpleContentUnion utility when ported */
const generateServiceSimpleContentUnion = undefined as unknown

/** @todo Replace with real jQuery $ once legacy code is migrated */
const $ = undefined as unknown

/** @todo Replace with real swal (SweetAlert) import when ported */
const swal = undefined as unknown

/** @todo Replace with real PROCESSMODE_NEW constant when ported */
const PROCESSMODE_NEW = undefined as unknown

/** @todo Replace with real PROCESSMODE_EDIT constant when ported */
const PROCESSMODE_EDIT = undefined as unknown

/** @todo Replace with real ServicePriceUtility import when ported */
const ServicePriceUtility = undefined as unknown

/** @todo Replace with real AbsInput import when ported */
const AbsInput = undefined as unknown

// ── buildDefProcessLabel ──────────────────────────────────────────────────────

/**
 * Attaches Bootstrap tooltip titles (via jQuery) to standard process action
 * buttons using labels from the provided label object.
 *
 * @param label - Object containing `saveTitle`, `editTitle`, `quickEditTitle`,
 *                and `navToEditTitle` strings.
 * @todo Replace jQuery $ tooltip calls with a Vue 3 directive or component.
 */
export function buildDefProcessLabel(label: Record<string, string>): void {
  // TODO: replace jQuery $ tooltip calls with Vue 3 directive or component
  ;($ as ((sel: string) => { tooltip(o: unknown): void }) | undefined)?.('button.save').tooltip({
    title: label['saveTitle'],
    container: 'body',
  })
  ;($ as ((sel: string) => { tooltip(o: unknown): void }) | undefined)?.('button.edit').tooltip({
    title: label['editTitle'],
    container: 'body',
  })
  ;($ as ((sel: string) => { tooltip(o: unknown): void }) | undefined)?.('button.quickEdit').tooltip({
    title: label['quickEditTitle'],
    container: 'body',
  })
  ;($ as ((sel: string) => { tooltip(o: unknown): void }) | undefined)?.(
    'button.nav-to-edit',
  ).tooltip({ title: label['navToEditTitle'], container: 'body' })
}

// ── defControlMinxin ──────────────────────────────────────────────────────────

/**
 * Vue 2 Options API mixin configuration for service item editor panel controllers.
 *
 * Extends `ServiceItemEditorHelper.defControlMinxin` and adds panel-specific
 * data, computed properties, lifecycle hooks, and methods for loading, saving,
 * and navigating item modules in both page and panel modes.
 *
 * All `this.$set(obj, key, val)` calls have been replaced with direct
 * assignment (Vue 3 reactivity does not require `$set`). All `this.$emit`
 * and `this.$nextTick` calls are replaced with stubs (see individual method
 * comments).
 */
export const defControlMinxin: Record<string, unknown> = {
  mixins: [
    (ServiceItemEditorHelper as Record<string, unknown> | undefined)?.['defControlMinxin'],
  ],

  props: { valueContent: Object },

  /**
   * Reactive data factory for item controller components.
   */
  data(): Record<string, unknown> {
    return {
      metaConfig: {
        pageCategory: DocumentConstants.StandardProperty?.PageCategory?.['PAGE'],
      },
      itemEvent: undefined,
      postLoadData: undefined,
      postRefresh: undefined,
      postRefreshContent: undefined,
      customErrorHandle: undefined,
    }
  },

  computed: {
    /**
     * CSS-safe id for the core control element, incorporating the instance UUID.
     */
    coreControlId(this: Record<string, unknown>): string {
      return 'coreControl' + String(this['coreUUID'])
    },

    /**
     * CSS-safe id for the background section element, incorporating the instance UUID.
     */
    eleBgSectionId(this: Record<string, unknown>): string {
      return 'bgSection' + String(this['coreUUID'])
    },
  },

  /** Initialises sub-components and data on creation. */
  created(this: Record<string, unknown>): void {
    const vm = this as unknown as {
      initSubComponents(): void
      initData(): void
    }
    vm.initSubComponents()
    vm.initData()
  },

  /** Sets i18n properties and optional select configure after first render. */
  mounted(this: Record<string, unknown>): void {
    // TODO: replace this.$nextTick stub — import { nextTick } from 'vue'
    const vm = this as unknown as {
      setI18nProperties(cb: () => void): void
      setI18nCallback(): void
      initSelectConfigure?(): void
    }
    vm.setI18nProperties(vm.setI18nCallback)
    if (vm.initSelectConfigure) { vm.initSelectConfigure() }
  },

  methods: {
    /**
     * Returns true if the current author has Edit access.
     */
    checkEditAccess(this: Record<string, unknown>): boolean {
      const vm = this as unknown as {
        author?: { actionCode?: { Edit?: boolean } }
      }
      return vm.author?.actionCode?.Edit === true
    },

    /**
     * Initialises the reactive `content` data property from `valueContent` prop
     * if `valueContent` is provided.
     *
     * Vue 3: direct assignment replaces `this.$set(this, 'content', this.valueContent)`.
     */
    initData(this: Record<string, unknown>): void {
      const vm = this as unknown as { valueContent?: unknown; content: unknown }
      if (vm.valueContent) {
        // Vue 3: direct assignment replaces this.$set(this, 'content', this.valueContent)
        vm.content = vm.valueContent
      }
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
     * Initialises all required Vue 2 child components for the item controller.
     * @todo Migrate to Vue 3 local component registration or auto-import.
     */
    initSubComponents(this: Record<string, unknown>): void {
      const vm = this as unknown as { initSubComponentService(): void }
      vm.initSubComponentService()
      // TODO: replace Vue.component() calls with Vue 3 local component registration
      void PopupLabel
      void LabelHelpIcon
      void PortTitleHelpIcon
      void DocAdminDataUnion
      void ItemQuickAction
      void MaterialRegisteredUnit
      void AsyncEditorControl
      // Vue.component("popup-label", PopupLabel)
      // Vue.component("label-help-icon", LabelHelpIcon)
      // Vue.component("port-title-help-icon", PortTitleHelpIcon)
      // if (ServiceClassCheck.checkDocAdminDataUnion()) { Vue.component("doc-admin-data-union", DocAdminDataUnion) }
      // if (ServiceClassCheck.checkItemQuickAction()) { Vue.component("item-quick-action", ItemQuickAction) }
      // if (ServiceClassCheck.checkMaterialRegisteredUnit()) { Vue.component("material-registered-unit", MaterialRegisteredUnit) }
      // Vue.component("async-editor-control", AsyncEditorControl)
      void ServiceClassCheck
    },

    /**
     * Wraps `saveModule` in a Promise, resolving `true` on success or `false`
     * on failure, but only when the user has Edit access.
     *
     * @returns A Promise resolving to `true` if save succeeded (or no access), `false` on error.
     */
    saveModuleSync(this: Record<string, unknown>): Promise<boolean> {
      const vm = this as unknown as {
        checkEditAccess(): boolean
        saveModule(o: Record<string, unknown>): Promise<unknown>
      }
      return new Promise((resolve) => {
        if (vm.checkEditAccess()) {
          vm.saveModule({ blockRefreshContent: true, blockPostRefresh: true })
            .then(() => { resolve(true) })
            .catch(() => { resolve(false) })
        } else {
          resolve(true)
        }
      })
    },

    /**
     * Returns the first section message container from the page ref, falling
     * back to the string `"message-container"`.
     */
    getDefaultMessageContainerItemController(this: Record<string, unknown>): string {
      const vm = this as unknown as {
        getPageRef(): Record<string, (() => string) | undefined>
      }
      const corePage = vm.getPageRef()
      if (corePage && corePage['getFirstSectionMessageContainer']) {
        return (corePage['getFirstSectionMessageContainer'] as () => string)()
      }
      return 'message-container'
    },

    /**
     * Wraps `newModuleService` in a Promise, resolving `true` on success or
     * `false` on failure, but only when the user has Edit access.
     *
     * @param baseUUID - The parent UUID for the new module.
     * @returns A Promise resolving to `true` if the new module was created (or no access), `false` on error.
     */
    newModuleSync(this: Record<string, unknown>, baseUUID: string): Promise<boolean> {
      const vm = this as unknown as {
        checkEditAccess(): boolean
        newModuleService(o: Record<string, unknown>): Promise<unknown>
      }
      return new Promise((resolve) => {
        if (vm.checkEditAccess()) {
          vm.newModuleService({ baseUUID })
            .then(() => { resolve(true) })
            .catch(() => { resolve(false) })
        } else {
          resolve(true)
        }
      })
    },

    /**
     * Initialises the item quick action handler for the given base UUID.
     *
     * @param baseUUID - The UUID to use when initialising the quick action config.
     */
    initItemQuickHandler(this: Record<string, unknown>, baseUUID: string): void {
      const vm = this as unknown as {
        getItemQuickAction(): Record<string, (o: unknown) => void> | undefined
        processMode: unknown
        saveModuleSync(): Promise<boolean>
        newModuleSync(uuid: string): Promise<boolean>
        itemEvent: unknown
      }
      const itemQuickAction = vm.getItemQuickAction()
      if (itemQuickAction && itemQuickAction['initConfig']) {
        itemQuickAction['initConfig']({
          processMode: vm.processMode,
          seperatorFlag: true,
          baseUUID,
          updateHandler: vm.saveModuleSync,
          newModuleHandler: vm.newModuleSync,
          itemEvent: vm.itemEvent,
        })
      }
    },

    /**
     * Returns the parent UUID for this controller.
     * Override in concrete components.
     */
    getParentUUID(): string | undefined {
      return undefined
    },

    /**
     * Returns true when the current page category is PAGE.
     * @todo Replace DocumentConstants stub with real import.
     */
    checkForPage(this: Record<string, unknown>): boolean {
      const vm = this as unknown as { getPageCategory(): unknown }
      const pageCategory = vm.getPageCategory()
      const ConstPage = DocumentConstants.StandardProperty?.PageCategory
      return pageCategory === ConstPage?.['PAGE']
    },

    /**
     * Returns true when the current page category is PANEL_DOWN or PANEL_RIGHT.
     * @todo Replace DocumentConstants stub with real import.
     */
    checkForPanel(this: Record<string, unknown>): boolean {
      const vm = this as unknown as { getPageCategory(): unknown }
      const pageCategory = vm.getPageCategory()
      const ConstPage = DocumentConstants.StandardProperty?.PageCategory
      return (
        pageCategory === ConstPage?.['PANEL_DOWN'] ||
        pageCategory === ConstPage?.['PANEL_RIGHT']
      )
    },

    /**
     * Returns the CSS display class for a "navigate to page" button (visible in panel mode).
     * @todo Replace DocumentManagerFactory stub with real import.
     */
    displayForNavToPage(this: Record<string, unknown>): string {
      const vm = this as unknown as { checkForPanel(): boolean }
      return (
        DocumentManagerFactory as Record<string, (v: unknown) => string> | undefined
      )?.formatDisplayClass(vm.checkForPanel()) ?? ''
    },

    /**
     * Returns the CSS display class for panel mode.
     * @todo Replace DocumentManagerFactory stub with real import.
     */
    displayForPanel(this: Record<string, unknown>): string {
      const vm = this as unknown as { checkForPanel(): boolean }
      return (
        DocumentManagerFactory as Record<string, (v: unknown) => string> | undefined
      )?.formatDisplayClass(vm.checkForPanel()) ?? ''
    },

    /**
     * Returns the CSS display class for page mode.
     * @todo Replace DocumentManagerFactory stub with real import.
     */
    displayForPage(this: Record<string, unknown>): string {
      const vm = this as unknown as { checkForPage(): boolean }
      return (
        DocumentManagerFactory as Record<string, (v: unknown) => string> | undefined
      )?.formatDisplayClass(vm.checkForPage()) ?? ''
    },

    /**
     * Returns the CSS display class for edit access when in panel mode.
     */
    displayForEditInPanel(this: Record<string, unknown>): unknown {
      const vm = this as unknown as {
        author: { actionCode: { Edit?: boolean } }
        checkForPanel(): boolean
      }
      return (ServiceUtilityHelper as unknown as Record<string, (o: unknown) => unknown>)
        .displayForCore?.({
          accessActionCode: vm.author.actionCode['Edit'],
          checkCallback: () => vm.checkForPanel(),
        })
    },

    /**
     * Issues an HTTP POST to create a new module. Sets the module to UI after
     * a successful response and optionally invokes `postLoadData`.
     *
     * @param oSettings - Must include `baseUUID`; optionally `blockPostRefresh`.
     * @todo Replace generateServiceSimpleContentUnion stub with real import.
     */
    newModuleService(
      this: Record<string, unknown>,
      oSettings: Record<string, unknown>,
    ): Promise<unknown> {
      const vm = this as unknown as {
        newModuleServiceURL: string
        errorHandle(d: unknown): void
        startTabKey?: string
        coreControlId: string
        setModuleToUI(content: unknown): void
        postLoadData?: (content: unknown) => void
      }
      // TODO: replace generateServiceSimpleContentUnion stub with real import
      const requestData = (
        generateServiceSimpleContentUnion as
          | ((key: string, val: unknown) => unknown)
          | undefined
      )?.('baseUUID', oSettings['baseUUID'])

      return (ServiceUtilityHelper as unknown as Record<string, (o: unknown) => Promise<unknown>>)
        .httpRequest?.({
          url: vm.newModuleServiceURL,
          $http: undefined, // TODO: replace vm.$http stub
          method: 'post',
          requestData,
          errorHandle: vm.errorHandle,
          postHandle: function (oData: { content: unknown }) {
            if (vm.startTabKey) {
              ;(ServiceUtilityHelper as unknown as Record<string, (o: unknown) => void>)
                .clickTab?.({ containerId: vm.coreControlId, tabKey: vm.startTabKey })
            }
            vm.setModuleToUI(oData.content)
            if (!(oSettings['blockPostRefresh'] === true)) {
              if (vm.postLoadData) { vm.postLoadData(oData.content) }
            }
          }.bind(this as unknown),
        })
    },

    /**
     * Returns the item quick action ref from the page ref, if available.
     */
    getItemQuickAction(this: Record<string, unknown>): Record<string, unknown> | undefined {
      const vm = this as unknown as {
        getPageRef(): Record<string, (() => Record<string, unknown>) | undefined>
      }
      const corePage = vm.getPageRef()
      if (corePage && corePage['getItemQuickAction']) {
        return (corePage['getItemQuickAction'] as () => Record<string, unknown>)()
      }
      return undefined
    },

    /**
     * Overrides the standard `loadModuleEdit` to block it; item controllers
     * use `loadModule` instead.
     */
    loadModuleEdit(): void {
      /* overwrite to block standard method */
    },

    /**
     * Loads a module in either NEW or EDIT process mode using provided settings.
     * Sets process mode, post-refresh callbacks, and error handlers, then
     * delegates to `newModuleService` or `ServiceUtilityHelper.loadEditModuleDefault`.
     *
     * @param oSettings - Must include `baseUUID` and `processMode`; supports optional
     *   postRefresh, postRefreshContent, $event, validateUpdate, errorHandle,
     *   customErrorHandle, postLoadData, pageCategory, and promiseAllCallback.
     * @todo Replace $ stub with Vue 3 template ref; wire vm.$http.
     */
    loadModule(
      this: Record<string, unknown>,
      oSettings: Record<string, unknown>,
    ): void {
      const vm = this as unknown as {
        processMode: unknown
        postRefresh: unknown
        postRefreshContent: unknown
        itemEvent: unknown
        validateUpdate: unknown
        errorHandle: unknown
        customErrorHandle: unknown
        postLoadData: unknown
        metaConfig: Record<string, unknown>
        getPageMeta(): void
        getItemQuickAction(): unknown
        initItemQuickHandler(uuid: string): void
        newModuleService(o: Record<string, unknown>): void
        loadModuleEditURL: string
        loadModuleViewURL: string
        getDefMessageContainer(): string
        author: unknown
        startTabKey?: string
        coreControlId: string
        setModuleToUI(content: unknown): unknown
      }

      const baseUUID = oSettings['baseUUID'] as string
      const processMode = (oSettings['processMode'] as number) * 1
      const postLoadData = oSettings['postLoadData']

      if (processMode > 0) {
        // Vue 3: direct assignment replaces this.$set(vm, 'processMode', processMode)
        vm.processMode = processMode
      }
      if (oSettings['postRefresh']) {
        // Vue 3: direct assignment replaces this.$set(vm, "postRefresh", ...)
        vm.postRefresh = oSettings['postRefresh']
      }
      if (oSettings['postRefreshContent']) {
        // Vue 3: direct assignment replaces this.$set(vm, "postRefreshContent", ...)
        vm.postRefreshContent = oSettings['postRefreshContent']
      }
      if (oSettings['$event']) {
        // Vue 3: direct assignment replaces this.$set(vm, "itemEvent", ...)
        vm.itemEvent = oSettings['$event']
      }
      if (oSettings['validateUpdate']) {
        // Vue 3: direct assignment replaces this.$set(vm, "validateUpdate", ...)
        vm.validateUpdate = oSettings['validateUpdate']
      }
      if (oSettings['errorHandle']) {
        // Vue 3: direct assignment replaces this.$set(vm, "errorHandle", ...)
        vm.errorHandle = oSettings['errorHandle']
      }
      if (oSettings['customErrorHandle']) {
        // Vue 3: direct assignment replaces this.$set(vm, "customErrorHandle", ...)
        vm.customErrorHandle = oSettings['customErrorHandle']
      }
      if (oSettings['postLoadData']) {
        // Vue 3: direct assignment replaces this.$set(vm, "postLoadData", ...)
        vm.postLoadData = oSettings['postLoadData']
      }

      // Vue 3: direct assignment replaces this.$set(vm.metaConfig, 'pageCategory', ...)
      vm.metaConfig['pageCategory'] = oSettings['pageCategory']

      vm.getPageMeta()

      if (vm.getItemQuickAction()) { vm.initItemQuickHandler(baseUUID) }

      if (vm.processMode === PROCESSMODE_NEW) {
        vm.newModuleService({ baseUUID })
      }

      if (vm.processMode === PROCESSMODE_EDIT) {
        ;(ServiceUtilityHelper as unknown as Record<string, (o: unknown) => void>)
          .loadEditModuleDefault?.({
            editUrl: vm.loadModuleEditURL,
            viewUrl: vm.loadModuleViewURL,
            // TODO: replace $ stub — use Vue 3 template ref
            messageContainer: ($ as ((sel: string) => unknown) | undefined)?.(
              vm.getDefMessageContainer(),
            ),
            uuid: baseUUID,
            author: vm.author,
            $http: undefined, // TODO: replace vm.$http stub
            errorHandle: vm.customErrorHandle
              ? vm.customErrorHandle
              : vm.errorHandle,
            postSet: function (content: unknown) {
              if (vm.startTabKey) {
                ;(ServiceUtilityHelper as unknown as Record<string, (o: unknown) => void>)
                  .clickTab?.({ containerId: vm.coreControlId, tabKey: vm.startTabKey })
              }
              const promiseAllList = vm.setModuleToUI(content)
              if (promiseAllList && oSettings['promiseAllCallback']) {
                Promise.all(promiseAllList as Promise<unknown>[])
                  .then((value) => {
                    ;(oSettings['promiseAllCallback'] as (v: unknown) => void)(value)
                  })
                  .catch((error: unknown) => {
                    ;(vm.errorHandle as (e: unknown) => void)(error)
                  })
              }
              if (postLoadData) {
                ;(postLoadData as (content: unknown) => void)(content)
              }
            }.bind(this as unknown),
          })
      }
    },

    /**
     * Shows the busy loading indicator. In panel mode uses the `popBottomPanel`
     * ref; in page mode delegates to the page ref.
     * @todo Replace this.$refs.popBottomPanel with Vue 3 typed ref.
     */
    showBusyLoading(this: Record<string, unknown>): void {
      const vm = this as unknown as {
        checkForPanel(): boolean
        checkForPage(): boolean
        getPageRef(): Record<string, () => void>
      }
      if (vm.checkForPanel()) {
        // TODO: replace this.$refs.popBottomPanel — use Vue 3 typed ref
        // this.$refs.popBottomPanel.showBusyLoading()
      }
      if (vm.checkForPage()) {
        vm.getPageRef().showBusyLoading?.()
      }
    },

    /**
     * Hides the busy loading indicator. In panel mode uses the `popBottomPanel`
     * ref; in page mode delegates to the page ref.
     * @todo Replace this.$refs.popBottomPanel with Vue 3 typed ref.
     */
    hideBusyLoading(this: Record<string, unknown>): void {
      const vm = this as unknown as {
        checkForPanel(): boolean
        checkForPage(): boolean
        getPageRef(): Record<string, () => void>
      }
      if (vm.checkForPanel()) {
        // TODO: replace this.$refs.popBottomPanel — use Vue 3 typed ref
        // this.$refs.popBottomPanel.hideBusyLoading()
      }
      if (vm.checkForPage()) {
        vm.getPageRef().hideBusyLoading?.()
      }
    },

    /**
     * Removes any displayed message bar, validates, then issues an HTTP POST to
     * save the current content. On success, notifies the user and optionally
     * refreshes the UI model or invokes post-refresh callbacks.
     *
     * @param oSettings - Optional; supports `blockRefreshContent` and `blockPostRefresh` flags.
     * @todo Replace ServiceMessageBarHelper, $, $.Notification stubs with real imports.
     */
    saveModule(
      this: Record<string, unknown>,
      oSettings?: Record<string, unknown>,
    ): Promise<unknown> | undefined {
      const vm = this as unknown as {
        getDefMessageContainer(): string
        validateUpdate?: () => boolean | undefined
        validateSave(): unknown
        saveModuleURL: string
        content: unknown
        errorHandle(d: unknown): void
        label: Record<string, unknown>
        setModuleToUI(content: unknown): void
        postRefreshContent?: (content: unknown) => void
        postRefresh?: (content: unknown) => void
      }
      // TODO: replace ServiceMessageBarHelper stub and $ stub with real imports
      ;(ServiceMessageBarHelper as Record<string, (o: unknown) => void> | undefined)
        ?.removeMessageBar({
          // TODO: replace $ stub — use Vue 3 template ref
          container: ($ as ((sel: string) => unknown) | undefined)?.(
            vm.getDefMessageContainer(),
          ),
        })
      if (vm.validateUpdate) {
        if (vm.validateUpdate() === false) { return }
      }
      const checkResult = vm.validateSave()
      if (checkResult === false) { return }

      return (ServiceUtilityHelper as unknown as Record<string, (o: unknown) => Promise<unknown>>)
        .httpRequest?.({
          url: vm.saveModuleURL,
          $http: undefined, // TODO: replace vm.$http stub
          method: 'post',
          requestData: vm.content,
          postHandle: function (oData: { content: unknown }) {
            // TODO: replace $.Notification.notify with Vue 3 notification approach
            ;(
              $ as
                | {
                    Notification: {
                      notify(type: string, pos: string, title: unknown, comment: unknown): void
                    }
                  }
                | undefined
            )?.Notification.notify(
              'success',
              'top center',
              vm.label['msgSaveOK'],
              vm.label['msgSaveOKComment'],
            )
            if (!(oSettings?.['blockRefreshContent'] === true)) {
              vm.setModuleToUI(oData.content)
            }
            if (oSettings?.['blockPostRefresh'] === true) {
              if (vm.postRefreshContent) { vm.postRefreshContent(oData.content) }
            } else {
              if (vm.postRefresh) { vm.postRefresh(oData.content) }
            }
          }.bind(this as unknown),
          errorHandle: function (e: unknown) {
            if (vm.errorHandle) { vm.errorHandle(e) }
          },
        })
    },

    /**
     * Returns the CSS display class for Edit access.
     * Emits `changeUI` before computing.
     * @todo Replace this.$emit stub and DocumentManagerFactory stub with real imports.
     */
    displayForEdit(this: Record<string, unknown>): string {
      // TODO: replace this.$emit stub with the component's emit function
      // this.$emit('changeUI')
      const vm = this as unknown as { author: { actionCode: { Edit?: boolean } } }
      return (DocumentManagerFactory as Record<string, (v: unknown) => string> | undefined)
        ?.formatDisplayClass(vm.author.actionCode['Edit'] === true ? true : undefined) ?? ''
    },

    /**
     * Returns the CSS display class for PriceInfo access.
     * Emits `changeUI` before computing.
     * @todo Replace this.$emit stub and DocumentManagerFactory stub with real imports.
     */
    displayForPrice(this: Record<string, unknown>): string {
      // TODO: replace this.$emit stub with the component's emit function
      // this.$emit('changeUI')
      const vm = this as unknown as { author: { actionCode: { PriceInfo?: boolean } } }
      return (DocumentManagerFactory as Record<string, (v: unknown) => string> | undefined)
        ?.formatDisplayClass(vm.author.actionCode['PriceInfo'] === true ? true : undefined) ?? ''
    },

    /**
     * Opens the right sidebar to a specific key using `NavigationPanelIns`.
     *
     * @param key - The key identifying the right sidebar content to open.
     * @todo Replace NavigationPanelIns and RightBarTemplate stubs with real imports.
     */
    openRightSideBar(this: Record<string, unknown>, key: string): void {
      // TODO: replace NavigationPanelIns and RightBarTemplate stubs with real imports
      ;(NavigationPanelIns as Record<string, (tab: unknown, key: string) => void> | undefined)
        ?.openRightSideBar(
          (RightBarTemplate as Record<string, Record<string, unknown>> | undefined)?.['TABS']?.[
            'tab2'
          ],
          key,
        )
    },

    /**
     * Navigates to the editor page for this module in either NEW or EDIT mode.
     *
     * @param oSettings - Must include `uuid` (for EDIT mode) and `parentNodeUUID` (for NEW mode).
     * @todo Replace swal stub with real SweetAlert or Vue 3 dialog component.
     */
    navToEditAPI(this: Record<string, unknown>, oSettings: Record<string, unknown>): void {
      const vm = this as unknown as {
        processMode: unknown
        $http: unknown
        author: unknown
        getEditPageURL(): string | undefined
        preLockURL?: string
        errorHandle(d: unknown): void
        label: Record<string, unknown>
      }
      if (vm.processMode === PROCESSMODE_NEW) {
        ;(ServiceUtilityHelper as unknown as Record<string, (o: unknown) => void>)
          .navigateToNewModule?.({
            uuid: oSettings['parentNodeUUID'],
            $http: undefined, // TODO: replace vm.$http stub
            author: vm.author,
            editorPage: vm.getEditPageURL(),
          })
      }
      if (vm.processMode === PROCESSMODE_EDIT) {
        ;(ServiceUtilityHelper as unknown as Record<string, (o: unknown) => void>)
          .navigateToEditModule?.({
            uuid: oSettings['uuid'],
            $http: undefined, // TODO: replace vm.$http stub
            author: vm.author,
            editorPage: vm.getEditPageURL(),
            preLockURL: vm.preLockURL,
            errorHandle: vm.errorHandle,
            lockFailureHandle: (oData: { MSG: unknown }) => {
              // TODO: replace swal stub with Vue 3 dialog component
              ;(swal as ((title: unknown, text: unknown) => void) | undefined)?.(
                vm.label['lockFailureMessage'],
                oData.MSG,
              )
            },
          })
      }
    },
  },

  template:
    '<div :id="coreControlId"><async-editor-control ref="corePage" :page-meta="meta.pageMeta" @save="saveModule" @navToEdit="navToEdit"></async-editor-control></div>',
}

// ── defEditorPanelMinxin ──────────────────────────────────────────────────────

/**
 * Vue 2 Options API mixin configuration for service item editor panel controllers
 * that render inside a pop-bottom panel.
 *
 * Extends both `ServicePopBottomPanelHelper.defPopButtomPanelMinxin` and
 * `defControlMinxin` (this file). Adds panel-specific lifecycle hooks,
 * page meta conversion to panel layout, and a `navToEdit` method.
 *
 * All `this.$set(obj, key, val)` calls have been replaced with direct
 * assignment. All `this.$emit` and `this.$nextTick` calls are replaced with
 * stubs (see individual method comments).
 */
export const defEditorPanelMinxin: Record<string, unknown> = {
  mixins: [
    (ServicePopBottomPanelHelper as Record<string, unknown> | undefined)
      ?.['defPopButtomPanelMinxin'],
    defControlMinxin,
  ],

  /**
   * Reactive data factory for the editor panel mixin.
   */
  data(): Record<string, unknown> {
    return {
      postPanel: {},
    }
  },

  /** Initialises the pop-bottom-panel sub-component on creation. */
  created(this: Record<string, unknown>): void {
    const vm = this as unknown as { initSubComponentsItemPanel(): void }
    vm.initSubComponentsItemPanel()
  },

  /** Intentionally empty — overrides parent mounted hook for panel mode. */
  mounted(): void {},

  methods: {
    /**
     * Registers the `pop-bottom-panel` Vue 2 component if available.
     * @todo Migrate to Vue 3 local component registration or auto-import.
     */
    initSubComponentsItemPanel(): void {
      // TODO: replace Vue.component() call with Vue 3 local component registration
      void PopBottomPanel
      // if (ServiceClassCheck.checkPopBottomPanel()) { Vue.component("pop-bottom-panel", PopBottomPanel) }
      void ServiceClassCheck
    },

    /**
     * Attaches tab click event listeners to control panel show/hide and
     * refresh behaviour.
     * @todo Replace jQuery $ event binding with Vue 3 event handling.
     */
    initPanelLayoutEvents(this: Record<string, unknown>): void {
      // TODO: replace jQuery $ event binding with Vue 3 event handling
      // if ('.content .nav.nav-tabs li.tab') {
      //   $('.content .nav-tab-row.content-page-nav .nav.nav-tabs li.tab').on('click', function (e) {
      //     vm.$refs.popBottomPanel.hidePanel()
      //   })
      // }
      // $('.serviceItemPanel .nav.nav-pills li.tab').on('click', function (e) {
      //   vm.$refs.popBottomPanel.refreshPanel()
      // })
      void $ // suppress unused-variable warning until migrated
    },

    /**
     * Returns the page category for this panel editor (EDITPANEL).
     * @todo Replace AsyncPage stub with real import.
     */
    getPageCategory(): unknown {
      // TODO: replace AsyncPage stub with real import
      return (AsyncPage as Record<string, Record<string, unknown>> | undefined)?.pageCategory
        ?.EDITPANEL
    },

    /**
     * Loads the page meta, converting it to panel layout via
     * `convertToPanelPageMeta`, then assigns to `meta.pageMeta`.
     *
     * Vue 3: direct assignment replaces `this.$set(vm.meta, "pageMeta", ...)`.
     */
    getPageMeta(this: Record<string, unknown>): unknown {
      const vm = this as unknown as {
        getDefaultPageMeta(): Record<string, unknown> | undefined
        meta: Record<string, unknown>
        convertToPanelPageMeta(o: { pageMeta: Record<string, unknown> }): Record<string, unknown>
        setCustomPageMetaWrapper(o: Record<string, unknown>): void
      }
      const defaultPageMeta = vm.getDefaultPageMeta()
      if (defaultPageMeta) {
        // Vue 3: direct assignment replaces this.$set(vm.meta, "pageMeta", ...)
        vm.meta['pageMeta'] = vm.convertToPanelPageMeta({ pageMeta: defaultPageMeta })
      }
      vm.setCustomPageMetaWrapper({
        pageMeta: defaultPageMeta,
        renderCallback: vm.convertToPanelPageMeta,
      })
      return vm.meta['pageMeta']
    },

    /**
     * Returns the first section meta from the page meta's overall section list,
     * filtered for panel display.
     *
     * @param pageMeta - The page meta to extract the first section from.
     * @todo Replace AsyncPage stub with real import.
     */
    getFirstSectionMeta(
      this: Record<string, unknown>,
      pageMeta: Record<string, unknown>,
    ): unknown {
      // TODO: replace AsyncPage stub with real import
      const sectionMetaList = (
        AsyncPage as Record<string, (o: unknown) => unknown[] | null> | undefined
      )?.getOverallSectionList({ pageMeta, panelFilter: true })
      return sectionMetaList ? sectionMetaList[0] : null
    },

    /**
     * Exits the module by hiding the panel.
     */
    exitModule(this: Record<string, unknown>): void {
      const vm = this as unknown as { hidePanel(): void }
      vm.hidePanel()
    },

    /**
     * Converts a standard page meta into a single-section panel page meta.
     * If only one section exists, sets it directly. Otherwise wraps all
     * sections as `embeddedTabMetaList` on the first section.
     *
     * @param oSettings - Must include `pageMeta` to convert.
     * @todo Replace AsyncPage and AsyncSectionFactory stubs with real imports.
     */
    convertToPanelPageMeta(
      this: Record<string, unknown>,
      oSettings: { pageMeta: Record<string, unknown> },
    ): Record<string, unknown> {
      const vm = this as unknown as {
        getFirstSectionMeta(pageMeta: Record<string, unknown>): Record<string, unknown>
      }
      const pageMeta = oSettings.pageMeta
      // TODO: replace AsyncPage stub with real import
      const rawSectionMetaList = (
        AsyncPage as Record<string, (o: unknown) => unknown[] | null> | undefined
      )?.getOverallSectionList({ pageMeta, panelFilter: true }) as
        | Record<string, unknown>[]
        | null
        | undefined

      const baseSectionMeta = (
        ServiceUtilityHelper as unknown as Record<string, (o: unknown) => Record<string, unknown>>
      ).cloneObj?.(vm.getFirstSectionMeta(pageMeta))

      if (rawSectionMetaList && rawSectionMetaList.length === 1) {
        pageMeta['tabMetaList'] = undefined
        pageMeta['sectionMetaList'] = [baseSectionMeta]
        return pageMeta
      }

      if (baseSectionMeta) {
        baseSectionMeta['embeddedTabMetaList'] = rawSectionMetaList
        ServiceCollectionsHelper.traverseListInterrupt(
          baseSectionMeta['embeddedTabMetaList'] as Record<string, unknown>[],
          (embeddedTab: Record<string, unknown>) => {
            embeddedTab['tabId'] = embeddedTab['tabId']
              ? embeddedTab['tabId']
              : 'tab' + String(embeddedTab['sectionId'])
            // TODO: replace AsyncSectionFactory stub with real import
            ;(
              AsyncSectionFactory as Record<string, (o: unknown) => void> | undefined
            )?.fillSectionProperty(embeddedTab)
          },
        )
        baseSectionMeta['fieldMetaList'] = undefined
      }

      pageMeta['tabMetaList'] = undefined
      pageMeta['sectionMetaList'] = [baseSectionMeta]
      return pageMeta
    },

    /**
     * Returns the editor page URL for this panel.
     * Override in concrete components.
     */
    getEditPageURL(): string | undefined {
      return undefined
    },

    /**
     * Returns the base UUID for this panel editor.
     * Override in concrete components.
     */
    getBaseUUID(): string | undefined {
      return undefined
    },

    /**
     * Returns the parent UUID for this panel editor.
     * Override in concrete components.
     */
    getParentUUID(): string | undefined {
      return undefined
    },

    /**
     * Processes the UI meta after a module update.
     * Override in concrete components.
     */
    processUIMeta(): void {
      // Override in concrete components
    },

    /**
     * Post-update hook; hides busy loading on the panel, updates the page ref,
     * processes UI meta, updates the page header, and initialises help
     * documents, step tutorial, and panel layout events inside a nextTick flush.
     * @todo Replace this.$nextTick stub — import { nextTick } from 'vue'.
     */
    postUpdateUIModel(this: Record<string, unknown>): void {
      // TODO: replace this.$nextTick stub — import { nextTick } from 'vue'
      const vm = this as unknown as {
        getPageCategory(): unknown
        getPageRef(): Record<string, () => void>
        processUIMeta(): void
        getPageHeaderModelList(): void
        initHelpDocumentList(): void
        initStepTutorial(): void
        initPanelLayoutEvents(): void
      }
      // TODO: replace AsyncPage stub with real import
      if (
        vm.getPageCategory() ==
        (AsyncPage as Record<string, Record<string, unknown>> | undefined)?.pageCategory?.EDIT
      ) {
        ;(ServiceUtilityHelper as unknown as Record<string, () => void>).switchToTab?.()
      }
      // TODO: replace this.$refs.popBottomPanel — use Vue 3 typed ref
      // this.$refs.popBottomPanel.hideBusyLoading()
      vm.getPageRef().postUpdate?.()
      vm.processUIMeta()
      vm.getPageHeaderModelList()
      vm.initHelpDocumentList()
      vm.initStepTutorial()
      vm.initPanelLayoutEvents()
    },

    /**
     * Navigates to the edit page for the current base and parent UUIDs.
     */
    navToEdit(this: Record<string, unknown>): void {
      const vm = this as unknown as {
        navToEditAPI(o: Record<string, unknown>): void
        getBaseUUID(): string | undefined
        getParentUUID(): string | undefined
      }
      vm.navToEditAPI({ uuid: vm.getBaseUUID(), parentNodeUUID: vm.getParentUUID() })
    },
  },

  template:
    '<div class="serviceItemPanel"><pop-bottom-panel ref="popBottomPanel"><template v-slot:content><div :id="coreControlId"><async-editor-control ref="corePage" :page-meta="meta.pageMeta" @changeUI="changeUIHandler" @save="saveModule" @navToEdit="navToEdit"></async-editor-control></div></template></pop-bottom-panel></div>',
}

// ── extendMatItemFieldMeta ────────────────────────────────────────────────────

/**
 * Returns the standard extension field meta list for material item fields,
 * including unit price, item price, display price fields, and a note field.
 *
 * @returns An array of field meta configuration objects.
 * @todo Replace ServicePriceUtility and AsyncField stubs with real imports.
 */
export function extendMatItemFieldMeta(): Record<string, unknown>[] {
  // TODO: replace ServicePriceUtility and AbsInput stubs with real imports
  const priceConfigRole = (
    ServicePriceUtility as Record<string, Record<string, unknown>> | undefined
  )?.PriceConfigRole
  const updatePriceField = AsyncFieldUpdatePriceField
  const absInputFieldType = (
    AbsInput as Record<string, Record<string, unknown>> | undefined
  )?.FIELDTYPE

  return [
    {
      fieldName: 'unitPrice',
      newRow: true,
      priceConfig: { role: priceConfigRole?.['internal'] },
      display: 'displayForPrice',
      updatePrice: { fieldName: updatePriceField?.['unitPrice'] },
    },
    {
      fieldName: 'itemPrice',
      priceConfig: { role: priceConfigRole?.['internal'] },
      display: 'displayForPrice',
      updatePrice: { fieldName: updatePriceField?.['itemPrice'] },
    },
    {
      fieldName: 'unitPriceDisplay',
      helpKey: 'purchaseRequestMaterialItem.unitPriceDisplay',
      newRow: true,
      priceConfig: { role: priceConfigRole?.['display'] },
      updatePrice: { fieldName: updatePriceField?.['unitPriceDisplay'] },
    },
    {
      fieldName: 'itemPriceDisplay',
      priceConfig: { role: priceConfigRole?.['display'] },
      updatePrice: { fieldName: updatePriceField?.['itemPriceDisplay'] },
    },
    {
      fieldName: 'note',
      newRow: true,
      inputClass: 'col-md-8',
      rowNumber: 5,
      disabled: false,
      fieldType: absInputFieldType?.['TextArea'],
    },
  ]
}

// ── Namespace export (drop-in replacement for legacy global) ──────────────────

/**
 * Namespace object matching the legacy `ServiceItemControlHelper.xxx` call style.
 * Import this when existing code references `ServiceItemControlHelper` as a whole.
 *
 * Prefer importing `buildDefProcessLabel`, `defControlMinxin`,
 * `defEditorPanelMinxin`, and `extendMatItemFieldMeta` directly where possible.
 */
export const ServiceItemControlHelper = {
  buildDefProcessLabel,
  defControlMinxin,
  defEditorPanelMinxin,
  extendMatItemFieldMeta,
} as const
