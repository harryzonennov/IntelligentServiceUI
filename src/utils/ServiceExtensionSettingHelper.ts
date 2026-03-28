/**
 * ServiceExtensionSettingHelper
 *
 * Ported from the legacy ServiceHttpRequestHelper.js (originally a prototype-based class).
 * Provides methods for loading service extension-field settings and resolving
 * custom i18n labels from them.
 *
 * Original location: src/components/ServiceHttpRequestHelper.js (lines 967–1048)
 */

// ── Types ─────────────────────────────────────────────────────────────────────

/** A single i18n label entry inside an extension field setting. */
export interface ServiceExtendFieldI18nSettingUIModel {
  lanKey: string
  labelValue?: string
  fieldName?: string
  [key: string]: unknown
}

/** A single extension field setting union as returned from the back-end. */
export interface ServiceExtendFieldSettingUnion {
  serviceExtendFieldSettingUIModel: {
    fieldName: string
    customI18nFlag?: boolean
    [key: string]: unknown
  }
  serviceExtendFieldI18nSettingUIModelList?: ServiceExtendFieldI18nSettingUIModel[]
  [key: string]: unknown
}

/** The top-level content model returned by the extension-setting API. */
export interface ServiceExtensionSettingModel {
  serviceExtendFieldSettingUIModelList?: ServiceExtendFieldSettingUnion[]
  [key: string]: unknown
}

/** Map used to cache fetched extension models by their resource ID. */
export type ExtensionMap = Record<string, ServiceExtensionSettingModel>

export interface GetExtensionByIdContext {
  extensionMap: ExtensionMap
}

// ── Internals ─────────────────────────────────────────────────────────────────

/** Base URL for loading a single extension setting by ID. */
const LOAD_MODEL_BY_ID_URL = '../serviceExtensionSetting/loadModuleByIdService.html'

// ── Extension fetching ────────────────────────────────────────────────────────

/**
 * Returns the extension setting for the given `id`, using the provided cache
 * object to avoid redundant network requests.  If a cached value exists it is
 * returned immediately; otherwise the back-end is queried and the result is
 * stored in `ctx.extensionMap`.
 *
 * @param id            - The resource/extension identifier.
 * @param $http         - HTTP service — stub until migrated to fetch/axios.
 * @param ctx           - Mutable context object whose `extensionMap` is used as
 *   the cache store.
 * @returns A promise that resolves to the extension model, or `undefined` when
 *   the back-end returns no content.
 */
export function getExtensionById(
  id: string,
  $http: unknown,
  ctx: GetExtensionByIdContext
): Promise<ServiceExtensionSettingModel | undefined> {
  // TODO: replace with fetch/axios when ported
  return new Promise<ServiceExtensionSettingModel | undefined>((resolve) => {
    const cached = ctx.extensionMap[id]
    if (cached) {
      resolve(cached)
      return
    }
    const url = LOAD_MODEL_BY_ID_URL + '?id=' + id
    ;($http as any).get(url).then((response: { data: string }) => {
      const oData = JSON.parse(response.data) as { content?: ServiceExtensionSettingModel }
      if (oData.content) {
        ctx.extensionMap[id] = oData.content
        resolve(oData.content)
      } else {
        resolve(undefined)
      }
    })
  })
}

// ── Field list utilities ──────────────────────────────────────────────────────

/**
 * Filters `serviceExtendFieldSettingList` to the entries marked as custom-i18n
 * (`customI18nFlag === true`) and resolves the i18n label for each one using
 * the given language key.
 *
 * @param serviceExtendFieldSettingList - The raw list from the extension model.
 * @param lan                           - The current language key
 *   (e.g. `"zh_CN"`).
 * @returns An array of i18n label unions with an added `fieldName` property,
 *   or `undefined` when no matching entries are found.
 */
