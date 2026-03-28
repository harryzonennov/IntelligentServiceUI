/**
 * Document Manager Factory — creates and caches per-docType manager instances,
 * provides icon/status formatting utilities, and orchestrates DocFlow rendering.
 *
 * Converted from var DocumentManagerFactory = {} in DocumentManagerFactory.js.
 *
 * Dependencies:
 *  - DocumentConstants (migrated)
 *  - DocumentContentProp (migrated)
 *  - ServiceCollectionsHelper (migrated)
 *  - ServiceUtilityHelper (migrated)
 *  - ServiceDOMUtilityHelper (migrated)
 *  - jQuery $.ajax → stubbed with TODO
 *  - jQuery.i18n.properties → stubbed with TODO
 *  - getLan(), getI18nRootPath() → stubbed with TODO (legacy browser globals)
 *  - All *Manager constructors → stubbed with TODO (not yet migrated)
 */

import { DocumentConstants } from '@/utils/DocumentConstants'
import { DocumentContentProp } from '@/utils/DocumentContentProp'
import { ServiceModuleConstants } from '@/utils/ServiceModuleConstants'
import { ServiceCollectionsHelper } from '@/utils/ServiceCollectionsHelper'
import { ServiceUtilityHelper } from '@/utils/ServiceUtilityHelper'
import { ServiceDOMUtilityHelper } from '@/utils/ServiceDOMUtilityHelper'

// ── TODO stubs ────────────────────────────────────────────────────────────────

// TODO: replace with real i18n library integration when ported
function getLan(): string {
  // TODO: replace with actual locale resolution
  return 'en'
}

// TODO: replace with actual i18n root path when ported
function getI18nRootPath(): string {
  // TODO: replace with app-level config
  return '/'
}

// TODO: replace with actual manager constructors when each module is ported.
// Each entry is typed as `unknown` since these constructors are not yet migrated.
const PurchaseContractManager: unknown = undefined
const ProductionOrderManager: unknown = undefined
const ProductionPlanManager: unknown = undefined
const SalesContractManager: unknown = undefined
const SalesForcastManager: unknown = undefined
const PurchaseRequestManager: unknown = undefined
const PurchaseReturnOrderManager: unknown = undefined
const SalesReturnOrderManager: unknown = undefined
const BidInvitationOrderManager: unknown = undefined
const InquiryManager: unknown = undefined
const InboundDeliveryManager: unknown = undefined
const OutboundDeliveryManager: unknown = undefined
const ProdPickingOrderManager: unknown = undefined
const ProdReturnOrderManager: unknown = undefined
const ProdOrderReportManager: unknown = undefined
const InventoryTransferOrderManager: unknown = undefined
const InventoryCheckOrderManager: unknown = undefined
const WarehouseStoreManager: unknown = undefined
const ProductionOrderItemManager: unknown = undefined
const ProductionPlanItemManager: unknown = undefined
const QualityInspectOrderManager: unknown = undefined
const WasteProcessOrderManager: unknown = undefined
const BillOfMaterialManager: unknown = undefined
const BillOfMaterialTemplateManager: unknown = undefined
const RepairProdOrderManager: unknown = undefined
const RepairProdOrderItemManager: unknown = undefined
const FinAccountTitleManager: unknown = undefined
const FinAccountManager: unknown = undefined
const SystemCodeValueManager: unknown = undefined
const StandardMaterialUnitManager: unknown = undefined
const MaterialStockKeepUnitManager: unknown = undefined
const MaterialManager: unknown = undefined
const MaterialTypeManager: unknown = undefined
const MaterialConfigureTemplateManager: unknown = undefined
const RegisteredProductManager: unknown = undefined
const CorporateCustomerManager: unknown = undefined
const IndividualCustomerManager: unknown = undefined
const CorporateSupplierManager: unknown = undefined
const EmployeeManager: unknown = undefined
const LogonUserManager: unknown = undefined
const OrganizationManager: unknown = undefined
const ProdWorkCenterManager: unknown = undefined
const WarehouseManager: unknown = undefined
const MessageTemplateManager: unknown = undefined
const SerialNumberSettingManager: unknown = undefined
const PricingSettingManager: unknown = undefined
const RoleManager: unknown = undefined
const AuthorizationGroupManager: unknown = undefined
const AuthorizationObjectManager: unknown = undefined
const ServiceFlowModelManager: unknown = undefined
const ServiceDocumentSettingManager: unknown = undefined
const FlowRouterManager: unknown = undefined
const CalendarTemplateManager: unknown = undefined
const SystemExecutorSettingManager: unknown = undefined
const ServiceExtensionSettingManager: unknown = undefined
const SerExtendPageSettingManager: unknown = undefined
const SearchProxyConfigManager: unknown = undefined

