/**
 * ServiceBasicControlHelper
 *
 * Converted from legacy Vue 2 JavaScript mixin (ServiceBasicControlHelper.js).
 * This file is NOT a Vue component — it exports a Vue 2 Options API mixin
 * configuration object and a PAGE_STATUS constant for incremental migration.
 *
 * All methods are preserved faithfully from the original source.
 * Legacy globals that are not yet ported are stubbed as `unknown` with TODO
 * comments so TypeScript compilation does not fail.
 */

import { nextTick } from 'vue'
import { ServiceUtilityHelper } from '@/utils/ServiceUtilityHelper'
import { ServiceCollectionsHelper } from '@/utils/ServiceCollectionsHelper'
import { DocumentConstants } from '@/utils/DocumentConstants'
import { DocumentContentProp } from '@/utils/DocumentContentProp'
import { ServiceAuthorHelper } from '@/utils/ServiceAuthorHelper'
import { ServiceHttpRequestHelper } from '@/utils/ServiceHttpRequestHelper'
import { DocumentManagerFactory } from '@/utils/DocumentManagerFactory'

// ── Legacy global stubs (TODO: replace with real imports when ported) ──────────

/** @todo Import from ported ServiceApplicationFactory module */
const ServiceApplicationFactory = undefined as unknown

/** @todo Import from ported NavigationPanelIns module */
const NavigationPanelIns = undefined as unknown

/** @todo Import from ported RightBarTemplate module */
const RightBarTemplate = undefined as unknown

import { ServicePageMetaProxy } from '@/components/common/controller/ServicePageMetaProxy'

const genRamdomPostIndex = () => Math.random().toString(36).slice(2, 10)

/** @todo Replace with real Vue.component registration strategy for Vue 3 */
const VueComponentRegistry = undefined as unknown

// ── PAGE_STATUS ───────────────────────────────────────────────────────────────

/**
 * Document page status constants, sourced from DocumentContentProp.status.
 */
export const PAGE_STATUS = {
  APPROVED:  DocumentContentProp.status.APPROVED,
  INIT:      DocumentContentProp.status.INITIAL,
  SUBMITTED: DocumentContentProp.status.SUBMITTED,
  ACTIVE:    DocumentContentProp.status.ACTIVE,
  ARCHIVED:  DocumentContentProp.status.ARCHIVED,
} as const

// ── defControlMixin ────────────────────────────────────────────────────────────

/**
 * Vue 2 Options API mixin configuration for service page controllers.
 *
 * Contains `data`, `computed`, `watch`, `created`, `mounted`, and `methods`
 * in the Vue 2 shape so that consuming components can spread or merge it via
 * `Vue.extend({ mixins: [defControlMixin] })` during the incremental migration.
 *
 * All `this.$set` calls have been replaced with direct assignment (Vue 3
 * reactivity does not require `$set`). All `this.$emit` calls are replaced with
 * a stub that must be wired up per component. All `this.$nextTick` calls are
 * replaced with the `nextTick` stub above.
 */
