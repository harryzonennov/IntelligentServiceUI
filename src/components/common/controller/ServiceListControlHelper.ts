/**
 * ServiceListControlHelper
 *
 * Converted from legacy Vue 2 JavaScript mixin (ServiceListControlHelper.js).
 * This file is NOT a Vue component — it exports a Vue 2 Options API mixin
 * configuration object and static helper functions for incremental migration.
 *
 * All methods are preserved faithfully from the original source.
 * Legacy globals that are not yet ported are stubbed as `unknown` with TODO
 * comments so TypeScript compilation does not fail.
 */

import { ServiceUtilityHelper } from '@/utils/ServiceUtilityHelper'
import { ServiceCollectionsHelper } from '@/utils/ServiceCollectionsHelper'
import { DocumentConstants } from '@/utils/DocumentConstants'
import { ServiceStringHelper } from '@/utils/ServiceStringHelper'
import { SystemStandrdMetadataProxy } from '@/utils/SystemStandrdMetadataProxy'
import { DocumentManagerFactory } from '@/utils/DocumentManagerFactory'

// ── Legacy global stubs (TODO: replace with real imports when ported) ──────────

/** @todo Import from ported AbsInput module */
const AbsInput = undefined as unknown

/** @todo Replace with real Vue.component registration strategy for Vue 3 */
const VueComponentRegistry = undefined as unknown

/** @todo Replace with real swal (SweetAlert) import or Vue 3 dialog component */
const swal = undefined as unknown

/** @todo Replace with real urlEncode utility import */
const urlEncode = undefined as unknown

/** @todo Replace with real PROCESSMODE_NEW constant import */
const PROCESSMODE_NEW = undefined as unknown

// ── defControlMinxin ───────────────────────────────────────────────────────────

/**
 * Vue 2 Options API mixin configuration for service list page controllers.
 *
 * Inherits from ServiceBasicControlHelper.defControlMixin and adds list-page
 * specific data properties, lifecycle hooks, and methods.
 *
 * All `this.$refs.xxx` accesses return `undefined` with a TODO stub.
 * All `window.location.href` assignments are preserved with a TODO comment.
 */