export function getCustomFieldList(
  serviceExtendFieldSettingList: ServiceExtendFieldSettingUnion[] | undefined,
  lan: string
): (ServiceExtendFieldI18nSettingUIModel & { fieldName: string })[] | undefined {
  if (!serviceExtendFieldSettingList || serviceExtendFieldSettingList.length === 0) {
    return undefined
  }

  // TODO: replace with fetch/axios when ported — legacy used ServiceCollectionsHelper.filterToArray
  const customFieldList = serviceExtendFieldSettingList.filter(
    (item) => item.serviceExtendFieldSettingUIModel?.customI18nFlag === true
  )

  if (!customFieldList || customFieldList.length === 0) {
    return undefined
  }

  const resultList: (ServiceExtendFieldI18nSettingUIModel & { fieldName: string })[] = []

  for (let i = 0, len = customFieldList.length; i < len; i++) {
    const item = customFieldList[i]
    const i18nList = item.serviceExtendFieldI18nSettingUIModelList ?? []

    // TODO: replace with fetch/axios when ported — legacy used ServiceCollectionsHelper.filterArray
    const labelUnion = i18nList.find((entry) => entry.lanKey === lan)

    if (labelUnion) {
      const enriched = {
        ...labelUnion,
        fieldName: item.serviceExtendFieldSettingUIModel['fieldName'],
      }
      resultList.push(enriched)
    }
  }

  return resultList
}

/**
 * Identical logic to `getCustomFieldList`; provided as a separate named export
 * to match the legacy API surface (`getFieldSettingList`).
 *
 * @param serviceExtendFieldSettingList - The raw list from the extension model.
 * @param lan                           - The current language key.
 * @returns An array of i18n label unions with an added `fieldName` property,
 *   or `undefined` when no matching entries are found.
 */
export function getFieldSettingList(
  serviceExtendFieldSettingList: ServiceExtendFieldSettingUnion[] | undefined,
  lan: string
): (ServiceExtendFieldI18nSettingUIModel & { fieldName: string })[] | undefined {
  return getCustomFieldList(serviceExtendFieldSettingList, lan)
}

// ── i18n mutation helper ──────────────────────────────────────────────────────

/**
 * Looks up the extension setting for `resourceId` and, for each custom-i18n
 * field found, overwrites the matching key in `labelObject` with the custom
 * label value.
 *
 * @param $http        - HTTP service — stub until migrated to fetch/axios.
 * @param resourceId   - The extension resource identifier to look up.
 * @param labelObject  - The label map to mutate in place.
 * @param ctx          - Cache context; pass a shared `{ extensionMap: {} }`
 *   instance to reuse results across calls.
 */
export function setCustomI18n(
  $http: unknown,
  resourceId: string,
  labelObject: Record<string, unknown>,
  ctx: GetExtensionByIdContext
): void {
  const resultPromise = getExtensionById(resourceId, $http, ctx)
  resultPromise.then((result) => {
    if (!result) return

    // TODO: getLan() is a legacy global — replace with i18n composable when ported
    const lan: string = (globalThis as any).getLan?.() ?? ''

    const fieldList = getCustomFieldList(result.serviceExtendFieldSettingUIModelList, lan)
    if (fieldList && fieldList.length > 0) {
      for (let i = 0, len = fieldList.length; i < len; i++) {
        const field = fieldList[i]
        if (labelObject[field.fieldName] !== undefined) {
          labelObject[field.fieldName] = field.labelValue
        }
      }
    }
  })
}

// ── Namespace export (drop-in replacement for legacy global) ──────────────────

/**
 * Namespace object matching the legacy `ServiceExtensionSettingHelper.xxx()` call style.
 * Import this when you need to pass `ServiceExtensionSettingHelper` as a whole to a
 * function that expects the legacy shape.
 *
 * Prefer importing the named functions directly where possible.
 */
export const ServiceExtensionSettingHelper = {
  getExtensionById,
  getCustomFieldList,
  getFieldSettingList,
  setCustomI18n,
} as const
