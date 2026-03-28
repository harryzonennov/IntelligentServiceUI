/**
 * ServiceUIControllerConstants
 *
 * Ported from the legacy ServiceHttpRequestHelper.js.
 * Provides factory methods that return fresh copies of common search / header
 * model objects used across UI controllers.
 *
 * Original location: src/components/ServiceHttpRequestHelper.js (line 5128)
 */

import { cloneObj } from '@/utils/ServiceUtilityHelper'

// ── Types ─────────────────────────────────────────────────────────────────────

export interface DocSearchHeaderModel {
  uuid: string
  priorityCode: string
  productionBatchNumber: string
  status: string
  name: string
  id: string
}

export interface DocFlowSearchHeaderModel {
  docFlowDirection: string
  targetDocType: string
  targetDocMatItemUUID: string
  targetDocName: string
  targetDocId: string
  targetDocStatus: string
}

export interface AccountSearchHeaderModel {
  uuid: string
  status: string
  name: string
  id: string
  telephone: string
  mobile: string
  address: string
  accountType: string
  countryName: string
  streetName: string
  houseNumber: string
  townZone: string
  subArea: string
  stateName: string
  cityName: string
  contactName: string
  contactId: string
  qqNumber: string
  weiXinID: string
}

export interface CreateUpdateSearchModel {
  createdByName: string
  createdById: string
  createdTimeLow: string
  createdTimeHigh: string
  lastUpdateByName: string
  lastUpdateById: string
  lastUpdateTimeLow: string
  lastUpdateTimeHigh: string
}

export interface DocActionNodeSearchModel {
  executedByUserId: string
  executedByUserName: string
  executionTimeHigh: string
  executionTimeLow: string
}

export interface ItemMaterialSearchModel {
  refMaterialSKUId: string
  refMaterialSKUName: string
  serialId: string
  packageStandard: string
  traceMode: string
  traceStatus: string
  supplyType: string
  refMaterialTypeUUID: string
  refMaterialTypeId: string
  refMaterialTypeName: string
}

export interface DocInvolvePartySearchModel {
  partyRole: string
  refUUID: string
  refContactUUID: string
  partyId: string
  partyName: string
  telephone: string
  email: string
  fax: string
  taxNumber: string
  bankAccount: string
  depositBank: string
  postcode: string
  cityName: string
  townZone: string
  subArea: string
  streetName: string
  houseNumber: string
  address: string
  contactName: string
  contactId: string
  contactMobile: string
}

export interface RefWarehouseSearchModel {
  refWarehouseUUID: string
  refWarehouseId: string
  refWarehouseName: string
  refWarehouseAreaUUID: string
  refWarehouseAreaId: string
  refWarehouseAreaName: string
}

// ── Search model factories ────────────────────────────────────────────────────

/**
 * Returns a fresh copy of the standard document search header model.
 */
export function getDocSearchHeaderModel(): DocSearchHeaderModel {
  return cloneObj({
    uuid: '',
    priorityCode: '',
    productionBatchNumber: '',
    status: '',
    name: '',
    id: '',
  }) as DocSearchHeaderModel
}

/**
 * Returns a fresh copy of the document-flow search header model.
 */
export function getDocFlowSearchHeaderModel(): DocFlowSearchHeaderModel {
  return cloneObj({
    docFlowDirection: '',
    targetDocType: '',
    targetDocMatItemUUID: '',
    targetDocName: '',
    targetDocId: '',
    targetDocStatus: '',
  }) as DocFlowSearchHeaderModel
}

/**
 * Returns a fresh copy of the account search header model.
 */
export function getAccountSearchHeaderModel(): AccountSearchHeaderModel {
  return cloneObj({
    uuid: '',
    status: '',
    name: '',
    id: '',
    telephone: '',
    mobile: '',
    address: '',
    accountType: '',
    countryName: '',
    streetName: '',
    houseNumber: '',
    townZone: '',
    subArea: '',
    stateName: '',
    cityName: '',
    contactName: '',
    contactId: '',
    qqNumber: '',
    weiXinID: '',
  }) as AccountSearchHeaderModel
}

/**
 * Returns a fresh copy of the create/update audit search model.
 */
export function getCreateUpdateSearchModel(): CreateUpdateSearchModel {
  return cloneObj({
    createdByName: '',
    createdById: '',
    createdTimeLow: '',
    createdTimeHigh: '',
    lastUpdateByName: '',
    lastUpdateById: '',
    lastUpdateTimeLow: '',
    lastUpdateTimeHigh: '',
  }) as CreateUpdateSearchModel
}

/**
 * Returns a fresh copy of the document action-node search model.
 */
export function getDocActionNodeSearchModel(): DocActionNodeSearchModel {
  return cloneObj({
    executedByUserId: '',
    executedByUserName: '',
    executionTimeHigh: '',
    executionTimeLow: '',
  }) as DocActionNodeSearchModel
}

/**
 * Returns a fresh copy of the item-material search model.
 */
export function getItemMaterialSearchModel(): ItemMaterialSearchModel {
  return cloneObj({
    refMaterialSKUId: '',
    refMaterialSKUName: '',
    serialId: '',
    packageStandard: '',
    traceMode: '',
    traceStatus: '',
    supplyType: '',
    refMaterialTypeUUID: '',
    refMaterialTypeId: '',
    refMaterialTypeName: '',
  }) as ItemMaterialSearchModel
}

/**
 * Returns a fresh copy of the document involved-party search model.
 */
export function getDocInvolvePartySearchModel(): DocInvolvePartySearchModel {
  return cloneObj({
    partyRole: '',
    refUUID: '',
    refContactUUID: '',
    partyId: '',
    partyName: '',
    telephone: '',
    email: '',
    fax: '',
    taxNumber: '',
    bankAccount: '',
    depositBank: '',
    postcode: '',
    cityName: '',
    townZone: '',
    subArea: '',
    streetName: '',
    houseNumber: '',
    address: '',
    contactName: '',
    contactId: '',
    contactMobile: '',
  }) as DocInvolvePartySearchModel
}

/**
 * Returns a fresh copy of the referenced-warehouse search model.
 */
export function getRefWarehouseSearchModel(): RefWarehouseSearchModel {
  return cloneObj({
    refWarehouseUUID: '',
    refWarehouseId: '',
    refWarehouseName: '',
    refWarehouseAreaUUID: '',
    refWarehouseAreaId: '',
    refWarehouseAreaName: '',
  }) as RefWarehouseSearchModel
}

// ── Namespace export (drop-in replacement for legacy global) ──────────────────

/**
 * Namespace object matching the legacy `ServiceUIControllerConstants.xxx()` call style.
 * Prefer importing the named functions directly where possible.
 */
export const ServiceUIControllerConstants = {
  getDocSearchHeaderModel,
  getDocFlowSearchHeaderModel,
  getAccountSearchHeaderModel,
  getCreateUpdateSearchModel,
  getDocActionNodeSearchModel,
  getItemMaterialSearchModel,
  getDocInvolvePartySearchModel,
  getRefWarehouseSearchModel,
} as const