// ── Types ─────────────────────────────────────────────────────────────────────

interface DocumentManager {
  getStatusURL?: () => string
  getStatusIconArray?: () => Array<{ id: number; iconClass: string }>
  getCustomActionCodeIconMap?: () => Array<{ id: unknown; iconClass: string }>
  formatStatus?: (status: unknown) => unknown
  convDocItemWidget?: (opts: unknown) => Promise<{ processIndex: number; widgetElement: Element }>
}

interface DocMetaData {
  docType: unknown
  documentManager?: DocumentManager
  statusMetaArray?: unknown[]
  statusIconArray?: Array<{ id: number; iconClass: string }>
}

interface CacheEntry {
  docType: unknown
  instance: DocumentManager
}

interface I18nUnion {
  name: string
  path: string
}

// ── Module-level state ────────────────────────────────────────────────────────

const _cache: CacheEntry[] = []
const docI18nArray: I18nUnion[] = []
const documentMetaData: Record<string, DocMetaData> = {}

// ── Cache helpers ─────────────────────────────────────────────────────────────

/**
 * Returns a cached manager instance for the given docType, or undefined.
 */
export function getDocumentManagerFromCache(docType: unknown): DocumentManager | undefined {
  if (!_cache || _cache.length === 0) return undefined
  for (let i = 0; i < _cache.length; i++) {
    if (_cache[i].docType === docType) return _cache[i].instance
  }
  return undefined
}

// ── Metadata initialisation ───────────────────────────────────────────────────

/**
 * Main entry: init/get document metadata for multiple document types.
 */
export function initDocumentMetaDataArray(
  documentTypes: unknown[],
  fnCallback?: (meta: Record<string, DocMetaData>) => void,
): void {
  const promiseList: Promise<DocMetaData>[] = []
  for (let i = 0; i < documentTypes.length; i++) {
    promiseList.push(initDocumentMetaDataUnion(documentTypes[i]))
  }
  Promise.all(promiseList).then((resultList) => {
    if (resultList && resultList.length > 0) {
      for (let j = 0; j < resultList.length; j++) {
        documentMetaData[String(resultList[j].docType)] = resultList[j]
      }
    }
    if (fnCallback && typeof fnCallback === 'function') {
      fnCallback(documentMetaData)
    }
  })
}

/**
 * Init/get document metadata by document type.
 */
export function initDocumentMetaDataUnion(docType: unknown): Promise<DocMetaData> {
  return new Promise((resolve) => {
    const documentManager = getDocumentManager(docType)
    if (documentManager) {
      let docMeta = documentMetaData[String(docType)]
      if (docMeta) {
        docMeta.documentManager = documentManager
      } else {
        docMeta = { docType, documentManager }
      }
      if (docMeta.statusMetaArray && docMeta.statusMetaArray.length > 0) {
        resolve(docMeta)
      } else {
        const promiseStatus = initStatusMetaData(docMeta)
        promiseStatus
          .then((oData) => resolve(oData))
          .catch(() => resolve({ docType: docMeta }))
      }
      initStatusIconArray(docMeta)
    }
  })
}

/**
 * Fetches status metadata for a document via its manager's getStatusURL.
 * TODO: replace $.ajax with fetch/axios when jQuery is removed.
 */
export function initStatusMetaData(docMetaData: DocMetaData): Promise<DocMetaData> {
  return new Promise((resolve, reject) => {
    if (!docMetaData.documentManager?.getStatusURL) {
      resolve(docMetaData)
      return
    }
    // TODO: replace $.ajax with fetch/axios
    // $.ajax({
    //   url: docMetaData.documentManager.getStatusURL(),
    //   dataType: 'json',
    //   type: 'get',
    //   success: function(oData) { docMetaData.statusMetaArray = oData; resolve(docMetaData) },
    //   error: function() { reject() }
    // })
    reject(new Error('TODO: $.ajax not yet replaced'))
  })
}

/**
 * Initialises the statusIconArray on a docMetaData object from its manager.
 */
export function initStatusIconArray(docMeta: DocMetaData): void {
  docMeta.statusIconArray = docMeta.documentManager?.getStatusIconArray
    ? docMeta.documentManager.getStatusIconArray()
    : undefined
}

// ── Icon arrays ───────────────────────────────────────────────────────────────

/**
 * Returns the full document-type → icon-class mapping array.
 */
