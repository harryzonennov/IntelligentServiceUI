/**
 * ServiceInvolvePartyHelper
 *
 * Ported from the legacy ServiceHttpRequestHelper.js (originally a plain JS class).
 * Provides default label/content shapes and i18n-loading helpers for involved-party
 * nodes (sold-to customer, sold-from org, supplier, etc.).
 *
 * Original location: src/components/ServiceHttpRequestHelper.js (lines 7044–7185)
 */

import { ServiceUtilityHelper } from '@/utils/ServiceUtilityHelper'

// ── Types ─────────────────────────────────────────────────────────────────────

/** Shape of the per-field label object used by involved-party widgets. */
export interface InvolvePartyLabelObj {
  partyId: string
  partyName: string
  refUUID: string
  email: string
  fax: string
  telephone: string
  depositBank: string
  involvePartyTitle: string
  taxNumber: string
  bankAccount: string
  postcode: string
  cityName: string
  townZone: string
  subArea: string
  streetName: string
  houseNumber: string
  refContactUUID: string
  contactName: string
  contactId: string
  contactMobile: string
  address: string
}

/** Shape of a single involved-party content (data) object. */
export interface InvolvePartyContentObj extends InvolvePartyLabelObj {
  partyRole: string
  uuid: string
  parentNodeUUID: string
}

/** Shape of the combined / common label object used across multiple party roles. */
export interface InvolvePartyComLabelObj {
  soldToCustomer: string
  soldToCustomerPartyId: string
  soldToCustomerPartyName: string
  soldToCustomerTelephone: string
  soldToCustomerPartyShortId: string
  soldToCustomerPartyShortName: string
  soldToCustomerShortTelephone: string
  soldToCustomerEmail: string
  soldToCustomerFax: string
  soldFromOrg: string
  soldFromOrgPartyId: string
  soldFromOrgPartyName: string
  soldFromOrgTelephone: string
  soldFromOrgPartyShortId: string
  soldFromOrgPartyShortName: string
  soldFromOrgShortTelephone: string
  soldFromOrgEmail: string
  soldFromOrgFax: string
  purchaseFromSupplier: string
  purchaseFromSupplierPartyId: string
  purchaseFromSupplierPartyName: string
  purchaseFromSupplierTelephone: string
  purchaseFromSupplierPartyShortId: string
  purchaseFromSupplierPartyShortName: string
  purchaseFromSupplierShortTelephone: string
  purchaseFromSupplierEmail: string
  purchaseFromSupplierFax: string
  purchaseToOrg: string
  purchaseToOrgParty: string
  purchaseToOrgPartyId: string
  purchaseToOrgPartyName: string
  purchaseToOrgTelephone: string
  purchaseToOrgPartyShortId: string
  purchaseToOrgPartyShortName: string
  purchaseToOrgShortTelephone: string
  purchaseToOrgEmail: string
  purchaseToOrgFax: string
  productionOrg: string
  productionOrgPartyId: string
  productionOrgPartyName: string
  productionOrgTelephone: string
  productionOrgPartyShortId: string
  productionOrgPartyShortName: string
  productionOrgShortTelephone: string
  productionOrgEmail: string
  productionOrgFax: string
  address: string
  telephone: string
  contactName: string
  contactMobile: string
  depositBank: string
  taxNumber: string
  fax: string
  bankAccount: string
}

/** Settings accepted by `setI18nInvolvePartyNode`. */
export interface SetI18nInvolvePartyNodeSettings {
  /** The i18n instance (legacy jQuery-i18n-properties). */
  i18n: unknown
  /** Callback invoked after properties are loaded. */
  callback: () => void
}

/** Settings accepted by `setI18nSpecificPartyNode`. */
export interface SetI18nSpecificPartyNodeSettings {
  /** The i18n instance (legacy jQuery-i18n-properties). */
  i18n: unknown
  /** The properties file name to load (without extension). */
  fileName: string
  /** Callback invoked after properties are loaded. */
  callback: () => void
}

// ── Default data objects ───────────────────────────────────────────────────────

/**
 * Returns a fresh default label object for a single involved-party widget.
 * All fields start as empty strings so they can be populated by i18n loading.
 */