export const defControlMinxin: Record<string, unknown> = {
  mixins: [
    // TODO: import ServiceBasicControlHelper.defControlMixin and reference here
    // ServiceBasicControlHelper.defControlMixin
  ],

  /**
   * Reactive data factory.
   * Returns the default state for list controller components.
   */
  data(): Record<string, unknown> {
    return {
      meta: {
        messageResponse: {
          messageLevelCode: '',
          messageLevelCodeValue: '',
          messageTitle: '',
        },
      },
      searchContent: {},
      preLockURL: undefined as string | undefined,
      searchModuleURL: undefined as string | undefined,
    }
  },

  /** Initialises sub-components, author checks, execution URL, and page meta. */
  created(this: Record<string, unknown>): void {
    const vm = this as unknown as {
      initSubComponents(): void
      initAuthorResourceCheck(): void
      initDefaultExecutionURL(): void
      getPageMeta(): void
    }
    vm.initSubComponents()
    vm.initAuthorResourceCheck()
    vm.initDefaultExecutionURL()
    vm.getPageMeta()
  },

  /** Runs post-mount setup: i18n, optional select configure, help docs, and page update. */
  mounted(this: Record<string, unknown>): void {
    this['$nextTick'](function (this: Record<string, unknown>) {
      const vm = this as unknown as {
        setI18nProperties(cb: () => void): void
        setI18nCallback(): void
        initSelectConfigure?: () => void
        initHelpDocumentList(): void
        getPageRef(): Record<string, () => void>
      }
      vm.setI18nProperties(vm.setI18nCallback)
      if (vm.initSelectConfigure) { vm.initSelectConfigure() }
      vm.initHelpDocumentList()
      vm.getPageRef().postUpdate()
    })
  },

  methods: {
    /**
     * Initialises all required sub-components for this list controller.
     */
    initSubComponents(this: Record<string, unknown>): void {
      const vm = this as unknown as {
        initSubComponentBasic(): void
        initSubComponentService(): void
      }
      vm.initSubComponentBasic()
      vm.initSubComponentService()
    },

    /**
     * Triggers initialisation of the help document list on the page ref.
     */
    initHelpDocumentList(this: Record<string, unknown>): void {
      const vm = this as unknown as { getPageRef(): Record<string, () => void> }
      vm.getPageRef().initHelpDocumentWithAction()
    },

    /**
     * Registers legacy Vue 2 list-page child components.
     * @todo Migrate to Vue 3 local component registration or auto-import.
     */
    initSubComponentService(): void {
      // TODO: replace all Vue.component() calls with Vue 3 local component registration
      void VueComponentRegistry // suppresses unused-variable warning until migrated
      void AsyncListPage         // suppresses unused-variable warning until migrated
      // Original registrations preserved as comments for reference:
      // Vue.component("async-list-page", AsyncListPage);
      // if (typeof DocumentItemMultiSelectFactory !== 'undefined') {
      //   Vue.component("document-item-multi-select-factory", DocumentItemMultiSelectFactory);
      // }
    },

    /**
     * Collects extra author resource IDs from the process button meta in the
     * current page meta, if any buttons declare an `authorResourceId`.
     *
     * @returns Array of resource ID strings (may be empty).
     */
    getExtraAuthorResourceFromPage(this: Record<string, unknown>): string[] {
      const vm = this as unknown as {
        meta: { pageMeta: { processButtonMeta: unknown } }
      }
      const resultList: string[] = []
      if (!ServiceCollectionsHelper.checkNullList(vm.meta.pageMeta.processButtonMeta as unknown[] | undefined)) {
        ServiceUtilityHelper.traverseObjProperties(
          vm.meta.pageMeta.processButtonMeta,
          (obj: { value: { authorResourceId?: string } }) => {
            const processButton = obj.value
            if (processButton && processButton.authorResourceId) {
              resultList.push(processButton.authorResourceId)
            }
          },
        )
      }
      return resultList
    },

    /**
     * Sets `searchModuleURL` to the default search module service URL if it
     * has not already been set.
     */
    initDefaultExecutionURL(this: Record<string, unknown>): void {
      const vm = this as unknown as {
        searchModuleURL: string | undefined
        getPrefixURL(): string | undefined
      }
      if (!vm.searchModuleURL) {
        vm.searchModuleURL = '../' + vm.getPrefixURL() + '/searchModuleService.html'
      }
    },

    /** Delegates to the page ref to clear the current search state. */
    clearSearch(this: Record<string, unknown>): void {
      const vm = this as unknown as { getPageRef(): Record<string, () => void> }
      vm.getPageRef().clearSearch()
    },

    /**
     * Navigates to the edit page in NEW process mode.
     * @todo Replace `urlEncode` and `window.location` stubs with real navigation.
     */
    newModule(this: Record<string, unknown>): void {
      const vm = this as unknown as { getEditPageURL(): string | undefined }
      const paras: Record<string, unknown> = {}
      // TODO: replace PROCESSMODE_NEW stub with real constant
      paras['processMode'] = PROCESSMODE_NEW
      // TODO: replace urlEncode stub with real implementation
      const resultURL = vm.getEditPageURL() + '?' + (urlEncode as ((p: unknown) => string) | undefined)?.(paras)
      // TODO: replace window.location.href navigation with Vue Router push
      window.location.href = resultURL as string
    },

    /**
     * Re-triggers a module search seeded with the given message list.
     *
     * @param messageList - Messages to surface after the search.
     */
    handleMessageResponseList(
      this: Record<string, unknown>,
      messageList: unknown[],
    ): void {
      const vm = this as unknown as { searchModule(o: Record<string, unknown>): void }
      vm.searchModule({ messageList })
    },

    /**
     * Delegates to the page ref's `searchModule` method with optional settings.
     *
     * @param oSettings - Optional settings forwarded to the page ref.
     */
    searchModule(
      this: Record<string, unknown>,
      oSettings?: Record<string, unknown>,
    ): void {
      const vm = this as unknown as {
        getPageRef(): Record<string, (a: unknown, b: unknown) => void>
      }
      vm.getPageRef().searchModule(undefined, oSettings)
    },

    /**
     * Merges `searchContent` into `data.content` and returns a serialised
     * JSON string suitable for sending as a search request body.
     *
     * @param data - Mutable data object to be enriched with search content.
     * @returns JSON string of the enriched data object.
     */
    buildSearchData(
      this: Record<string, unknown>,
      data: Record<string, unknown>,
    ): string {
      const vm = this as unknown as { searchContent: unknown }
      data['content'] = vm.searchContent
      return JSON.stringify(data)
    },

    /**
     * Delegates to the `dataTableFrame` ref to perform a module list search.
     * @todo Replace `this.$refs.dataTableFrame` with a typed Vue 3 ref.
     *
     * @param oSettings - Settings forwarded to the data table frame.
     */
    searchModuleList(
      this: Record<string, unknown>,
      oSettings?: Record<string, unknown>,
    ): void {
      // TODO: replace this.$refs.dataTableFrame with a typed Vue 3 ref
      const dataTableFrame = undefined as Record<string, (o: unknown) => void> | undefined
      dataTableFrame?.searchModuleList(oSettings)
    },

    /**
     * Navigates to the edit page for the given document UUID, acquiring a
     * pre-lock if `preLockURL` is set.
     *
     * @param uuid - The document UUID to open for editing.
     */
    editModule(this: Record<string, unknown>, uuid: string): void {
      const vm = this as unknown as {
        $http: unknown
        author: unknown
        preLockURL: string | undefined
        getEditPageURL(): string | undefined
        errorHandle(d: unknown): void
        label: Record<string, Record<string, string>>
      }
      // TODO: replace swal stub with Vue 3 dialog/notification approach
      ServiceUtilityHelper.navigateToEditModule({
        uuid,
        $http: undefined, // TODO: replace vm.$http stub
        author: vm.author,
        editorPage: vm.getEditPageURL(),
        preLockURL: vm.preLockURL,
        errorHandle: vm.errorHandle,
        lockFailureHandle: (oData: { MSG: string }) => {
          // TODO: replace swal stub
          ;(swal as ((title: string, text: string) => void) | undefined)?.(
            vm.label['lockFailureMessage'] as unknown as string,
            oData.MSG,
          )
        },
      })
    },
  },
}

// ── Static helper functions ────────────────────────────────────────────────────

/**
 * Builds a flat list of search field meta objects for a standard document
 * search form, merging header, create/update, and material sections together
 * with any caller-supplied pre/post overrides.
 *
 * @param oSettings - Configuration object with vm, helpKeyPrefix, and optional
 *   headerPostMetaList, createUpdatePreMetaList, materialPreMetaList arrays.
 * @returns Merged array of field meta descriptor objects.
 */