export function getDocumentTypeIconArray(): Array<{ id: unknown; iconClass: string }> {
  return [
    { id: DocumentConstants.DocumentType.INQUIRY, iconClass: 'md md-subject content-orange' },
    { id: DocumentConstants.DocumentType.PURCHASECONTRACT, iconClass: 'nmd nmd-shopping-cart content-orange' },
    { id: DocumentConstants.DocumentType.SALESCONTRACT, iconClass: 'md md-assignment content-green' },
    { id: DocumentConstants.DocumentType.BIDDINGINVITATIONORDER, iconClass: 'nmd nmd-gavel content-darkblue1' },
    { id: DocumentConstants.DocumentType.INVENTORY_CHECKORDER, iconClass: 'md md-assignment-turned-in content-green' },
    { id: DocumentConstants.DocumentType.OUTBOUNDDELIVERY, iconClass: 'md md-file-upload content-orange' },
    { id: DocumentConstants.DocumentType.INVENTORY_TRANSFER, iconClass: 'md md-repeat content-lightblue' },
    { id: DocumentConstants.DocumentType.WAREHOUSESTOREITEM, iconClass: 'md md-now-widgets content-lightblue' },
    { id: DocumentConstants.DocumentType.INBOUNDDELIVERY, iconClass: 'md md-file-download content-green' },
    { id: DocumentConstants.DocumentType.PRODUCTIONORDER, iconClass: 'ion-wrench content-pink' },
    { id: DocumentConstants.DocumentType.PRODUCTORDERITEM, iconClass: 'md md-format-align-left content-orange' },
    { id: DocumentConstants.DocumentType.PRODUCTPLANITEM, iconClass: 'md md-format-align-left content-green' },
    { id: DocumentConstants.DocumentType.PRODUCTIONPLAN, iconClass: 'md md-event-available content-green' },
    { id: DocumentConstants.DocumentType.PRODPICKINGORDER, iconClass: 'ion-clipboard content-green' },
    { id: DocumentConstants.DocumentType.PRODRETURNORDER, iconClass: 'ion-arrow-return-left content-green' },
    { id: DocumentConstants.DocumentType.PRODORDERREPORT, iconClass: 'fa fa-flag-checkered content-green' },
    { id: DocumentConstants.DocumentType.QUALITYINSPECTORDER, iconClass: 'md md-straighten content-lightblue' },
    { id: DocumentConstants.DocumentType.SALESRETURNORDER, iconClass: 'nmd nmd-rotate-left content-peach-red' },
    { id: DocumentConstants.DocumentType.SALESFORCAST, iconClass: 'nmd nmd-av-timer content-lightblue' },
    { id: DocumentConstants.DocumentType.PURCHASEREQUEST, iconClass: 'nmd nmd-add-shopping-cart content-green' },
    { id: DocumentConstants.DocumentType.PURCHASERETURNORDER, iconClass: 'nmd nmd-remove-shopping-cart content-pink' },
    { id: DocumentConstants.DocumentType.RECEIPT, iconClass: 'md md-receipt content-green' },
    { id: DocumentConstants.DocumentType.VOUCHER, iconClass: 'md md-receipt content-orange' },
    { id: DocumentConstants.DocumentType.BILLOFMATERIALTEMPLATE, iconClass: 'fa fa-gears content-green' },
    { id: DocumentConstants.DocumentType.BILLOFMATERIALORDER, iconClass: 'fa fa-gears content-orange' },
    { id: DocumentConstants.DocumentType.WASTEPROCESSORDER, iconClass: 'nmd nmd-delete-forever content-red' },
    { id: DocumentConstants.DocumentType.REPAIRPRODORDER, iconClass: 'fa fa-stethoscope content-red' },
    { id: DocumentConstants.DocumentType.REPAIRPRODORDERITEM, iconClass: 'fa fa-medkit content-red' },
    { id: DocumentConstants.DummyDocumentType.PRODUCTIONORDER_ITEM, iconClass: 'md md-format-align-left content-orange' },
    { id: DocumentConstants.DummyDocumentType.MaterialStockKeepUnit, iconClass: 'md md-texture content-lightblue' },
    { id: DocumentConstants.DummyDocumentType.Material, iconClass: 'md md-texture content-lightblue' },
    { id: DocumentConstants.DummyDocumentType.MaterialType, iconClass: 'md md-texture content-lightblue' },
    { id: DocumentConstants.DummyDocumentType.MaterialConfigureTemplate, iconClass: 'md md-texture content-lightblue' },
    { id: DocumentConstants.DummyDocumentType.RegisteredProduct, iconClass: 'md md-texture content-linkblue' },
    { id: DocumentConstants.DummyDocumentType.CorporateCustomer, iconClass: 'md md-contacts content-lightblue' },
    { id: DocumentConstants.DummyDocumentType.IndividualCustomer, iconClass: 'md md-nature-people content-green' },
    { id: DocumentConstants.DummyDocumentType.CorporateSupplier, iconClass: 'md md-contacts content-orange' },
    { id: DocumentConstants.DummyDocumentType.Organization, iconClass: 'fa fa-building-o content-green' },
    { id: DocumentConstants.DummyDocumentType.Employee, iconClass: 'fa fa-male content-lightblue' },
    { id: DocumentConstants.DummyDocumentType.ExternalDriver, iconClass: 'md md-local-shipping content-green' },
    { id: DocumentConstants.DummyDocumentType.LogonUser, iconClass: 'md md-contacts content-darkblue' },
    { id: DocumentConstants.DummyDocumentType.TransitPartner, iconClass: 'md md-directions-train' },
    { id: DocumentConstants.DummyDocumentType.FinAccount, iconClass: 'md md-attach-money content-orange' },
    { id: DocumentConstants.DummyDocumentType.FinAccountTitle, iconClass: 'md md-texture content-linkblue' },
    { id: DocumentConstants.DummyDocumentType.ProdWorkCenter, iconClass: 'fa fa-industry content-lightblue' },
    { id: DocumentConstants.DummyDocumentType.Warehouse, iconClass: 'md md-store content-green' },
    { id: DocumentConstants.DummyDocumentType.Role, iconClass: 'fa fa-puzzle-piece content-lightblue' },
    { id: DocumentConstants.DummyDocumentType.AuthorizationObject, iconClass: 'fa fa-puzzle-piece content-lightblue' },
    { id: DocumentConstants.DummyDocumentType.AuthorizationGroup, iconClass: 'md md-group-work content-lightblue' },
    { id: DocumentConstants.DummyDocumentType.MessageTemplate, iconClass: 'md md-chat content-greyblue' },
    { id: DocumentConstants.DummyDocumentType.ServiceFlowModel, iconClass: 'nmd nmd-playlist-add-check content-lightblue' },
    { id: DocumentConstants.DummyDocumentType.ServiceDocumentSetting, iconClass: 'nmd nmd-playlist-add-check content-lightblue' },
    { id: DocumentConstants.DummyDocumentType.FlowRouter, iconClass: 'md md-call-split content-lightblue' },
    { id: DocumentConstants.DummyDocumentType.SystemExecutorSetting, iconClass: 'md md-settings-power content-lightblue' },
    { id: DocumentConstants.DummyDocumentType.WorkCalendar, iconClass: 'md md-call-split content-lightblue' },
    { id: DocumentConstants.DummyDocumentType.CalendarTemplate, iconClass: 'md md-call-split content-lightblue' },
    { id: DocumentConstants.DummyDocumentType.SerialNumberSetting, iconClass: 'md md-format-color-text content-lightblue' },
    { id: DocumentConstants.DummyDocumentType.PricingSetting, iconClass: 'fa fa-gear content-lightblue' },
    { id: DocumentConstants.DummyDocumentType.SystemCodeValueCollection, iconClass: 'fa fa-gears content-portlet-title' },
  ]
}

