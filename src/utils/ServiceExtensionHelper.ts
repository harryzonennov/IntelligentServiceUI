/**
 * ServiceExtensionHelper
 *
 * Ported from the legacy ServiceHttpRequestHelper.js (originally a plain JS class).
 * Manages extension-page resources: loading, caching, section filtering, and
 * UI-control list conversion.
 *
 * The original class mixed prototype (instance) methods with static methods.
 * Here every method is exported as a standalone function.  The instance-method
 * group (`getResourceFromCache`, `setResourceToCache`, `loadResourcePromise`,
 * `loadResByPageIdPromise`, `loadSectionFieldsList`,
 * `processExtendFieldsWrapper`) requires a `ServiceExtensionHelperInstance`
 * context object instead of `this`.
 *
 * Original location: src/components/ServiceHttpRequestHelper.js
 */

import { ServiceCollectionsHelper } from '@/utils/ServiceCollectionsHelper'

// ── Types ─────────────────────────────────────────────────────────────────────

/** Cached extension-page resource map, keyed by page/section id. */
export type ExtensionResourceCache = Record<string, ExtendPageResource>

/** Shape returned by the server for a single extension page. */
export interface ExtendPageResource {
  serExtendPageSectionUIModelList?: SerExtendPageSectionServiceUIModel[]
  [key: string]: unknown
}

/** Wrapper model for one page section. */
export interface SerExtendPageSectionServiceUIModel {
  serExtendPageSectionUIModel: { id: string; [key: string]: unknown }
  serExtendUIControlSetUIModelList: SerExtendUIControlSetUIModel[]
}

/** Server-side shape for a single extension UI control. */
export interface SerExtendUIControlSetUIModel {
  fieldName: string
  fieldType: string
  inputControlType: string
  rowNumber: number
  refFieldUUID: string
  sectionId: string
  labelValue?: string
  refMetaCodeUUID?: string
  [key: string]: unknown
}

/** Normalised field-configure entry used by the Vue UI layer. */
export interface FieldConfigure {
  fieldName: string
  fieldType: string
  inputControlType: string
  rowNumber: number
  customI18nFlag: true
  refFieldUUID: string
  sectionId: string
  labelValue: string
  settings: { refMetaCodeUUID?: string }
  serviceExtendUIModel?: SerExtendUIControlSetUIModel
}

/** Settings bag passed to the resource-loading methods. */
export interface LoadExtensionSettings {
  /** Extension page ID. */
  id: string
  /** Section ID (used by filter/process methods). */
  sectionId?: string
  /** Angular/legacy `$http` service.  TODO: replace with fetch/axios when ported. */
  $http?: unknown
  [key: string]: unknown
}

/** Context object that replaces `this` for the instance-method group. */
export interface ServiceExtensionHelperInstance {
  getResourceFromCache: () => ExtensionResourceCache | undefined
  setResourceToCache: (values: ExtensionResourceCache) => void
  loadResourcePromise: (oSettings: LoadExtensionSettings) => Promise<ExtensionResourceCache | undefined>
  loadResByPageIdPromise: (oSettings: LoadExtensionSettings) => Promise<ExtendPageResource | undefined>
  loadSectionFieldsList: (oSettings: LoadExtensionSettings) => Promise<FieldConfigure[] | undefined>
  processExtendFieldsWrapper: (
    oSettings: LoadExtensionSettings,
    extendMeta: Record<string, FieldConfigure[] | undefined>,
    serviceExtendUIModelList: SerExtendUIControlSetUIModel[]
  ) => Promise<Record<string, FieldConfigure[] | undefined>>
}

// ── Constants ─────────────────────────────────────────────────────────────────

/** Well-known URLs used by the extension-page loading logic. */
export const EXTENSION_CONSTANTS = {
  loadPageURL: '../serExtendPageSetting/loadModuleViewById.html',
} as const

// ── Session-storage cache ─────────────────────────────────────────────────────

/**
 * Reads the extension-page resource map from `sessionStorage`.
 *
 * @returns The parsed cache object, or `undefined` if nothing is cached.
 */
export function getResourceFromCache(): ExtensionResourceCache | undefined {
  if (typeof sessionStorage === 'undefined') return undefined
  const str = sessionStorage.getItem('extensionCache')
  if (str) {
    return JSON.parse(str) as ExtensionResourceCache
  }
  return undefined
}

/**
 * Writes the extension-page resource map to `sessionStorage`.
 *
 * @param values - The resource map to persist.
 */
