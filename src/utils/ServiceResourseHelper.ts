/**
 * ServiceResourseHelper
 *
 * Ported from the legacy ServiceHttpRequestHelper.js (originally a prototype-based class).
 * Provides methods for loading, caching, and filtering system-configure-resource trees
 * from the back-end, as well as utility wrappers for common resource queries.
 *
 * Note: "Resourse" (sic) preserves the legacy spelling used throughout the codebase.
 *
 * Original location: src/components/ServiceHttpRequestHelper.js (lines 620–908)
 */

// ── Types ─────────────────────────────────────────────────────────────────────

/** Settings object required by methods that call back-end APIs. */
export interface ResourceHttpSettings {
  /** $http service — stub until migrated to fetch/axios */
  $http: unknown
}

export interface LoadAllResourceSettings extends ResourceHttpSettings {}

export interface LoadCategorySettings extends ResourceHttpSettings {
  uuid: string
}

export interface FilterSettings {
  /** $http service for lazy-loading the resource cache when not yet populated. */
  $http?: unknown
  resourceLevel: ResourceLevelType
  id?: string
  filterExtendKeyName?: string
  filterExtendKeyValue?: unknown
}

export interface SystemConfigureElementUIModel {
  id: string
  [key: string]: unknown
}

export interface SystemConfigureElementUnion {
  systemConfigureElementUIModel: SystemConfigureElementUIModel
  systemConfigureElementUIModelList?: SystemConfigureElementUnion[]
  systemConfigureExtensionUnionUIModelList?: unknown[]
  [key: string]: unknown
}

export interface SystemConfigureResourceUIModel {
  id: string
  [key: string]: unknown
}

export interface SystemConfigureResourceUnion {
  systemConfigureResourceUIModel: SystemConfigureResourceUIModel
  systemConfigureElementUIModelList?: SystemConfigureElementUnion[]
  systemConfigureExtensionUnionUIModelList?: unknown[]
  [key: string]: unknown
}

export interface SystemConfigureCategoryUIModel {
  id: string
  [key: string]: unknown
}

export interface SystemConfigureCategoryUnion {
  systemConfigureCategoryUIModel: SystemConfigureCategoryUIModel
  systemConfigureResourceUIModelList?: SystemConfigureResourceUnion[]
  [key: string]: unknown
}

/** Union type returned by `getExtensionValue` / `filterExtensionUnion`. */
export type ResourceCacheEntry = SystemConfigureCategoryUnion | SystemConfigureResourceUnion | SystemConfigureElementUnion | unknown

/** Valid resource-level discriminator strings. */
export type ResourceLevelType =
  | 'SystemConfigureCategory'
  | 'SystemConfigureResource'
  | 'SystemConfigureElement'
  | 'SystemConfigureExtensionUnion'

// ── Constants ─────────────────────────────────────────────────────────────────

/**
 * Enumeration of the four levels in the system-configure tree.
 * Mirrors the legacy `ServiceResourseHelper.ResourceLevel` constant.
 */
export const ResourceLevel = {
  ConfigureCategory:      'SystemConfigureCategory',
  ConfigureResource:      'SystemConfigureResource',
  ConfigureElement:       'SystemConfigureElement',
  ConfigureExtensionUnion: 'SystemConfigureExtensionUnion',
} as const satisfies Record<string, ResourceLevelType>

/**
 * Canonical field names used when constructing `FilterSettings` objects.
 * Mirrors the legacy `ServiceResourseHelper.FilterSettingsFields` constant.
 */
export const FilterSettingsFields = {
  id:                'id',
  resourceLevel:     'resourceLevel',
  fiterExtendKeyName:  'fiterExtendKeyName',
  fiterExtendKeyValue: 'fiterExtendKeyValue',
} as const

// ── Session-storage cache helpers ─────────────────────────────────────────────

/**
 * Returns the resource cache stored in `sessionStorage`, or `undefined` if
 * the cache has not yet been populated.
 */
export function getResourceFromCache(): ResourceCacheEntry[] | undefined {
  if (typeof sessionStorage !== 'undefined') {
    const str = sessionStorage.getItem('resourceCache')
    if (str) {
      return JSON.parse(str) as ResourceCacheEntry[]
    }
  }
  return undefined
}

/**
 * Writes the resource cache to `sessionStorage` as a JSON string.
 *
 * @param values - The array of category resource unions to persist.
 */
export function setResourceToCache(values: ResourceCacheEntry[]): void {
  if (typeof sessionStorage !== 'undefined') {
    sessionStorage.setItem('resourceCache', JSON.stringify(values))
  }
}