/**
 * Returns the CSS icon class for the given document type.
 */
export function formatDocTypeIconClass(documentType: unknown): string | undefined {
  const documentTypeIconArray = getDocumentTypeIconArray()
  const $element = ServiceCollectionsHelper.filterArray(documentType, 'id', documentTypeIconArray)
  if ($element && ($element as Record<string, unknown>).iconClass) {
    return ($element as Record<string, unknown>).iconClass as string
  }
  return undefined
}

/**
 * Formats document type as a select-with-icon entry.
 */
export function formatDocumentType(docType: unknown): unknown {
  return ServiceUtilityHelper.formatSelectWithIcon(docType, getDocumentTypeIconArray(), true)
}

/** Default status icon array for all document types. */
export function getDefStatusIconArray(): Array<{ id: number; iconClass: string }> {
  return [
    { id: DocumentContentProp.status.INITIAL, iconClass: 'md md-remove-circle-outline content-grey' },
    { id: DocumentContentProp.status.SUBMITTED, iconClass: 'nmd nmd-format-color-text content-orange' },
    { id: DocumentContentProp.status.REVOKE_SUBMIT, iconClass: 'nmd nmd-do-not-disturb-off content-orange' },
    { id: DocumentContentProp.status.REJECT_APPROVAL, iconClass: 'nmd nmd-gavel content-darkblue1' },
    { id: DocumentContentProp.status.ARCHIVED, iconClass: 'nmd nmd-sd-storage content-grey' },
    { id: DocumentContentProp.status.CANCELED, iconClass: 'nmd nmd-delete-forever content-grey' },
  ]
}

/**
 * Returns the CSS class for the default status icon.
 */
export function formatDefStatusClass(status: number): string | undefined {
  const statusIconArray = getDefStatusIconArray()
  const $element = ServiceCollectionsHelper.filterArray(status, 'id', statusIconArray)
  if ($element && ($element as Record<string, unknown>).iconClass) {
    return ($element as Record<string, unknown>).iconClass as string
  }
  return undefined
}

/**
 * Formats a default status as a select-with-icon entry.
 */
