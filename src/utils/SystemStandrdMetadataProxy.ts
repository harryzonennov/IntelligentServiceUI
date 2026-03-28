/**
 * SystemStandrdMetadataProxy
 *
 * Ported from the legacy ServiceHttpRequestHelper.js.
 * Provides icon-array constants and formatting helpers for the standard
 * metadata properties used across the platform (logic operators, key flags,
 * doc-flow directions, priority codes, switches, system categories, and field
 * value operators).
 *
 * All references to `DocumentConstants.StandardProperty.*` and
 * `DocumentConstants.Document.*` are stubbed with TODO comments because those
 * constants modules have not yet been migrated to TypeScript.
 *
 * Original location: src/components/ServiceHttpRequestHelper.js (line 7883)
 */

import { ServiceUtilityHelper } from '@/utils/ServiceUtilityHelper'
import { ServiceCollectionsHelper } from '@/utils/ServiceCollectionsHelper'

// ── Types ─────────────────────────────────────────────────────────────────────

export interface IconEntry {
  id: string
  iconClass: string
}

export interface PrefixEntry {
  id: string
  prefix: string
}

export interface IdMapEntry {
  id: string
  nodeInstId: string
}

// ── Constants ─────────────────────────────────────────────────────────────────

/**
 * Supported field type identifiers for system-standard metadata fields.
 */
export const FIELDTYPE = {
  int: 'int',
  double: 'double',
  Date: 'Date',
} as const

// ── Logic operator ────────────────────────────────────────────────────────────

/**
 * Returns the icon-array mapping for the two standard logic operators
 * (AND / OR).
 *
 * @remarks
 * TODO: replace DocumentConstants stubs when DocumentConstants is ported.
 */
export function getLogicOperatorIconArray(): IconEntry[] {
  // TODO: replace DocumentConstants.StandardProperty.StandardLogicOperator when ported
  const DocumentConstants = (window as unknown as { DocumentConstants?: Record<string, unknown> }).DocumentConstants as Record<string, unknown> | undefined
  return [
    { id: (DocumentConstants?.StandardProperty as Record<string, unknown>)?.StandardLogicOperator?.AND as string ?? 'AND', iconClass: 'ion-close content-lightblue' },
    { id: (DocumentConstants?.StandardProperty as Record<string, unknown>)?.StandardLogicOperator?.OR as string ?? 'OR', iconClass: 'ion-plus content-lightblue' },
  ]
}

/**
 * Looks up the logical-operator express (label) from `operatorExpressMap`
 * for the given `logicOperator` id.
 *
 * @param logicOperator    - The operator id to look up.
 * @param operatorExpressMap - Array of `{ id, ... }` entries.
 * @returns The matching entry, or `undefined`.
 *
 * @remarks
 * TODO: replace ServiceCollectionsHelper.filterArray when ported.
 */
export function formatLogicOperatorExpress(
  logicOperator: string,
  operatorExpressMap: Array<Record<string, unknown>>,
): unknown {
  return ServiceCollectionsHelper.filterArray(logicOperator, 'id', operatorExpressMap)
}

/**
 * Returns the CSS icon class for the given logic operator id.
 *
 * @param logicOperator - The operator id.
 * @returns Icon class string, or `undefined` if not found.
 */
export function formatLogicOperatorIconClass(logicOperator: string): string | undefined {
  const logicOperatorIconArray = getLogicOperatorIconArray()
  // TODO: replace ServiceCollectionsHelper.filterArray when ported
  const $element = _filterArray(logicOperator, 'id', logicOperatorIconArray) as IconEntry | undefined
  if ($element) {
    return $element.iconClass
  }
  return undefined
}

/**
 * Formats a logic operator with its associated icon, using the legacy
 * `ServiceUtilityHelper.formatSelectWithIcon` helper.
 *
 * @param logicOperator - The operator id.
 * @returns Formatted icon element (shape depends on `formatSelectWithIcon`).
 *
 * @remarks
 * TODO: replace ServiceUtilityHelper.formatSelectWithIcon when ported –
 * that method has not yet been migrated.
 */
