/**
 * ServiceVueUtility
 *
 * Ported from the legacy ServiceHttpRequestHelper.js.
 * Utility helpers for traversing and operating on Vue component trees
 * (refs, children) as well as miscellaneous function-introspection helpers.
 *
 * NOTE: This module references Vue 2 instance properties ($refs, $children).
 * When the component tree is fully migrated to Vue 3, update the types and
 * internal traversal accordingly.
 *
 * Original location: src/components/ServiceHttpRequestHelper.js (line 5255)
 */

// ── Types ─────────────────────────────────────────────────────────────────────

/**
 * Minimal shape of a Vue 2 component instance as used by these utilities.
 * Replace with the proper Vue 3 `ComponentPublicInstance` type once migrated.
 */
export interface VueInstance {
  $refs: Record<string, VueInstance | VueInstance[] | undefined>
  /** Vue 2 only – array of direct child component instances. */
  $children?: VueInstance[]
  [methodName: string]: unknown
}

export interface CollectSubRefSettings {
  vm: VueInstance
}

export interface CollectChildrenSettings {
  vm: VueInstance
  /** Return `true` to include a child in the result list. */
  callback: (child: VueInstance) => boolean
}

export interface FilterSubRefSettings {
  vm: VueInstance
  fnCallback: (ref: VueInstance) => boolean
}

export interface BatchExecuteSettings {
  vm: VueInstance
  methodName: string
  [extra: string]: unknown
}

// ── Ref / children collection ─────────────────────────────────────────────────

/**
 * Recursively collects all nested `$refs` descendants of `oSettings.vm` into
 * a flat list, depth-first.
 *
 * @param oSettings - `{ vm }` - the root Vue instance to start from.
 * @returns Flat array of all descendant ref instances.
 */
export function collectSubRefRecursive(oSettings: CollectSubRefSettings): VueInstance[] {
  const vm = oSettings.vm
  let resultList: VueInstance[] = []

  for (const key in vm.$refs) {
    const ref = vm.$refs[key]
    if (!ref) continue

    if (Array.isArray(ref)) {
      // TODO: replace with ServiceCollectionsHelper.traverseList when ported
      ;(ref as VueInstance[]).forEach((subRef) => {
        if (subRef) {
          resultList = _collectSingleSubRef({ resultList, vm: subRef })
        }
      })
    } else {
      resultList = _collectSingleSubRef({ resultList, vm: ref as VueInstance })
    }
  }

  return resultList
}

/**
 * Recursively walks `$children` of `oSettings.vm`, collecting every child for
 * which `oSettings.callback` returns `true`, depth-first.
 *
 * @param oSettings - `{ vm, callback }` - root instance and filter predicate.
 * @returns Flat array of matching child instances.
 */
export function collectChildrenRecursive(oSettings: CollectChildrenSettings): VueInstance[] {
  const vm = oSettings.vm
  let resultList: VueInstance[] = []

  const children = vm.$children ?? []
  for (const child of children) {
    if (!child) continue

    if (oSettings.callback(child) === true) {
      resultList.push(child)
    }

    const subResultList = collectChildrenRecursive({
      vm: child,
      callback: oSettings.callback,
    })

    // TODO: replace with ServiceCollectionsHelper.checkNullList when ported
    if (subResultList && subResultList.length > 0) {
      resultList = resultList.concat(subResultList)
    }
  }

  return resultList
}

/**
 * Internal helper: collects all sub-refs of a single ref instance and
 * appends the instance itself to `oSettings.resultList`.
 */
export function _collectSingleSubRef(oSettings: {
  vm: VueInstance
  resultList: VueInstance[]
}): VueInstance[] {
  const { vm } = oSettings
  let resultList = oSettings.resultList

  const subResultList = collectSubRefRecursive({ vm })

  // TODO: replace with ServiceCollectionsHelper helpers when ported
  if (subResultList && subResultList.length > 0) {
    resultList = resultList.concat(subResultList)
  }

  resultList.push(vm)
  return resultList
}

// ── Filtering ─────────────────────────────────────────────────────────────────

/**
 * Collects all nested refs under `oSettings.vm` and returns only those for
 * which `oSettings.fnCallback` returns `true`.
 *
 * @param oSettings - `{ vm, fnCallback }`.
 */