export function formatDefStatus(status: unknown): unknown {
  return ServiceUtilityHelper.formatSelectWithIcon(status, getDefStatusIconArray(), true)
}

// ── Display class helpers ─────────────────────────────────────────────────────

/** CSS class constants for show/hide toggling. */
export const DISPLAY_CLASS = {
  DISPLAY: 'hold-display',
  HIDE: 'hide-display',
} as const

/**
 * Returns the CSS class to show or hide an element based on displayFlag.
 */
export function formatDisplayClass(displayFlag?: boolean): string {
  if (displayFlag) return DISPLAY_CLASS.DISPLAY
  return DISPLAY_CLASS.HIDE
}

/**
 * Returns show class when property is strictly true.
 */
export function formatDisplayTrueProperty(property: unknown): string {
  if (property === true) return formatDisplayClass(true)
  return formatDisplayClass()
}

/**
 * Returns hide class when property is strictly true (inverted).
 */
export function formatDisplayNotTrueProperty(property: unknown): string {
  if (property === true) return formatDisplayClass()
  return formatDisplayClass(true)
}

// ── i18n helpers ──────────────────────────────────────────────────────────────

/**
 * Returns a Promise that resolves with the jQuery.i18n map for the given SE/node.
 * TODO: replace jQuery.i18n.properties with a modern i18n library.
 */
export function getDocumentI18nPromise(_refSEName: string, _refNodeName: string): Promise<unknown> {
  return new Promise((_resolve, reject) => {
    // TODO: replace jQuery.i18n.properties call with a ported i18n solution
    reject(new Error('TODO: jQuery.i18n.properties not yet replaced'))
  })
}

/**
 * Returns the i18n configuration object (name + path) for the given SE/node.
 */
export function getDocumentI18nConfigure(refSEName: string, refNodeName: string): I18nUnion | undefined {
  if (!refSEName || !refNodeName) return undefined
  if (refSEName === 'BidInvitationOrder' && refNodeName === 'ROOT')
    return handleDefaultI18nUnion('BidInvitationOrder', 'coreFunction/')
  if (refSEName === 'BidInvitationOrder' && refNodeName === 'BidMaterialItem')
    return handleDefaultI18nUnion('BidMaterialItem', 'coreFunction/')
  if (refSEName === 'InboundDelivery' && refNodeName === 'ROOT')
    return handleDefaultI18nUnion('InboundDelivery', 'coreFunction/')
  if (refSEName === 'InboundDelivery' && refNodeName === 'InboundItem')
    return handleDefaultI18nUnion('InboundItem', 'coreFunction/')
  if (refSEName === 'OutboundDelivery' && refNodeName === 'ROOT')
    return handleDefaultI18nUnion('OutboundDelivery', 'coreFunction/')
  if (refSEName === 'OutboundDelivery' && refNodeName === 'OutboundItem')
    return handleDefaultI18nUnion('OutboundItem', 'coreFunction/')
  return undefined
}

/**
 * Gets or creates a cached i18n union entry by key.
 */
export function handleDefaultI18nUnion(key: string, subPath: string): I18nUnion {
  const i18nUnion = ServiceCollectionsHelper.filterArray(key, 'name', docI18nArray) as I18nUnion | undefined
  if (i18nUnion) return i18nUnion
  const newUnion: I18nUnion = {
    name: key,
    path: getI18nRootPath() + subPath,
  }
  docI18nArray.push(newUnion)
  return newUnion
}

// ── Manager factory ───────────────────────────────────────────────────────────

/**
 * Returns the manager constructor (static) for the given docType without caching.
 * TODO: replace `unknown` returns with real manager types as they are ported.
 */