export function setResourceToCache(values: ExtensionResourceCache): void {
  if (typeof sessionStorage !== 'undefined') {
    sessionStorage.setItem('extensionCache', JSON.stringify(values))
  }
}

// ── Resource loading ──────────────────────────────────────────────────────────

/**
 * Returns a promise that resolves with the cached resource map (or `undefined`
 * when the cache is empty).
 *
 * In the legacy code this method always resolved immediately regardless of
 * cache state; that behaviour is preserved here.
 *
 * @param _oSettings - Settings bag (not used by this method, kept for API
 *                     compatibility).
 */
export function loadResourcePromise(
  _oSettings: LoadExtensionSettings
): Promise<ExtensionResourceCache | undefined> {
  return new Promise<ExtensionResourceCache | undefined>((resolve) => {
    const resourceInCache = getResourceFromCache()
    if (resourceInCache) {
      resolve(resourceInCache)
      return
    }
    // Legacy code resolves with undefined in the else branch as well
    resolve(undefined)
  })
}

/**
 * Loads the extension-page resource for a specific `oSettings.id`.
 *
 * First checks the session-storage cache; on a miss, fetches from the server
 * via `oSettings.$http` and updates the cache.
 *
 * @param oSettings - Must include `id` and `$http`.
 * @returns Promise resolving with the `ExtendPageResource` for the requested id.
 *
 * @remarks
 * `$http` calls – TODO: replace with fetch/axios when ported.
 */
export function loadResByPageIdPromise(
  oSettings: LoadExtensionSettings
): Promise<ExtendPageResource | undefined> {
  return new Promise<ExtendPageResource | undefined>((resolve, reject) => {
    loadResourcePromise(oSettings).then((extensionResource) => {
      if (extensionResource && extensionResource[oSettings.id]) {
        resolve(extensionResource[oSettings.id])
      } else {
        // TODO: replace $http.get with fetch/axios when ported
        const $http = oSettings.$http as Record<string, Function> | undefined
        $http
          ?.['get']?.(EXTENSION_CONSTANTS.loadPageURL + '?id=' + oSettings.id)
          .then((response: Record<string, unknown>) => {
            const oData = JSON.parse(response['data'] as string) as Record<string, unknown>
            if (!oData['content']) {
              reject(oData)
            }
            const cache: ExtensionResourceCache = extensionResource ?? {}
            cache[oSettings.id] = oData['content'] as ExtendPageResource
            setResourceToCache(cache)
            resolve(cache[oSettings.id])
          })
      }
    })
  })
}

// ── Static filtering / conversion helpers ─────────────────────────────────────

/**
 * Filters the UI-control set list for a specific section from a full
 * extension-page resource.
 *
 * @param extendPageResource - Full page resource returned by the server.
 * @param oSettings          - Must include `sectionId`.
 * @returns The matched control list, or `undefined` if not found.
 */
export function filterSecUIControlList(
  extendPageResource: ExtendPageResource | undefined,
  oSettings: LoadExtensionSettings
): SerExtendUIControlSetUIModel[] | undefined {
  if (!extendPageResource?.serExtendPageSectionUIModelList) return undefined

  let resultList: SerExtendUIControlSetUIModel[] | undefined
  extendPageResource.serExtendPageSectionUIModelList.forEach((section) => {
    if (section.serExtendPageSectionUIModel.id === oSettings.sectionId) {
      resultList = section.serExtendUIControlSetUIModelList
    }
  })
  return resultList
}

/**
 * Maps a raw server UI-control list to the normalised {@link FieldConfigure}
 * shape consumed by the Vue UI layer.
 *
 * @param serExtendUIControlSetUIModelList - Raw server list (may be `undefined`).
 * @returns Normalised list, or `undefined` if the input is falsy.
 */
export function convertUIControlList(
  serExtendUIControlSetUIModelList: SerExtendUIControlSetUIModel[] | undefined
): FieldConfigure[] | undefined {
  if (!serExtendUIControlSetUIModelList) return undefined

  return serExtendUIControlSetUIModelList.map((item) => ({
    fieldName: item.fieldName,
    fieldType: item.fieldType,
    inputControlType: item.inputControlType,
    rowNumber: item.rowNumber,
    customI18nFlag: true as const,
    refFieldUUID: item.refFieldUUID,
    sectionId: item.sectionId,
    labelValue: item.labelValue ?? item.fieldName,
    settings: {
      refMetaCodeUUID: item.refMetaCodeUUID,
    },
  }))
}