// ── Back-end loading ──────────────────────────────────────────────────────────

/** Base URL for loading the system-configure category module list. */
const LOAD_MODULE_LIST_URL = '../systemConfigureCategory/loadModuleListService.html'

/** Base URL for loading a single system-configure category by UUID. */
const LOAD_SYSTEM_CONFIGURE_CATEGORY_URL = '../systemConfigureCategory/loadModuleViewService.html'

/**
 * Loads a single system-configure category service model from the back-end
 * by its UUID.
 *
 * @param oSettings - Must include `$http` and the category `uuid`.
 * @returns A promise that resolves to the category content object.
 */
export function loadCategoryServiceModel(oSettings: LoadCategorySettings): Promise<unknown> {
  // TODO: replace with fetch/axios when ported
  const url = LOAD_SYSTEM_CONFIGURE_CATEGORY_URL + '?uuid=' + oSettings.uuid
  return new Promise<unknown>((resolve) => {
    ;(oSettings.$http as any).get(url).then((response: { data: string }) => {
      const oData = JSON.parse(response.data) as { content: unknown }
      resolve(oData.content)
    })
  })
}

/**
 * Loads all system-wide configure category entries from the back-end.
 * Results are written to `sessionStorage` via `setResourceToCache`.
 * If a cache entry already exists it is returned immediately without
 * making a network request.
 *
 * @param oSettings - Must include `$http`.
 * @returns A promise that resolves to the full array of category resource unions.
 */
export function loadAllResourcePromise(
  oSettings: LoadAllResourceSettings
): Promise<ResourceCacheEntry[]> {
  return new Promise<ResourceCacheEntry[]>((resolve) => {
    const resourceInCache = getResourceFromCache()
    if (resourceInCache) {
      resolve(resourceInCache)
      return
    }

    // TODO: replace with fetch/axios when ported
    ;(oSettings.$http as any)
      .get(LOAD_MODULE_LIST_URL)
      .then((response: { data: string }) => {
        const oData = JSON.parse(response.data) as { content: Array<{ uuid: string }> }
        if (oData.content && oData.content.length > 0) {
          const promises = oData.content.map((category) =>
            loadCategoryServiceModel({ $http: oSettings.$http, uuid: category.uuid })
          )
          Promise.all(promises).then((values) => {
            setResourceToCache(values)
            resolve(values)
          })
        }
      })
      .catch((oError: unknown) => {
        console.log(oError)
      })
  })
}

// ── Cache filter helpers ──────────────────────────────────────────────────────

/**
 * Searches an already-loaded resource cache for the entry matching the
 * filter settings.
 *
 * @param oFilterSettings - Discriminator object; at minimum needs `resourceLevel`.
 * @param resourceInCache - The array previously returned by `loadAllResourcePromise`.
 * @returns The matching cache entry, or `undefined` if not found.
 */
export function filterResourceInCache(
  oFilterSettings: FilterSettings,
  resourceInCache: ResourceCacheEntry[]
): ResourceCacheEntry | undefined {
  for (let i = 0, len = resourceInCache.length; i < len; i++) {
    const category = resourceInCache[i] as SystemConfigureCategoryUnion

    if (oFilterSettings.resourceLevel === ResourceLevel.ConfigureCategory) {
      if (oFilterSettings.id === category.systemConfigureCategoryUIModel?.id) {
        return category
      } else {
        continue
      }
    }

    const resource = filterResourceInCategory(oFilterSettings, category)
    if (resource) {
      return resource
    }
  }
  return undefined
}

/**
 * Searches a category node for the entry matching the filter settings.
 *
 * @param oFilterSettings - Discriminator object.
 * @param category        - A single category union from the resource cache.
 * @returns The matching resource union, or `null` if not found.
 */
export function filterResourceInCategory(
  oFilterSettings: FilterSettings,
  category: SystemConfigureCategoryUnion
): ResourceCacheEntry | null {
  if (!category || !category.systemConfigureResourceUIModelList) {
    return null
  }
  for (let i = 0, len = category.systemConfigureResourceUIModelList.length; i < len; i++) {
    const systemConfigureResource = category.systemConfigureResourceUIModelList[i]

    if (oFilterSettings.resourceLevel === ResourceLevel.ConfigureResource) {
      if (oFilterSettings.id === systemConfigureResource.systemConfigureResourceUIModel?.id) {
        return systemConfigureResource
      } else {
        continue
      }
    }

    const resource = filterResourceInResource(oFilterSettings, systemConfigureResource)
    if (resource) {
      return resource
    }
  }
  return null
}

