/**
 * ServiceStringHelper
 *
 * Ported from the legacy ServiceHttpRequestHelper.js (originally a plain JS class).
 * Provides pure string utility methods used across service UI components.
 *
 * Original location: src/components/ServiceHttpRequestHelper.js
 */

// ── Constants ─────────────────────────────────────────────────────────────────

/** Shared string constants used by several helper methods. */
export const STRING_CONSTANTS = {
  /** Legacy sentinel for a numeric zero stored as a string. */
  ZEROSTRING: '0',
} as const

// ── Case conversion ───────────────────────────────────────────────────────────

/**
 * Returns the input string with its first character converted to upper-case.
 * Returns `undefined` for empty or falsy input.
 *
 * @param rawStr - The source string.
 */
export function headerToUpperCase(rawStr: string | null | undefined): string | undefined {
  if (!rawStr || rawStr === '') return undefined
  return rawStr.slice(0, 1).toUpperCase() + rawStr.slice(1)
}

/**
 * Returns the input string with its first character converted to lower-case.
 * Returns `undefined` for empty or falsy input.
 *
 * @param rawStr - The source string.
 */
export function headerToLowerCase(rawStr: string | null | undefined): string | undefined {
  if (!rawStr || rawStr === '') return undefined
  return rawStr.slice(0, 1).toLowerCase() + rawStr.slice(1)
}

// ── Split / join ──────────────────────────────────────────────────────────────

/**
 * Splits a string into an array of tokens using any run of whitespace as the
 * delimiter (equivalent to `str.trim().split(/\s+/)`).
 * Returns `undefined` for empty or falsy input.
 *
 * @param rawStr - The source string.
 */
export function splitBySpace(rawStr: string | null | undefined): string[] | undefined {
  if (!rawStr || rawStr === '') return undefined
  return rawStr.trim().split(/\s+/)
}

/**
 * Joins an array of strings into a single space-separated string.
 * Returns `undefined` when the array is null / empty.
 *
 * @param rawList - Array of strings to join.
 */
export function joinToStrBySpace(rawList: string[] | null | undefined): string | undefined {
  // TODO: replace ServiceCollectionsHelper.checkNullList when ServiceCollectionsHelper is ported
  if (!rawList || rawList.length === 0) return undefined
  return rawList.join(' ')
}

// ── String formatting ─────────────────────────────────────────────────────────

/**
 * Substitutes each occurrence of the placeholder `[%S]` in `templateStr` with
 * the corresponding element from `paras` (left-to-right, one replacement per
 * placeholder).
 * Returns `undefined` for empty or falsy template strings.
 *
 * @param templateStr - Template containing zero or more `[%S]` placeholders.
 * @param paras       - Ordered list of substitution values.
 */
export function formatStrings(
  templateStr: string | null | undefined,
  paras: unknown[]
): string | undefined {
  if (!templateStr || templateStr === '') return undefined
  let formatStr = templateStr
  // TODO: replace ServiceCollectionsHelper.traverseListInterrupt when ServiceCollectionsHelper is ported
  if (paras && paras.length > 0) {
    for (let index = 0; index < paras.length; index++) {
      formatStr = formatStr.replace('[%S]', String(paras[index]))
    }
  }
  return formatStr
}

// ── Equality checks ───────────────────────────────────────────────────────────

/**
 * Returns `true` if the two strings are equal when both are converted to
 * upper-case. Returns `undefined` if either argument is falsy.
 *
 * @param str1 - First string.
 * @param str2 - Second string.
 */
export function isEqualIgnoreCase(
  str1: string | null | undefined,
  str2: string | null | undefined
): boolean | undefined {
  if (!str1 || !str2) return undefined
  return str1.toUpperCase() === str2.toUpperCase()
}

/**
 * Returns `true` if the two strings are equal when both are converted to
 * lower-case. Returns `undefined` if either argument is falsy or the strings
 * are not equal (mirrors the original loose-return behaviour).
 *
 * @param strA - First string.
 * @param strB - Second string.
 */
export function equalIgnoreCase(
  strA: string | null | undefined,
  strB: string | null | undefined
): true | undefined {
  if (!strA || !strB) return undefined
  if (strA.toLowerCase() === strB.toLowerCase()) return true
  return undefined
}

// ── Emptiness checks ──────────────────────────────────────────────────────────