export function formatLogicOperator(logicOperator: string): unknown {
  // TODO: replace ServiceUtilityHelper.formatSelectWithIcon when ported
  const formatSelectWithIcon = (ServiceUtilityHelper as unknown as Record<string, unknown>)['formatSelectWithIcon'] as ((id: unknown, arr: unknown[], flag: boolean) => unknown) | undefined
  if (formatSelectWithIcon) {
    return formatSelectWithIcon(logicOperator, getLogicOperatorIconArray(), true)
  }
  return undefined
}

// ── Key resource (key / non-key flag) ────────────────────────────────────────

/**
 * Returns the icon-array mapping for key-resource flags (KEY / NON_KEY).
 *
 * @remarks
 * TODO: replace DocumentConstants stubs when DocumentConstants is ported.
 */
export function getKeyResourceIconArray(): IconEntry[] {
  // TODO: replace DocumentConstants.StandardProperty.KeyFlag when ported
  const DocumentConstants = (window as unknown as { DocumentConstants?: Record<string, unknown> }).DocumentConstants as Record<string, unknown> | undefined
  return [
    { id: (DocumentConstants?.StandardProperty as Record<string, unknown>)?.KeyFlag?.KEY as string ?? 'KEY', iconClass: 'fa fa-key content-red' },
    { id: (DocumentConstants?.StandardProperty as Record<string, unknown>)?.KeyFlag?.NON_KEY as string ?? 'NON_KEY', iconClass: 'md md-remove-circle-outline content-grey' },
  ]
}

/**
 * Returns the CSS icon class for the given key-resource flag.
 *
 * @param keyFlag - The key flag id.
 * @returns Icon class string.
 */
export function formatKeyResourceIconClass(keyFlag: string): string {
  const logicOperatorIconArray = getKeyResourceIconArray()
  // TODO: replace ServiceCollectionsHelper.filterArray when ported
  const $element = _filterArray(keyFlag, 'id', logicOperatorIconArray) as IconEntry
  return $element?.iconClass ?? ''
}

/**
 * Formats a key-resource flag with its associated icon.
 *
 * @param keyFlag - The key flag id.
 * @returns Formatted icon element.
 *
 * @remarks
 * TODO: replace ServiceUtilityHelper.formatSelectWithIcon when ported.
 */
export function formatKeyResource(keyFlag: string): unknown {
  // TODO: replace ServiceUtilityHelper.formatSelectWithIcon when ported
  const formatSelectWithIcon = (ServiceUtilityHelper as unknown as Record<string, unknown>)['formatSelectWithIcon'] as ((id: unknown, arr: unknown[], flag: boolean) => unknown) | undefined
  if (formatSelectWithIcon) {
    return formatSelectWithIcon(keyFlag, getKeyResourceIconArray(), true)
  }
  return undefined
}

// ── Doc-flow direction ────────────────────────────────────────────────────────

/**
 * Returns the icon-array mapping for all standard doc-flow direction codes.
 *
 * @remarks
 * TODO: replace DocumentConstants stubs when DocumentConstants is ported.
 */
export function getDocFlowDirectionIconArray(): IconEntry[] {
  // TODO: replace DocumentConstants.StandardProperty.StandardDocFlowDirection when ported
  const DocumentConstants = (window as unknown as { DocumentConstants?: Record<string, unknown> }).DocumentConstants as Record<string, unknown> | undefined
  const D = (DocumentConstants?.StandardProperty as Record<string, unknown>)?.StandardDocFlowDirection as Record<string, string> ?? {}
  return [
    { id: D.DIREC_PREV ?? 'DIREC_PREV', iconClass: 'fa fa-level-up content-green' },
    { id: D.DIREC_NEXT ?? 'DIREC_NEXT', iconClass: 'fa fa-level-down content-green' },
    { id: D.DIREC_PREV_PROF ?? 'DIREC_PREV_PROF', iconClass: 'fa fa-level-up content-darkblue2' },
    { id: D.DIREC_NEXT_PROF ?? 'DIREC_NEXT_PROF', iconClass: 'fa fa-level-down content-darkblue2' },
    { id: D.RESERVED_BY ?? 'RESERVED_BY', iconClass: 'md md-lock-outline content-pink' },
    { id: D.RESERVED_TARGET ?? 'RESERVED_TARGET', iconClass: 'nmd nmd-lock content-green' },
  ]
}

