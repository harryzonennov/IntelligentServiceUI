/**
 * ServiceCollectionsHelper
 *
 * Ported from the legacy ServiceCollectionsHelper.js (originally a plain JS class).
 * Pure array/list utility — no jQuery or $http dependencies.
 *
 * Original location: src/components/ServiceCollectionsHelper.js
 */

import { fetchObjValueByPath, cloneObj } from '@/utils/ServiceUtilityHelper'
import { DocumentConstants } from '@/utils/DocumentConstants'

// ── Types ─────────────────────────────────────────────────────────────────────

export interface FilterToArrayByKeyListSettings {
  keyList: KeyUnit[]
  rawList: unknown[] | null | undefined
  subPath?: string
  fastSkip?: boolean
  assembleSub?: boolean
}

export interface KeyUnit {
  keyValue: unknown
  keyName?: string
  logicOperator?: string
}

export interface FilterToArrayWrapperSettings {
  key: unknown
  keyName?: string
  rawList: unknown[] | null | undefined
  subPath?: string
  assembleSub?: boolean
}

export interface MergeListSettings {
  keyName: string
  overwrite?: boolean
  subPath?: string
  mergeFunction?: (base: unknown, added: unknown) => unknown
}

export interface CompareListSettings {
  oldList: unknown[] | null | undefined
  newList: unknown[] | null | undefined
  keyName?: string
}

export interface CompareListResult {
  addedList: unknown[]
  removedList: unknown[]
  updatedList: unknown[]
}

export interface SortArrayByPropertySettings {
  fieldName: string
  rawList: Record<string, unknown>[]
}

export interface MergeAndSortArraySettings {
  indexFieldName?: string
}

export interface FilterWithIndexResult {
  index: number
  model: unknown
}

// ── Field constants ────────────────────────────────────────────────────────────

export const field = {
  UUID: 'uuid',
  REFUUID: 'refUUID',
} as const

// ── Null / empty checks ────────────────────────────────────────────────────────

/**
 * Returns `true` if `rawList` is null/undefined or has zero elements.
 * @param rawList - The list to check.
 */
export function checkNullList(rawList: unknown[] | null | undefined): boolean {
  if (rawList && rawList.length > 0) {
    return false
  }
  return true
}

/**
 * Returns `true` if `instance` is an Array (including empty arrays).
 * @param instance - The value to check.
 */
export function checkArrayFlag(instance: unknown): instance is unknown[] {
  if (!instance) return false
  return typeof instance === 'object' && instance instanceof Array
}

// ── Traversal ─────────────────────────────────────────────────────────────────

/**
 * Iterates `rawList` with `fnCallback`. No-op if list is null/empty.
 * @param rawList    - The list to traverse.
 * @param fnCallback - Called for each element.
 */
export function traverseList<T>(
  rawList: T[] | null | undefined,
  fnCallback: (item: T) => void,
): void {
  if (checkNullList(rawList as unknown[])) return
  rawList!.forEach(fnCallback)
}

/**
 * Iterates `rawList`, stopping early when `fnCallback` returns `false`.
 * @param rawList    - The list to traverse.
 * @param fnCallback - Called for each element; return `false` to break.
 */
export function traverseListInterrupt<T>(
  rawList: T[] | null | undefined,
  fnCallback: (item: T, index: number) => boolean | void,
): void {
  if (checkNullList(rawList as unknown[])) return
  const len = rawList!.length
  for (let i = 0; i < len; i++) {
    const result = fnCallback(rawList![i], i)
    if (result === false) break
  }
}

// ── Internal helpers ──────────────────────────────────────────────────────────

/**
 * Returns `rawList[index]` or `rawList[index][subPath]` if subPath is given.
 */
function retrieveTempModel(
  rawList: unknown[],
  index: number,
  subPath?: string,
): unknown {
  if (checkNullList(rawList)) return null
  if (subPath) {
    return (rawList[index] as Record<string, unknown>)[subPath]
  }
  return rawList[index]
}

/**
 * Returns `model[keyName]` or `undefined` if model is falsy.
 */
