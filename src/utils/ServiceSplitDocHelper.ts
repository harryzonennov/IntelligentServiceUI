/**
 * ServiceSplitDocHelper
 *
 * Ported from the legacy ServiceHttpRequestHelper.js (originally a plain JS class).
 * Provides display helpers for split-document (serial-ID) rows in document
 * material item tables.
 *
 * Original location: src/components/ServiceHttpRequestHelper.js
 */

// ── Types ─────────────────────────────────────────────────────────────────────

/**
 * Minimal shape of a `docMatItem` object as consumed by the display helpers.
 */
export interface DocMatItem {
  /** Flag controlling whether the edit-serial-ID control is shown (`"1"` / `"0"` or numeric). */
  editSerialIdFlag: string | number
  /** Flag controlling the serial-ID icon colour (`"1"` = empty/red, `"0"` = light-blue). */
  emptySerialIdFlag: string | number
  [key: string]: unknown
}

// ── Display helpers ───────────────────────────────────────────────────────────

/**
 * Returns `true` when the edit-serial-ID control should be visible for
 * `docMatItem`, or `undefined` (falsy) when it should be hidden.
 *
 * The check mirrors the legacy `DocumentConstants.StandardProperty.Switch.ON`
 * constant, which equals `1`.
 *
 * @param docMatItem - The document material-item object to inspect.
 * @returns `true` if the flag is ON, otherwise `undefined`.
 *
 * @remarks
 * TODO: replace `DocumentConstants.StandardProperty.Switch.ON` literal (`1`)
 * with a typed constant when ported.
 */
export function displayEditSerialId(docMatItem: DocMatItem): true | undefined {
  // TODO: replace DocumentConstants.StandardProperty.Switch.ON when ported
  const SWITCH_ON = 1
  if (Number(docMatItem.editSerialIdFlag) === SWITCH_ON) {
    return true
  }
  return undefined
}

/**
 * Returns the CSS icon class string for the serial-ID edit icon.
 *
 * - When `emptySerialIdFlag` is ON the icon is rendered in red
 *   (`'nmd nmd-filter-9 content-red'`).
 * - Otherwise it is rendered in light blue
 *   (`'nmd nmd-filter-9 light-blue'`).
 *
 * @param docMatItem - The document material-item object to inspect.
 * @returns A CSS class string.
 *
 * @remarks
 * TODO: replace `DocumentConstants.StandardProperty.Switch.ON` literal (`1`)
 * with a typed constant when ported.
 */
export function formatEditSerialIdIconClass(docMatItem: DocMatItem): string {
  // TODO: replace DocumentConstants.StandardProperty.Switch.ON when ported
  const SWITCH_ON = 1
  if (Number(docMatItem.emptySerialIdFlag) === SWITCH_ON) {
    return 'nmd nmd-filter-9 content-red'
  }
  return 'nmd nmd-filter-9 light-blue'
}

// ── Namespace export (drop-in replacement for legacy global) ──────────────────

/**
 * Namespace object matching the legacy `ServiceSplitDocHelper.xxx()` call
 * style.  Prefer importing the named functions directly where possible.
 */
export const ServiceSplitDocHelper = {
  displayEditSerialId,
  formatEditSerialIdIconClass,
} as const