/**
 * Merges `serviceExtendUIModelList` entries into `fieldConfigureList` by
 * matching on `refFieldUUID`.
 *
 * Mutates `fieldConfigureList` entries in place by attaching the matched
 * `serviceExtendUIModel`.
 *
 * @param serviceExtendUIModelList - Source list of extend-UI models.
 * @param fieldConfigureList       - Target field-configure list to annotate.
 */
export function mergeExtendUIModelList(
  serviceExtendUIModelList: SerExtendUIControlSetUIModel[] | undefined,
  fieldConfigureList: FieldConfigure[] | undefined
): void {
  if (!serviceExtendUIModelList || !fieldConfigureList) return

  serviceExtendUIModelList.forEach((serviceExtendUIModel) => {
    const fieldConfigure = ServiceCollectionsHelper.filterArray(
      serviceExtendUIModel.refFieldUUID,
      'refFieldUUID',
      fieldConfigureList
    ) as FieldConfigure | undefined
    if (fieldConfigure) {
      fieldConfigure.serviceExtendUIModel = serviceExtendUIModel
    }
  })
}

// ── Instance-method wrappers ──────────────────────────────────────────────────

/**
 * Loads the field-configure list for a specific section by page id.
 *
 * Wraps `loadResByPageIdPromise` → `filterSecUIControlList` →
 * `convertUIControlList`.
 *
 * @param oSettings - Must include `id` and `sectionId`.
 * @returns Promise resolving with the field-configure list for the section.
 */
export function loadSectionFieldsList(
  oSettings: LoadExtensionSettings
): Promise<FieldConfigure[] | undefined> {
  return new Promise<FieldConfigure[] | undefined>((resolve, reject) => {
    loadResByPageIdPromise(oSettings)
      .then((extendPageResource) => {
        const serExtendUIControlSetUIModelList = filterSecUIControlList(
          extendPageResource,
          oSettings
        )
        const fieldConfigureList = convertUIControlList(serExtendUIControlSetUIModelList)
        resolve(fieldConfigureList)
      })
      .catch((e: unknown) => reject(e))
  })
}

/**
 * Processes all sections defined in `extendMeta` and merges the results into
 * both `extendMeta` (keyed by sectionId) and `serviceExtendUIModelList`.
 *
 * @param oSettings                - Must include `id` (page id).
 * @param extendMeta               - Map of sectionId → field-configure list
 *                                   (mutated in place).
 * @param serviceExtendUIModelList - Flat list of extend-UI models (mutated in
 *                                   place via `mergeExtendUIModelList`).
 * @returns Promise resolving with the mutated `extendMeta`.
 */
export function processExtendFieldsWrapper(
  oSettings: LoadExtensionSettings,
  extendMeta: Record<string, FieldConfigure[] | undefined>,
  serviceExtendUIModelList: SerExtendUIControlSetUIModel[]
): Promise<Record<string, FieldConfigure[] | undefined>> {
  return new Promise<Record<string, FieldConfigure[] | undefined>>((resolve, reject) => {
    loadResByPageIdPromise(oSettings)
      .then((extendPageResource) => {
        const keys = Object.keys(extendMeta)
        for (let i = 0, len = keys.length; i < len; i++) {
          const sectionId = keys[i]
          const sectionSettings: LoadExtensionSettings = { ...oSettings, sectionId }
          const serExtendUIControlSetUIModelList = filterSecUIControlList(
            extendPageResource,
            sectionSettings
          )
          const fieldConfigureList = convertUIControlList(serExtendUIControlSetUIModelList)
          extendMeta[sectionId] = fieldConfigureList
          mergeExtendUIModelList(serviceExtendUIModelList, fieldConfigureList)
        }
        resolve(extendMeta)
      })
      .catch((e: unknown) => reject(e))
  })
}

// ── Namespace export (drop-in replacement for legacy global) ──────────────────

/**
 * Namespace object matching the legacy `ServiceExtensionHelper.xxx()` call
 * style.  Prefer importing the named functions directly where possible.
 */
export const ServiceExtensionHelper = {
  constants: EXTENSION_CONSTANTS,
  getResourceFromCache,
  setResourceToCache,
  loadResourcePromise,
  loadResByPageIdPromise,
  filterSecUIControlList,
  convertUIControlList,
  mergeExtendUIModelList,
  loadSectionFieldsList,
  processExtendFieldsWrapper,
} as const
