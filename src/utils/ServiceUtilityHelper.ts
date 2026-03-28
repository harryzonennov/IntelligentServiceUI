/**
 * ServiceUtilityHelper
 *
 * Ported from the legacy ServiceHttpRequestHelper.js (originally a plain JS class).
 * Only the methods actively used by the Vue 3 components are included here.
 * Methods that depend on jQuery, $http, or other legacy globals are omitted
 * and marked with a TODO if they are still needed.
 *
 * Original location: src/components/ServiceHttpRequestHelper.js
 */

// ── Types ─────────────────────────────────────────────────────────────────────

export interface ExtendObjectSettings {
  /** When true, existing values on baseObject are not overwritten. */
  keepBase?: boolean
  /** When true, properties with empty/falsy values are also copied. */
  withEmpty?: boolean
  /** Optional custom callback invoked for each property instead of direct assignment. */
  extendPropertyCallback?: (opts: {
    baseObject: Record<string, unknown>
    baseProperty: unknown
    extendProperty: { key: string; value: unknown }
  }) => void
}

export interface TraverseEntry {
  key: string
  value: unknown
}

export interface CheckEqualsTrueSettings {
  value?: unknown
}

export interface GetDefLabelFieldMetaSettings {
  fieldMeta: {
    labelValue?: string
    fieldLabel?: string
    labelKey?: string
    fieldName?: string
  }
  labelObject?: Record<string, unknown>
}

// ── Path utilities ────────────────────────────────────────────────────────────

/**
 * Splits a dot-separated path string into an array of key segments.
 * E.g. `"a.b.c"` → `["a", "b", "c"]`
 */
export function parseToPathElements(path: string): string[] {
  return path.split('.')
}

/**
 * Returns the parent path of a dot-separated path string.
 * E.g. `"a.b.c"` → `"a.b"`. Returns `null` for single-segment paths.
 */
export function getParentPath(path: string): string | null {
  if (!path) return null
  const elements = parseToPathElements(path)
  if (elements.length <= 1) return null
  return elements.slice(0, elements.length - 1).join('.')
}

/**
 * Returns the last segment of a dot-separated path string.
 * E.g. `"a.b.c"` → `"c"`.
 */
export function getLastSubPath(path: string): string | null {
  if (!path) return null
  const elements = parseToPathElements(path)
  if (elements.length < 1) return null
  return elements[elements.length - 1]
}

/**
 * Walks a nested object following a dot-separated path and returns the value
 * found at that path. Supports `-`-separated multi-path (concatenates results).
 * Skips `"label"` segments (legacy convention). Returns `null` if not found.
 *
 * @param obj   - The root object to traverse.
 * @param path  - Dot-separated key path, e.g. `"purchaseContract.id"`.
 */
export function fetchObjValueByPath(obj: unknown, path: string): unknown {
  if (!path) return null

  // Multi-path: dash-separated list of dot-paths — concatenate results
  if (path.split('-').length > 1) {
    return fetchObjValueByPathList(obj, path.split('-'))
  }

  const pathElements = parseToPathElements(path)
  if (!pathElements || pathElements.length === 0) return null

  let subObj: unknown = obj
  for (let i = 0; i < pathElements.length; i++) {
    const key = pathElements[i]
    if (key === 'label') continue  // legacy: skip 'label' segments
    if (subObj == null) continue

    const record = subObj as Record<string, unknown>
    if (record[key] !== undefined && (typeof record[key] === 'string' || typeof record[key] === 'number')) {
      return record[key]
    }
    subObj = record[key]
    if (typeof subObj === 'string' || typeof subObj === 'number') return subObj
    if (subObj === 0) return 0
  }
  return subObj
}

/**
 * Fetches values for each path in a list and concatenates them with `-`.
 *
 * @param obj      - The root object to traverse.
 * @param pathList - Array of dot-separated path strings.
 */
export function fetchObjValueByPathList(obj: unknown, pathList: string[]): string {
  if (!pathList || pathList.length === 0) return ''
  return pathList
    .map(path => fetchObjValueByPath(obj, path) ?? '')
    .join('-')
}

// ── Object utilities ──────────────────────────────────────────────────────────

/**
 * Shallow-clones an object using `Object.assign`.
 * Returns `undefined` if the input is falsy.
 */