function fetchModelValue(keyName: string, model: unknown): unknown {
  if (!model) return undefined
  return (model as Record<string, unknown>)[keyName]
}

// ── Filter utilities ──────────────────────────────────────────────────────────

/**
 * Filters `rawList` by a list of key/value criteria and returns matching items.
 * Supports `fastSkip` (return after first match) and `assembleSub` (return
 * the sub-path object rather than the root element).
 *
 * @param oSettings - Configuration object.
 */
export function filterToArrayByKeyList(
  oSettings: FilterToArrayByKeyListSettings,
): unknown[] | null {
  const { keyList, rawList, subPath, fastSkip, assembleSub } = oSettings
  if (checkNullList(rawList as unknown[])) return null
  if (checkNullList(keyList)) return null

  const resultList: unknown[] = []
  const len = rawList!.length
  for (let i = 0; i < len; i++) {
    const tempSubModel = retrieveTempModel(rawList as unknown[], i, subPath)
    const tempModel = retrieveTempModel(rawList as unknown[], i)
    let checkResult = true

    traverseListInterrupt(keyList, (keyUnit) => {
      let tempValue: unknown
      if (keyUnit.keyName) {
        tempValue = fetchModelValue(keyUnit.keyName, tempSubModel)
      } else {
        tempValue = tempSubModel
      }

      if (
        keyUnit.logicOperator &&
        keyUnit.logicOperator === DocumentConstants.StandardProperty.StandardLogicOperator.OR
      ) {
        // OR logic: any match passes
        if (tempValue == keyUnit.keyValue) {
          checkResult = true
          return false // break
        } else {
          checkResult = false
        }
      } else {
        // AND logic (default): all must match
        if (tempValue != keyUnit.keyValue) {
          checkResult = false
          return false // break
        }
      }
    })

    if (checkResult === true) {
      resultList.push(assembleSub === true ? tempSubModel : tempModel)
      if (fastSkip === true) return resultList
    }
  }
  return resultList
}

/**
 * Returns the first element from `rawList` matching all key/value criteria.
 * Returns `undefined` if not found.
 *
 * @param keyList - Array of `{ keyValue, keyName }` pairs.
 * @param rawList - List to search.
 * @param subPath - Optional sub-property path on each element.
 */
export function filterArrayByKeyList(
  keyList: KeyUnit[],
  rawList: unknown[] | null | undefined,
  subPath?: string,
): unknown {
  const resultList = filterToArrayByKeyList({ keyList, rawList, subPath, fastSkip: true })
  if (checkNullList(resultList as unknown[])) return undefined
  return resultList![0]
}

/**
 * Returns the first element from `rawList` whose `keyName` property equals `key`.
 * Returns `undefined` if not found.
 *
 * @param key     - Value to match.
 * @param keyName - Property name to compare (or `undefined` for primitive arrays).
 * @param rawList - List to search.
 * @param subPath - Optional sub-property path on each element.
 */
export function filterArray(
  key: unknown,
  keyName: string | undefined,
  rawList: unknown[] | null | undefined,
  subPath?: string,
): unknown {
  return filterArrayByKeyList([{ keyValue: key, keyName }], rawList, subPath)
}

/**
 * Returns all elements from `rawList` whose `keyName` property equals `key`.
 *
 * @param key     - Value to match.
 * @param keyName - Property name to compare.
 * @param rawList - List to search.
 * @param subPath - Optional sub-property path on each element.
 */
export function filterToArray(
  key: unknown,
  keyName: string | undefined,
  rawList: unknown[] | null | undefined,
  subPath?: string,
): unknown[] | null {
  return filterToArrayByKeyList({
    keyList: [{ keyValue: key, keyName }],
    rawList,
    subPath,
  })
}

/**
 * Wrapper for `filterToArrayByKeyList` using an options object.
 */
export function filterToArrayWrapper(oSettings: FilterToArrayWrapperSettings): unknown[] | null {
  return filterToArrayByKeyList({
    keyList: [{ keyValue: oSettings.key, keyName: oSettings.keyName }],
    rawList: oSettings.rawList,
    subPath: oSettings.subPath,
    assembleSub: oSettings.assembleSub,
  })
}