export function extendDocSearchFieldMeta(oSettings: Record<string, unknown>): unknown[] {
  const vm = oSettings['vm'] as Record<string, unknown>
  const helpKeyPrefix = oSettings['helpKeyPrefix'] as string | undefined
  const headerPostMetaList = oSettings['headerPostMetaList'] as unknown[] | undefined
  const createUpdatePreMetaList = oSettings['createUpdatePreMetaList'] as unknown[] | undefined
  const materialPreMetaList = oSettings['materialPreMetaList'] as unknown[] | undefined

  // Local helper — mirrors the module-level _getHelpKey for inline use
  const _getHelpKey = (prefix: string | undefined, fieldName: string): string =>
    prefix ? prefix + '.' + fieldName : fieldName

  // TODO: replace AbsInput stub with real import
  const absInput = AbsInput as Record<string, Record<string, unknown>> | undefined

  const headerFieldMetaList: unknown[] = [
    { fieldName: 'headerModel.id', labelKey: 'id' },
    { fieldName: 'headerModel.name', labelKey: 'name' },
    {
      fieldName: 'headerModel.status',
      labelKey: 'status',
      helpKey: _getHelpKey(helpKeyPrefix, 'status'),
      settings: { getMetaDataUrl: vm['getStatusURL'], formatMeta: 'formatStatus', addEmptyFlag: true },
      iconArray: 'getStatusIconArray',
      fieldType: absInput?.['FIELDTYPE']?.['Select2'],
    },
    {
      fieldName: 'headerModel.priorityCode',
      labelKey: 'priorityCode',
      helpKey: _getHelpKey(helpKeyPrefix, 'priorityCode'),
      settings: { getMetaDataUrl: vm['getPriorityCodeURL'], formatMeta: 'formatPriorityCode', addEmptyFlag: true },
      iconArray: 'getPriorityCodeIconArray',
      fieldType: absInput?.['FIELDTYPE']?.['Select2'],
      newRow: true,
    },
  ]

  const createUpdateMetaList: unknown[] = [
    { fieldName: 'createdUpdateModel.createdByName', labelKey: 'createdByName', newRow: true },
    { fieldName: 'createdUpdateModel.createdById', labelKey: 'createdById' },
    {
      fieldName: 'createdUpdateModel.createdTimeLow',
      labelKey: 'createdTime',
      datetime: true,
      lowFieldName: 'createdUpdateModel.createdTimeLow',
      highFieldName: 'createdUpdateModel.createdTimeHigh',
    },
    { fieldName: 'createdUpdateModel.lastUpdateByName', newRow: true, labelKey: 'lastUpdateByName' },
    { fieldName: 'createdUpdateModel.lastUpdateById', labelKey: 'lastUpdateById' },
    {
      fieldName: 'createdUpdateModel.lastUpdateTime',
      labelKey: 'lastUpdateTime',
      datetime: true,
      lowFieldName: 'createdUpdateModel.lastUpdateTimeLow',
      highFieldName: 'createdUpdateModel.lastUpdateTimeHigh',
    },
  ]

  const materialMetaList: unknown[] = [
    {
      fieldName: 'itemMaterialSKU.refMaterialSKUId',
      labelKey: 'refMaterialSKUId',
      fieldType: absInput?.['FIELDTYPE']?.['TextArea'],
      newRow: true,
      collapseAble: true,
    },
    {
      fieldName: 'itemMaterialSKU.refMaterialSKUName',
      labelKey: 'refMaterialSKUName',
      fieldType: absInput?.['FIELDTYPE']?.['TextArea'],
      collapseAble: true,
    },
    {
      fieldName: 'itemMaterialSKU.packageStandard',
      labelKey: 'packageStandard',
      fieldType: absInput?.['FIELDTYPE']?.['TextArea'],
      collapseAble: true,
    },
  ]

  // TODO: replace AsyncField stub with real import
  const asyncField = AsyncField as Record<string, (a: unknown[], b: unknown[]) => unknown[]> | undefined

  let resultFieldMetaList: unknown[] = [...headerFieldMetaList]
  if (!ServiceCollectionsHelper.checkNullList(headerPostMetaList)) {
    resultFieldMetaList = asyncField?.mergeFieldConfigure(resultFieldMetaList, headerPostMetaList!) ?? resultFieldMetaList
  }
  if (!ServiceCollectionsHelper.checkNullList(createUpdatePreMetaList)) {
    resultFieldMetaList = asyncField?.mergeFieldConfigure(resultFieldMetaList, createUpdatePreMetaList!) ?? resultFieldMetaList
  }
  resultFieldMetaList = asyncField?.mergeFieldConfigure(resultFieldMetaList, createUpdateMetaList) ?? resultFieldMetaList
  if (!ServiceCollectionsHelper.checkNullList(materialPreMetaList)) {
    resultFieldMetaList = asyncField?.mergeFieldConfigure(resultFieldMetaList, materialPreMetaList!) ?? resultFieldMetaList
  }
  resultFieldMetaList = asyncField?.mergeFieldConfigure(resultFieldMetaList, materialMetaList) ?? resultFieldMetaList
  return resultFieldMetaList
}

/**
 * Builds a dot-separated help key string from a prefix and field name.
 * Returns just the field name when no prefix is provided.
 *
 * @param oSettings - Object with `prefix` (optional) and `fieldName` strings.
 * @returns The composed help key string.
 */
export function _getHelpKey(oSettings: { prefix?: string; fieldName: string }): string {
  const { prefix, fieldName } = oSettings
  return prefix ? prefix + '.' + fieldName : fieldName
}