export function cloneObj<T extends object>(targetObj: T | null | undefined): T | undefined {
  if (!targetObj) return undefined
  return Object.assign({}, targetObj) as T
}

/**
 * Iterates over every own property of `obj`, calling `fnEach` with
 * `{ key, value }` for each entry. Break out early by returning
 * `{ break: true }` from the callback.
 */
export function traverseObjProperties(
  obj: Record<string, unknown>,
  fnEach: (entry: TraverseEntry) => { break?: boolean } | void
): void {
  if (!obj) return
  const keys = Object.keys(obj)
  for (let i = 0; i < keys.length; i++) {
    const result = fnEach({ key: keys[i], value: obj[keys[i]] })
    if (result && result.break === true) break
  }
}

/**
 * Copies properties from `extendObj` onto `baseObject`.
 * By default, only truthy values are copied and existing values are overwritten.
 * Behaviour can be customised via `oSettings`.
 *
 * @param baseObject  - Target object (mutated in place and returned).
 * @param extendObj   - Source object whose properties are applied.
 * @param oSettings   - Optional flags: `keepBase`, `withEmpty`, `extendPropertyCallback`.
 * @returns The mutated `baseObject`, or `undefined` if both inputs are falsy.
 */
export function extendObject(
  baseObject: Record<string, unknown> | null | undefined,
  extendObj: Record<string, unknown> | null | undefined,
  oSettings?: ExtendObjectSettings
): Record<string, unknown> | undefined {
  if (!baseObject && extendObj) baseObject = {}
  if (baseObject && !extendObj) return baseObject
  if (!baseObject || !extendObj) return undefined

  const keepBase = oSettings?.keepBase ?? false
  const withEmpty = oSettings?.withEmpty ?? false

  traverseObjProperties(extendObj, (entry) => {
    if (entry.value || withEmpty) {
      const baseValue = baseObject![entry.key]
      if (!baseValue || !keepBase) {
        if (oSettings?.extendPropertyCallback) {
          oSettings.extendPropertyCallback({
            baseObject: baseObject!,
            baseProperty: baseValue,
            extendProperty: entry,
          })
        } else {
          baseObject![entry.key] = entry.value
        }
      }
    }
  })
  return baseObject
}

/**
 * Extends `baseObject` with all properties from `extendObj`, including empty ones.
 * Thin wrapper around `Object.assign`.
 */
export function assignExtendObject(
  baseObject: Record<string, unknown>,
  extendObj: Record<string, unknown>
): Record<string, unknown> {
  if (baseObject && extendObj) return Object.assign(baseObject, extendObj)
  return baseObject
}

// ── Column size utilities ─────────────────────────────────────────────────────

/**
 * Parses the numeric size out of a Bootstrap column class.
 * E.g. `"col-md-8"` → `8`.
 */
export function parseColSize(colClass: string): number {
  const parts = colClass.split('-')
  return Number(parts[parts.length - 1])
}

/**
 * Replaces the numeric size in a Bootstrap column class.
 * E.g. `updateColSize("col-md-8", 4)` → `"col-md-4"`.
 */
export function updateColSize(colClass: string, colSize: number): string {
  const parts = colClass.split('-')
  parts[parts.length - 1] = String(colSize)
  return parts.join('-')
}

/**
 * Returns how many equal-width columns fit in a 12-column Bootstrap row.
 * E.g. `"col-md-4"` → `3`.
 */
export function calculateRowSize(colClass: string): number {
  return 12 / parseColSize(colClass)
}

// ── DOM utilities ─────────────────────────────────────────────────────────────

/**
 * Ensures a DOM selector string is prefixed with `#` (id) or `.` (class).
 * If neither prefix is present, prepends `#`.
 * Returns `undefined` if input is falsy.
 */
export function getDomElement(element: string | undefined): string | undefined {
  if (!element) return undefined
  const head = element[0]
  if (head === '#' || head === '.') return element
  return `#${element}`
}

// ── Boolean / value checks ────────────────────────────────────────────────────

/**
 * Returns `true` if `oSettings.value` (or `oSettings` itself) equals `true`
 * or the string `"true"`. Mirrors the legacy loose-typed behaviour.
 */