/**
 * Returns the id-to-nodeInstId mapping for doc-flow direction codes.
 *
 * @remarks
 * TODO: replace DocumentConstants stubs when DocumentConstants is ported.
 */
export function getDocFlowDirectionIdMap(): IdMapEntry[] {
  // TODO: replace DocumentConstants.StandardProperty.StandardDocFlowDirection / DocFlowInstId when ported
  const DocumentConstants = (window as unknown as { DocumentConstants?: Record<string, unknown> }).DocumentConstants as Record<string, unknown> | undefined
  const D = (DocumentConstants?.StandardProperty as Record<string, unknown>)?.StandardDocFlowDirection as Record<string, string> ?? {}
  const I = (DocumentConstants?.StandardProperty as Record<string, unknown>)?.DocFlowInstId as Record<string, string> ?? {}
  return [
    { id: D.DIREC_PREV ?? 'DIREC_PREV', nodeInstId: I.PREV_DOC ?? 'PREV_DOC' },
    { id: D.DIREC_NEXT ?? 'DIREC_NEXT', nodeInstId: I.NEXT_DOC ?? 'NEXT_DOC' },
    { id: D.DIREC_PREV_PROF ?? 'DIREC_PREV_PROF', nodeInstId: I.PREV_PROF_DOC ?? 'PREV_PROF_DOC' },
    { id: D.DIREC_NEXT_PROF ?? 'DIREC_NEXT_PROF', nodeInstId: I.NEXT_PROF_DOC ?? 'NEXT_PROF_DOC' },
    { id: D.RESERVED_BY ?? 'RESERVED_BY', nodeInstId: I.RESERVED_BY_DOC ?? 'RESERVED_BY_DOC' },
    { id: D.RESERVED_TARGET ?? 'RESERVED_TARGET', nodeInstId: I.RESERVED_TARGET_DOC ?? 'RESERVED_TARGET_DOC' },
  ]
}

/**
 * Returns the id-to-prefix mapping for doc-flow direction codes.
 *
 * @remarks
 * TODO: replace DocumentConstants stubs when DocumentConstants is ported.
 */
export function getDocFlowDirectionPrefix(): PrefixEntry[] {
  // TODO: replace DocumentConstants.StandardProperty.StandardDocFlowDirection when ported
  const DocumentConstants = (window as unknown as { DocumentConstants?: Record<string, unknown> }).DocumentConstants as Record<string, unknown> | undefined
  const D = (DocumentConstants?.StandardProperty as Record<string, unknown>)?.StandardDocFlowDirection as Record<string, string> ?? {}
  return [
    { id: D.DIREC_PREV ?? 'DIREC_PREV', prefix: 'prev' },
    { id: D.DIREC_NEXT ?? 'DIREC_NEXT', prefix: 'next' },
    { id: D.DIREC_PREV_PROF ?? 'DIREC_PREV_PROF', prefix: 'prevProf' },
    { id: D.DIREC_NEXT_PROF ?? 'DIREC_NEXT_PROF', prefix: 'nextProf' },
    { id: D.RESERVED_BY ?? 'RESERVED_BY', prefix: 'reservedBy' },
    { id: D.RESERVED_TARGET ?? 'RESERVED_TARGET', prefix: 'reservedTarget' },
  ]
}

/**
 * Returns the CSS icon class for the given doc-flow direction code.
 *
 * @param docFlowDirection - The direction id.
 * @returns Icon class string, or `undefined` if not found.
 */
export function formatDocFlowDirectionIconClass(docFlowDirection: string): string | undefined {
  const docFlowDirectionIconArray = getDocFlowDirectionIconArray()
  // TODO: replace ServiceCollectionsHelper.filterArray when ported
  const $element = _filterArray(docFlowDirection, 'id', docFlowDirectionIconArray) as IconEntry | undefined
  if ($element) {
    return $element.iconClass
  }
  return undefined
}