export function getDefLabelObj(): InvolvePartyLabelObj {
  return {
    partyId: '',
    partyName: '',
    refUUID: '',
    email: '',
    fax: '',
    telephone: '',
    depositBank: '',
    involvePartyTitle: '',
    taxNumber: '',
    bankAccount: '',
    postcode: '',
    cityName: '',
    townZone: '',
    subArea: '',
    streetName: '',
    houseNumber: '',
    refContactUUID: '',
    contactName: '',
    contactId: '',
    contactMobile: '',
    address: '',
  }
}

/**
 * Returns a fresh default content (data) object for a single involved-party node.
 * Extends the label shape with identity fields (`partyRole`, `uuid`, `parentNodeUUID`).
 */
export function getDefContentObj(): InvolvePartyContentObj {
  return {
    partyRole: '',
    uuid: '',
    parentNodeUUID: '',
    partyId: '',
    partyName: '',
    refUUID: '',
    email: '',
    fax: '',
    telephone: '',
    depositBank: '',
    involvePartyTitle: '',
    taxNumber: '',
    bankAccount: '',
    postcode: '',
    cityName: '',
    townZone: '',
    subArea: '',
    streetName: '',
    houseNumber: '',
    refContactUUID: '',
    contactName: '',
    contactId: '',
    contactMobile: '',
    address: '',
  }
}

/**
 * Returns a fresh combined label object covering all common party roles
 * (soldTo, soldFrom, purchaseFrom, purchaseTo, production, plus shared fields).
 */
export function getDefComLabelObj(): InvolvePartyComLabelObj {
  return {
    soldToCustomer: '',
    soldToCustomerPartyId: '',
    soldToCustomerPartyName: '',
    soldToCustomerTelephone: '',
    soldToCustomerPartyShortId: '',
    soldToCustomerPartyShortName: '',
    soldToCustomerShortTelephone: '',
    soldToCustomerEmail: '',
    soldToCustomerFax: '',
    soldFromOrg: '',
    soldFromOrgPartyId: '',
    soldFromOrgPartyName: '',
    soldFromOrgTelephone: '',
    soldFromOrgPartyShortId: '',
    soldFromOrgPartyShortName: '',
    soldFromOrgShortTelephone: '',
    soldFromOrgEmail: '',
    soldFromOrgFax: '',
    purchaseFromSupplier: '',
    purchaseFromSupplierPartyId: '',
    purchaseFromSupplierPartyName: '',
    purchaseFromSupplierTelephone: '',
    purchaseFromSupplierPartyShortId: '',
    purchaseFromSupplierPartyShortName: '',
    purchaseFromSupplierShortTelephone: '',
    purchaseFromSupplierEmail: '',
    purchaseFromSupplierFax: '',
    purchaseToOrg: '',
    purchaseToOrgParty: '',
    purchaseToOrgPartyId: '',
    purchaseToOrgPartyName: '',
    purchaseToOrgTelephone: '',
    purchaseToOrgPartyShortId: '',
    purchaseToOrgPartyShortName: '',
    purchaseToOrgShortTelephone: '',
    purchaseToOrgEmail: '',
    purchaseToOrgFax: '',
    productionOrg: '',
    productionOrgPartyId: '',
    productionOrgPartyName: '',
    productionOrgTelephone: '',
    productionOrgPartyShortId: '',
    productionOrgPartyShortName: '',
    productionOrgShortTelephone: '',
    productionOrgEmail: '',
    productionOrgFax: '',
    address: '',
    telephone: '',
    contactName: '',
    contactMobile: '',
    depositBank: '',
    taxNumber: '',
    fax: '',
    bankAccount: '',
  }
}

// ── i18n loading ──────────────────────────────────────────────────────────────

/**
 * Loads the `DocInvolvePartyNode` i18n properties file from the `foundation/`
 * path and invokes `callback` when done.
 *
 * @param oSettings - Contains the legacy `i18n` instance and a `callback`.
 * @returns The return value of `i18n.properties(...)` (legacy jQuery-i18n-properties).
 *
 * @remarks
 * `getI18nRootPath()` and `getLan()` are legacy global helpers that have not
 * yet been ported.  This method stubs them with TODOs.
 * TODO: replace `i18n.properties()` call when jQuery-i18n-properties is removed.
 */