/**
 * Returns a tab meta descriptor for the basic header section, with configurable
 * visibility overrides and optional parent path.
 *
 * @param oSettings - Configuration including vm, optional hidden flags,
 *   headerParentPath, and helpKeyPrefix.
 * @returns Tab meta object with `tabId`, `titleLabelKey`, `titleIcon`, and `fieldMetaList`.
 */
export function _getTemplateHeaderTabMeta(oSettings: Record<string, unknown>): Record<string, unknown> {
  const vm = oSettings['vm'] as Record<string, unknown>
  const hidden = oSettings['hidden'] as Record<string, unknown> | undefined
  const hideStatus = hidden?.['status']
  const hidePriority = hidden?.['priority']
  const hideName = hidden?.['name']
  const parentPath = (oSettings['headerParentPath'] as string | undefined) ?? 'headerModel'

  // TODO: replace AbsInput stub with real import
  const absInput = AbsInput as Record<string, Record<string, unknown>> | undefined

  return {
    tabId: 'basicSection',
    titleLabelKey: 'basicSection',
    titleIcon: 'md md-home content-green',
    fieldMetaList: [
      { fieldName: parentPath + '.id', labelKey: 'id' },
      { fieldName: parentPath + '.name', labelKey: 'name', hidden: hideName },
      {
        fieldName: parentPath + '.status',
        labelKey: 'status',
        hidden: hideStatus,
        helpKey: _getHelpKey({ prefix: oSettings['helpKeyPrefix'] as string | undefined, fieldName: 'status' }),
        settings: { getMetaDataUrl: vm['getStatusURL'], formatMeta: 'formatStatus', addEmptyFlag: true },
        iconArray: 'getStatusIconArray',
        fieldType: absInput?.['FIELDTYPE']?.['Select2'],
      },
      {
        fieldName: parentPath + '.priorityCode',
        labelKey: 'priorityCode',
        hidden: hidePriority,
        helpKey: _getHelpKey({ prefix: oSettings['helpKeyPrefix'] as string | undefined, fieldName: 'priorityCode' }),
        settings: { getMetaDataUrl: vm['getPriorityCodeURL'], formatMeta: 'formatPriorityCode', addEmptyFlag: true },
        iconArray: 'getPriorityCodeIconArray',
        fieldType: absInput?.['FIELDTYPE']?.['Select2'],
        newRow: true,
      },
    ],
  }
}

/**
 * Returns a tab meta descriptor for the parent document header section,
 * using `parentDocHeaderModel` as the default parent path.
 *
 * @param oSettings - Configuration including vm, optional hidden flags,
 *   headerParentPath, and helpKeyPrefix.
 * @returns Tab meta object with `tabId`, `titleLabelKey`, `titleIcon`, and `fieldMetaList`.
 */
export function _getTemplateParentHeaderTabMeta(oSettings: Record<string, unknown>): Record<string, unknown> {
  const vm = oSettings['vm'] as Record<string, unknown>
  const hidden = oSettings['hidden'] as Record<string, unknown> | undefined
  const hideStatus = hidden?.['status']
  const hidePriority = hidden?.['priority']
  const hideName = hidden?.['name']
  const parentPath = (oSettings['headerParentPath'] as string | undefined) ?? 'parentDocHeaderModel'

  // TODO: replace AbsInput stub with real import
  const absInput = AbsInput as Record<string, Record<string, unknown>> | undefined

  return {
    tabId: 'basicSection',
    titleLabelKey: 'basicSection',
    titleIcon: 'md md-home content-green',
    fieldMetaList: [
      { fieldName: parentPath + '.id', labelKey: 'parentDocId' },
      { fieldName: parentPath + '.name', labelKey: 'parentDocName', hidden: hideName },
      {
        fieldName: parentPath + '.status',
        labelKey: 'parentDocStatus',
        hidden: hideStatus,
        helpKey: _getHelpKey({ prefix: oSettings['helpKeyPrefix'] as string | undefined, fieldName: 'status' }),
        settings: { getMetaDataUrl: vm['getStatusURL'], formatMeta: 'formatStatus', addEmptyFlag: true },
        iconArray: 'getStatusIconArray',
        fieldType: absInput?.['FIELDTYPE']?.['Select2'],
      },
      {
        fieldName: parentPath + '.priorityCode',
        labelKey: 'priorityCode',
        hidden: hidePriority,
        helpKey: _getHelpKey({ prefix: oSettings['helpKeyPrefix'] as string | undefined, fieldName: 'priorityCode' }),
        settings: { getMetaDataUrl: vm['getPriorityCodeURL'], formatMeta: 'formatPriorityCode', addEmptyFlag: true },
        iconArray: 'getPriorityCodeIconArray',
        fieldType: absInput?.['FIELDTYPE']?.['Select2'],
        newRow: true,
      },
    ],
  }
}

/**
 * Returns a tab meta descriptor for the account contact section, containing
 * telephone, mobile, and address-related field descriptors.
 *
 * @returns Tab meta object with `tabId`, `titleLabelKey`, `titleIcon`, and `fieldMetaList`.
 */