/**
 * Returns the index of the first element in `rawList` whose `keyName` property
 * equals `key`. Returns `-1` if not found.
 *
 * @param key     - Value to match.
 * @param keyName - Property name to compare (or `undefined` for primitive arrays).
 * @param rawList - List to search.
 * @param subPath - Optional sub-property path on each element.
 */
export function filterArrayIndex(
  key: unknown,
  keyName: string | undefined,
  rawList: unknown[] | null | undefined,
  subPath?: string,
): number {
  if (checkNullList(rawList as unknown[])) return -1
  if (!key) return -1

  const len = rawList!.length
  for (let i = 0; i < len; i++) {
    let tempModel: unknown
    if (subPath) {
      tempModel = (rawList![i] as Record<string, unknown>)[subPath]
    } else {
      tempModel = rawList![i]
    }
    const tempValue = keyName
      ? (tempModel as Record<string, unknown>)[keyName]
      : tempModel
    if (key === tempValue) return i
  }
  return -1
}

/**
 * Returns the first element from `rawList` matching a primitive (scalar) value.
 * Delegates to `filterToPrimArray`.
 */
export function filterPrimArray(key: unknown, rawArray: unknown[]): unknown {
  const result = filterToPrimArray(key, rawArray, true)
  if (result && result.length > 0) return result[0]
  return undefined
}

/**
 * Filters a flat (primitive) array for elements equal to `key`.
 * If `fastSkip` is true, returns after the first match.
 *
 * @param key       - Value to match (loose equality).
 * @param rawArray  - Source array.
 * @param fastSkip  - Stop after first match.
 */
export function filterToPrimArray(
  key: unknown,
  rawArray: unknown[] | null | undefined,
  fastSkip?: boolean,
): unknown[] | undefined {
  if (checkNullList(rawArray as unknown[])) return undefined
  if (!key) return undefined

  const result: unknown[] = []
  for (let i = 0; i < rawArray!.length; i++) {
    // eslint-disable-next-line eqeqeq
    if (rawArray![i] == key) {
      result.push(rawArray![i])
      if (fastSkip === true) return result
    }
  }
  return result
}

// ── Filter with predicate ─────────────────────────────────────────────────────

/**
 * Returns the first element of `rawList` for which `fnCallback` returns `true`,
 * together with its index. Returns `undefined` if none found.
 *
 * @param rawList    - List to search.
 * @param fnCallback - Predicate function.
 */
export function filterWithIndex(
  rawList: unknown[] | null | undefined,
  fnCallback: (item: unknown) => boolean,
): FilterWithIndexResult | undefined {
  if (checkNullList(rawList as unknown[])) return undefined
  const len = rawList!.length
  for (let i = 0; i < len; i++) {
    if (fnCallback(rawList![i]) === true) {
      return { index: i, model: rawList![i] }
    }
  }
  return undefined
}

/**
 * Returns all elements of `rawList` for which `fnCallback` returns `true`,
 * together with their indices.
 *
 * @param rawList    - List to search.
 * @param fnCallback - Predicate function.
 */
export function filterListWithIndex(
  rawList: unknown[] | null | undefined,
  fnCallback: (item: unknown) => boolean,
): FilterWithIndexResult[] | null {
  if (checkNullList(rawList as unknown[])) return null
  const result: FilterWithIndexResult[] = []
  const len = rawList!.length
  for (let i = 0; i < len; i++) {
    if (fnCallback(rawList![i]) === true) {
      result.push({ index: i, model: rawList![i] })
    }
  }
  return result
}

/**
 * Returns all elements of `rawList` for which `fnCallback` returns `true`.
 *
 * @param rawList    - List to filter.
 * @param fnCallback - Predicate function.
 */
export function filterList(
  rawList: unknown[] | null | undefined,
  fnCallback: (item: unknown) => boolean,
): unknown[] | null {
  if (checkNullList(rawList as unknown[])) return null
  const result: unknown[] = []
  const len = rawList!.length
  for (let i = 0; i < len; i++) {
    if (fnCallback(rawList![i]) === true) {
      result.push(rawList![i])
    }
  }
  return result
}