/**
 * Returns `true` if `rawStr` is falsy, the empty string, or not a `string`
 * (e.g. an object accidentally passed in). Returns `undefined` otherwise
 * (mirrors the original loose return that callers treat as falsy).
 *
 * @param rawStr - Value to test.
 */
export function isEmpty(rawStr: unknown): true | undefined {
  if (!rawStr || rawStr === '') return true
  if (typeof rawStr !== 'string') return true
  return undefined
}

/**
 * Like `isEmpty`, but additionally treats the zero-string sentinel `"0"` as
 * empty. Returns `true` when empty/zero, `undefined` otherwise.
 *
 * @param rawStr - Value to test.
 */
export function isEmptyExtend(rawStr: unknown): true | undefined {
  const emptyCore = isEmpty(rawStr)
  if (emptyCore === true) return true
  if (rawStr === STRING_CONSTANTS.ZEROSTRING) return true
  return undefined
}

// ── Content length handling ───────────────────────────────────────────────────

/**
 * Truncates `rawStr` to `maxLength` characters and appends `"..."` if it
 * exceeds that length. Defaults to a max length of 15 when `maxLength` is
 * not supplied or is non-positive.
 *
 * @param rawStr    - The source string.
 * @param maxLength - Maximum allowed length before truncation (default: 15).
 */
export function handleContentByLength(
  rawStr: string | null | undefined,
  maxLength?: number
): string | null | undefined {
  const locMaxLength = maxLength && maxLength > 0 ? maxLength : 15
  if (rawStr && rawStr.length > locMaxLength) {
    return rawStr.slice(0, locMaxLength) + '...'
  }
  return rawStr
}

// ── Sub-string predicates ─────────────────────────────────────────────────────

/**
 * Returns `true` if `rawStr` contains `subStr`; `undefined` if either is falsy.
 *
 * @param rawStr - The string to search within.
 * @param subStr - The substring to look for.
 */
export function containsSubStr(
  rawStr: string | null | undefined,
  subStr: string | null | undefined
): boolean | undefined {
  if (!rawStr || !subStr) return undefined
  return rawStr.indexOf(subStr) !== -1
}

/**
 * Returns `true` if `rawStr` ends with `subStr`; `undefined` if either is
 * falsy or `subStr` is not found in `rawStr`.
 *
 * @param rawStr - The string to examine.
 * @param subStr - The expected suffix.
 */
export function endWithSubStr(
  rawStr: string | null | undefined,
  subStr: string | null | undefined
): boolean | undefined {
  if (!rawStr || !subStr) return undefined
  const length = rawStr.length
  const subLength = subStr.length
  const subIndex = rawStr.indexOf(subStr)
  if (subIndex === -1) return undefined
  return subIndex === length - subLength
}

/**
 * Returns `true` if `rawStr` starts with `subStr`; `undefined` otherwise.
 *
 * @param rawStr - The string to examine.
 * @param subStr - The expected prefix.
 */
export function startWithSubStr(
  rawStr: string | null | undefined,
  subStr: string | null | undefined
): boolean | undefined {
  if (!containsSubStr(rawStr, subStr)) return undefined
  return rawStr!.indexOf(subStr!) === 0
}

/**
 * Returns the portion of `rawStr` before the first occurrence of `subStr`.
 * Returns `rawStr` unchanged when `subStr` is not found; `undefined` when
 * `rawStr` is falsy.
 *
 * @param rawStr - The source string.
 * @param subStr - The delimiter to cut at.
 */
export function cutBySubString(
  rawStr: string | null | undefined,
  subStr: string | null | undefined
): string | undefined {
  if (!rawStr) return undefined
  if (!containsSubStr(rawStr, subStr)) return rawStr
  return rawStr.split(subStr!)[0]
}

// ── Namespace export (drop-in replacement for legacy global) ──────────────────

/**
 * Namespace object matching the legacy `ServiceStringHelper.xxx()` call style.
 * Import this when you need to pass `ServiceStringHelper` as a whole to a
 * function that expects the legacy shape.
 *
 * Prefer importing the named functions directly where possible.
 */
export const ServiceStringHelper = {
  constants: STRING_CONSTANTS,
  headerToUpperCase,
  headerToLowerCase,
  splitBySpace,
  joinToStrBySpace,
  formatStrings,
  isEqualIgnoreCase,
  equalIgnoreCase,
  isEmpty,
  isEmptyExtend,
  handleContentByLength,
  containsSubStr,
  endWithSubStr,
  startWithSubStr,
  cutBySubString,
} as const