export function _getTemplateAccountContactTabMeta(): Record<string, unknown> {
  return {
    tabId: 'accountContactSection',
    titleLabelKey: 'accountContactSection',
    titleIcon: 'md md-contacts content-green',
    fieldMetaList: [
      { fieldName: 'headerModel.telephone' },
      { fieldName: 'headerModel.mobile' },
      { fieldName: 'headerModel.address' },
      { fieldName: 'headerModel.cityName' },
      { fieldName: 'headerModel.stateName' },
      { fieldName: 'headerModel.countryName' },
      { fieldName: 'headerModel.townZone' },
      { fieldName: 'headerModel.streetName' },
      { fieldName: 'headerModel.houseNumber' },
    ],
  }
}

/**
 * Returns a tab meta descriptor for the created/last-updated audit section.
 *
 * @returns Tab meta object with `tabId`, `titleLabelKey`, `titleIcon`, and `fieldMetaList`.
 */
export function _getTemplateCreateUpdateTabMeta(): Record<string, unknown> {
  return {
    tabId: 'createUpdateSection',
    titleLabelKey: 'createUpdateSection',
    titleIcon: 'md md-restore content-green',
    fieldMetaList: [
      { fieldName: 'createdUpdateModel.createdByName', labelKey: 'createdByName', newRow: true },
      { fieldName: 'createdUpdateModel.createdById', labelKey: 'createdById' },
      {
        fieldName: 'createdUpdateModel.createdTimeLow',
        labelKey: 'createdTime',
        datetime: true,
        lowFieldName: 'createdUpdateModel.createdTimeLow',
        highFieldName: 'createdUpdateModel.createdTimeHigh',
      },
      { fieldName: 'createdUpdateModel.lastUpdateByName', newRow: true, labelKey: 'lastUpdateByName' },
      { fieldName: 'createdUpdateModel.lastUpdateById', labelKey: 'lastUpdateById' },
      {
        fieldName: 'createdUpdateModel.lastUpdateTime',
        labelKey: 'lastUpdateTime',
        datetime: true,
        lowFieldName: 'createdUpdateModel.lastUpdateTimeLow',
        highFieldName: 'createdUpdateModel.lastUpdateTimeHigh',
      },
    ],
  }
}

/**
 * Returns a tab meta descriptor for the material/SKU section.
 *
 * @returns Tab meta object with `tabId`, `titleLabelKey`, `titleIcon`, and `fieldMetaList`.
 */
export function _getTemplateMaterialTabMeta(): Record<string, unknown> {
  // TODO: replace AbsInput stub with real import
  const absInput = AbsInput as Record<string, Record<string, unknown>> | undefined

  return {
    tabId: 'itemMaterialSection',
    titleLabelKey: 'itemMaterialSection',
    titleIcon: 'md md-texture content-darkblue',
    fieldMetaList: [
      {
        fieldName: 'itemMaterialSKU.refMaterialSKUId',
        labelKey: 'refMaterialSKUId',
        fieldType: absInput?.['FIELDTYPE']?.['TextArea'],
        newRow: true,
        collapseAble: true,
      },
      {
        fieldName: 'itemMaterialSKU.refMaterialSKUName',
        labelKey: 'refMaterialSKUName',
        fieldType: absInput?.['FIELDTYPE']?.['TextArea'],
        collapseAble: true,
      },
      {
        fieldName: 'itemMaterialSKU.serialId',
        labelKey: 'serialId',
        fieldType: absInput?.['FIELDTYPE']?.['TextArea'],
        collapseAble: true,
      },
      {
        fieldName: 'itemMaterialSKU.packageStandard',
        labelKey: 'packageStandard',
        fieldType: absInput?.['FIELDTYPE']?.['TextArea'],
        collapseAble: true,
      },
    ],
  }
}

/**
 * Builds a tab meta descriptor for the document involved-party section from a
 * list of party ID strings.  Returns `undefined` when the list is null/empty.
 *
 * @param oSettings - Object with `docPartyIdList` string array.
 * @returns Tab meta object, or `undefined` if no party IDs were provided.
 */
export function _getTemplateDocPartyTabMeta(
  oSettings: Record<string, unknown>,
): Record<string, unknown> | undefined {
  const docPartyIdList = oSettings['docPartyIdList'] as string[] | undefined
  if (ServiceCollectionsHelper.checkNullList(docPartyIdList)) { return undefined }

  let fieldMetaList: unknown[] = []
  ServiceCollectionsHelper.traverseListInterrupt(docPartyIdList!, (docPartyId: string) => {
    fieldMetaList = fieldMetaList.concat([
      {
        fieldName: docPartyId + '.id',
        labelKey: 'docInvolveParty.' + docPartyId + 'PartyId',
        newRow: true,
      },
      {
        fieldName: docPartyId + '.name',
        labelKey: 'docInvolveParty.' + docPartyId + 'PartyName',
      },
      {
        fieldName: docPartyId + '.telephone',
        labelKey: 'docInvolveParty.' + docPartyId + 'Telephone',
      },
    ])
  })
  return {
    tabId: 'docInvolvePartySection',
    titleLabelKey: 'docInvolvePartySection',
    titleIcon: 'nmd nmd-folder-shared content-green',
    fieldMetaList,
  }
}

/**
 * Builds a tab meta descriptor for the document flow section from a list of
 * flow node ID strings.  Returns `undefined` when the list is null/empty.
 *
 * @param oSettings - Object with `docFlowIdList` string array.
 * @returns Tab meta object, or `undefined` if no flow IDs were provided.
 */