/**
 * Searches a resource node's element list for the entry matching the filter
 * settings.
 *
 * @param oFilterSettings      - Discriminator object.
 * @param systemConfigureResource - A single resource union.
 * @returns The matching element union, or `null` if not found.
 */
export function filterResourceInResource(
  oFilterSettings: FilterSettings,
  systemConfigureResource: SystemConfigureResourceUnion
): ResourceCacheEntry | null {
  if (!systemConfigureResource || !systemConfigureResource.systemConfigureElementUIModelList) {
    return null
  }
  for (let i = 0, len = systemConfigureResource.systemConfigureElementUIModelList.length; i < len; i++) {
    const systemConfigureElement = systemConfigureResource.systemConfigureElementUIModelList[i]
    const result = filterResourceInElement(oFilterSettings, systemConfigureElement)
    if (result) {
      return result
    }
  }
  return null
}

/**
 * Recursively searches an element node (and its sub-elements) for the entry
 * matching the filter settings.
 *
 * @param oFilterSettings       - Discriminator object.
 * @param systemConfigureElement - A single element union; may contain nested
 *   `systemConfigureElementUIModelList`.
 * @returns The matching element union, or `null` if not found.
 */
export function filterResourceInElement(
  oFilterSettings: FilterSettings,
  systemConfigureElement: SystemConfigureElementUnion
): ResourceCacheEntry | null {
  if (!systemConfigureElement) {
    return null
  }
  if (oFilterSettings.resourceLevel === ResourceLevel.ConfigureElement) {
    if (oFilterSettings.id === systemConfigureElement.systemConfigureElementUIModel?.id) {
      return systemConfigureElement
    }
    const subElementList = systemConfigureElement.systemConfigureElementUIModelList
    if (subElementList && subElementList.length > 0) {
      for (let i = 0, len = subElementList.length; i < len; i++) {
        const sub = filterResourceInElement(oFilterSettings, subElementList[i])
        if (sub) {
          return sub
        }
      }
    }
  }
  return null
}

/**
 * Filters the `systemConfigureExtensionUnionUIModelList` within a resource
 * union according to the filter settings.
 *
 * @param oFilterSettings - Must include `resourceLevel`, `filterExtendKeyName`,
 *   and `filterExtendKeyValue`.
 * @param resourceUnion   - The resource or element union to search within.
 * @returns The matching extension union entry, or `undefined` if not found.
 */
export function filterExtensionUnion(
  oFilterSettings: FilterSettings,
  resourceUnion: SystemConfigureResourceUnion | SystemConfigureElementUnion
): unknown | undefined {
  if (!oFilterSettings || !resourceUnion) {
    return undefined
  }

  let systemConfigureExtensionUnionUIModelList: unknown[] = []

  if (oFilterSettings.resourceLevel === ResourceLevel.ConfigureResource) {
    const resUnion = resourceUnion as SystemConfigureResourceUnion
    if (resUnion['systemConfigureResourceUIModel']) {
      systemConfigureExtensionUnionUIModelList =
        (resUnion['systemConfigureExtensionUnionUIModelList'] as unknown[]) ?? []

      if (systemConfigureExtensionUnionUIModelList.length > 0) {
        // TODO: replace with fetch/axios when ported — legacy used ServiceCollectionsHelper.filterArray
        const result = (systemConfigureExtensionUnionUIModelList as Record<string, unknown>[]).find(
          item => item[oFilterSettings.filterExtendKeyName ?? ''] === oFilterSettings.filterExtendKeyValue
        )
        if (result) return result
      }
    }
  }

  if (oFilterSettings.resourceLevel === ResourceLevel.ConfigureElement) {
    const resUnion = resourceUnion as SystemConfigureResourceUnion
    if (resUnion['systemConfigureElementUIModelList']) {
      const elementUnion = filterResourceInElement(
        oFilterSettings,
        resUnion['systemConfigureElementUIModelList'] as unknown as SystemConfigureElementUnion
      ) as SystemConfigureElementUnion | null

      if (elementUnion) {
        systemConfigureExtensionUnionUIModelList =
          (elementUnion['systemConfigureExtensionUnionUIModelList'] as unknown[]) ?? []

        if (systemConfigureExtensionUnionUIModelList.length > 0) {
          // TODO: replace with fetch/axios when ported — legacy used ServiceCollectionsHelper.filterArray
          const result = (systemConfigureExtensionUnionUIModelList as Record<string, unknown>[]).find(
            item => item[oFilterSettings.filterExtendKeyName ?? ''] === oFilterSettings.filterExtendKeyValue
          )
          if (result) return result
        }
      }
    }
  }

  return undefined
}

