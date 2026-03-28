/**
 * DocFlowContextProxy
 *
 * Ported from the legacy ServiceHttpRequestHelper.js (originally a plain JS class).
 * Provides constants and helpers for document-flow reservation-status icons.
 *
 * Original location: src/components/ServiceHttpRequestHelper.js (lines 581–618)
 */

// ── Types ─────────────────────────────────────────────────────────────────────

/** Numeric reservation-status codes used across the document-flow UI. */
export type ReservedStatusCode = 0 | 1 | 2 | 3 | 4 | 5

export interface ReservedStatusIconEntry {
  id: ReservedStatusCode
  iconClass: string
}

// ── Constants ─────────────────────────────────────────────────────────────────

/**
 * Enumeration of reservation status values.
 * Mirrors the legacy `DocFlowContextProxy.RESERVED_STATUS` constant object.
 */
export const RESERVED_STATUS = {
  UNKNOWN: 0,
  FREE: 1,
  PARTLY_FREE: 2,
  OWN: 3,
  SHARED: 4,
  OTHER: 5,
} as const satisfies Record<string, ReservedStatusCode>

// ── Icon helpers ──────────────────────────────────────────────────────────────

/**
 * Returns the full array of icon definitions for each reservation status.
 * Each entry maps a {@link ReservedStatusCode} to a CSS icon-class string.
 */
export function getReservedStatusIconArray(): ReservedStatusIconEntry[] {
  return [
    { id: RESERVED_STATUS.FREE,        iconClass: 'glyphicon glyphicon-ok content-green' },
    { id: RESERVED_STATUS.PARTLY_FREE, iconClass: 'nmd nmd-lock content-green' },
    { id: RESERVED_STATUS.OWN,         iconClass: 'nmd nmd-lock content-green' },
    { id: RESERVED_STATUS.SHARED,      iconClass: 'nmd nmd-lock content-green' },
    { id: RESERVED_STATUS.OTHER,       iconClass: 'nmd nmd-lock content-peach-red' },
  ]
}

/**
 * Returns the CSS icon-class string for a given reservation status code, or
 * `undefined` when the status is not found in the icon array.
 *
 * @param reservedStatus - A numeric reservation status (see {@link RESERVED_STATUS}).
 * @returns The matching icon-class string, or `undefined` if not found.
 */
export function formatReservedStatusIcon(
  reservedStatus: ReservedStatusCode
): string | undefined {
  // TODO: replace with fetch/axios when ported — legacy used ServiceCollectionsHelper.filterArray
  const reservedStatusIconArray = getReservedStatusIconArray()
  const entry = reservedStatusIconArray.find(item => item.id === reservedStatus)
  if (entry) {
    return entry.iconClass
  }
  return undefined
}

// ── Namespace export (drop-in replacement for legacy global) ──────────────────

/**
 * Namespace object matching the legacy `DocFlowContextProxy.xxx()` call style.
 * Import this when you need to pass `DocFlowContextProxy` as a whole to a
 * function that expects the legacy shape.
 *
 * Prefer importing the named functions directly where possible.
 */
export const DocFlowContextProxy = {
  RESERVED_STATUS,
  getReservedStatusIconArray,
  formatReservedStatusIcon,
} as const