export function checkEqualsTrue(oSettings: CheckEqualsTrueSettings | unknown): boolean {
  if (!oSettings) return false
  const value = (oSettings as CheckEqualsTrueSettings).value ?? oSettings
  return value === true || value === 'true'
}

/**
 * Returns `true` if `oSettings.value` (or `oSettings` itself) equals `false`,
 * the string `"false"`, or is falsy. Mirrors the legacy loose-typed behaviour.
 */
export function checkEqualsFalse(oSettings: CheckEqualsTrueSettings | unknown): boolean {
  if (!oSettings) return true
  const value = (oSettings as CheckEqualsTrueSettings).value ?? oSettings
  if (!value) return true
  return value === false || value === 'false'
}

/**
 * Returns `true` only when value is strictly `false` or the string `"false"`.
 * Unlike `checkEqualsFalse`, does NOT treat falsy values as false.
 */
export function checkEqualsStrictFalse(oSettings: CheckEqualsTrueSettings | unknown): boolean {
  if (!oSettings) return false
  const value = (oSettings as CheckEqualsTrueSettings).value ?? oSettings
  if (!value) return false
  return value === false || value === 'false'
}

/**
 * Returns `true` if `value` is empty: falsy, zero (for numbers), or an
 * empty array.
 */
export function checkEmptyValue(value: unknown): boolean {
  if (!value) return true
  if (typeof value === 'number') return value === 0
  if (Array.isArray(value)) return value.length === 0
  return false
}

/**
 * Returns `true` if `rawValue` is falsy or equals the legacy empty-string
 * sentinel `"-"` (DocumentConstants.StandardProperty.EmptyString).
 */
export function checkEmptyString(rawValue: string | null | undefined): boolean {
  if (!rawValue || rawValue === '-') return true
  return false
}

// ── Label / field meta ────────────────────────────────────────────────────────

/**
 * Resolves the display label for a field and writes it to `fieldMeta.fieldLabel`.
 * Resolution priority:
 *   1. `fieldMeta.labelValue` (direct override)
 *   2. `labelObject[fieldMeta.labelKey]` (explicit key path)
 *   3. `labelObject[fieldMeta.fieldName]` (field name path)
 *   4. `labelObject[lastSegment(fieldMeta.fieldName)]` (last segment fallback)
 *   5. `fieldMeta.fieldName` itself (no label object)
 */
export function getDefLabelFieldMeta(oSettings: GetDefLabelFieldMetaSettings): void {
  const { fieldMeta, labelObject } = oSettings
  if (fieldMeta.labelValue) {
    fieldMeta.fieldLabel = fieldMeta.labelValue
    return
  }
  if (labelObject) {
    if (fieldMeta.labelKey) {
      fieldMeta.fieldLabel = fetchObjValueByPath(labelObject, fieldMeta.labelKey) as string
    } else {
      fieldMeta.fieldLabel = fetchObjValueByPath(labelObject, fieldMeta.fieldName ?? '') as string
      if (!fieldMeta.fieldLabel) {
        const lastPath = getLastSubPath(fieldMeta.fieldName ?? '')
        if (lastPath) {
          fieldMeta.fieldLabel = fetchObjValueByPath(labelObject, lastPath) as string
        }
      }
    }
  } else {
    fieldMeta.fieldLabel = fieldMeta.fieldName
  }
}

// ── Namespace export (drop-in replacement for legacy global) ──────────────────

/**
 * Namespace object matching the legacy `ServiceUtilityHelper.xxx()` call style.
 * Import this when you need to pass `ServiceUtilityHelper` as a whole to a
 * function that expects the legacy shape.
 *
 * Prefer importing the named functions directly where possible.
 */
export const ServiceUtilityHelper = {
  parseToPathElements,
  getParentPath,
  getLastSubPath,
  fetchObjValueByPath,
  fetchObjValueByPathList,
  cloneObj,
  traverseObjProperties,
  extendObject,
  assignExtendObject,
  parseColSize,
  updateColSize,
  calculateRowSize,
  getDomElement,
  checkEqualsTrue,
  checkEqualsFalse,
  checkEqualsStrictFalse,
  checkEmptyValue,
  checkEmptyString,
  getDefLabelFieldMeta,
} as const
