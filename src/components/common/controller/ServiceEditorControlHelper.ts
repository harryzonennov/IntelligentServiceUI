/**
 * ServiceEditorControlHelper
 *
 * Converted from legacy Vue 2 JavaScript mixin (ServiceEditorControlHelper.js).
 * This file is NOT a Vue component — it exports a Vue 2 Options API mixin
 * configuration object and a METHOD_NAME constant for incremental migration.
 *
 * All methods are preserved faithfully from the original source.
 * Legacy globals that are not yet ported are stubbed as `unknown` with TODO
 * comments so TypeScript compilation does not fail.
 */

import { ServiceUtilityHelper } from '@/utils/ServiceUtilityHelper'
import { ServiceCollectionsHelper } from '@/utils/ServiceCollectionsHelper'
import { DocumentConstants } from '@/utils/DocumentConstants'
import { DocumentContentProp } from '@/utils/DocumentContentProp'
import { ServiceMessageHandlerHelper } from '@/utils/ServiceMessageHandlerHelper'
import { ServiceStepTutorialHelper } from '@/utils/ServiceStepTutorialHelper'
import { ServiceValidatorHelper } from '@/utils/ServiceValidatorHelper'
import { ServiceMessageBarHelper } from '@/utils/ServiceMessageBarHelper'
import { ServiceStringHelper } from '@/utils/ServiceStringHelper'
import { ServiceExcelHelper } from '@/utils/ServiceExcelHelper'
import { ServiceUIMetaProxy } from '@/utils/ServiceUIMetaProxy'

// ── Legacy global stubs (TODO: replace with real imports when ported) ──────────

import { AsyncPageStatic as AsyncPage } from '@/components/common/page/AsyncPage.vue'

/** @todo Replace with real jQuery $ once legacy code is migrated */
const $ = undefined as unknown

/** @todo Replace with real getUrlVar utility when ported */
const getUrlVar = undefined as unknown

/** @todo Replace with real PROCESSMODE_NEW constant when ported */
const PROCESSMODE_NEW = undefined as unknown

/** @todo Replace with real PROCESSMODE_EDIT constant when ported */
const PROCESSMODE_EDIT = undefined as unknown

/** @todo Replace with real UIFLAG_STANDARD constant when ported */
const UIFLAG_STANDARD = undefined as unknown

/** @todo Replace with real LABEL_PROCESSMODE constant when ported */
const LABEL_PROCESSMODE = undefined as unknown

/** @todo Replace with real urlEncode utility when ported */
const urlEncode = undefined as unknown

/** @todo Replace with real genCommonEditURL utility when ported */
const genCommonEditURL = undefined as unknown

/** @todo Replace with real defaultExitEditor utility when ported */
const defaultExitEditor = undefined as unknown

import { ServiceBasicControlHelper } from '@/components/common/controller/ServiceBasicControlHelper'

// ── METHOD_NAME ───────────────────────────────────────────────────────────────

/**
 * Well-known method name constants for ServiceEditorControlHelper.
 * Use these instead of magic strings when calling methods by name.
 */
export const METHOD_NAME = {
  refreshEditView: 'refreshEditView',
  refreshContent: 'refreshContent',
} as const

// ── defControlMinxin ──────────────────────────────────────────────────────────

/**
 * Vue 2 Options API mixin configuration for service editor page controllers.
 *
 * Extends `ServiceBasicControlHelper.defControlMixin` and adds editor-specific
 * data, lifecycle hooks, and methods for loading, saving, and refreshing
 * module edit views.
 *
 * All `this.$set(obj, key, val)` calls have been replaced with direct
 * assignment. All `this.$emit` and `this.$nextTick` calls are replaced with
 * stubs (see individual method comments).
 */