// ── Merge / sort utilities ────────────────────────────────────────────────────

/**
 * Merges `addedList` into `baseList`, keyed by `oSettings.keyName`.
 * Existing entries can be overwritten or custom-merged via `oSettings.mergeFunction`.
 * Mutates `baseList` in place.
 *
 * @param baseList   - Target list (mutated).
 * @param addedList  - Items to merge in.
 * @param oSettings  - `keyName`, `overwrite`, `subPath`, `mergeFunction`.
 */
export function mergeList(
  baseList: unknown[] | null | undefined,
  addedList: unknown[] | null | undefined,
  oSettings: MergeListSettings,
): unknown[] | undefined {
  if (checkNullList(baseList as unknown[])) return addedList as unknown[]
  if (checkNullList(addedList as unknown[])) return baseList as unknown[]

  const { keyName, overwrite, subPath, mergeFunction } = oSettings
  const len = addedList!.length
  for (let i = 0; i < len; i++) {
    const addModel = subPath
      ? (addedList![i] as Record<string, unknown>)[subPath]
      : addedList![i]
    const key = (addModel as Record<string, unknown>)[keyName]
    const index = filterArrayIndex(key, keyName, baseList, subPath)

    if (index === -1) {
      baseList!.push(addedList![i])
    } else {
      if (overwrite === true) {
        ;(baseList as unknown[]).splice(index, 1, addedList![i])
      }
      if (mergeFunction) {
        const merged = mergeFunction((baseList as unknown[])[index], addedList![i])
        ;(baseList as unknown[]).splice(index, 1, merged)
      }
    }
  }
  return baseList as unknown[]
}

/**
 * Merges two arrays, deduplicating by reference equality (for objects) or
 * by value (for primitives). Does NOT deduplicate by key — use `mergeList` for that.
 * Mutates `baseArray` in place.
 *
 * @param baseArray      - Target array (mutated).
 * @param toAdjustArray  - Items to merge in.
 */
export function mergeArray(
  baseArray: unknown[] | null | undefined,
  toAdjustArray: unknown[] | null | undefined,
): unknown[] | undefined {
  if (checkNullList(baseArray as unknown[])) return toAdjustArray as unknown[]
  if (checkNullList(toAdjustArray as unknown[])) return baseArray as unknown[]

  traverseList(toAdjustArray, (toAdjust) => {
    const duplicate = filterArray(toAdjust, undefined, baseArray)
    if (!duplicate) {
      ;(baseArray as unknown[]).push(toAdjust)
    }
  })
  return baseArray as unknown[]
}

/**
 * Merges `toAdjustList` into `baseList` and adjusts index values of incoming
 * items to avoid collisions with existing items.
 *
 * @param baseList      - Items whose indices take priority.
 * @param toAdjustList  - Items whose indices are adjusted to avoid collisions.
 * @param oSettings     - `indexFieldName` (defaults to `"index"`).
 */
export function mergeAndSortArray(
  baseList: unknown[] | null | undefined,
  toAdjustList: unknown[] | null | undefined,
  oSettings?: MergeAndSortArraySettings,
): unknown[] | undefined {
  if (checkNullList(baseList as unknown[])) return toAdjustList as unknown[]
  if (checkNullList(toAdjustList as unknown[])) return baseList as unknown[]

  const haveAdjustList: unknown[] = []

  const getIndexFieldName = (): string =>
    oSettings?.indexFieldName ?? 'index'

  const retrieveIndex = (item: unknown): unknown => {
    const fieldName = getIndexFieldName()
    return (item as Record<string, unknown>)[fieldName]
  }

  const calculateIndexValue = (toIndex: number, list: unknown[]): number => {
    const fieldName = getIndexFieldName()
    const duplicate = filterArray(toIndex, fieldName, list)
    if (duplicate) return calculateIndexValue(toIndex + 1, list)
    return toIndex
  }

  traverseList(toAdjustList, (toAdjust) => {
    const fieldName = getIndexFieldName()
    let index = retrieveIndex(toAdjust) as number
    index = calculateIndexValue(index, baseList as unknown[])
    index = calculateIndexValue(index, haveAdjustList)
    ;(toAdjust as Record<string, unknown>)[fieldName] = index
    haveAdjustList.push(toAdjust)
  })

  return (baseList as unknown[]).concat(toAdjustList)
}