/**
 * Returns the display prefix string for the given doc-flow direction code.
 *
 * @param docFlowDirection - The direction id.
 * @returns Prefix string (e.g. `"prev"`, `"nextProf"`), or `undefined`.
 */
export function formatDocFlowDirectionPrefix(docFlowDirection: string): string | undefined {
  const docFlowDirectionPrefixArray = getDocFlowDirectionPrefix()
  // TODO: replace ServiceCollectionsHelper.filterArray when ported
  const $element = _filterArray(docFlowDirection, 'id', docFlowDirectionPrefixArray) as PrefixEntry | undefined
  if ($element) {
    return $element.prefix
  }
  return undefined
}

/**
 * Formats a doc-flow direction code with its associated icon.
 *
 * @param docFlowDirection - The direction id.
 * @returns Formatted icon element.
 *
 * @remarks
 * TODO: replace ServiceUtilityHelper.formatSelectWithIcon when ported.
 */
export function formatDocFlowDirection(docFlowDirection: string): unknown {
  // TODO: replace ServiceUtilityHelper.formatSelectWithIcon when ported
  const formatSelectWithIcon = (ServiceUtilityHelper as unknown as Record<string, unknown>)['formatSelectWithIcon'] as ((id: unknown, arr: unknown[], flag: boolean) => unknown) | undefined
  if (formatSelectWithIcon) {
    return formatSelectWithIcon(docFlowDirection, getDocFlowDirectionIconArray(), true)
  }
  return undefined
}

// ── Default priority code ─────────────────────────────────────────────────────

/**
 * Returns the icon-array mapping for the four standard priority codes.
 *
 * @remarks
 * TODO: replace DocumentConstants stubs when DocumentConstants is ported.
 */
export function getDefaultPrirityCodeIconArray(): IconEntry[] {
  // TODO: replace DocumentConstants.Document.priorityCode when ported
  const DocumentConstants = (window as unknown as { DocumentConstants?: Record<string, unknown> }).DocumentConstants as Record<string, unknown> | undefined
  const P = (DocumentConstants?.Document as Record<string, unknown>)?.priorityCode as Record<string, string> ?? {}
  return [
    { id: P.LOW ?? 'LOW', iconClass: 'fa fa-angle-down content-green' },
    { id: P.MIDDLE ?? 'MIDDLE', iconClass: 'nmd nmd-drag-handle content-orange' },
    { id: P.HIGH ?? 'HIGH', iconClass: 'fa fa-angle-up content-orange' },
    { id: P.VERYHIGH ?? 'VERYHIGH', iconClass: 'fa fa-angle-double-up content-peach-red' },
  ]
}

/**
 * Formats a priority code with its associated icon.
 *
 * @param priorityCode - The priority code id.
 * @returns Formatted icon element.
 *
 * @remarks
 * TODO: replace ServiceUtilityHelper.formatSelectWithIcon when ported.
 */
export function formatDefaultPrirityCode(priorityCode: string): unknown {
  // TODO: replace ServiceUtilityHelper.formatSelectWithIcon when ported
  const formatSelectWithIcon = (ServiceUtilityHelper as unknown as Record<string, unknown>)['formatSelectWithIcon'] as ((id: unknown, arr: unknown[], flag: boolean) => unknown) | undefined
  if (formatSelectWithIcon) {
    return formatSelectWithIcon(priorityCode, getDefaultPrirityCodeIconArray(), true)
  }
  return undefined
}

// ── Key-value operator ────────────────────────────────────────────────────────

/**
 * Returns the icon-array mapping for all supported value-comparison operators.
 *
 * @remarks
 * TODO: replace DocumentConstants stubs when DocumentConstants is ported.
 */