// ── High-level extension-value accessor ───────────────────────────────────────

/**
 * Returns the extension-value entry for the given filter settings,
 * fetching the full resource tree from the back-end if the cache is empty.
 *
 * @param oFilterSettings - Filter discriminator; must include `$http` when the
 *   cache has not yet been populated.
 * @returns A promise that resolves to the matching cache entry.
 */
export function getExtensionValue(oFilterSettings: FilterSettings): Promise<ResourceCacheEntry> {
  return new Promise<ResourceCacheEntry>((resolve) => {
    const resourceInCache = getResourceFromCache()
    if (resourceInCache) {
      const result = filterResourceInCache(oFilterSettings, resourceInCache)
      resolve(result)
    } else {
      loadAllResourcePromise(oFilterSettings as LoadAllResourceSettings).then((oValue) => {
        const result = filterResourceInCache(oFilterSettings, oValue)
        resolve(result)
      })
    }
  })
}

// ── Utility query methods ─────────────────────────────────────────────────────

/**
 * Loads the `PriceCurrencyConfig` resource node and invokes `fnCallback`
 * with the `MultipleCurrency` element model when found.
 *
 * @param $http       - HTTP service (legacy; stub until migrated).
 * @param fnCallback  - Called with the `MultipleCurrency` configure element.
 */
export function utilGetMutiCurrencyElement(
  $http: unknown,
  fnCallback: (result: unknown) => void
): void {
  const oFilterSetting: FilterSettings = {
    $http,
    resourceLevel: ResourceLevel.ConfigureResource,
    id: 'PriceCurrencyConfig',
  }
  getExtensionValue(oFilterSetting).then((result) => {
    const resUnion = result as SystemConfigureResourceUnion
    if (
      resUnion?.systemConfigureElementUIModelList &&
      resUnion.systemConfigureElementUIModelList.length > 0
    ) {
      // TODO: replace with fetch/axios when ported — legacy used ServiceCollectionsHelper.filterArray
      const multipleCurrencyEntry = resUnion.systemConfigureElementUIModelList.find(
        (item) => item.systemConfigureElementUIModel?.id === 'MultipleCurrency'
      )
      const multipleCurrencyConfigure = multipleCurrencyEntry?.systemConfigureElementUIModel
      if (fnCallback && typeof fnCallback === 'function') {
        fnCallback(multipleCurrencyConfigure)
      }
    }
  })
}

/**
 * Loads the `InboundDelivery` resource node and invokes `fnCallback` with the
 * matching `LogDeliveryCategory` extension union when found.
 *
 * @param $http       - HTTP service (legacy; stub until migrated).
 * @param fnCallback  - Called with the matching extension union object, or
 *   `undefined` when not found.
 */
export function utilGetLogDeliveryCategory(
  $http: unknown,
  fnCallback: (result: unknown) => void
): void {
  const oFilterSetting: FilterSettings = {
    $http,
    resourceLevel: ResourceLevel.ConfigureResource,
    id: 'InboundDelivery',
  }

  // TODO: SysConfigureConstants is a legacy global not yet migrated — using string literal directly
  const LOG_DELIVERY_CATEGORY_ID = (globalThis as any).SysConfigureConstants
    ?.ExtensionUnion?.LogDeliveryCategory as string | undefined

  const oSetting: FilterSettings = {
    resourceLevel: ResourceLevel.ConfigureResource,
    id: 'InboundDelivery',
    filterExtendKeyName: 'id',
    filterExtendKeyValue: LOG_DELIVERY_CATEGORY_ID,
  }

  getExtensionValue(oFilterSetting).then((result) => {
    const logDeliveryCategory = filterExtensionUnion(
      oSetting,
      result as SystemConfigureResourceUnion
    )
    if (fnCallback) {
      fnCallback(logDeliveryCategory)
    }
  })
}

// ── Namespace export (drop-in replacement for legacy global) ──────────────────

/**
 * Namespace object matching the legacy `ServiceResourseHelper.xxx()` call style.
 * Import this when you need to pass `ServiceResourseHelper` as a whole to a
 * function that expects the legacy shape.
 *
 * Prefer importing the named functions directly where possible.
 */
export const ServiceResourseHelper = {
  ResourceLevel,
  FilterSettingsFields,
  getResourceFromCache,
  setResourceToCache,
  loadCategoryServiceModel,
  loadAllResourcePromise,
  filterResourceInCache,
  filterResourceInCategory,
  filterResourceInResource,
  filterResourceInElement,
  filterExtensionUnion,
  getExtensionValue,
  utilGetMutiCurrencyElement,
  utilGetLogDeliveryCategory,
} as const