export function getDocumentManagerDef(docType: unknown): unknown {
  if (!docType || docType === 0) return undefined
  const dt = (docType as number) * 1
  if (dt === DocumentConstants.DocumentType.PURCHASECONTRACT) return PurchaseContractManager
  if (dt === DocumentConstants.DocumentType.PRODUCTIONORDER) return ProductionOrderManager
  if (dt === DocumentConstants.DocumentType.PRODUCTIONPLAN) return ProductionPlanManager
  if (dt === DocumentConstants.DocumentType.SALESCONTRACT) return SalesContractManager
  if (dt === DocumentConstants.DocumentType.SALESFORCAST) return SalesForcastManager
  if (dt === DocumentConstants.DocumentType.PURCHASEREQUEST) return PurchaseRequestManager
  if (dt === DocumentConstants.DocumentType.PURCHASERETURNORDER) return PurchaseReturnOrderManager
  if (dt === DocumentConstants.DocumentType.SALESRETURNORDER) return SalesReturnOrderManager
  if (dt === DocumentConstants.DocumentType.BIDDINGINVITATIONORDER) return BidInvitationOrderManager
  if (dt === DocumentConstants.DocumentType.INQUIRY) return InquiryManager
  if (dt === DocumentConstants.DocumentType.INBOUNDDELIVERY) return InboundDeliveryManager
  if (dt === DocumentConstants.DocumentType.OUTBOUNDDELIVERY) return OutboundDeliveryManager
  if (dt === DocumentConstants.DocumentType.PRODPICKINGORDER) return ProdPickingOrderManager
  if (dt === DocumentConstants.DocumentType.PRODRETURNORDER) return ProdReturnOrderManager
  if (dt === DocumentConstants.DocumentType.PRODORDERREPORT) return ProdOrderReportManager
  if (dt === DocumentConstants.DocumentType.INVENTORY_TRANSFER) return InventoryTransferOrderManager
  if (dt === DocumentConstants.DocumentType.INVENTORY_CHECKORDER) return InventoryCheckOrderManager
  if (dt === DocumentConstants.DocumentType.WAREHOUSESTOREITEM) return WarehouseStoreManager
  if (dt === DocumentConstants.DocumentType.PRODUCTORDERITEM) return ProductionOrderItemManager
  if (dt === DocumentConstants.DocumentType.PRODUCTPLANITEM) return ProductionPlanItemManager
  if (dt === DocumentConstants.DocumentType.QUALITYINSPECTORDER) return QualityInspectOrderManager
  if (docType === ServiceModuleConstants.WarehouseStoreItem) return WarehouseStoreManager
  if (dt === DocumentConstants.DocumentType.BILLOFMATERIALORDER) return BillOfMaterialManager
  if (dt === DocumentConstants.DocumentType.BILLOFMATERIALTEMPLATE) return BillOfMaterialTemplateManager
  if (dt === DocumentConstants.DocumentType.WASTEPROCESSORDER) return WasteProcessOrderManager
  if (dt === DocumentConstants.DocumentType.REPAIRPRODORDER) return RepairProdOrderManager
  if (dt === DocumentConstants.DocumentType.REPAIRPRODORDERITEM) return RepairProdOrderItemManager
  if (docType === DocumentConstants.DummyDocumentType.FinAccountTitle) return FinAccountTitleManager
  if (docType === DocumentConstants.DummyDocumentType.SystemCodeValueCollection) return SystemCodeValueManager
  if (docType === DocumentConstants.DummyDocumentType.StandardMaterialUnit) return StandardMaterialUnitManager
  if (docType === DocumentConstants.DummyDocumentType.FinAccount) return FinAccountManager
  if (docType === DocumentConstants.DummyDocumentType.MaterialStockKeepUnit) return MaterialStockKeepUnitManager
  if (docType === DocumentConstants.DummyDocumentType.MaterialType) return MaterialTypeManager
  if (docType === DocumentConstants.DummyDocumentType.RegisteredProduct) return RegisteredProductManager
  if (docType === DocumentConstants.DummyDocumentType.MaterialConfigureTemplate) return MaterialConfigureTemplateManager
  if (docType === DocumentConstants.DummyDocumentType.CorporateCustomer) return CorporateCustomerManager
  if (docType === DocumentConstants.DummyDocumentType.IndividualCustomer) return IndividualCustomerManager
  if (docType === DocumentConstants.DummyDocumentType.CorporateSupplier) return CorporateSupplierManager
  if (docType === DocumentConstants.DummyDocumentType.LogonUser) return LogonUserManager
  if (docType === DocumentConstants.DummyDocumentType.Employee) return EmployeeManager
  if (docType === DocumentConstants.DummyDocumentType.Organization) return OrganizationManager
  if (docType === DocumentConstants.DummyDocumentType.ProdWorkCenter) return ProdWorkCenterManager
  if (docType === DocumentConstants.DummyDocumentType.Warehouse) return WarehouseManager
  if (docType === DocumentConstants.DummyDocumentType.MessageTemplate) return MessageTemplateManager
  if (docType === DocumentConstants.DummyDocumentType.SerialNumberSetting) return SerialNumberSettingManager
  if (docType === DocumentConstants.DummyDocumentType.PricingSetting) return PricingSettingManager
  if (docType === DocumentConstants.DummyDocumentType.Role) return RoleManager
  if (docType === DocumentConstants.DummyDocumentType.AuthorizationGroup) return AuthorizationGroupManager
  if (docType === DocumentConstants.DummyDocumentType.AuthorizationObject) return AuthorizationObjectManager
  if (docType === DocumentConstants.DummyDocumentType.ServiceFlowModel) return ServiceFlowModelManager
  if (docType === DocumentConstants.DummyDocumentType.ServiceDocumentSetting) return ServiceDocumentSettingManager
  if (docType === DocumentConstants.DummyDocumentType.FlowRouter) return FlowRouterManager
  if (docType === DocumentConstants.DummyDocumentType.SearchProxyConfig) return SearchProxyConfigManager
  if (docType === DocumentConstants.DummyDocumentType.CalendarTemplate) return CalendarTemplateManager
  if (docType === DocumentConstants.DummyDocumentType.SystemExecutorSetting) return SystemExecutorSettingManager
  if (docType === DocumentConstants.DummyDocumentType.ServiceExtensionSetting) return ServiceExtensionSettingManager
  if (docType === (DocumentConstants.DummyDocumentType as Record<string, unknown>).SerExtendPageSetting)
    return SerExtendPageSettingManager
  return undefined
}

