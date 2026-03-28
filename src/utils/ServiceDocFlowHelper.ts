/**
 * ServiceDocFlowHelper
 *
 * Ported from the legacy ServiceHttpRequestHelper.js (originally a plain JS class).
 * Provides default label shapes and i18n-loading helpers for document-flow nodes
 * (previous/next document links, reservation links, professional-document links).
 *
 * Original location: src/components/ServiceHttpRequestHelper.js (lines 7187–7233)
 */

import { ServiceUtilityHelper } from '@/utils/ServiceUtilityHelper'

// ── Types ─────────────────────────────────────────────────────────────────────

/**
 * Shape of the combined label object used by document-flow widgets.
 * Every field starts as an empty string and is populated at runtime by i18n loading.
 */
export interface DocFlowComLabelObj {
  reservedByDocType: string
  reservedByDocId: string
  reservedByDocName: string
  reservedTargetDocType: string
  reservedTargetDocId: string
  reservedTargetDocName: string
  prevDocType: string
  prevDocId: string
  prevDocName: string
  prevDocStatus: string
  nextDocType: string
  nextDocId: string
  nextDocName: string
  nextDocStatus: string
  prevProfDocName: string
  prevProfDocId: string
  prevProfDocStatus: string
  prevProfDocType: string
  nextProfDocName: string
  nextProfDocId: string
  nextProfDocStatus: string
  nextProfDocType: string
}

/** Settings accepted by `setI18nDocFlowNode`. */
export interface SetI18nDocFlowNodeSettings {
  /** The i18n instance (legacy jQuery-i18n-properties). */
  i18n: unknown
  /** The properties file name to load (without extension). */
  fileName: string
  /** Callback invoked after properties are loaded. */
  callback: () => void
}

// ── Default data objects ───────────────────────────────────────────────────────

/**
 * Returns a fresh combined label object for document-flow nodes.
 * All fields start as empty strings so they can be populated by i18n loading.
 */
export function getDefComLabelObj(): DocFlowComLabelObj {
  return {
    reservedByDocType: '',
    reservedByDocId: '',
    reservedByDocName: '',
    reservedTargetDocType: '',
    reservedTargetDocId: '',
    reservedTargetDocName: '',
    prevDocType: '',
    prevDocId: '',
    prevDocName: '',
    prevDocStatus: '',
    nextDocType: '',
    nextDocId: '',
    nextDocName: '',
    nextDocStatus: '',
    prevProfDocName: '',
    prevProfDocId: '',
    prevProfDocStatus: '',
    prevProfDocType: '',
    nextProfDocName: '',
    nextProfDocId: '',
    nextProfDocStatus: '',
    nextProfDocType: '',
  }
}

// ── i18n loading ──────────────────────────────────────────────────────────────

/**
 * Loads a named i18n properties file from the `foundation/` path and invokes
 * `callback` when done.
 *
 * @param oSettings - Contains the legacy `i18n` instance, `fileName`, and a `callback`.
 * @returns The return value of `i18n.properties(...)` (legacy jQuery-i18n-properties).
 *
 * @remarks
 * `getI18nRootPath()` and `getLan()` are legacy global helpers that have not yet
 * been ported.
 * TODO: replace `i18n.properties()` call when jQuery-i18n-properties is removed.
 * TODO: replace getI18nRootPath() and getLan() with ported equivalents.
 */
export function setI18nDocFlowNode(oSettings: SetI18nDocFlowNodeSettings): unknown {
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
    'ServiceDocFlowHelper.setI18nProperties: not yet ported — ' +
      'ServiceUtilityHelper.setI18nReflective and $.i18n.prop must be migrated first.'
  )
}

// ── Namespace export (drop-in replacement for legacy global) ──────────────────

/**
 * Namespace object matching the legacy `ServiceDocFlowHelper.xxx()` call style.
 * Prefer importing the named functions/objects directly where possible.
 *
 * Note: the legacy class had a static *data* property `defComLabelObj` shared as a
 * mutable global.  It is replaced here by a factory function (`getDefComLabelObj`)
 * to avoid shared-state bugs.
 */
export const ServiceDocFlowHelper = {
  getDefComLabelObj,
  setI18nDocFlowNode,
  setI18nProperties,
} as const