export function getKeyValueOperatorIconArray(): IconEntry[] {
  // TODO: replace DocumentConstants.StandardProperty.ValueOperator when ported
  const DocumentConstants = (window as unknown as { DocumentConstants?: Record<string, unknown> }).DocumentConstants as Record<string, unknown> | undefined
  const V = (DocumentConstants?.StandardProperty as Record<string, unknown>)?.ValueOperator as Record<string, string> ?? {}
  return [
    { id: V.OPERATOR_EQUAL ?? 'OPERATOR_EQUAL', iconClass: 'fa fa-key content-red' },
    { id: V.OPERATOR_BETWEEN ?? 'OPERATOR_BETWEEN', iconClass: 'fa fa-key content-red' },
    { id: V.OPERATOR_NOT_BETWEEN ?? 'OPERATOR_NOT_BETWEEN', iconClass: 'fa fa-key content-red' },
    { id: V.OPERATOR_GREATER_EQ ?? 'OPERATOR_GREATER_EQ', iconClass: 'fa fa-key content-red' },
    { id: V.OPERATOR_GREATER ?? 'OPERATOR_GREATER', iconClass: 'fa fa-key content-red' },
    { id: V.OPERATOR_LESS_EQ ?? 'OPERATOR_LESS_EQ', iconClass: 'fa fa-key content-red' },
    { id: V.OPERATOR_LESS ?? 'OPERATOR_LESS', iconClass: 'fa fa-key content-red' },
    { id: V.OPERATOR_NOT_EQ ?? 'OPERATOR_NOT_EQ', iconClass: 'fa fa-key content-red' },
    { id: V.OPERATOR_CONTAINS ?? 'OPERATOR_CONTAINS', iconClass: 'nmd nmd-picture-in-picture content-lightblue' },
  ]
}

// ── Switch code ───────────────────────────────────────────────────────────────

/**
 * Returns the icon-array mapping for the four standard switch states
 * (ON / OFF / INITIAL / DELETE).
 *
 * @remarks
 * TODO: replace DocumentConstants stubs when DocumentConstants is ported.
 */
export function getDefaultSwitchIconArray(): IconEntry[] {
  // TODO: replace DocumentConstants.StandardProperty.Switch when ported
  const DocumentConstants = (window as unknown as { DocumentConstants?: Record<string, unknown> }).DocumentConstants as Record<string, unknown> | undefined
  const S = (DocumentConstants?.StandardProperty as Record<string, unknown>)?.Switch as Record<string, string> ?? {}
  return [
    { id: S.ON ?? 'ON', iconClass: 'ion-checkmark-round content-green' },
    { id: S.OFF ?? 'OFF', iconClass: 'ion-close-circled content-grey' },
    { id: S.INITIAL ?? 'INITIAL', iconClass: 'fa fa-angle-double-up content-red' },
    { id: S.DELETE ?? 'DELETE', iconClass: 'fa fa-warning content-red' },
  ]
}

/**
 * Formats a switch code with its associated icon.
 *
 * @param switchCode - The switch state id.
 * @returns Formatted icon element.
 *
 * @remarks
 * TODO: replace ServiceUtilityHelper.formatSelectWithIcon when ported.
 */
export function formatDefaultSwitchCode(switchCode: string): unknown {
  // TODO: replace ServiceUtilityHelper.formatSelectWithIcon when ported
  const formatSelectWithIcon = (ServiceUtilityHelper as unknown as Record<string, unknown>)['formatSelectWithIcon'] as ((id: unknown, arr: unknown[], flag: boolean) => unknown) | undefined
  if (formatSelectWithIcon) {
    return formatSelectWithIcon(switchCode, getDefaultSwitchIconArray(), true)
  }
  return undefined
}

/**
 * Returns the CSS icon class for the given switch state id.
 *
 * @param itemSwitch - The switch state id.
 * @returns Icon class string, or `undefined` if not found.
 */
export function formatSwitchClass(itemSwitch: string): string | undefined {
  const switchIconArray = getDefaultSwitchIconArray()
  // TODO: replace ServiceCollectionsHelper.filterArray when ported
  const $element = _filterArray(itemSwitch, 'id', switchIconArray) as IconEntry | undefined
  if ($element) {
    return $element.iconClass
  }
  return undefined
}