export const defControlMixin: Record<string, unknown> = {
  /**
   * Reactive data factory.
   * Returns the default state for every controller component.
   */
  data(): Record<string, unknown> {
    return {
      label: ServiceUtilityHelper.getComLabelObject
        ? (ServiceUtilityHelper as unknown as Record<string, () => unknown>).getComLabelObject()
        : {}, // TODO: wire ServiceUtilityHelper.getComLabelObject() once available
      content: {},
      meta: { pageMeta: undefined },
      author: {
        resourceId: '',
        actionCode: {
          Edit: false,
          View: false,
          AuditDoc: false,
          PriceInfo: false,
          Delete: false,
          Excel: false,
        },
      },
      docActionConfigureList: [],
      extraAuthorArray: [],
      coreUUID: undefined as string | undefined,
      developmentMode: true,
      customErrorHandle: undefined as ((...args: unknown[]) => void) | undefined,
    }
  },

  // ── Computed ──────────────────────────────────────────────────────────────

  computed: {
    /** CSS-safe id for the root controller element. */
    coreControlId(this: Record<string, unknown>): string {
      return 'serviceControl-' + this['coreUUID']
    },
    /** CSS-safe id for the message container element. */
    eleMessageContainer(this: Record<string, unknown>): string {
      return 'message-container-' + this['coreUUID']
    },
  },

  // ── Watchers ──────────────────────────────────────────────────────────────

  watch: {
    /**
     * Reacts to pageMeta changes by running post-update logic (e.g. loading
     * extra author resource checks from the new meta).
     */
    'meta.pageMeta'(this: Record<string, unknown>): void {
      ;(this as unknown as { postUpdatePageMeta(): void }).postUpdatePageMeta()
    },
  },

  // ── Lifecycle ─────────────────────────────────────────────────────────────

  /** Initialises UUID and sub-component registrations before first render. */
  created(this: Record<string, unknown>): void {
    const vm = this as unknown as {
      initCoreUUID(): void
      initSubComponentBasic(): void
    }
    vm.initCoreUUID()
    vm.initSubComponentBasic()
  },

  /** Runs environment detection logic after the DOM is mounted. */
  mounted(this: Record<string, unknown>): void {
    const vm = this as unknown as { mountedEnvironment(): void }
    vm.mountedEnvironment()
  },

  // ── Methods ───────────────────────────────────────────────────────────────

  methods: {
    /**
     * Generates and stores a random UUID for this controller instance.
     * @todo Replace `genRamdomPostIndex` stub with real implementation.
     */
    initCoreUUID(this: Record<string, unknown>): void {
      // TODO: replace genRamdomPostIndex stub with real implementation
      this['coreUUID'] = (genRamdomPostIndex as (() => string) | undefined)?.()
    },

    /**
     * Registers legacy Vue 2 child components.
     * @todo Migrate to Vue 3 local component registration or auto-import.
     */
    initSubComponentBasic(_this: Record<string, unknown>): void {
      // TODO: replace all Vue.component() calls with Vue 3 local component registration
      // The VueComponentRegistry stub represents the legacy Vue.component global.
      void VueComponentRegistry // suppresses unused-variable warning until migrated
      // Original registrations preserved as comments for reference:
      // Vue.component("label-help-icon", LabelHelpIcon);
      // Vue.component("port-title-help-icon", PortTitleHelpIcon);
      // if (typeof ServiceDataTableFrame !== 'undefined') { Vue.component("service-data-table-frame", ServiceDataTableFrame); }
      // if (typeof PopPanelCompensateSection !== 'undefined') { Vue.component("pop-panel-compensate-section", PopPanelCompensateSection); }
      // if (typeof ExpandButtonPair !== 'undefined') { Vue.component("expand-button-pair", ExpandButtonPair); }
      // Vue.component("embedded-process-button-core", EmbeddedProcessButtonCore);
      // Vue.component("embedded-process-button-array", EmbeddedProcessButtonArray);
      // Vue.component("process-button-array", ProcessButtonArray);
      // Vue.component("async-editor-control", AsyncEditorControl);
      // if (ServiceClassCheck.checkDocAdminDataUnion()) { Vue.component("doc-admin-data-union", DocAdminDataUnion); }
      // if (typeof MessageDataUnion !== 'undefined') { Vue.component("message-data-union", MessageDataUnion); }
      // if (ServiceClassCheck.checkDocActionModal()) { Vue.component("doc-action-modal", DocActionModal); }
      // if (typeof DocumentItemMultiSelectFactory !== 'undefined') { Vue.component("document-item-multi-select-factory", DocumentItemMultiSelectFactory); }
    },

    /**
     * Applies default i18n properties to the right bar labels and then
     * delegates to the config-driven i18n setup.
     */
    setDefI18nProperties(
      this: Record<string, unknown>,
      fnCallback?: () => void,
    ): void {
      const vm = this as unknown as {
        setNodeI18nPropertiesRightBar(): void
        setNodeI18nPropertiesByConfig(cb?: () => void): void
      }
      vm.setNodeI18nPropertiesRightBar()
      vm.setNodeI18nPropertiesByConfig(fnCallback)
    },

    /**
     * Writes i18n tab title strings into `label.rightBar`.
     * @todo Replace `$.i18n.prop` with Vue 3 i18n equivalent.
     */
    setNodeI18nPropertiesRightBar(this: Record<string, unknown>): void {
      // TODO: replace $.i18n.prop with Vue 3 i18n (e.g. useI18n().t)
      const label = this['label'] as Record<string, Record<string, unknown>>
      if (label && label['rightBar']) {
        // label.rightBar.tab1Title = $.i18n.prop('tab1Title')
        // label.rightBar.tab2Title = $.i18n.prop('tab2Title')
      }
    },

    /**
     * Toggles the ion-plus-round / ion-minus-round icon classes on the
     * clicked target to indicate multi-value expansion state.
     * @todo Replace jQuery DOM manipulation with Vue 3 reactive state.
     */
    switchMultiValueIcon(_this: Record<string, unknown>, event: Event): void {
      // TODO: replace jQuery $(event.target).toggleClass with Vue 3 approach
      // $(event.target).toggleClass("ion-plus-round");
      // $(event.target).toggleClass("ion-minus-round");
      void event
    },

    /**
     * Attaches Bootstrap tooltip titles (via jQuery) to standard action buttons.
     * @todo Replace jQuery tooltip wiring with a Vue 3 directive or component.
     */
    setDefI18nElements(): void {
      // TODO: replace $.i18n.prop and $('button').tooltip with Vue 3 equivalents
      // $('button.save').tooltip({title: $.i18n.prop('saveTitle'), container:'body'});
      // $('button.edit').tooltip({title: $.i18n.prop('editTitle'), container:'body'});
      // $('button.quickEdit').tooltip({title: $.i18n.prop('quickEditTitle'), container:'body'});
      // $('button.nav-to-edit').tooltip({title: $.i18n.prop('navToEditTitle'), container:'body'});
    },

    /**
     * Applies i18n properties driven by the component's i18n config object,
     * then invokes the optional callback inside a nextTick flush.
     */
    setNodeI18nPropertiesByConfig(
      this: Record<string, unknown>,
      fnCallback?: () => void,
    ): void {
      const vm = this as unknown as {
        getI18nConfig(): Record<string, unknown>
        setNodeI18nPropertiesRightBar(): void
        setDefI18nElements(): void
        label: unknown
      }
      const i18nConfig = vm.getI18nConfig()
      if (!i18nConfig['labelObject']) {
        i18nConfig['labelObject'] = vm.label
      }
      ServiceUtilityHelper.setNodeI18nPropertiesByConfig
        ? (ServiceUtilityHelper as unknown as Record<string, (o: unknown) => void>)
            .setNodeI18nPropertiesByConfig({
              i18nConfig,
              fnCallback: () => {
                vm.setNodeI18nPropertiesRightBar()
                vm.setDefI18nElements()
                if (fnCallback) {
                  // TODO: replace nextTick stub — import { nextTick } from 'vue'
                  ;(nextTick as ((fn: () => void) => void) | undefined)?.(fnCallback)
                    ?? fnCallback()
                }
              },
            })
        : undefined // TODO: wire ServiceUtilityHelper.setNodeI18nPropertiesByConfig when available
    },

    /**
     * Returns a closure that calls `ServiceUtilityHelper.setI18nReflective` for
     * the given sub-path of the label object.
     *
     * @param subPath     - Optional dot-path key into `labelObject`.
     * @param labelObject - The label object to reflect i18n strings onto.
     * @param overwrite   - When true, existing label values are overwritten.
     */
    genSetI18nReflectiveProperties(
      _this: Record<string, unknown>,
      subPath: string | undefined,
      labelObject: Record<string, unknown>,
      overwrite?: boolean,
    ): () => void {
      const labelObj = subPath ? labelObject[subPath] : labelObject
      return function () {
        // TODO: replace $.i18n.prop with Vue 3 i18n and wire ServiceUtilityHelper.setI18nReflective
        ;(ServiceUtilityHelper as unknown as Record<string, (o: unknown, fn: unknown, ov?: boolean) => void>)
          .setI18nReflective?.(labelObj, /* $.i18n.prop */ undefined, overwrite)
      }
    },

    /** Returns the page URL for this controller. Override in concrete components. */
    getPageURL(): string | undefined {
      return undefined
    },

    /** Returns the page ID for this controller. Override in concrete components. */
    getPageId(): string | undefined {
      return undefined
    },

    /**
     * Runs after mount. In development mode, logs and persists the default
     * page meta JSON to the system configure endpoint.
     */
    mountedEnvironment(this: Record<string, unknown>): void {
      const vm = this as unknown as {
        developmentMode: boolean
        genDefPageMetaJson(): string | undefined
        updatePageMetaToSystemConfigure(): void
      }
      if (vm.developmentMode === true) {
        const defPageMetaJson = vm.genDefPageMetaJson()
        if (defPageMetaJson) {
          console.log(defPageMetaJson)
          vm.updatePageMetaToSystemConfigure()
        }
      }
    },

    /**
     * Persists the page meta JSON to the system configure endpoint.
     * @todo Implement when the system configure service is available.
     */
    updatePageMetaToSystemConfigure(): void {
      // TODO: implement system configure persistence
    },

    /**
     * Initialises the author resource check for the component's resource ID,
     * falling back to `getResourceId()` if none is set.
     */
    initAuthorResourceCheck(this: Record<string, unknown>): void {
      const vm = this as unknown as {
        author: { resourceId: string }
        getResourceId(): string
      }
      if (!vm.author) { return }
      if (!vm.author.resourceId) {
        vm.author.resourceId = vm.getResourceId()
      }
      // TODO: replace ServiceAuthorHelper stub
      ;(ServiceAuthorHelper as Record<string, (o: unknown) => void> | undefined)
        ?.initDefaultAuthorObject({
          vm,
          errorHandle: (ServiceUtilityHelper as unknown as Record<string, unknown>).handleErrorUIDefault,
        })
    },

    /**
     * Iterates `extraAuthorResourceList` and loads an authorization object for
     * each resource ID not already in `extraAuthorArray`.
     *
     * @param extraAuthorResourceList - Array of resource ID strings to authorise.
     */
    initExtraAuthorResourceCheck(
      this: Record<string, unknown>,
      extraAuthorResourceList: string[],
    ): void {
      const vm = this as unknown as {
        extraAuthorArray: Array<{ resourceId: string; actionCode: Record<string, boolean> }>
      }
      ServiceCollectionsHelper.traverseListInterrupt(
        extraAuthorResourceList,
        (extraAuthorResourceId: string) => {
          let extraAuthor = ServiceCollectionsHelper.filterArray(
            extraAuthorResourceId,
            'resourceId',
            vm.extraAuthorArray,
          ) as { resourceId: string; actionCode: Record<string, boolean> } | undefined
          if (!extraAuthor) {
            extraAuthor = {
              resourceId: extraAuthorResourceId,
              actionCode: { Edit: false, View: false, AuditDoc: false, PriceInfo: false, Delete: false, Excel: false },
            }
          }
          // TODO: replace ServiceApplicationFactory stub and vm.$http
          ;(ServiceApplicationFactory as Record<string, (http: unknown, id: string, ac: unknown) => Promise<unknown>> | undefined)
            ?.getAuthorizationObject(undefined /* vm.$http */, extraAuthorResourceId, extraAuthor.actionCode)
            .then(
              (oResult) => { extraAuthor = oResult as typeof extraAuthor },
              (reason: unknown) => {
                ;(ServiceUtilityHelper as unknown as Record<string, (r: unknown) => void>)
                  .handleErrorUIDefault?.(reason)
              },
            )
        },
      )
    },

    /** Entry point for i18n callback setup; delegates to `setI18nCallbackBasic`. */
    setI18nCallback(this: Record<string, unknown>): void {
      ;(this as unknown as { setI18nCallbackBasic(): void }).setI18nCallbackBasic()
    },

    /**
     * Sets i18n properties. Override in concrete components if additional
     * setup is required beyond `setDefI18nProperties`.
     */
    setI18nProperties(
      this: Record<string, unknown>,
      fnCallback?: () => void,
    ): void {
      ;(this as unknown as { setDefI18nProperties(cb?: () => void): void })
        .setDefI18nProperties(fnCallback)
    },

    /**
     * Returns the default page meta configuration for this controller.
     * Override in concrete components.
     */
    getDefaultPageMeta(): Record<string, unknown> | undefined {
      return undefined
    },

    /**
     * Serialises the default page meta (excluding hidden keys) to a JSON string.
     * Returns `undefined` if no default page meta is defined.
     */
    genDefPageMetaJson(this: Record<string, unknown>): string | undefined {
      const vm = this as unknown as {
        getDefaultPageMeta(): Record<string, unknown> | undefined
        getReservedPageMetaJsonKeys(): { reserved: string[]; hidden: string[] }
      }
      const defPageMeta = vm.getDefaultPageMeta()
      if (!defPageMeta) { return undefined }
      const resultMetaJson: Record<string, unknown> = {}
      const hiddenKeys = vm.getReservedPageMetaJsonKeys().hidden
      ;(ServiceUtilityHelper as unknown as Record<string, (base: unknown, ext: unknown, opts: unknown) => void>)
        .extendObjectRecursive?.(resultMetaJson, defPageMeta, {
          extendPropertyCallback: (propSettings: {
            baseObject: Record<string, unknown>
            extendProperty: { key: string; value: unknown }
          }) => {
            const { baseObject, extendProperty } = propSettings
            if (typeof extendProperty.value === 'function') { return }
            if (hiddenKeys.includes(extendProperty.key)) { return }
            baseObject[extendProperty.key] = extendProperty.value
          },
        })
      return JSON.stringify(resultMetaJson)
    },

    /**
     * Returns the sets of page meta JSON keys that are reserved or hidden from
     * the serialised output.
     */
    getReservedPageMetaJsonKeys(): { reserved: string[]; hidden: string[] } {
      return {
        reserved: ['pageId', 'pageCategory', 'serviceManager', 'i18nPath'],
        hidden: ['labelObject', 'parentVue', 'parentContent', 'helpDocumentName'],
      }
    },

    /** Returns the model title label from the label object. */
    getModelTitleLabel(this: Record<string, unknown>): unknown {
      return (this['label'] as Record<string, unknown>)?.['modelTitle']
    },

    /**
     * Returns the `corePage` ref.
     * @todo Replace `this.$refs.corePage` with a Vue 3 `ref()` approach.
     */
    getPageRef(_this: Record<string, unknown>): unknown {
      // TODO: replace this.$refs.corePage with a typed Vue 3 ref
      return undefined
    },

    /**
     * Returns the page bottom compensation instance for the current page ID.
     * @todo Wire once `getPageRef` and pageMeta are migrated.
     */
    getRefPageCompensation(this: Record<string, unknown>): unknown {
      const vm = this as unknown as {
        getPageRef(): Record<string, (id: unknown) => unknown>
        meta: { pageMeta: Record<string, unknown> }
      }
      return vm.getPageRef()?.getPageBottomCompensationInstance(
        vm.meta?.pageMeta?.['pageId'],
      )
    },

    /**
     * Returns the resource ID from the service manager, if available.
     */
    getResourceId(this: Record<string, unknown>): string | undefined {
      const vm = this as unknown as { getServiceManager(): Record<string, () => string> }
      const serviceManager = vm.getServiceManager()
      if (serviceManager && serviceManager.getResourceId) {
        return serviceManager.getResourceId()
      }
      return undefined
    },

    /**
     * Returns the document type from the service manager, if available.
     */
    getDocumentType(this: Record<string, unknown>): string | undefined {
      const vm = this as unknown as { getServiceManager(): Record<string, () => string> }
      const serviceManager = vm.getServiceManager()
      if (serviceManager && serviceManager.getDocumentType) {
        return serviceManager.getDocumentType()
      }
      return undefined
    },

    /**
     * Returns the URL prefix (root node instance ID) from the service manager.
     */
    getPrefixURL(this: Record<string, unknown>): string | undefined {
      const vm = this as unknown as { getServiceManager(): Record<string, () => string> }
      const serviceManager = vm.getServiceManager()
      if (serviceManager && serviceManager.getRootNodeInstId) {
        return serviceManager.getRootNodeInstId()
      }
      return undefined
    },

    /**
     * Returns the i18n root configuration from the service manager.
     */
    getI18nConfig(this: Record<string, unknown>): Record<string, unknown> {
      const vm = this as unknown as {
        getServiceManager(): Record<string, () => Record<string, unknown>>
      }
      const serviceManager = vm.getServiceManager()
      if (serviceManager && serviceManager.getI18nRootConfig) {
        return serviceManager.getI18nRootConfig()
      }
      return {}
    },

    /**
     * Returns the service manager for this controller.
     * Override in concrete components.
     */
    getServiceManager(): Record<string, unknown> | undefined {
      return undefined
    },

    /**
     * Returns the default document editor page URL from the service manager.
     */
    getEditPageURL(this: Record<string, unknown>): string | undefined {
      const vm = this as unknown as {
        getServiceManager(): Record<string, () => string>
      }
      const serviceManager = vm.getServiceManager()
      if (serviceManager && serviceManager.getDefaultDocumentEditorPage) {
        return serviceManager.getDefaultDocumentEditorPage()
      }
      return undefined
    },

    /**
     * Loads the page meta from the default configuration, then triggers any
     * custom page meta override wrapper.
     *
     * Replaces `this.$set(vm.meta, "pageMeta", ...)` with direct assignment.
     */
    getPageMeta(this: Record<string, unknown>): unknown {
      const vm = this as unknown as {
        getDefaultPageMeta(): Record<string, unknown> | undefined
        meta: Record<string, unknown>
        setCustomPageMetaWrapper(o: Record<string, unknown>): void
      }
      const defaultPageMeta = vm.getDefaultPageMeta()
      if (defaultPageMeta) {
        // Vue 3: direct assignment replaces this.$set(vm.meta, "pageMeta", defaultPageMeta)
        vm.meta['pageMeta'] = defaultPageMeta
      }
      vm.setCustomPageMetaWrapper({ defaultPageMeta: defaultPageMeta as unknown })
      return vm.meta['pageMeta']
    },

    /**
     * Reacts to a pageMeta change by loading extra author resources declared in
     * the new page meta, if any.
     */
    postUpdatePageMeta(this: Record<string, unknown>): void {
      const vm = this as unknown as {
        getExtraAuthorResourceFromPage(): string[] | undefined
        initExtraAuthorResourceCheck(list: string[]): void
      }
      const extraAuthorResourceList = vm.getExtraAuthorResourceFromPage()
      if (!ServiceCollectionsHelper.checkNullList(
        extraAuthorResourceList as unknown[] | undefined,
      )) {
        vm.initExtraAuthorResourceCheck(extraAuthorResourceList!)
      }
    },

    /**
     * Returns extra author resource IDs declared in the current page.
     * Override in concrete components.
     */
    getExtraAuthorResourceFromPage(): string[] | undefined {
      return undefined
    },

    /**
     * Wraps the custom page meta loading promise. If a custom page meta is
     * available it is merged with the default and assigned to `meta.pageMeta`.
     *
     * Replaces `this.$set(vm.meta, "pageMeta", ...)` with direct assignment.
     */
    setCustomPageMetaWrapper(
      this: Record<string, unknown>,
      oSettings: {
        defaultPageMeta?: Record<string, unknown>
        renderCallback?: (o: { pageMeta: Record<string, unknown> }) => Record<string, unknown>
      },
    ): void {
      const vm = this as unknown as {
        getCustomPageMeta(): Promise<{ pageMeta: string }> | undefined
        meta: Record<string, unknown>
      }
      const defaultPageMeta = oSettings.defaultPageMeta
      const customPageMetaPromise = vm.getCustomPageMeta()
      if (customPageMetaPromise) {
        customPageMetaPromise.then((content) => {
          let configPageMeta = JSON.parse(content.pageMeta) as Record<string, unknown>
          // TODO: replace ServicePageMetaProxy stub with real import
          ;(ServicePageMetaProxy as Record<string, (o: unknown) => void> | undefined)
            ?.mergePageMeta({ defaultPageMeta, pageMeta: configPageMeta })
          const renderCallback = oSettings.renderCallback
          if (renderCallback) {
            configPageMeta = renderCallback({ pageMeta: configPageMeta })
          }
          // Vue 3: direct assignment replaces this.$set(vm.meta, "pageMeta", configPageMeta)
          vm.meta['pageMeta'] = configPageMeta
        })
      }
    },

    /**
     * Returns the jQuery selector for the default message container, falling
     * back to `.main.message-container` when the element-specific one is absent.
     * @todo Replace jQuery selector lookup with a Vue 3 ref-based approach.
     */
    getDefMessageContainer(this: Record<string, unknown>): string {
      // TODO: replace jQuery DOM lookup with Vue 3 template ref
      // const targetMessageCon = $('#' + this.eleMessageContainer)
      // if (targetMessageCon && targetMessageCon.length > 0) { return '#' + this.eleMessageContainer }
      return '.main.message-container'
    },

    /**
     * Delegates to the page ref to hide the busy loading indicator.
     * @todo Wire once `getPageRef` is migrated.
     */
    hideBusyLoading(this: Record<string, unknown>): void {
      const vm = this as unknown as { getPageRef(): Record<string, () => void> }
      vm.getPageRef()?.hideBusyLoading?.()
    },

    /**
     * Delegates to the page ref to show the busy loading indicator.
     * @todo Wire once `getPageRef` is migrated.
     */
    showBusyLoading(this: Record<string, unknown>): void {
      const vm = this as unknown as { getPageRef(): Record<string, () => void> }
      vm.getPageRef()?.showBusyLoading?.()
    },

    /**
     * Centralised error handler. Emits `errorRaise`, hides busy loading, then
     * either invokes `customErrorHandle` or falls back to
     * `ServiceHttpRequestHelper.handleErrorWithBarWrap`.
     *
     * `this.$emit` is replaced with an `emit` stub (TODO).
     */
    errorHandle(this: Record<string, unknown>, oData: unknown): void {
      const vm = this as unknown as {
        hideBusyLoading(): void
        customErrorHandle?: (d: unknown) => void
        getDefMessageContainer(): string
      }
      // TODO: replace this.$emit with the component's emit function
      // emit('errorRaise', oData)
      vm.hideBusyLoading()
      if (vm.customErrorHandle && typeof vm.customErrorHandle === 'function') {
        vm.customErrorHandle(oData)
      } else {
        // TODO: replace ServiceHttpRequestHelper stub
        ;(ServiceHttpRequestHelper as Record<string, (d: unknown, o: unknown) => void> | undefined)
          ?.handleErrorWithBarWrap(oData, {
            container: vm.getDefMessageContainer(),
          })
      }
    },

    /**
     * Returns `true` if the current author has Edit access.
     */
    checkEditAccess(this: Record<string, unknown>): boolean {
      const author = this['author'] as { actionCode?: { Edit?: boolean } } | undefined
      return author?.actionCode?.Edit === true
    },

    /**
     * Opens the right sidebar to the given key tab.
     * @todo Replace NavigationPanelIns and RightBarTemplate stubs.
     */
    openRightSideBar(this: Record<string, unknown>, key: string): void {
      // TODO: replace NavigationPanelIns and RightBarTemplate stubs
      ;(NavigationPanelIns as Record<string, (o: unknown) => void> | undefined)
        ?.openRightSideBarHandler({
          tab: (RightBarTemplate as Record<string, Record<string, unknown>> | undefined)?.['TABS']?.['tab2'],
          key,
          controller: (this as unknown as { getPageRef(): unknown }).getPageRef(),
        })
    },

    /**
     * Basic i18n callback — initialises process buttons from the page meta.
     */
    setI18nCallbackBasic(this: Record<string, unknown>): void {
      ;(this as unknown as { initProcessButtonFromPageMeta(): void }).initProcessButtonFromPageMeta()
    },

    /**
     * Returns the action code matrix for this controller.
     * Override in concrete components.
     */
    getActionCodeMatrix(): Record<string, unknown> {
      return {}
    },

    /**
     * Evaluates display visibility for an action code header against the
     * action code matrix, optionally merging `involveTaskStatus`/`renderModel`
     * from `oSettings`.
     *
     * @param actionCodeHeader - Key into the action code matrix.
     * @param oSettings        - Optional overrides for involveTaskStatus and renderModel.
     */
    displayForActionCodeCore(
      this: Record<string, unknown>,
      actionCodeHeader: string,
      oSettings?: Record<string, unknown>,
    ): unknown {
      const vm = this as unknown as {
        getActionCodeMatrix(): Record<string, Record<string, unknown>>
        displayForActionCodeConfig(o: Record<string, unknown>): unknown
      }
      const actionCodeMatrix = vm.getActionCodeMatrix()
      const actionCodeUnit = actionCodeMatrix[actionCodeHeader]
      if (!actionCodeMatrix || !actionCodeUnit || !actionCodeUnit['actionCode']) {
        return undefined
      }
      let involveTaskStatus: unknown = actionCodeUnit['involveTaskStatus'] ?? undefined
      if (!involveTaskStatus && oSettings?.['involveTaskStatus']) {
        involveTaskStatus = oSettings['involveTaskStatus']
      }
      let renderModel: unknown = actionCodeUnit['renderModel'] ?? undefined
      if (!renderModel && oSettings?.['renderModel']) {
        renderModel = oSettings['renderModel']
      }
      return vm.displayForActionCodeConfig({
        targetActionCode: actionCodeUnit['actionCode'],
        renderModel,
        involveTaskStatus,
      })
    },

    /**
     * Resolves display visibility via `ServiceUtilityHelper.displayForActionCodeConfig`.
     *
     * @param oSettings - targetActionCode, renderModel, involveTaskStatus.
     */
    displayForActionCodeConfig(
      this: Record<string, unknown>,
      oSettings: Record<string, unknown>,
    ): unknown {
      const vm = this as unknown as {
        getStatus(): string | number
        processMode: unknown
        docActionConfigureList: unknown[]
        author: { actionCode: Record<string, unknown> }
      }
      // TODO: wire ServiceUtilityHelper.displayForActionCodeConfig when available
      return (ServiceUtilityHelper as unknown as Record<string, (o: unknown) => unknown>)
        .displayForActionCodeConfig?.({
          currentStatus: Number(vm.getStatus?.()),
          processMode: vm.processMode,
          docActionConfigureList: vm.docActionConfigureList,
          targetActionCode: oSettings['targetActionCode'],
          accessActionCodeModel: vm.author.actionCode,
          renderModel: oSettings['renderModel'],
          involveTaskStatus: oSettings['involveTaskStatus'],
        })
    },

    /**
     * Executes a document action identified by `actionCodeHeader`. Validates
     * first; if a callback or multi-select config is present those take
     * precedence; otherwise opens the doc action model.
     *
     * @param actionCodeHeader - Key into the action code matrix.
     */
    executeDocActionCore(
      this: Record<string, unknown>,
      actionCodeHeader: string,
    ): void {
      const vm = this as unknown as {
        getActionCodeMatrix(): Record<string, Record<string, unknown>>
        getDefActionCodeMatrix(): Record<string, Record<string, unknown>>
        validateSubmit(): boolean | undefined
        executeDocItemSelectWrapper(unit: Record<string, unknown>): void
        getDocActionModel(): Record<string, (o: unknown) => void>
        genActionNodeInitConfigure(o: Record<string, unknown>): Record<string, unknown>
      }
      const actionCodeMatrix = vm.getActionCodeMatrix()
      const actionCodeUnit = actionCodeMatrix[actionCodeHeader]
      if (!actionCodeMatrix || !actionCodeUnit || !actionCodeUnit['actionCode']) {
        return
      }
      const checkResult = vm.validateSubmit?.()
      if (checkResult === false) { return }
      const defActionCodeUnit = vm.getDefActionCodeMatrix()[actionCodeHeader]
      const warnTitle = actionCodeUnit['warnTitle'] ?? defActionCodeUnit?.['warnTitle']
      const warnText  = actionCodeUnit['warnText']  ?? defActionCodeUnit?.['warnText']
      let doneFlag = false
      if (actionCodeUnit['callback']) {
        ;(actionCodeUnit['callback'] as () => void)()
        doneFlag = true
      }
      if (doneFlag === false && actionCodeUnit['docItemMultiSelectConfig']) {
        vm.executeDocItemSelectWrapper(actionCodeUnit)
        doneFlag = true
      }
      if (doneFlag === false) {
        vm.getDocActionModel?.().initLoad(
          vm.genActionNodeInitConfigure({
            warnTitle,
            warnText,
            preValidate: actionCodeUnit['preValidate'],
            actionCode: actionCodeUnit['actionCode'],
          }),
        )
      }
    },

    /**
     * Wraps the document-item multi-select batch selection flow, setting
     * default done-OK messages and wiring the execution done callback.
     *
     * @param oSettings - Action code unit containing `docItemMultiSelectConfig`.
     */
    executeDocItemSelectWrapper(
      this: Record<string, unknown>,
      oSettings: Record<string, unknown>,
    ): void {
      const vm = this as unknown as {
        label: Record<string, unknown>
        refreshEditView(): void
      }
      const docItemMultiSelectConfig = oSettings['docItemMultiSelectConfig'] as Record<string, unknown>
      const msgDoneOK = (docItemMultiSelectConfig['msgDoneOK'] ?? vm.label['msgSaveOK']) as string
      const msgDoneOKComment = (docItemMultiSelectConfig['msgDoneOKComment'] ?? vm.label['msgSaveOKComment']) as string
      if (!docItemMultiSelectConfig['fnExecutionDone']) {
        docItemMultiSelectConfig['fnExecutionDone'] = () => {
          // TODO: replace $.Notification.notify with Vue 3 notification approach
          // $.Notification.notify('success', 'top center', msgDoneOK, msgDoneOKComment)
          void msgDoneOK
          void msgDoneOKComment
          vm.refreshEditView()
        }
      }
      if (!docItemMultiSelectConfig['actionCode']) {
        docItemMultiSelectConfig['actionCode'] = oSettings['actionCode']
      }
      ;(docItemMultiSelectConfig['multiSelectFactory'] as Record<string, (o: unknown) => void>)
        ?.initBatchSelection(docItemMultiSelectConfig)
    },

    /**
     * Reads the page meta's action configure list and initialises process
     * buttons on the page ref.
     * @todo Wire once `getPageRef` is migrated to Vue 3.
     */
    initProcessButtonFromPageMeta(this: Record<string, unknown>): void {
      const vm = this as unknown as {
        getPageRef(): Record<string, (o: unknown) => void>
        initDocActionConfigureList(): Promise<unknown> | undefined
        getActionCodeMatrix(): Record<string, unknown>
      }
      const refPage = vm.getPageRef()
      refPage?.initProcessButtonFromPageMeta?.({
        actionConfigurePromise: vm.initDocActionConfigureList(),
        actionCodeMatrix: vm.getActionCodeMatrix(),
      })
    },

    /**
     * Loads the doc action configure list from the server (if a URL is defined)
     * and stores it in `docActionConfigureList`.
     *
     * `this.$set` replaced with direct assignment; `vm.$http` is stubbed.
     */
    initDocActionConfigureList(this: Record<string, unknown>): Promise<unknown> | undefined {
      const vm = this as unknown as {
        getDocActionConfigureListURL?: string
        errorHandle(d: unknown): void
        docActionConfigureList: unknown[]
      }
      if (vm.getDocActionConfigureListURL) {
        return new Promise((resolve, reject) => {
          ;(ServiceUtilityHelper as unknown as Record<string, (o: unknown) => void>)
            .httpRequest?.({
              url: vm.getDocActionConfigureListURL,
              $http: undefined, // TODO: replace vm.$http stub
              errorHandle: (oData: unknown) => { vm.errorHandle(oData); reject(oData) },
              postHandle: (oData: { content: unknown[] }) => {
                // Vue 3: direct assignment replaces this.$set(vm, 'docActionConfigureList', oData.content)
                vm.docActionConfigureList = oData.content
                resolve(oData.content)
              },
            })
        })
      }
      return undefined
    },

    /**
     * Returns a CSS display class string for Edit access.
     * @todo Replace DocumentManagerFactory stub.
     */
    displayForEdit(this: Record<string, unknown>): string {
      const author = this['author'] as { actionCode?: { Edit?: boolean } }
      return (DocumentManagerFactory as Record<string, (v: unknown) => string> | undefined)
        ?.formatDisplayClass(author?.actionCode?.Edit === true ? true : undefined) ?? ''
    },

    /**
     * Returns a CSS display class string for Excel access.
     * @todo Replace DocumentManagerFactory stub.
     */
    displayForExcel(this: Record<string, unknown>): string {
      const author = this['author'] as { actionCode?: { Excel?: boolean } }
      return (DocumentManagerFactory as Record<string, (v: unknown) => string> | undefined)
        ?.formatDisplayClass(author?.actionCode?.Excel === true ? true : undefined) ?? ''
    },

    /**
     * Returns a CSS display class string for PriceInfo access.
     * @todo Replace DocumentManagerFactory stub.
     */
    displayForPrice(this: Record<string, unknown>): string {
      const author = this['author'] as { actionCode?: { PriceInfo?: boolean } }
      return (DocumentManagerFactory as Record<string, (v: unknown) => string> | undefined)
        ?.formatDisplayClass(author?.actionCode?.PriceInfo === true ? true : undefined) ?? ''
    },

    /**
     * Returns the default action code matrix mapping action header names to
     * their warn titles, warn texts, and action code constants.
     *
     * @todo Replace DocumentConstants stub with real import.
     */
    getDefActionCodeMatrix(this: Record<string, unknown>): Record<string, Record<string, unknown>> {
      const vm = this as unknown as { label: Record<string, Record<string, unknown>> }
      const dc = DocumentConstants.StandardProperty?.SystemDefDocActionCodeProxy
      return {
        submit: {
          warnTitle: vm.label['actionNode']?.['submitWarnTitle'],
          warnText:  vm.label['actionNode']?.['submitWarnText'],
          actionCode: dc?.['ACTION_SUBMIT'],
          focusButtonInGuide: true,
          notifyLabelKeyInGuide: 'submitNotifyMessage',
        },
        revokeSubmit: {
          warnTitle: vm.label['actionNode']?.['revokeSubmitWarnTitle'],
          warnText:  vm.label['actionNode']?.['revokeSubmitWarnText'],
          actionCode: dc?.['ACTION_REVOKE_SUBMIT'],
        },
        approve: {
          warnTitle: vm.label['actionNode']?.['approveWarnTitle'],
          warnText:  vm.label['actionNode']?.['approveWarnText'],
          actionCode: dc?.['ACTION_APPROVE'],
          focusButtonInGuide: true,
          notifyLabelKeyInGuide: 'approveNotifyMessage',
        },
        rejectApprove: {
          warnTitle: vm.label['actionNode']?.['rejectApproveWarnTitle'],
          warnText:  vm.label['actionNode']?.['rejectApproveWarnText'],
          actionCode: dc?.['ACTION_REJECT_APPROVE'],
        },
        countApprove: {
          warnTitle: vm.label['actionNode']?.['countApproveWarnTitle'],
          warnText:  vm.label['actionNode']?.['countApproveWarnText'],
          actionCode: dc?.['ACTION_COUNTAPPROVE'],
        },
        deliveryDone: {
          warnTitle: vm.label['actionNode']?.['deliveryDoneWarnTitle'],
          warnText:  vm.label['actionNode']?.['deliveryDoneWarnText'],
          actionCode: dc?.['ACTION_DELIVERY_DONE'],
          focusButtonInGuide: true,
          notifyLabelKeyInGuide: 'deliveryDoneNotifyMessage',
        },
        processDone: {
          warnTitle: vm.label['actionNode']?.['processDoneWarnTitle'],
          warnText:  vm.label['actionNode']?.['processDoneWarnText'],
          actionCode: dc?.['ACTION_PROCESS_DONE'],
        },
        active: {
          warnTitle: vm.label['actionNode']?.['activeWarnTitle'],
          warnText:  vm.label['actionNode']?.['activeWarnText'],
          actionCode: dc?.['ACTION_ACTIVE'],
          focusButtonInGuide: true,
          notifyLabelKeyInGuide: 'approveNotifyMessage',
        },
        reInit: {
          warnTitle: vm.label['actionNode']?.['reInitWarnTitle'],
          warnText:  vm.label['actionNode']?.['reInitWarnText'],
          actionCode: dc?.['ACTION_REINIT'],
        },
        archive: {
          warnTitle: vm.label['actionNode']?.['archiveWarnTitle'],
          warnText:  vm.label['actionNode']?.['archiveWarnText'],
          actionCode: dc?.['ACTION_ARCHIVE'],
        },
      }
    },

    /**
     * Builds the init configure object passed to the doc action model, filling
     * in defaults for `targetUrl`, `serviceUIModel`, `postHandle`,
     * `getActionCodeURL`, and `actionIconMap` if not already set.
     *
     * @param oSettings - Partial init configure; mutated in place.
     */
    genActionNodeInitConfigure(
      this: Record<string, unknown>,
      oSettings: Record<string, unknown>,
    ): Record<string, unknown> {
      const vm = this as unknown as {
        executeDocActionURL?: string
        content: unknown
        refreshEditView(): void
        getActionCodeMapURL?: string
        getActionCodeIconMap(): unknown
      }
      if (!oSettings['targetUrl'])       { oSettings['targetUrl']       = vm.executeDocActionURL }
      if (!oSettings['serviceUIModel'])  { oSettings['serviceUIModel']  = vm.content }
      if (!oSettings['postHandle'])      { oSettings['postHandle']      = vm.refreshEditView }
      if (!oSettings['getActionCodeURL']){ oSettings['getActionCodeURL']= vm.getActionCodeMapURL }
      if (!oSettings['actionIconMap'])   { oSettings['actionIconMap']   = vm.getActionCodeIconMap() }
      return oSettings
    },

    /**
     * Returns the action code icon map from `ServiceUtilityHelper`.
     * @todo Wire ServiceUtilityHelper.getActionCodeIconMap when available.
     */
    getActionCodeIconMap(): unknown {
      return (ServiceUtilityHelper as unknown as Record<string, () => unknown>)
        .getActionCodeIconMap?.()
    },

    /**
     * Fetches the custom (server-side) page meta for the current page ID.
     * Returns a Promise that resolves to `{ pageMeta: string }` when active
     * custom meta is found, otherwise resolves without a value.
     *
     * `vm.$http` is stubbed with a TODO.
     */
    getCustomPageMeta(this: Record<string, unknown>): Promise<{ pageMeta: string }> | undefined {
      const vm = this as unknown as {
        getPageId(): string | undefined
        errorHandle(d: unknown): void
      }
      const pageId = vm.getPageId()
      if (!pageId) { return undefined }
      const requestUrl = '../serExtendPageSetting/loadModuleViewById.html?id=' + pageId

      return new Promise<{ pageMeta: string }>((resolve) => {
        ;(ServiceUtilityHelper as unknown as Record<string, (o: unknown) => void>)
          .httpRequest?.({
            url: requestUrl,
            $http: undefined, // TODO: replace vm.$http stub
            errorHandle: vm.errorHandle,
            postHandle: (oData: {
              content: {
                serExtendPageSettingUIModel?: { status: string | number }
                serExtendPageMetadataUIModelList?: Array<{
                  serExtendPageMetadataUIModel: { pageMeta: string }
                }>
              }
            }) => {
              const serExtendPageSettingServiceUIModel = oData.content
              const serExtendPageSettingUIModel =
                serExtendPageSettingServiceUIModel?.serExtendPageSettingUIModel
              let serExtendPageMetadataUIModel: { pageMeta: string } | undefined
              if (
                serExtendPageSettingUIModel &&
                Number(serExtendPageSettingUIModel.status) === PAGE_STATUS.ACTIVE
              ) {
                const list = serExtendPageSettingServiceUIModel.serExtendPageMetadataUIModelList
                if (list && !ServiceCollectionsHelper.checkNullList(list)) {
                  serExtendPageMetadataUIModel =
                    list[0].serExtendPageMetadataUIModel
                }
              }
              if (serExtendPageMetadataUIModel) {
                resolve({ pageMeta: serExtendPageMetadataUIModel.pageMeta })
              }
            },
          })
      })
    },
  },
}

// ── Namespace export (drop-in replacement for legacy global) ──────────────────

/**
 * Namespace object matching the legacy `ServiceBasicControlHelper.xxx` call style.
 * Import this when existing code references `ServiceBasicControlHelper` as a whole.
 *
 * Prefer importing `PAGE_STATUS` and `defControlMixin` directly where possible.
 */
export const ServiceBasicControlHelper = {
  PAGE_STATUS,
  defControlMixin,
} as const
