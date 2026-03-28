/**
 * ServiceUIMetaProxy
 *
 * Ported from the legacy ServiceHttpRequestHelper.js.
 * Manages the key-value list inside a `ServiceUIMeta` model object: reading,
 * querying, and appending entries.
 *
 * Original location: src/components/ServiceHttpRequestHelper.js (line 7841)
 */

// ── Types ─────────────────────────────────────────────────────────────────────

export interface KeyValueEntry {
  keyName: string
  keyValue: unknown
}

export interface ServiceUIMeta {
  keyValueList: KeyValueEntry[]
}

// ── Key-value accessors ───────────────────────────────────────────────────────

/**
 * Returns the first `KeyValueEntry` in `serviceUIMeta.keyValueList` whose
 * `keyName` equals `key`, or `undefined` if not found.
 *
 * @param serviceUIMeta - The UI meta object to search.
 * @param key           - The key name to look up.
 */
export function filterKeyStructure(
  serviceUIMeta: ServiceUIMeta | undefined | null,
  key: string | undefined | null,
): KeyValueEntry | undefined {
  if (!serviceUIMeta || !serviceUIMeta.keyValueList || !key) {
    return undefined
  }
  const filterList = serviceUIMeta.keyValueList.filter(
    (tempStructure) => key === tempStructure.keyName,
  )
  if (!filterList) {
    return undefined
  }
  return filterList[0]
}

/**
 * Returns the `keyValue` for the entry matching `key` in
 * `serviceUIMeta.keyValueList`, or `undefined` if not found.
 *
 * @param serviceUIMeta - The UI meta object to search.
 * @param key           - The key name to look up.
 */
export function filterKeyValue(
  serviceUIMeta: ServiceUIMeta | undefined | null,
  key: string | undefined | null,
): unknown {
  const keyStructure = filterKeyStructure(serviceUIMeta, key)
  if (!keyStructure) {
    return undefined
  }
  return keyStructure.keyValue
}

/**
 * Appends a new `{ keyName: key, keyValue }` entry to `serviceUIMeta`.
 * If `serviceUIMeta` is falsy, a new object with an empty `keyValueList` is
 * created first.
 *
 * @param serviceUIMeta - The UI meta object to mutate (or `undefined`/`null`
 *   to start a new one).
 * @param key           - The key name to store.
 * @param keyValue      - The value to associate with the key.
 * @returns The (possibly newly created) `ServiceUIMeta` object.
 *
 * @remarks
 * The original JS pushed directly onto `serviceUIMeta` (treating the object as
 * an array); the port corrects this to push onto `serviceUIMeta.keyValueList`.
 */
export function fillKeyValue(
  serviceUIMeta: ServiceUIMeta | undefined | null,
  key: string,
  keyValue: unknown,
): ServiceUIMeta {
  if (!serviceUIMeta) {
    serviceUIMeta = {
      keyValueList: [],
    }
  }
  serviceUIMeta.keyValueList.push({
    keyName: key,
    keyValue: keyValue,
  })
  return serviceUIMeta
}

// ── Namespace export (drop-in replacement for legacy global) ──────────────────

/**
 * Namespace object matching the legacy `ServiceUIMetaProxy.xxx()` call style.
 * Prefer importing the named functions directly where possible.
 */
export const ServiceUIMetaProxy = {
  filterKeyStructure,
  filterKeyValue,
  fillKeyValue,
} as const