/**
 * Concatenates `baseList` and `toAdjustList` without deduplication.
 *
 * @param baseList      - First list.
 * @param toAdjustList  - Second list.
 */
export function directMergeArray(
  baseList: unknown[] | null | undefined,
  toAdjustList: unknown[] | null | undefined,
): unknown[] | undefined {
  if (checkNullList(baseList as unknown[])) return toAdjustList as unknown[]
  if (checkNullList(toAdjustList as unknown[])) return baseList as unknown[]
  return (baseList as unknown[]).concat(toAdjustList)
}

/**
 * Deep-clones `sourceList` into `targetList` (or a new array if omitted).
 * Sub-arrays are recursively cloned; objects are shallow-cloned via `cloneObj`.
 *
 * @param sourceList - Source array to clone.
 * @param targetList - Optional destination array (mutated).
 */
export function cloneArray(
  sourceList: unknown[] | null | undefined,
  targetList?: unknown[],
): unknown[] | undefined {
  if (checkNullList(sourceList as unknown[])) return undefined

  let resultList: unknown[] = []
  if (!checkNullList(targetList as unknown[])) {
    resultList = targetList!
  }

  traverseList(sourceList, (sourceObj) => {
    if (checkArrayFlag(sourceObj)) {
      resultList = resultList.concat(cloneArray(sourceObj) ?? [])
    } else {
      resultList.push(cloneObj(sourceObj as object))
    }
  })
  return resultList
}

// ── Sort utilities ────────────────────────────────────────────────────────────

/**
 * Sorts `toSortArray` to match the order of items in `baseArray` (primitive equality).
 *
 * @param toSortArray - Array to reorder.
 * @param baseArray   - Reference order.
 */
export function sortArrayByBase(
  toSortArray: unknown[] | null | undefined,
  baseArray: unknown[] | null | undefined,
): unknown[] | undefined {
  if (checkNullList(baseArray as unknown[])) return undefined
  if (checkNullList(toSortArray as unknown[])) return undefined

  const resultList: unknown[] = []
  for (let i = 0; i < baseArray!.length; i++) {
    const found = filterPrimArray(baseArray![i], toSortArray as unknown[])
    if (found !== undefined) resultList.push(found)
  }
  return resultList
}

/**
 * Sorts `rawList` in ascending order by the given `fieldName`.
 * Mutates `rawList` in place.
 *
 * @param oSettings - `fieldName` and `rawList`.
 */
export function sortArrayByProperty(
  oSettings: SortArrayByPropertySettings,
): Record<string, unknown>[] {
  const { fieldName, rawList } = oSettings
  return rawList.sort((a, b) => {
    if (a[fieldName] < b[fieldName]) return -1
    if (a[fieldName] > b[fieldName]) return 1
    return 0
  })
}

// ── UUID helpers ──────────────────────────────────────────────────────────────

/**
 * Removes the element whose `uuid` field matches `uuid` from `rawList`.
 * Mutates `rawList` in place.
 *
 * @param uuid    - UUID value to find and remove.
 * @param rawList - List to modify.
 * @param subPath - Optional sub-property path on each element.
 */
export function removeItemByUUID(
  uuid: string,
  rawList: unknown[] | null | undefined,
  subPath?: string,
): void {
  if (checkNullList(rawList as unknown[])) return
  const index = filterArrayIndex(uuid, field.UUID, rawList, subPath)
  const len = rawList!.length
  if (index >= 0 && index < len) {
    ;(rawList as unknown[]).splice(index, 1)
  }
}

// ── Sub-list utilities ────────────────────────────────────────────────────────

/**
 * Filters from a list and its nested child arrays all items whose `keyName`
 * property equals `key` (recursive).
 *
 * @param rawList - Root list.
 * @param key     - Value to match.
 * @param keyName - Property name to check.
 */