// ── System category ───────────────────────────────────────────────────────────

/**
 * Returns the icon-array mapping for system category codes
 * (SYSTEM_STANDARD / SELF_DEFINED).
 *
 * @remarks
 * TODO: replace DocumentConstants stubs when DocumentConstants is ported.
 */
export function getDefaultSystemCategoryIconArray(): IconEntry[] {
  // TODO: replace DocumentConstants.StandardProperty.SystemCategory when ported
  const DocumentConstants = (window as unknown as { DocumentConstants?: Record<string, unknown> }).DocumentConstants as Record<string, unknown> | undefined
  const C = (DocumentConstants?.StandardProperty as Record<string, unknown>)?.SystemCategory as Record<string, string> ?? {}
  return [
    { id: C.SYSTEM_STANDARD ?? 'SYSTEM_STANDARD', iconClass: 'fa fa-gear content-darkblue' },
    { id: C.SELF_DEFINED ?? 'SELF_DEFINED', iconClass: 'md md-portrait content-lightblue' },
  ]
}

/**
 * Formats a system-category code with its associated icon.
 *
 * @param systemCategory - The system category id.
 * @returns Formatted icon element.
 *
 * @remarks
 * TODO: replace ServiceUtilityHelper.formatSelectWithIcon when ported.
 */
export function formatDefaultSystemCategory(systemCategory: string): unknown {
  // TODO: replace ServiceUtilityHelper.formatSelectWithIcon when ported
  const formatSelectWithIcon = (ServiceUtilityHelper as unknown as Record<string, unknown>)['formatSelectWithIcon'] as ((id: unknown, arr: unknown[], flag: boolean) => unknown) | undefined
  if (formatSelectWithIcon) {
    return formatSelectWithIcon(systemCategory, getDefaultSystemCategoryIconArray(), true)
  }
  return undefined
}

/**
 * Returns the CSS icon class for the given system-category id.
 *
 * @param systemCategory - The system category id.
 * @returns Icon class string, or `undefined` if not found.
 */
export function formatSystemCategoryClass(systemCategory: string): string | undefined {
  const systemCategoryIconArray = getDefaultSystemCategoryIconArray()
  // TODO: replace ServiceCollectionsHelper.filterArray when ported
  const $element = _filterArray(systemCategory, 'id', systemCategoryIconArray) as IconEntry | undefined
  if ($element) {
    return $element.iconClass
  }
  return undefined
}

// ── Internal helpers ──────────────────────────────────────────────────────────

/**
 * Thin stand-in for `ServiceCollectionsHelper.filterArray` until that module
 * is ported.  Finds the first element in `arr` whose `key` property equals `id`.
 *
 * @remarks
 * TODO: replace with ServiceCollectionsHelper.filterArray when ported.
 */
function _filterArray(id: unknown, key: string, arr: Array<Record<string, unknown>>): unknown {
  return arr.find((item) => item[key] === id) ?? undefined
}

// ── Namespace export (drop-in replacement for legacy global) ──────────────────

/**
 * Namespace object matching the legacy `SystemStandrdMetadataProxy.xxx()` call
 * style.  Prefer importing the named functions directly where possible.
 */
export const SystemStandrdMetadataProxy = {
  FIELDTYPE,
  getLogicOperatorIconArray,
  formatLogicOperatorExpress,
  formatLogicOperatorIconClass,
  formatLogicOperator,
  getKeyResourceIconArray,
  formatKeyResourceIconClass,
  formatKeyResource,
  getDocFlowDirectionIconArray,
  getDocFlowDirectionIdMap,
  getDocFlowDirectionPrefix,
  formatDocFlowDirectionIconClass,
  formatDocFlowDirectionPrefix,
  formatDocFlowDirection,
  getDefaultPrirityCodeIconArray,
  formatDefaultPrirityCode,
  getKeyValueOperatorIconArray,
  getDefaultSwitchIconArray,
  formatDefaultSwitchCode,
  formatSwitchClass,
  getDefaultSystemCategoryIconArray,
  formatDefaultSystemCategory,
  formatSystemCategoryClass,
} as const