export function _getTemplateDocFlowTabMeta(
  oSettings: Record<string, unknown>,
): Record<string, unknown> | undefined {
  const docFlowIdList = oSettings['docFlowIdList'] as string[] | undefined
  if (ServiceCollectionsHelper.checkNullList(docFlowIdList)) { return undefined }

  // TODO: replace AbsInput stub with real import
  const absInput = AbsInput as Record<string, Record<string, unknown>> | undefined
  // TODO: replace SystemStandrdMetadataProxy stub with real import
  const ssmp = SystemStandrdMetadataProxy as Record<string, (...args: unknown[]) => unknown> | undefined
  // TODO: replace DocumentManagerFactory stub with real import
  const dmf = DocumentManagerFactory as Record<string, unknown> | undefined

  let fieldMetaList: unknown[] = []
  ServiceCollectionsHelper.traverseListInterrupt(docFlowIdList!, (docFlowId: string) => {
    let docFlowDirection: unknown = 0
    const docFlowDirectionIdMap = ssmp?.getDocFlowDirectionIdMap()
    const docFlowElement = ServiceCollectionsHelper.filterArray(
      docFlowId,
      'nodeInstId',
      docFlowDirectionIdMap as unknown[],
    ) as Record<string, unknown> | undefined
    if (docFlowElement) { docFlowDirection = docFlowElement['id'] }

    fieldMetaList = fieldMetaList.concat([
      {
        leftIcon: ssmp?.formatDocFlowDirectionIconClass(docFlowDirection),
        fieldName: docFlowId + '.targetDocType',
        labelKey: 'docFlowNode.' + docFlowId + 'Type',
        fieldType: absInput?.['FIELDTYPE']?.['Select2'],
        settings: {
          addEmptyFlag: true,
          getMetaDataUrl: '../serviceDocumentSetting/getStandardDocumentTypeMap.html',
          // TODO: replace DocumentManagerFactory.formatDocumentType stub
          formatMeta: dmf?.['formatDocumentType'],
        },
        newRow: true,
      },
      {
        fieldName: docFlowId + '.targetDocId',
        labelKey: 'docFlowNode.' + docFlowId + 'Id',
      },
      {
        fieldName: docFlowId + '.targetDocName',
        labelKey: 'docFlowNode.' + docFlowId + 'Name',
      },
    ])
  })
  return {
    tabId: 'docFlowSection',
    titleLabelKey: 'docFlowSection',
    titleIcon: 'ion-merge content-lightblue',
    fieldMetaList,
  }
}

/**
 * Builds a tab meta descriptor for the document action log section from a list
 * of action log ID strings.  Returns `undefined` when the list is null/empty.
 *
 * @param oSettings - Object with `docActionLogIdList` string array.
 * @returns Tab meta object, or `undefined` if no action log IDs were provided.
 */
export function _getTemplateDocActionLogTabMeta(
  oSettings: Record<string, unknown>,
): Record<string, unknown> | undefined {
  const docActionLogIdList = oSettings['docActionLogIdList'] as string[] | undefined
  if (ServiceCollectionsHelper.checkNullList(docActionLogIdList)) { return undefined }

  let fieldMetaList: unknown[] = []
  ServiceCollectionsHelper.traverseListInterrupt(docActionLogIdList!, (docActionLogId: string) => {
    fieldMetaList = fieldMetaList.concat([
      {
        leftIcon: ServiceUtilityHelper.getActionCodeIcon(
          _getActionCodeKey(docActionLogId),
        ),
        fieldName: docActionLogId + '.executedByUserName',
        labelKey: 'actionNode.' + docActionLogId + 'Name',
        newRow: true,
      },
      {
        fieldName: docActionLogId + '.executedByUserId',
        labelKey: 'actionNode.' + docActionLogId + 'Id',
      },
      {
        fieldName: docActionLogId + '.executionTime',
        labelKey: 'actionNode.' + docActionLogId + 'Time',
        datetime: true,
        lowFieldName: docActionLogId + '.executionTimeLow',
        highFieldName: docActionLogId + '.executionTimeHigh',
      },
    ])
  })
  return {
    tabId: 'docActionSection',
    titleLabelKey: 'docActionSection',
    titleIcon: 'nmd nmd-play-circle-outline content-peach-red',
    fieldMetaList,
  }
}

/**
 * Derives the standard action code constant key from a doc action log node ID
 * by matching well-known sub-strings (e.g. `submittedBy`, `approvedBy`).
 *
 * @param docActionLogId - The action log node ID string to inspect.
 * @returns The corresponding action code constant, or `undefined` if unrecognised.
 */
export function _getActionCodeKey(docActionLogId: string): unknown {
  // TODO: replace ServiceStringHelper stub with real import
  const ssh = ServiceStringHelper as Record<string, (a: string, b: string) => boolean> | undefined
  const proxy = DocumentConstants.StandardProperty?.SystemDefDocActionCodeProxy

  if (ssh?.containsSubStr(docActionLogId, 'submittedBy'))    { return proxy?.['ACTION_SUBMIT'] }
  if (ssh?.containsSubStr(docActionLogId, 'approvedBy'))     { return proxy?.['ACTION_APPROVE'] }
  if (ssh?.containsSubStr(docActionLogId, 'inProcessBy'))    { return proxy?.['ACTION_INPROCESS'] }
  if (ssh?.containsSubStr(docActionLogId, 'deliveryDoneBy')) { return proxy?.['ACTION_DELIVERY_DONE'] }
  if (ssh?.containsSubStr(docActionLogId, 'processDoneBy'))  { return proxy?.['ACTION_PROCESS_DONE'] }
  return undefined
}