/**
 * Returns a cached manager instance for docType, creating and caching on first call.
 * TODO: replace `unknown` instances with real types as managers are ported.
 */
export function getDocumentManager(docType: unknown): DocumentManager | undefined {
  if (!docType || docType === 0) return undefined
  const cached = getDocumentManagerFromCache(docType)
  if (cached) return cached

  // All constructors are stubbed — return undefined until managers are ported.
  // TODO: replace each branch with `new XxxManager()` as modules are ported.
  void getDocumentManagerDef(docType)
  return undefined
}

// ── Status / action-code formatting ──────────────────────────────────────────

/**
 * Returns the status icon array for a given docType from its manager.
 */
export function getStatusIconArray(docType: unknown): Array<{ id: number; iconClass: string }> | undefined {
  const defDocumentManager = getDocumentManagerDef(docType) as DocumentManager | undefined
  if (!defDocumentManager?.getStatusIconArray) return undefined
  return defDocumentManager.getStatusIconArray()
}

/**
 * Returns the CSS icon class for a specific status + docType pair.
 */
export function formatStatusClass(status: number, docType: unknown): string | undefined {
  const statusIconArray = getStatusIconArray(docType)
  const $element = ServiceCollectionsHelper.filterArray(status, 'id', statusIconArray)
  if ($element) return ($element as Record<string, unknown>).iconClass as string
  return undefined
}

/**
 * Returns the formatStatus function for the given docType.
 */
export function formatStatus(docType: unknown): ((s: unknown) => unknown) | undefined {
  const defDocumentManager = getDocumentManagerDef(docType) as DocumentManager | undefined
  if (!defDocumentManager?.formatStatus) return undefined
  return defDocumentManager.formatStatus
}

/**
 * Returns the merged action-code icon map for the given docType.
 */
export function getActionCodeMap(docType: unknown): Array<{ id: unknown; iconClass: string }> {
  const defDocumentManager = getDocumentManagerDef(docType) as DocumentManager | undefined
  const customActionCodeIconMap = defDocumentManager?.getCustomActionCodeIconMap
    ? defDocumentManager.getCustomActionCodeIconMap()
    : undefined
  const actionCodeIconMap = ServiceUtilityHelper.getMergedActionCodeIconMap(customActionCodeIconMap)
  return actionCodeIconMap as Array<{ id: unknown; iconClass: string }>
}

/**
 * Returns the CSS icon class for a specific actionCode + docType pair.
 */
export function formatActionCodeClass(actionCode: unknown, docType: unknown): string | undefined {
  const actionCodeMap = getActionCodeMap(docType)
  const $element = ServiceCollectionsHelper.filterArray(actionCode, 'id', actionCodeMap)
  if ($element) return ($element as Record<string, unknown>).iconClass as string
  return undefined
}

/**
 * Returns a formatter function for action codes of the given docType.
 */
export function formatActionCode(docType: unknown): (actionCode: unknown) => unknown {
  const actionCodeMap = getActionCodeMap(docType)
  return (actionCode: unknown) => ServiceUtilityHelper.formatSelectWithIcon(actionCode, actionCodeMap, true)
}

// ── DocFlow rendering ─────────────────────────────────────────────────────────

interface DocFlowItem {
  documentType: number | string
  processIndex: number
}

/**
 * Renders a DocFlow list into $container by calling each manager's convDocItemWidget.
 * TODO: replace jQuery $($container) calls with plain DOM when jQuery is removed.
 */
export function renderDocFlow(
  refDocFlowList: DocFlowItem[],
  $container: unknown,
  homeDocType: number | string,
  fnDone?: () => void,
): void {
  const promiseList: Promise<{ processIndex: number; widgetElement: Element }>[] = []
  if (refDocFlowList && refDocFlowList.length > 0) {
    for (let i = 0; i < refDocFlowList.length; i++) {
      const docType = (refDocFlowList[i].documentType as number) * 1
      const _widgetActiveFlag = docType === (homeDocType as number) * 1
      const documentManager = getDocumentManager(docType)
      if (documentManager?.convDocItemWidget) {
        const promise = documentManager.convDocItemWidget({
          serviceDocumentExtendUIModel: refDocFlowList[i],
          _widgetActiveFlag,
        })
        promiseList.push(promise)
      }
    }
    Promise.all(promiseList).then((refDocFlowMap) => {
      renderDocFlowCore(refDocFlowMap, $container, fnDone)
    })
  }
}