export function filterSubListByKeyReflective(
  rawList: unknown[] | null | undefined,
  key: unknown,
  keyName: string,
): unknown[] | undefined {
  if (!rawList || !checkArrayFlag(rawList) || rawList.length === 0) return undefined

  const resultList: unknown[] = []
  const len = rawList.length
  for (let i = 0; i < len; i++) {
    const item = rawList[i] as Record<string, unknown>
    if (item[keyName] && item[keyName] === key) {
      resultList.push(item)
    }
    if (item[keyName] && checkArrayFlag(item[keyName])) {
      const tempList = filterSubListByKeyReflective(item[keyName] as unknown[], key, keyName)
      if (!checkNullList(tempList as unknown[])) {
        resultList.push(tempList)
      }
    }
  }
  return resultList
}

/**
 * Returns items from `rawSelectionList` that do NOT appear in `selectedList`
 * (matched via `rawKeyName` → `selectedkeyName`).
 *
 * @param rawSelectionList   - Full candidate list.
 * @param selectedList       - Already-selected items.
 * @param rawKeyName         - Key on candidate items.
 * @param selectedkeyName    - Key on selected items to compare against.
 */
export function filterOutListSelection(
  rawSelectionList: unknown[] | null | undefined,
  selectedList: unknown[] | null | undefined,
  rawKeyName: string,
  selectedkeyName: string,
): unknown[] | undefined {
  if (checkNullList(rawSelectionList as unknown[])) return undefined
  if (checkNullList(selectedList as unknown[])) return rawSelectionList as unknown[]

  const result: unknown[] = []
  ;(rawSelectionList as unknown[]).forEach((union) => {
    const key = (union as Record<string, unknown>)[rawKeyName]
    const checkIndex = filterArrayIndex(key, selectedkeyName, selectedList)
    if (checkIndex === -1) {
      result.push(union)
    }
  })
  return result
}

// ── Compare utilities ─────────────────────────────────────────────────────────

/**
 * Compares `oldList` and `newList` keyed by `keyName` and returns three
 * disjoint lists: `addedList`, `removedList`, `updatedList`.
 *
 * @param oSettings - `oldList`, `newList`, `keyName`.
 */
export function compareList(oSettings: CompareListSettings): CompareListResult {
  const { oldList, newList, keyName } = oSettings
  const result: CompareListResult = {
    addedList: [],
    removedList: [],
    updatedList: [],
  }

  if (checkNullList(oldList as unknown[])) {
    result.addedList = (newList ?? []) as unknown[]
    return result
  }
  if (checkNullList(newList as unknown[])) {
    result.removedList = (oldList ?? []) as unknown[]
    return result
  }

  traverseList(oldList, (oldItem) => {
    if (keyName) {
      const keyValue = fetchObjValueByPath(oldItem, keyName)
      const newItem = filterArray(keyValue, keyName, newList)
      if (newItem) {
        result.updatedList.push(newItem)
      } else {
        result.removedList.push(oldItem)
      }
    }
  })

  traverseList(newList, (newItem) => {
    if (keyName) {
      const keyValue = fetchObjValueByPath(newItem, keyName)
      const oldItem = filterArray(keyValue, keyName, oldList)
      if (!oldItem) {
        result.addedList.push(newItem)
      }
    }
  })

  return result
}

// ── Namespace export (drop-in replacement for legacy global) ──────────────────

/**
 * Namespace object matching the legacy `ServiceCollectionsHelper.xxx()` call style.
 * Prefer importing named functions directly where possible.
 */
export const ServiceCollectionsHelper = {
  field,
  checkNullList,
  checkArrayFlag,
  traverseList,
  traverseListInterrupt,
  filterToArrayByKeyList,
  filterArrayByKeyList,
  filterArray,
  filterToArray,
  filterToArrayWrapper,
  filterArrayIndex,
  filterPrimArray,
  filterToPrimArray,
  filterWithIndex,
  filterListWithIndex,
  filterList,
  mergeList,
  mergeArray,
  mergeAndSortArray,
  directMergeArray,
  cloneArray,
  sortArrayByBase,
  sortArrayByProperty,
  removeItemByUUID,
  filterSubListByKeyReflective,
  filterOutListSelection,
  compareList,
} as const