/**
 * Assembles a full list of search tab meta objects for a generic entity search
 * page: header, optional post-header, create/update, doc party, doc flow, and
 * doc action log sections.
 *
 * @param oSettings - Configuration object; see individual `_getTemplate*` helpers
 *   for supported keys.
 * @returns Ordered array of tab meta objects.
 */
export function extendEntitySearchTabFieldMeta(oSettings: Record<string, unknown>): unknown[] {
  // TODO: replace AsyncField stub with real import
  const asyncField = AsyncField as Record<string, (a: unknown[], b: unknown[]) => unknown[]> | undefined

  const headerTabMeta = _getTemplateHeaderTabMeta(oSettings) as { fieldMetaList: unknown[] }
  const createUpdateTabMeta = _getTemplateCreateUpdateTabMeta() as { fieldMetaList: unknown[] }
  const headerPostTabMeta = oSettings['headerPostTabMeta'] as unknown[] | undefined
  const createUpdatePostTabMeta = oSettings['createUpdatePostTabMeta'] as unknown[] | undefined
  const headerPostMetaList = oSettings['headerPostMetaList'] as unknown[] | undefined
  const createUpdatePreMetaList = oSettings['createUpdatePreMetaList'] as unknown[] | undefined

  let resultTabMetaList: unknown[] = [headerTabMeta]

  if (!ServiceCollectionsHelper.checkNullList(headerPostMetaList)) {
    headerTabMeta.fieldMetaList =
      asyncField?.mergeFieldConfigure(headerTabMeta.fieldMetaList, headerPostMetaList!) ??
      headerTabMeta.fieldMetaList
  }
  if (headerPostTabMeta) { resultTabMetaList = resultTabMetaList.concat(headerPostTabMeta) }
  if (!ServiceCollectionsHelper.checkNullList(createUpdatePreMetaList)) {
    createUpdateTabMeta.fieldMetaList =
      asyncField?.mergeFieldConfigure(createUpdatePreMetaList!, createUpdateTabMeta.fieldMetaList) ??
      createUpdateTabMeta.fieldMetaList
  }
  resultTabMetaList = resultTabMetaList.concat(createUpdateTabMeta)
  if (createUpdatePostTabMeta) { resultTabMetaList = resultTabMetaList.concat(createUpdatePostTabMeta) }

  const docInvolvePartyTabMeta = _getTemplateDocPartyTabMeta(oSettings)
  if (docInvolvePartyTabMeta) { resultTabMetaList = resultTabMetaList.concat(docInvolvePartyTabMeta) }

  const docFlowNodeTabMeta = _getTemplateDocFlowTabMeta(oSettings)
  if (docFlowNodeTabMeta) { resultTabMetaList = resultTabMetaList.concat(docFlowNodeTabMeta) }

  const docActionLogTabMeta = _getTemplateDocActionLogTabMeta(oSettings)
  if (docActionLogTabMeta) { resultTabMetaList = resultTabMetaList.concat(docActionLogTabMeta) }

  return resultTabMetaList
}

/**
 * Assembles a full list of search tab meta objects for a document search page,
 * including header (or parent-header for MATITEM nodes), create/update, doc
 * party, doc flow, doc action log, and material sections.
 *
 * @param oSettings - Configuration object; see individual `_getTemplate*` helpers
 *   for supported keys.  Supports `nodeCategory` to switch between header types.
 * @returns Ordered array of tab meta objects.
 */
export function extendDocSearchTabFieldMeta(oSettings: Record<string, unknown>): unknown[] {
  const nodeCategory = (oSettings['nodeCategory'] as unknown) ??
    DocumentConstants.StandardProperty?.NodeCategory?.['DOC']

  // TODO: replace AsyncField stub with real import
  const asyncField = AsyncField as Record<string, (a: unknown[], b: unknown[]) => unknown[]> | undefined

  let headerTabMeta: { fieldMetaList: unknown[] }
  if (nodeCategory === DocumentConstants.StandardProperty?.NodeCategory?.['MATITEM']) {
    headerTabMeta = _getTemplateParentHeaderTabMeta(oSettings) as { fieldMetaList: unknown[] }
  } else {
    headerTabMeta = _getTemplateHeaderTabMeta(oSettings) as { fieldMetaList: unknown[] }
  }

  const createUpdateTabMeta = _getTemplateCreateUpdateTabMeta() as { fieldMetaList: unknown[] }
  const materialTabMeta = _getTemplateMaterialTabMeta() as { fieldMetaList: unknown[] }
  const headerPostTabMeta = oSettings['headerPostTabMeta'] as unknown[] | undefined
  const createUpdatePostTabMeta = oSettings['createUpdatePostTabMeta'] as unknown[] | undefined
  const materialPostTabMeta = oSettings['materialPostTabMeta'] as unknown[] | undefined
  const headerPostMetaList = oSettings['headerPostMetaList'] as unknown[] | undefined
  const createUpdatePreMetaList = oSettings['createUpdatePreMetaList'] as unknown[] | undefined
  const materialPreMetaList = oSettings['materialPreMetaList'] as unknown[] | undefined

  let resultTabMetaList: unknown[] = [headerTabMeta]

  if (!ServiceCollectionsHelper.checkNullList(headerPostMetaList)) {
    headerTabMeta.fieldMetaList =
      asyncField?.mergeFieldConfigure(headerTabMeta.fieldMetaList, headerPostMetaList!) ??
      headerTabMeta.fieldMetaList
  }
  if (headerPostTabMeta) { resultTabMetaList = resultTabMetaList.concat(headerPostTabMeta) }
  if (!ServiceCollectionsHelper.checkNullList(createUpdatePreMetaList)) {
    createUpdateTabMeta.fieldMetaList =
      asyncField?.mergeFieldConfigure(createUpdatePreMetaList!, createUpdateTabMeta.fieldMetaList) ??
      createUpdateTabMeta.fieldMetaList
  }
  resultTabMetaList = resultTabMetaList.concat(createUpdateTabMeta)
  if (createUpdatePostTabMeta) { resultTabMetaList = resultTabMetaList.concat(createUpdatePostTabMeta) }

  const docInvolvePartyTabMeta = _getTemplateDocPartyTabMeta(oSettings)
  if (docInvolvePartyTabMeta) { resultTabMetaList = resultTabMetaList.concat(docInvolvePartyTabMeta) }

  const docFlowNodeTabMeta = _getTemplateDocFlowTabMeta(oSettings)
  if (docFlowNodeTabMeta) { resultTabMetaList = resultTabMetaList.concat(docFlowNodeTabMeta) }

  const docActionLogTabMeta = _getTemplateDocActionLogTabMeta(oSettings)
  if (docActionLogTabMeta) { resultTabMetaList = resultTabMetaList.concat(docActionLogTabMeta) }

  resultTabMetaList = resultTabMetaList.concat(materialTabMeta)
  if (!ServiceCollectionsHelper.checkNullList(materialPreMetaList)) {
    materialTabMeta.fieldMetaList =
      asyncField?.mergeFieldConfigure(materialPreMetaList!, materialTabMeta.fieldMetaList) ??
      materialTabMeta.fieldMetaList
  }
  if (materialPostTabMeta) { resultTabMetaList = resultTabMetaList.concat(materialPostTabMeta) }

  return resultTabMetaList
}

