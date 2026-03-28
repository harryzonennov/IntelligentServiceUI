/**
 * HttpSubStatus
 *
 * Ported from the legacy ServiceHttpRequestHelper.js (originally a plain JS object literal).
 * Defines sub-status codes used alongside standard HTTP status codes to give
 * more granular information about certain error conditions.
 *
 * Original location: src/components/ServiceHttpRequestHelper.js
 */

// ── 4xx Sub-status codes ──────────────────────────────────────────────────────

/**
 * `401.1 Logon Failed`
 *
 * Returned when authentication is attempted but the credentials are invalid.
 * The value is a string (`"401.1"`) rather than a plain integer because IIS-
 * style sub-status codes use a decimal notation.
 */
export const SC_SUBERROR_LOGONFAILED = '401.1'

// ── Namespace export (drop-in replacement for legacy global) ──────────────────

/**
 * Namespace object matching the legacy `HttpSubStatus.SC_xxx` access style.
 * Import this when you need to reference `HttpSubStatus` as a whole.
 *
 * Prefer importing the individual named constants directly where possible.
 */
export const HttpSubStatus = {
  SC_SUBERROR_LOGONFAILED,
} as const