export function setI18nInvolvePartyNode(oSettings: SetI18nInvolvePartyNodeSettings): unknown {
  const { i18n, callback } = oSettings
  // TODO: replace getI18nRootPath() and getLan() with ported equivalents
  const i18nInstance = i18n as Record<string, (opts: unknown) => unknown>
  return i18nInstance['properties']({
    name: 'DocInvolvePartyNode',
    // TODO: replace getI18nRootPath() with ported path helper
    path: (globalThis as Record<string, unknown>)['getI18nRootPath']
      ? (globalThis as Record<string, () => string>)['getI18nRootPath']() + 'foundation/'
      : 'foundation/',
    mode: 'map',
    cache: true,
    // TODO: replace getLan() with ported locale helper
    language: (globalThis as Record<string, unknown>)['getLan']
      ? (globalThis as Record<string, () => string>)['getLan']()
      : undefined,
    callback,
  })
}

/**
 * Loads a named i18n properties file from the `foundation/` path and invokes
 * `callback` when done.
 *
 * @param oSettings - Contains the legacy `i18n` instance, `fileName`, and a `callback`.
 * @returns The return value of `i18n.properties(...)`.
 *
 * @remarks
 * TODO: replace `i18n.properties()` call when jQuery-i18n-properties is removed.
 * TODO: replace getI18nRootPath() and getLan() with ported equivalents.
 */
export function setI18nSpecificPartyNode(oSettings: SetI18nSpecificPartyNodeSettings): unknown {
  const { i18n, fileName, callback } = oSettings
  const i18nInstance = i18n as Record<string, (opts: unknown) => unknown>
  return i18nInstance['properties']({
    name: fileName,
    // TODO: replace getI18nRootPath() with ported path helper
    path: (globalThis as Record<string, unknown>)['getI18nRootPath']
      ? (globalThis as Record<string, () => string>)['getI18nRootPath']() + 'foundation/'
      : 'foundation/',
    mode: 'map',
    cache: true,
    // TODO: replace getLan() with ported locale helper
    language: (globalThis as Record<string, unknown>)['getLan']
      ? (globalThis as Record<string, () => string>)['getLan']()
      : undefined,
    callback,
  })
}

/**
 * Applies i18n translations reflectively to all properties of `labelObj`.
 * Delegates to `ServiceUtilityHelper.setI18nReflective` (legacy method — not yet
 * ported to ServiceUtilityHelper.ts).
 *
 * @param labelObj - The label object whose string properties are to be translated.
 *
 * @remarks
 * TODO: port `ServiceUtilityHelper.setI18nReflective` and wire it up here.
 * TODO: replace `$.i18n.prop` with a non-jQuery i18n lookup when ported.
 */
export function setI18nProperties(labelObj: Record<string, unknown>): void {
  // TODO: replace jQuery $.i18n.prop when ported
  // TODO: ServiceUtilityHelper.setI18nReflective is not yet migrated — stub below
  void ServiceUtilityHelper // keep import live
  void labelObj
  // Original: ServiceUtilityHelper.setI18nReflective(labelObj, $.i18n.prop, true);
  throw new Error(
    'ServiceInvolvePartyHelper.setI18nProperties: not yet ported — ' +
      'ServiceUtilityHelper.setI18nReflective and $.i18n.prop must be migrated first.'
  )
}

// ── Namespace export (drop-in replacement for legacy global) ──────────────────

/**
 * Namespace object matching the legacy `ServiceInvolvePartyHelper.xxx()` call style.
 * Prefer importing the named functions/objects directly where possible.
 *
 * Note: the legacy class also had static *data* properties (`defLabelObj`,
 * `defContentObj`, `defComLabelObj`) shared as mutable globals.  Here they are
 * replaced by factory functions (`getDefLabelObj` etc.) to avoid shared-state bugs.
 */
export const ServiceInvolvePartyHelper = {
  getDefLabelObj,
  getDefContentObj,
  getDefComLabelObj,
  setI18nInvolvePartyNode,
  setI18nSpecificPartyNode,
  setI18nProperties,
} as const