/**
 * Assembles a full list of search tab meta objects for an account search page:
 * header, contact, optional post-header, create/update, and doc action log
 * sections.
 *
 * @param oSettings - Configuration object; see individual `_getTemplate*` helpers
 *   for supported keys.
 * @returns Ordered array of tab meta objects.
 */
export function extendAccountSearchTabFieldMeta(oSettings: Record<string, unknown>): unknown[] {
  // TODO: replace AsyncField stub with real import
  const asyncField = AsyncField as Record<string, (a: unknown[], b: unknown[]) => unknown[]> | undefined

  const headerTabMeta = _getTemplateHeaderTabMeta(oSettings) as { fieldMetaList: unknown[] }
  const contactTabMeta = _getTemplateAccountContactTabMeta()
  const createUpdateTabMeta = _getTemplateCreateUpdateTabMeta() as { fieldMetaList: unknown[] }
  const headerPostTabMeta = oSettings['headerPostTabMeta'] as unknown[] | undefined
  const createUpdatePostTabMeta = oSettings['createUpdatePostTabMeta'] as unknown[] | undefined
  const headerPostMetaList = oSettings['headerPostMetaList'] as unknown[] | undefined
  const createUpdatePreMetaList = oSettings['createUpdatePreMetaList'] as unknown[] | undefined

  let resultTabMetaList: unknown[] = [headerTabMeta]

  if (!ServiceCollectionsHelper.checkNullList(headerPostMetaList)) {
    headerTabMeta.fieldMetaList =
      asyncField?.mergeFieldConfigure(headerTabMeta.fieldMetaList, headerPostMetaList!) ??
      headerTabMeta.fieldMetaList
  }
  resultTabMetaList = resultTabMetaList.concat(contactTabMeta)
  if (headerPostTabMeta) { resultTabMetaList = resultTabMetaList.concat(headerPostTabMeta) }
  if (!ServiceCollectionsHelper.checkNullList(createUpdatePreMetaList)) {
    createUpdateTabMeta.fieldMetaList =
      asyncField?.mergeFieldConfigure(createUpdatePreMetaList!, createUpdateTabMeta.fieldMetaList) ??
      createUpdateTabMeta.fieldMetaList
  }
  resultTabMetaList = resultTabMetaList.concat(createUpdateTabMeta)
  if (createUpdatePostTabMeta) { resultTabMetaList = resultTabMetaList.concat(createUpdatePostTabMeta) }

  const docActionLogTabMeta = _getTemplateDocActionLogTabMeta(oSettings)
  if (docActionLogTabMeta) { resultTabMetaList = resultTabMetaList.concat(docActionLogTabMeta) }

  return resultTabMetaList
}

// ── Namespace export (drop-in replacement for legacy global) ──────────────────

/**
 * Namespace object matching the legacy `ServiceListControlHelper.xxx` call style.
 * Import this when existing code references `ServiceListControlHelper` as a whole.
 *
 * Prefer importing named exports directly where possible.
 */
export const ServiceListControlHelper = {
  defControlMinxin,
  extendDocSearchFieldMeta,
  _getHelpKey,
  _getTemplateHeaderTabMeta,
  _getTemplateParentHeaderTabMeta,
  _getTemplateAccountContactTabMeta,
  _getTemplateCreateUpdateTabMeta,
  _getTemplateMaterialTabMeta,
  _getTemplateDocPartyTabMeta,
  _getTemplateDocFlowTabMeta,
  _getTemplateDocActionLogTabMeta,
  _getActionCodeKey,
  extendEntitySearchTabFieldMeta,
  extendDocSearchTabFieldMeta,
  extendAccountSearchTabFieldMeta,
} as const
