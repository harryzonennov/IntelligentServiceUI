/**
 * ServiceDisplayHelper
 *
 * Ported from the legacy ServiceHttpRequestHelper.js.
 * Provides helpers for formatting CSS class names driven by display-state flags.
 *
 * Original location: src/components/ServiceHttpRequestHelper.js (line 7568)
 */

// ── Constants ─────────────────────────────────────────────────────────────────

/**
 * CSS class name constants used by display formatting helpers.
 */
export const FORMAT_CLASS = {
  ACTIVE_TODO: 'active-todo',
} as const

// ── Display formatting ────────────────────────────────────────────────────────

/**
 * Returns the CSS class for an "active to-do" state when `flag` is `true`,
 * or `undefined` otherwise.
 *
 * @param flag - Boolean flag indicating active to-do state.
 * @returns `"active-todo"` when flag is `true`, otherwise `undefined`.
 */
export function formatActiveToDoClass(flag: boolean | unknown): string | undefined {
  if (flag && flag === true) {
    return FORMAT_CLASS.ACTIVE_TODO
  }
  return undefined
}

// ── Namespace export (drop-in replacement for legacy global) ──────────────────

/**
 * Namespace object matching the legacy `ServiceDisplayHelper.xxx()` call style.
 * Prefer importing the named functions directly where possible.
 */
export const ServiceDisplayHelper = {
  FORMAT_CLASS,
  formatActiveToDoClass,
} as const