export const defControlMinxin: Record<string, unknown> = {
  mixins: [
    (ServiceBasicControlHelper as Record<string, unknown> | undefined)?.['defControlMixin'],
  ],

  /**
   * Reactive data factory for editor controllers.
   * Returns the default editor-specific state alongside base controller state.
   */
  data(): Record<string, unknown> {
    return {
      content: {},
      meta: {
        messageResponse: {
          messageLevelCode: '',
          messageLevelCodeValue: '',
          messageTitle: '',
        },
      },
      attachmentMeta: {
        loadAttachmentURL: undefined,
        deleteAttachmentURL: undefined,
        uploadAttachmentURL: undefined,
        uploadAttachmentTextURL: undefined,
      },
      involveTaskStatus: DocumentConstants.StandardProperty?.ServiceFlowInvolveTask?.['STATUS_NONE'],
      loadModuleEditURL: '',
      loadModuleViewURL: '',
      processMode: undefined,
      postLoadData: undefined,
      postRefresh: undefined,
      postRefreshContent: undefined,
    }
  },

  /** Initialises UUID, sub-components, author resource check, default URLs, and page meta. */
  created(this: Record<string, unknown>): void {
    const vm = this as unknown as {
      initCoreUUID(): void
      initSubComponents(): void
      initAuthorResourceCheck(): void
      initDefaultExecutionURL(): void
      getPageMeta(): void
    }
    vm.initCoreUUID()
    vm.initSubComponents()
    vm.initAuthorResourceCheck()
    vm.initDefaultExecutionURL()
    vm.getPageMeta()
  },

  /** Sets i18n properties and kicks off the module load after first render. */
  mounted(this: Record<string, unknown>): void {
    // TODO: replace this.$nextTick stub — import { nextTick } from 'vue'
    // this.$nextTick(function () { ... })
    const vm = this as unknown as {
      setI18nProperties(cb: () => void): void
      setI18nCallback(): void
      initSelectConfigure?(): void
      loadModuleEdit(): void
    }
    vm.setI18nProperties(vm.setI18nCallback)
    if (vm.initSelectConfigure) { vm.initSelectConfigure() }
    vm.loadModuleEdit()
  },

  methods: {
    /**
     * Initialises all sub-components (service-specific and basic).
     */
    initSubComponents(this: Record<string, unknown>): void {
      const vm = this as unknown as {
        initSubComponentService(): void
        initSubComponentBasic(): void
      }
      vm.initSubComponentService()
      vm.initSubComponentBasic()
    },

    /**
     * Registers legacy Vue 2 service-specific child components.
     * @todo Migrate to Vue 3 local component registration or auto-import.
     */
    initSubComponentService(): void {
      // TODO: replace Vue.component() calls with Vue 3 local component registration
      // Vue.component("async-editor-page", AsyncEditorPage);
      // Vue.component("async-item-editor", AsyncItemEditor);
    },

    /**
     * Returns the page category for this editor (EDIT).
     * @todo Replace AsyncPage stub with real import.
     */
    getPageCategory(): unknown {
      // TODO: replace AsyncPage stub with real import
      return (AsyncPage as Record<string, Record<string, unknown>> | undefined)?.pageCategory?.EDIT
    },

    /**
     * Populates all default execution URLs (edit, view, new, save, attachments)
     * using the prefix URL from the service manager if not already set.
     */
    initDefaultExecutionURL(this: Record<string, unknown>): void {
      const vm = this as unknown as {
        loadModuleEditURL: string
        loadModuleViewURL: string
        newModuleServiceURL: string
        saveModuleURL: string
        attachmentMeta: Record<string, string | undefined>
        getPrefixURL(): string
      }
      if (!vm.loadModuleEditURL) {
        vm.loadModuleEditURL = '../' + vm.getPrefixURL() + '/loadModuleEditService.html'
      }
      if (!vm.loadModuleViewURL) {
        vm.loadModuleViewURL = '../' + vm.getPrefixURL() + '/loadModuleViewService.html'
      }
      if (!vm.newModuleServiceURL) {
        vm.newModuleServiceURL = '../' + vm.getPrefixURL() + '/newModuleService.html'
      }
      if (!vm.saveModuleURL) {
        vm.saveModuleURL = '../' + vm.getPrefixURL() + '/saveModuleService.html'
      }
      if (!vm.attachmentMeta.loadAttachmentURL) {
        vm.attachmentMeta.loadAttachmentURL = '../' + vm.getPrefixURL() + '/loadAttachment.html'
      }
      if (!vm.attachmentMeta.deleteAttachmentURL) {
        vm.attachmentMeta.deleteAttachmentURL = '../' + vm.getPrefixURL() + '/deleteAttachment.html'
      }
      if (!vm.attachmentMeta.uploadAttachmentURL) {
        vm.attachmentMeta.uploadAttachmentURL = '../' + vm.getPrefixURL() + '/uploadAttachment.html'
      }
      if (!vm.attachmentMeta.uploadAttachmentTextURL) {
        vm.attachmentMeta.uploadAttachmentTextURL =
          '../' + vm.getPrefixURL() + '/uploadAttachmentText.html'
      }
    },

    /**
     * Handles an incoming message response list, delegating to
     * `ServiceMessageHandlerHelper.genDefEditorMessageMeta`.
     *
     * @param messageList - The list of messages to process.
     * @todo Replace ServiceMessageHandlerHelper stub with real import.
     */
    handleMessageResponseList(
      this: Record<string, unknown>,
      messageList: unknown,
    ): void {
      const vm = this as unknown as {
        getBaseUUID(): string
        meta: Record<string, unknown>
      }
      // TODO: replace ServiceMessageHandlerHelper stub with real import
      ;(ServiceMessageHandlerHelper as Record<string, (o: unknown) => void> | undefined)
        ?.genDefEditorMessageMeta({
          messageList,
          uuid: vm.getBaseUUID(),
          vm,
          parentComponent: vm.meta,
        })
    },

    /**
     * Returns the base UUID for this editor instance.
     * Override in concrete components.
     */
    getBaseUUID(): string | undefined {
      return undefined
    },

    /**
     * Sets the module data into the UI model.
     * Override in concrete components.
     */
    setModuleToUI(): void {
      // Override in concrete components
    },

    /**
     * Post-update hook; runs `postUpdateUIModelBasic` inside a nextTick flush.
     * @todo Replace this.$nextTick stub — import { nextTick } from 'vue'.
     */
    postUpdateUIModel(this: Record<string, unknown>): void {
      // TODO: replace this.$nextTick stub — import { nextTick } from 'vue'
      const vm = this as unknown as { postUpdateUIModelBasic(): void }
      vm.postUpdateUIModelBasic()
    },

    /**
     * Performs the core post-update steps: hides busy loading, triggers
     * page-ref post-update, switches to tab, checks page header, and
     * initialises help documents and step tutorial.
     */
    postUpdateUIModelBasic(this: Record<string, unknown>): void {
      const vm = this as unknown as {
        hideBusyLoading(): void
        getPageRef(): Record<string, () => void>
        checkPageHeader(): unknown
        getPageHeaderModelList(): void
        initHelpDocumentList(): void
        initStepTutorial(): void
      }
      vm.hideBusyLoading()
      vm.getPageRef().postUpdate()
      ;(ServiceUtilityHelper as unknown as Record<string, (() => void) | undefined>).switchToTab?.()
      if (vm.checkPageHeader()) { vm.getPageHeaderModelList() }
      vm.initHelpDocumentList()
      vm.initStepTutorial()
    },

    /**
     * Initialises help document list for the current base UUID via the page ref.
     */
    initHelpDocumentList(this: Record<string, unknown>): void {
      const vm = this as unknown as {
        getBaseUUID(): string | undefined
        getPageRef(): Record<string, (uuid: string) => void>
      }
      const baseUUID = vm.getBaseUUID()
      if (baseUUID) {
        vm.getPageRef().initHelpDocumentWithAction(vm.getBaseUUID()!)
      }
    },

    /**
     * Initialises the step tutorial using the page meta config, label object,
     * status getter, and default message container.
     * @todo Replace $ stub with real jQuery or Vue 3 equivalent.
     */
    initStepTutorial(this: Record<string, unknown>): void {
      const vm = this as unknown as {
        getPageMeta(): Record<string, unknown>
        label: unknown
        getStatus(): unknown
        getDefMessageContainer(): string
      }
      const stepTutorialConfig = vm.getPageMeta()['stepTutorialConfig']
      // TODO: replace ServiceStepTutorialHelper stub and $ stub with real imports
      ;(ServiceStepTutorialHelper as Record<string, (o: unknown) => void> | undefined)
        ?.initStepTutorial({
          stepTutorialConfig,
          labelObj: vm.label,
          getStatus: vm.getStatus,
          // TODO: replace $ stub — use Vue 3 template ref
          defaultMessageContainer: ($ as ((sel: string) => unknown) | undefined)?.(
            vm.getDefMessageContainer(),
          ),
        })
    },

    /**
     * Validates before save; emits `changeUI` then delegates to `defValidateSave`.
     * @todo Replace this.$emit stub with component emit function.
     */
    validateSave(this: Record<string, unknown>): unknown {
      // TODO: replace this.$emit stub with the component's emit function
      // this.$emit('changeUI')
      return (this as unknown as { defValidateSave(): unknown }).defValidateSave()
    },

    /**
     * Validates before submit; emits `changeUI` then delegates to `defValidateSubmit`.
     * @todo Replace this.$emit stub with component emit function.
     */
    validateSubmit(this: Record<string, unknown>): unknown {
      // TODO: replace this.$emit stub with the component's emit function
      // this.$emit('changeUI')
      return (this as unknown as { defValidateSubmit(): unknown }).defValidateSubmit()
    },

    /**
     * Returns the current document status.
     * Override in concrete components.
     */
    getStatus(): unknown {
      return undefined
    },

    /**
     * Pre-load hook called before the module load request is issued.
     * Override in concrete components.
     */
    preLoadModule(): unknown {
      return undefined
    },

    /**
     * Returns the doc action model from the page ref.
     */
    getDocActionModel(this: Record<string, unknown>): unknown {
      const vm = this as unknown as {
        getPageRef(): Record<string, () => unknown>
      }
      return vm.getPageRef().getRefDocActionModel()
    },

    /**
     * Returns true when the document is in an editable initial (or reject-approval) status.
     * @todo Replace DocumentContentProp stub with real import.
     */
    checkEditInInit(this: Record<string, unknown>): unknown {
      const vm = this as unknown as {
        checkDisplayForCore(o: Record<string, unknown>): unknown
        author: { actionCode: Record<string, unknown> }
      }
      return vm.checkDisplayForCore({
        status: [DocumentContentProp.status?.INITIAL, DocumentContentProp.status?.REJECT_APPROVAL],
        accessActionCode: vm.author.actionCode['Edit'],
      })
    },

    /**
     * Returns true when the document is NOT in an editable initial status,
     * used to disable controls.
     * @todo Replace DocumentContentProp stub with real import.
     */
    disableNotInInit(this: Record<string, unknown>): unknown {
      const vm = this as unknown as {
        disableForCore(o: Record<string, unknown>): unknown
        author: { actionCode: Record<string, unknown> }
      }
      return vm.disableForCore({
        excludeStatus: [DocumentContentProp.status?.INITIAL, DocumentContentProp.status?.REJECT_APPROVAL],
        accessActionCode: vm.author.actionCode['Edit'],
      })
    },

    /**
     * Core disable-for-status helper; delegates to `ServiceUtilityHelper.disableForCore`.
     *
     * @param oSettings - status, excludeStatus, accessActionCode, renderModel, involveTaskStatus.
     */
    disableForCore(
      this: Record<string, unknown>,
      oSettings: Record<string, unknown>,
    ): unknown {
      const vm = this as unknown as { getStatus(): unknown }
      return (ServiceUtilityHelper as unknown as Record<string, (o: unknown) => unknown>)
        .disableForCore?.({
          currentStatus: Number(vm.getStatus()) * 1,
          status: oSettings['status'],
          excludeStatus: oSettings['excludeStatus'],
          accessActionCode: oSettings['accessActionCode'],
          renderModel: oSettings['renderModel'],
          involveTaskStatus: oSettings['involveTaskStatus'],
        })
    },

    /**
     * Returns true when the document is not in edit status, used to disable controls.
     */
    disableNotInEdit(this: Record<string, unknown>): unknown {
      const vm = this as unknown as {
        disableForCore(o: Record<string, unknown>): unknown
        author: { actionCode: Record<string, unknown> }
      }
      return vm.disableForCore({ status: [], accessActionCode: vm.author.actionCode['Edit'] })
    },

    /**
     * Core display-check helper; delegates to `ServiceUtilityHelper.checkDisplayCore`.
     *
     * @param oSettings - status, excludeStatus, accessActionCode, renderModel, involveTaskStatus.
     */
    checkDisplayForCore(
      this: Record<string, unknown>,
      oSettings: Record<string, unknown>,
    ): unknown {
      const vm = this as unknown as { getStatus(): unknown }
      return (ServiceUtilityHelper as unknown as Record<string, (o: unknown) => unknown>)
        .checkDisplayCore?.({
          currentStatus: Number(vm.getStatus()) * 1,
          status: oSettings['status'],
          excludeStatus: oSettings['excludeStatus'],
          accessActionCode: oSettings['accessActionCode'],
          renderModel: oSettings['renderModel'],
          involveTaskStatus: oSettings['involveTaskStatus'],
        })
    },

    /**
     * Core display helper; delegates to `ServiceUtilityHelper.displayForCore`.
     *
     * @param oSettings - status, excludeStatus, accessActionCode, renderModel, involveTaskStatus.
     */
    displayForCore(
      this: Record<string, unknown>,
      oSettings: Record<string, unknown>,
    ): unknown {
      const vm = this as unknown as { getStatus(): unknown }
      return (ServiceUtilityHelper as unknown as Record<string, (o: unknown) => unknown>)
        .displayForCore?.({
          currentStatus: Number(vm.getStatus()) * 1,
          status: oSettings['status'],
          excludeStatus: oSettings['excludeStatus'],
          accessActionCode: oSettings['accessActionCode'],
          renderModel: oSettings['renderModel'],
          involveTaskStatus: oSettings['involveTaskStatus'],
        })
    },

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
     * Performs the default save validation by checking the page ref's
     * `checkValidateSave` result list.
     *
     * @param oSettings - Optional settings forwarded to `checkValidateSave`.
     */
    defValidateSave(
      this: Record<string, unknown>,
      oSettings?: unknown,
    ): unknown {
      const vm = this as unknown as {
        getPageRef(): Record<string, (o: unknown) => unknown[]>
        postHandleValidateCheckResult(list: unknown[]): unknown
      }
      const rawCheckResultList = vm.getPageRef().checkValidateSave(oSettings)
      return vm.postHandleValidateCheckResult(rawCheckResultList)
    },

    /**
     * Post-processes the raw validate check result list, returning early if
     * empty or delegating to `ServiceValidatorHelper.defaultValidateCheckArray`.
     *
     * @param rawCheckResultList - Array of raw validation check results.
     * @todo Replace ServiceValidatorHelper stub and $ stub with real imports.
     */
    postHandleValidateCheckResult(
      this: Record<string, unknown>,
      rawCheckResultList: unknown[],
    ): unknown {
      const vm = this as unknown as { getDefMessageContainer(): string }
      if (ServiceCollectionsHelper.checkNullList(rawCheckResultList)) { return }
      // TODO: replace ServiceValidatorHelper stub and $ stub with real imports
      return (ServiceValidatorHelper as Record<string, (o: unknown) => unknown> | undefined)
        ?.defaultValidateCheckArray({
          // TODO: replace $ stub — use Vue 3 template ref
          messageContainer: ($ as ((sel: string) => unknown) | undefined)?.(
            vm.getDefMessageContainer(),
          ),
          configList: rawCheckResultList,
        })
    },

    /**
     * Performs the default submit validation by checking the page ref's
     * `checkValidateSubmit` result list.
     *
     * @param oSettings - Optional settings forwarded to `checkValidateSubmit`.
     */
    defValidateSubmit(
      this: Record<string, unknown>,
      oSettings?: unknown,
    ): unknown {
      const vm = this as unknown as {
        getPageRef(): Record<string, (o: unknown) => unknown[]>
        postHandleValidateCheckResult(list: unknown[]): unknown
      }
      const rawCheckResultList = vm.getPageRef().checkValidateSubmit(oSettings)
      return vm.postHandleValidateCheckResult(rawCheckResultList)
    },

    /**
     * Removes any displayed message bar, validates, then triggers the default
     * save module wrapper.
     * @todo Replace ServiceMessageBarHelper stub and $ stub with real imports.
     */
    saveModule(this: Record<string, unknown>): void {
      const vm = this as unknown as {
        getDefMessageContainer(): string
        validateSave(): unknown
        getBaseUUID(): string | undefined
        getEditPageURL(): string | undefined
        errorHandle(d: unknown): void
      }
      // TODO: replace ServiceMessageBarHelper stub and $ stub with real imports
      ;(ServiceMessageBarHelper as Record<string, (o: unknown) => void> | undefined)
        ?.removeMessageBar({
          // TODO: replace $ stub — use Vue 3 template ref
          container: ($ as ((sel: string) => unknown) | undefined)?.(vm.getDefMessageContainer()),
        })
      if (vm.validateSave() === false) { return }
      ;(ServiceUtilityHelper as unknown as Record<string, (o: unknown) => void>)
        .defSaveModuleWrapper?.({
          vm,
          editorPage: vm.getEditPageURL(),
          fnGetBaseUUID: () => vm.getBaseUUID(),
        })
    },

    /**
     * Checks the involve task status for the given UUID and updates
     * `involveTaskStatus` via direct assignment.
     *
     * @param uuid - The document UUID to check.
     * @todo Replace $ stub with real Vue 3 equivalent; wire vm.$http.
     */
    checkInvolveTaskStatus(
      this: Record<string, unknown>,
      uuid: string,
    ): void {
      const vm = this as unknown as {
        getDocumentType(): string | undefined
        errorHandle(d: unknown): void
        involveTaskStatus: unknown
      }
      const documentType = vm.getDocumentType()
      if (!documentType) { return }
      ;(ServiceUtilityHelper as unknown as Record<string, (o: unknown) => void>)
        .checkInvolveTaskStatus?.({
          $http: undefined, // TODO: replace vm.$http stub
          errorHandle: vm.errorHandle,
          requestData: { documentType, uuid },
          postHandle: (oData: { content: { value: unknown } }) => {
            // Vue 3: direct assignment replaces this.$set(vm, 'involveTaskStatus', oData.content.value)
            vm.involveTaskStatus = oData.content.value
          },
        })
    },

    /**
     * Loads the module in either NEW or EDIT process mode based on URL parameters.
     * @todo Replace getUrlVar, PROCESSMODE_NEW, PROCESSMODE_EDIT, LABEL_PROCESSMODE,
     *       $ stubs with real imports.
     */
    loadModuleEdit(this: Record<string, unknown>): void {
      const vm = this as unknown as {
        meta: { pageMeta: Record<string, unknown> }
        processMode: unknown
        showBusyLoading(): void
        preLoadModule(o: Record<string, unknown>): { requestData?: unknown } | undefined
        newModuleServiceURL: string
        loadModuleEditURL: string
        loadModuleViewURL: string
        getDefMessageContainer(): string
        author: unknown
        errorHandle(d: unknown): void
        setModuleToUI(content: unknown): void
        checkInvolveTaskStatus(uuid: string): void
      }
      // TODO: replace getUrlVar, PROCESSMODE_NEW, PROCESSMODE_EDIT, LABEL_PROCESSMODE stubs
      const baseUUID = (getUrlVar as ((key: string) => string) | undefined)?.('uuid')
      const processMode =
        ((getUrlVar as ((key: string) => string) | undefined)?.(
          LABEL_PROCESSMODE as string,
        ) as unknown as number) * 1

      // Vue 3: direct assignment replaces this.$set(vm.meta.pageMeta, "processMode", processMode)
      vm.meta.pageMeta['processMode'] = processMode
      // Vue 3: direct assignment replaces this.$set(vm, "processMode", processMode)
      vm.processMode = processMode

      vm.showBusyLoading()
      const preLoadResult = vm.preLoadModule({ uuid: baseUUID, processMode })
      const requestData = preLoadResult ? preLoadResult.requestData : undefined

      if (processMode === PROCESSMODE_NEW) {
        // TODO: replace $ stub — use Vue 3 template ref
        if (($ as ((sel: string) => { hide(): void }) | undefined)?.('.editBlock')) {
          ($ as ((sel: string) => { hide(): void }) | undefined)?.('.editBlock')?.hide()
        }
        // TODO: replace ServiceMessageBarHelper stub and $ stub with real imports
        ;(ServiceMessageBarHelper as Record<string, (o: unknown) => void> | undefined)
          ?.removeMessageBar({
            container: ($ as ((sel: string) => unknown) | undefined)?.(
              vm.getDefMessageContainer(),
            ),
          })
        ;(ServiceUtilityHelper as unknown as Record<string, (o: unknown) => void>)
          .newModuleDefault?.({
            newModuleServiceURL: vm.newModuleServiceURL,
            vm,
            baseUUID,
            requestData,
            errorHandle: vm.errorHandle,
            postSet: vm.setModuleToUI,
          })
      }

      if (processMode === PROCESSMODE_EDIT) {
        vm.checkInvolveTaskStatus(baseUUID!)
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
            // TODO: replace this.$refs.refBusyLoader — use Vue 3 typed ref
            loadingComponent: undefined, // TODO: this.$refs.refBusyLoader
            $http: undefined, // TODO: replace vm.$http stub
            errorHandle: vm.errorHandle,
            postSet: vm.setModuleToUI,
          })
      }
    },

    /**
     * Exits the current module editor, navigating back to the exit URL.
     * @todo Replace defaultExitEditor, UIFLAG_STANDARD stubs with real imports.
     */
    exitModule(this: Record<string, unknown>): void {
      const vm = this as unknown as {
        getBaseUUID(): string | undefined
        exitModuleURL: string
        exitURL: string
      }
      const baseUUID = vm.getBaseUUID()
      // TODO: replace defaultExitEditor and UIFLAG_STANDARD stubs with real imports
      ;(defaultExitEditor as
        | ((uuid: unknown, exitModuleURL: string, exitURL: string, flag: unknown) => void)
        | undefined)?.(baseUUID, vm.exitModuleURL, vm.exitURL, UIFLAG_STANDARD)
    },

    /**
     * Navigates the window to the edit view for the current module and tab key.
     *
     * @param tabKey - The tab key to open in the edit view.
     * @todo Replace genCommonEditURL stub with real import.
     */
    refreshEditView(this: Record<string, unknown>, tabKey: string): void {
      const vm = this as unknown as {
        getBaseUUID(): string | undefined
        getEditPageURL(): string | undefined
      }
      const baseUUID = vm.getBaseUUID()
      // TODO: replace genCommonEditURL stub with real import
      window.location.href = (
        genCommonEditURL as
          | ((page: string | undefined, uuid: unknown, tab: string) => string)
          | undefined
      )?.(vm.getEditPageURL(), baseUUID, tabKey) ?? ''
    },

    /**
     * Returns the base URL for uploading item Excel files.
     * Override in concrete components.
     */
    getUploadItemExcelBaseUrl(): string | undefined {
      return undefined
    },

    /**
     * Handles the Excel upload event by popping the upload dialog on the core page.
     *
     * @param $event - The triggering DOM event.
     * @todo Replace urlEncode stub and this.$refs.corePage with real imports/refs.
     */
    uploadItemExcel(this: Record<string, unknown>, $event: unknown): void {
      const vm = this as unknown as {
        getUploadItemExcelBaseUrl(): string | undefined
        getBaseUUID(): string | undefined
      }
      const uploadItemExcelBaseUrl = vm.getUploadItemExcelBaseUrl()
      if (!uploadItemExcelBaseUrl) { return }
      void $event
      const paras = { baseUUID: vm.getBaseUUID(), uuid: vm.getBaseUUID() }
      // TODO: replace urlEncode stub with real utility
      const configMetaUploadExcel = {
        uploadAttachmentURL:
          uploadItemExcelBaseUrl +
          '?' +
          ((urlEncode as ((o: unknown) => string) | undefined)?.(paras) ?? ''),
        successCallback: (
          this as unknown as { refreshEditView(tab: string): void }
        ).refreshEditView,
      }
      // TODO: replace this.$refs.corePage — use Vue 3 typed ref
      // this.$refs.corePage.popExcelUpload(configMetaUploadExcel)
      void configMetaUploadExcel
    },

    /**
     * Returns the base URL for downloading item Excel files.
     * Override in concrete components.
     */
    getDownloadItemExcelBaseUrl(): string | undefined {
      return undefined
    },

    /**
     * Handles the Excel download event by delegating to `ServiceExcelHelper`.
     *
     * @param $event - The triggering DOM event.
     * @todo Replace ServiceExcelHelper, ServiceUIMetaProxy, $ stubs with real imports.
     */
    downloadItemExcel(this: Record<string, unknown>, $event: unknown): void {
      const vm = this as unknown as {
        getDownloadItemExcelBaseUrl(): string | undefined
        content: Record<string, unknown>
        getBaseUUID(): string | undefined
        getModelTitleLabel(): unknown
        errorHandle(d: unknown): void
      }
      const downloadItemExcelBaseUrl = vm.getDownloadItemExcelBaseUrl()
      if (!downloadItemExcelBaseUrl) { return }
      void $event
      // TODO: replace ServiceUIMetaProxy stub with real import
      const excelType = (ServiceUIMetaProxy as Record<string, (a: unknown, b: string) => unknown> | undefined)
        ?.filterKeyValue(vm.content['serviceUIMeta'], 'excelType')
      // TODO: replace ServiceExcelHelper stub with real import
      ;(ServiceExcelHelper as Record<string, (o: unknown) => void> | undefined)?.downloadExcel({
        url: downloadItemExcelBaseUrl,
        $http: undefined, // TODO: replace vm.$http stub
        excelType,
        requestData: { parentDocHeaderModel: { uuid: vm.getBaseUUID() } },
        reportTitle: vm.getModelTitleLabel(),
        errorHandle: vm.errorHandle,
      })
    },

    /**
     * Refreshes the current module content from the server.
     * @todo Replace $ stub with Vue 3 template ref.
     */
    refreshContent(this: Record<string, unknown>): void {
      const vm = this as unknown as {
        getBaseUUID(): string | undefined
        loadModuleEditURL: string
        loadModuleViewURL: string
        getDefMessageContainer(): string
        author: unknown
        errorHandle(d: unknown): void
        setModuleToUI(content: unknown): void
      }
      const baseUUID = vm.getBaseUUID()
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
          errorHandle: vm.errorHandle,
          postSet: vm.setModuleToUI,
        })
    },

    /**
     * Returns the page header ref from the page ref, if available.
     */
    getRefPageHeader(this: Record<string, unknown>): unknown {
      const vm = this as unknown as {
        getPageRef(): Record<string, (() => unknown) | undefined>
      }
      const refPage = vm.getPageRef()
      if (refPage && refPage['getRefPageHeader']) {
        return (refPage['getRefPageHeader'] as () => unknown)()
      }
      return undefined
    },

    /**
     * Initialises the page header model list via the page header ref.
     */
    getPageHeaderModelList(this: Record<string, unknown>): void {
      const vm = this as unknown as {
        getRefPageHeader(): Record<string, (o: unknown) => void> | undefined
        getBaseUUID(): string | undefined
        getParentUUID(): string | undefined
        getPageHeaderModelListURL?: unknown
        fnPageHeaderModel(model: unknown): unknown
      }
      const refPageHeader = vm.getRefPageHeader()
      if (refPageHeader) {
        refPageHeader.initPageHeader({
          uuid: vm.getBaseUUID(),
          baseUUID: vm.getParentUUID(),
          pageHeaderListUrl: vm.getPageHeaderModelListURL,
          fnPageHeaderModel: vm.fnPageHeaderModel,
        })
      }
    },

    /**
     * Returns truthy if a page header config is present in the page meta.
     */
    checkPageHeader(this: Record<string, unknown>): unknown {
      const vm = this as unknown as { getPageMeta(): Record<string, unknown> }
      return vm.getPageMeta()['pageHeaderConfig']
    },

    /**
     * Processes a single page header model: resolves the page link, title,
     * active class, and title variable from page header config.
     *
     * @param pageHeaderModel - The page header model to mutate.
     * @todo Replace genCommonEditURL, ServiceStringHelper stubs with real imports.
     */
    fnPageHeaderModel(
      this: Record<string, unknown>,
      pageHeaderModel: Record<string, unknown>,
    ): Record<string, unknown> | undefined {
      const vm = this as unknown as {
        getPageMeta(): Record<string, unknown>
        label: unknown
        content: unknown
      }
      const pageHeaderConfigList = vm.getPageMeta()['pageHeaderConfig'] as Record<string, unknown>[]
      if (ServiceCollectionsHelper.checkNullList(pageHeaderConfigList)) { return }
      ServiceCollectionsHelper.traverseListInterrupt(
        pageHeaderConfigList,
        (pageHeaderConfig: Record<string, unknown>) => {
          // TODO: replace ServiceStringHelper stub with real import
          if (
            (
              ServiceStringHelper as
                | Record<string, (a: unknown, b: unknown) => boolean>
                | undefined
            )?.isEqualIgnoreCase(
              pageHeaderModel['nodeInstId'],
              pageHeaderConfig['nodeInstId'],
            )
          ) {
            // TODO: replace genCommonEditURL stub with real import
            const baseDocURL = (
              genCommonEditURL as
                | ((
                    editUrl: unknown,
                    uuid: unknown,
                    tab: unknown,
                  ) => string)
                | undefined
            )?.(
              pageHeaderConfig['baseEditUrl'],
              pageHeaderModel['uuid'],
              pageHeaderConfig['targetTab'],
            )
            pageHeaderModel['pageLink'] = baseDocURL

            let pageTitle = (
              ServiceUtilityHelper as unknown as Record<string, (obj: unknown, path: unknown) => unknown>
            ).fetchObjValueByPath?.(vm.label, pageHeaderConfig['pageTitlePath'])
            if (!pageTitle) {
              pageTitle = (
                ServiceUtilityHelper as unknown as Record<string, (obj: unknown, path: unknown) => unknown>
              ).fetchObjValueByPath?.(vm.label, pageHeaderConfig['pageTitlePath'])
            }

            let pageTitleVar = (
              ServiceUtilityHelper as unknown as Record<string, (obj: unknown, path: unknown) => unknown>
            ).fetchObjValueByPath?.(vm.content, pageHeaderConfig['pageTitleVarPath'])
            if (!pageTitleVar) { pageTitleVar = pageHeaderModel['headerName'] }

            pageHeaderModel['pageTitle'] = pageTitleVar
              ? String(pageTitle) + ':' + String(pageTitleVar)
              : pageTitle

            if (
              (
                ServiceUtilityHelper as unknown as Record<string, (o: unknown) => boolean>
              ).checkEqualsTrue?.({ value: pageHeaderConfig['active'] })
            ) {
              pageHeaderModel['liClass'] = 'active'
            }
            return false
          } else {
            return true
          }
        },
      )
      return pageHeaderModel
    },
  },
}

// ── Namespace export (drop-in replacement for legacy global) ──────────────────

/**
 * Namespace object matching the legacy `ServiceEditorControlHelper.xxx` call style.
 * Import this when existing code references `ServiceEditorControlHelper` as a whole.
 *
 * Prefer importing `METHOD_NAME` and `defControlMinxin` directly where possible.
 */
export const ServiceEditorControlHelper = {
  METHOD_NAME,
  defControlMinxin,
} as const