/**
 * Core rendering loop — sorts, serialises, and prepends DocFlow widget HTML into $container.
 * TODO: replace jQuery $($container) calls with plain DOM when jQuery is removed.
 */
export function renderDocFlowCore(
  refDocFlowMap: Array<{ processIndex: number; widgetElement: Element }>,
  $container: unknown,
  fnDone?: () => void,
): void {
  const columnWidth = 3, rowLength = 12
  const colClass = 'col-md-' + columnWidth
  if (refDocFlowMap && refDocFlowMap.length > 0) {
    const _refDocFlowMap = refDocFlowMap.sort((a, b) => a.processIndex * 1 - b.processIndex * 1)
    // TODO: replace jQuery $($container).empty() with plain DOM
    const ser = new XMLSerializer()
    const rowList: Element[] = []
    let rowElement: Element | undefined
    for (let i = 0; i < _refDocFlowMap.length; i++) {
      const docFlow = _refDocFlowMap[i]
      const parentElement = ServiceDOMUtilityHelper.createDefElement({ class: colClass, element: 'div' })
      if ((i * columnWidth) % rowLength === 0) {
        rowElement = ServiceDOMUtilityHelper.createDefElement({ class: 'row', element: 'div' })
        rowList.push(rowElement)
      }
      if (rowElement) {
        parentElement.appendChild(docFlow.widgetElement)
        rowElement.append(parentElement)
      }
    }
    if (rowList.length > 0) {
      for (let j = rowList.length - 1; j >= 0; j--) {
        const row = rowList[j]
        const htmlContent = ser.serializeToString(row)
        // TODO: replace jQuery $($container).prepend(htmlContent) with plain DOM
        void htmlContent
      }
    }
    if (fnDone) fnDone()
  }
}

// ── Document status wrap ──────────────────────────────────────────────────────

interface GetDocumentStatusWrapOpts {
  documentManager?: DocumentManager
  docType?: unknown
  $http: { get: (url: string) => Promise<{ body: string }> }
  initValue?: unknown
  oSelectElement?: unknown
  fnCallback?: (initValue: unknown, resultList: unknown[]) => void
}

/**
 * Initialises a select2 status dropdown via HTTP, setting initial value.
 * TODO: replace jQuery $().select2() and $().val()/.trigger() with Vue-native select when ported.
 */
export function getDocumentStatusWrap(oSettings: GetDocumentStatusWrapOpts): void {
  let documentManager = oSettings.documentManager
  if (!documentManager) {
    documentManager = getDocumentManager(oSettings.docType)
  }
  if (!documentManager?.getStatusURL || !oSettings.oSelectElement) return

  const _formatStatus = (status: unknown): unknown => {
    if (documentManager?.getStatusIconArray) {
      return ServiceUtilityHelper.formatSelectWithIcon(status, documentManager.getStatusIconArray!(), true)
    }
    return undefined
  }
  oSettings.$http.get(documentManager.getStatusURL()).then((response) => {
    if (!JSON.parse(response.body)) return
    const resultList: unknown[] = JSON.parse(response.body)
    setTimeout(() => {
      // TODO: replace jQuery $(oSettings.oSelectElement).select2({...}) with Vue-native select
      void _formatStatus
      void resultList
      if (oSettings.fnCallback && typeof oSettings.fnCallback === 'function') {
        oSettings.fnCallback(oSettings.initValue, resultList)
      }
    }, 0)
  })
}

// ── Namespace object (drop-in compatibility) ──────────────────────────────────

export const DocumentManagerFactory = {
  getDocumentManagerFromCache,
  initDocumentMetaDataArray,
  initDocumentMetaDataUnion,
  initStatusMetaData,
  initStatusIconArray,
  getDocumentTypeIconArray,
  formatDocTypeIconClass,
  formatDocumentType,
  deefStatusIcon: {} as Record<string, never>,
  getDefStatusIconArray,
  formatDefStatusClass,
  formatDefStatus,
  DISPLAY_CLASS,
  formatDisplayClass,
  formatDisplayTrueProperty,
  formatDisplayNotTrueProperty,
  getDocumentI18nPromise,
  getDocumentI18nConfigure,
  handleDefaultI18nUnion,
  getDocumentManagerDef,
  getDocumentManager,
  getStatusIconArray,
  formatStatusClass,
  formatStatus,
  getActionCodeMap,
  formatActionCodeClass,
  formatActionCode,
  renderDocFlow,
  renderDocFlowCore,
  getDocumentStatusWrap,
} as const