export function filterSubRefListRecursive(oSettings: FilterSubRefSettings): VueInstance[] {
  const vm = oSettings.vm
  const fnCallback = oSettings.fnCallback
  const allSubRefList = collectSubRefRecursive({ vm })
  // TODO: replace with ServiceCollectionsHelper.filterList when ported
  return allSubRefList.filter(fnCallback)
}

/**
 * Alias of `filterSubRefListRecursive` – originally operated on `$children`
 * in legacy code but delegated to `collectSubRefRecursive` in practice.
 *
 * @param oSettings - `{ vm, fnCallback }`.
 */
export function filterChildrenListRecursive(oSettings: FilterSubRefSettings): VueInstance[] {
  const vm = oSettings.vm
  const fnCallback = oSettings.fnCallback
  const allSubRefList = collectSubRefRecursive({ vm })
  // TODO: replace with ServiceCollectionsHelper.filterList when ported
  return allSubRefList.filter(fnCallback)
}

// ── Batch execution ───────────────────────────────────────────────────────────

/**
 * Iterates over all direct `$refs` of `oSettings.vm` and calls the method
 * named `oSettings.methodName` on each ref that exposes it, collecting return
 * values into a flat result list.
 *
 * Array-valued refs are iterated individually.
 *
 * @param oSettings - Settings object including `vm`, `methodName`, and any
 *   additional data forwarded to each method call.
 * @returns Array of return values from all called methods.
 */
export function batchExecuteSubRefMethod(oSettings: BatchExecuteSettings): unknown[] {
  const vm = oSettings.vm
  const methodName = oSettings.methodName
  let resultList: unknown[] = []

  for (const key in vm.$refs) {
    const ref = vm.$refs[key]
    if (!ref) continue

    if (Array.isArray(ref)) {
      // TODO: replace with ServiceCollectionsHelper helpers when ported
      ;(ref as VueInstance[]).forEach((subRef) => {
        if (subRef && typeof subRef[methodName] === 'function') {
          const result = (subRef[methodName] as (s: unknown) => unknown)(oSettings)
          // TODO: replace AsyncPage.mergeExecuteResult when ported
          resultList = _mergeExecuteResult({ result, resultList })
        }
      })
    } else {
      const subRef = ref as VueInstance
      if (subRef && typeof subRef[methodName] === 'function') {
        const result = (subRef[methodName] as (s: unknown) => unknown)(oSettings)
        // TODO: replace AsyncPage.mergeExecuteResult when ported
        resultList = _mergeExecuteResult({ result, resultList })
      }
    }
  }

  return resultList
}

/**
 * Internal helper that mirrors the legacy `AsyncPage.mergeExecuteResult` shape.
 * Appends `result` to `resultList`; if `result` is itself an array, concatenates.
 */
function _mergeExecuteResult(opts: { result: unknown; resultList: unknown[] }): unknown[] {
  if (Array.isArray(opts.result)) {
    return opts.resultList.concat(opts.result)
  }
  if (opts.result !== undefined && opts.result !== null) {
    return [...opts.resultList, opts.result]
  }
  return opts.resultList
}

// ── Function introspection ────────────────────────────────────────────────────

/**
 * Returns the source-code body of `func` as a string (everything between the
 * outermost `{` and `}`).
 *
 * @param func - Any function reference.
 */
export function getFunctionBodyToString(func: (...args: unknown[]) => unknown): string {
  const functionAsString = func.toString()
  return functionAsString.slice(
    functionAsString.indexOf('{') + 1,
    functionAsString.lastIndexOf('}'),
  )
}

// ── Namespace export (drop-in replacement for legacy global) ──────────────────

/**
 * Namespace object matching the legacy `ServiceVueUtility.xxx()` call style.
 * Prefer importing the named functions directly where possible.
 */
export const ServiceVueUtility = {
  collectSubRefRecursive,
  collectChildrenRecursive,
  _collectSingleSubRef,
  filterSubRefListRecursive,
  filterChildrenListRecursive,
  batchExecuteSubRefMethod,
  getFunctionBodyToString,
} as const
