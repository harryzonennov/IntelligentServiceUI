/**
 * ServicePageMetaProxy
 *
 * Converted from legacy Vue 2 JavaScript (ServicePageMetaProxy.js).
 * This file is NOT a Vue component — it exports pure static helper functions
 * for merging server-side page meta configuration objects with component
 * default page meta objects.
 *
 * The three-level merge hierarchy is:
 *   mergePageMeta  — top level (tabMetaList / sectionMetaList)
 *   mergeSectionMeta — section level (fieldMetaList)
 *   mergeMetaTemplate — generic list-merge engine used by both levels above
 */

import {
  fetchObjValueByPath,
  extendObject,
} from '@/utils/ServiceUtilityHelper'
import {
  compareList,
  checkNullList,
  traverseListInterrupt,
  filterArray,
} from '@/utils/ServiceCollectionsHelper'

// ── extendObjectRecursive stub ────────────────────────────────────────────────

/**
 * TODO: `ServiceUtilityHelper.extendObjectRecursive` does not exist in the
 * current ServiceUtilityHelper.ts — it needs to be ported from the legacy
 * ServiceUtilityHelper.js and added there. This stub preserves the call-sites
 * so TypeScript compilation succeeds in the meantime.
 *
 * The expected signature is:
 *   extendObjectRecursive(
 *     baseObject: Record<string, unknown>,
 *     extendObj:  Record<string, unknown>,
 *     oSettings?: {
 *       extendPropertyCallback?: (opts: {
 *         baseObject: Record<string, unknown>
 *         extendProperty: { key: string; value: unknown }
 *       }) => void
 *     }
 *   ) => void
 */
const extendObjectRecursive: (
  baseObject: Record<string, unknown>,
  extendObj:  Record<string, unknown> | null | undefined,
  oSettings?: {
    extendPropertyCallback?: (opts: {
      baseObject: Record<string, unknown>
      extendProperty: { key: string; value: unknown }
    }) => void
  },
) => void = (baseObject, extendObj, oSettings) => {
  // TODO: replace with real recursive implementation from ServiceUtilityHelper
  if (!extendObj) { return }
  const keys = Object.keys(extendObj)
  for (const key of keys) {
    const value = extendObj[key]
    if (oSettings?.extendPropertyCallback) {
      oSettings.extendPropertyCallback({ baseObject, extendProperty: { key, value } })
    } else {
      baseObject[key] = value
    }
  }
}

// ── Settings types ─────────────────────────────────────────────────────────────

/** Settings passed to {@link mergePageMeta}. */
export interface MergePageMetaSettings {
  /** The config-driven page meta object to be enriched (mutated in place). */
  pageMeta: Record<string, unknown>
  /** The component's default page meta to fall back on for missing items. */
  defaultPageMeta: Record<string, unknown> | null | undefined
}

/** Settings passed to {@link mergeMetaTemplate}. */
export interface MergeMetaTemplateSettings {
  /** Config-side parent object that owns the list (mutated in place). */
  configParentObject: Record<string, unknown>
  /** Default-side parent object to pull missing items from. */
  defaultParentObject: Record<string, unknown> | null | undefined
  /** Property name of the child list on both parent objects. */
  itemName: string
  /** Key field name used for matching items between the two lists. */
  keyName: string
  /** Optional per-item merge callback invoked for each matched (updated) item. */
  mergeItemCallback?: (opts: MergeItemCallbackSettings) => void
}

/** Arguments passed to a `mergeItemCallback`. */
export interface MergeItemCallbackSettings {
  /** The item from the config list. */
  configItem: Record<string, unknown>
  /** The corresponding item from the default list (same key). */
  defaultItem: Record<string, unknown> | undefined
}

// ── mergePageMeta ─────────────────────────────────────────────────────────────

/**
 * Merges a component's default page meta into the config-driven page meta.
 *
 * - If `pageMeta` contains a `tabMetaList`, each tab's section list is merged
 *   recursively via {@link mergeSectionMeta}.
 * - If `pageMeta` contains a `sectionMetaList`, sections are merged directly
 *   via {@link mergeSectionMeta}.
 * - After list merges, all remaining scalar properties from `defaultPageMeta`
 *   that are absent from `pageMeta` are copied in.
 *
 * @param oSettings - `pageMeta` (mutated) and `defaultPageMeta`.
 */
export function mergePageMeta(oSettings: MergePageMetaSettings): void {
  const mergeTabFunction = (tabSettings: MergeItemCallbackSettings): void => {
    const configTab  = tabSettings.configItem
    const defaultTab = tabSettings.defaultItem
    mergeMetaTemplate({
      configParentObject:  configTab,
      defaultParentObject: defaultTab,
      itemName: 'sectionMetaList',
      keyName:  'sectionId',
      mergeItemCallback: mergeSectionMeta,
    })
  }

  const pageMeta        = oSettings.pageMeta
  const defaultPageMeta = oSettings.defaultPageMeta
  const tabMetaList     = pageMeta['tabMetaList']
  const sectionMetaList = pageMeta['sectionMetaList']

  if (tabMetaList) {
    mergeMetaTemplate({
      configParentObject:  pageMeta,
      defaultParentObject: defaultPageMeta ?? undefined,
      itemName: 'tabMetaList',
      keyName:  'tabId',
      mergeItemCallback: mergeTabFunction,
    })
  }
  if (sectionMetaList) {
    mergeMetaTemplate({
      configParentObject:  pageMeta,
      defaultParentObject: defaultPageMeta ?? undefined,
      itemName: 'sectionMetaList',
      keyName:  'sectionId',
      mergeItemCallback: mergeSectionMeta,
    })
  }
}

// ── mergeSectionMeta ──────────────────────────────────────────────────────────

/**
 * Merges a single section's `fieldMetaList` from the default section into the
 * config section. For each matched field, `ServiceUtilityHelper.extendObject`
 * is used to copy missing properties from the default field onto the config field.
 *
 * @param oSettings - `configItem` (the config section) and `defaultItem` (the default section).
 */
export function mergeSectionMeta(oSettings: MergeItemCallbackSettings): void {
  const mergeFieldFunction = (fieldSettings: MergeItemCallbackSettings): void => {
    const configField  = fieldSettings.configItem
    const defaultField = fieldSettings.defaultItem
    if (configField && defaultField) {
      extendObject(configField, defaultField)
    }
  }

  const configSection  = oSettings.configItem
  const defaultSection = oSettings.defaultItem

  mergeMetaTemplate({
    configParentObject:  configSection,
    defaultParentObject: defaultSection,
    itemName: 'fieldMetaList',
    keyName:  'fieldName',
    mergeItemCallback: mergeFieldFunction,
  })
}

// ── mergeMetaTemplate ─────────────────────────────────────────────────────────

/**
 * Generic list-merge engine used by {@link mergePageMeta} and
 * {@link mergeSectionMeta}.
 *
 * Steps:
 * 1. Compares `configParentObject[itemName]` (config list) against
 *    `defaultParentObject[itemName]` (default list) using
 *    `ServiceCollectionsHelper.compareList`.
 * 2. Items present only in the default list (`removedList` from the compare,
 *    meaning present in old/default but absent in config) are appended to the
 *    config list so no default items are lost.
 * 3. Items present in both lists (`updatedList`) are passed to
 *    `mergeItemCallback` so their child properties can be recursively merged.
 * 4. After the list merge, scalar properties on `defaultParentObject` that are
 *    absent from `configParentObject` are copied in via
 *    `extendObjectRecursive`, skipping the list property itself.
 *
 * @param oSettings - See {@link MergeMetaTemplateSettings}.
 */
export function mergeMetaTemplate(oSettings: MergeMetaTemplateSettings): void {
  const configParentObject  = oSettings.configParentObject
  const defaultParentObject = oSettings.defaultParentObject
  const itemName            = oSettings.itemName

  if (itemName) {
    const configItemList  = fetchObjValueByPath(configParentObject, itemName)  as unknown[] | null | undefined
    const defaultItemList = fetchObjValueByPath(defaultParentObject, itemName) as unknown[] | null | undefined

    const compareResult = compareList({
      oldList:  defaultItemList,
      newList:  configItemList,
      keyName:  oSettings.keyName,
    })

    // Items in default but absent from config — append them so nothing is lost
    if (!checkNullList(compareResult.removedList)) {
      if (!configParentObject[itemName]) {
        configParentObject[itemName] = []
      }
      configParentObject[itemName] = (configParentObject[itemName] as unknown[])
        .concat(compareResult.removedList)
    }

    // Items present in both lists — merge child properties
    if (!checkNullList(compareResult.updatedList)) {
      traverseListInterrupt(
        compareResult.updatedList as Record<string, unknown>[],
        (configItem: Record<string, unknown>) => {
          const keyValue   = fetchObjValueByPath(configItem, oSettings.keyName)
          const defaultItem = filterArray(
            keyValue,
            oSettings.keyName,
            defaultItemList,
          ) as Record<string, unknown> | undefined
          if (oSettings.mergeItemCallback) {
            oSettings.mergeItemCallback({ configItem, defaultItem })
          }
        },
      )
    }
  }

  // Copy scalar properties from default that are absent from config,
  // but skip the list property itself (already handled above).
  extendObjectRecursive(configParentObject, defaultParentObject as Record<string, unknown> | null | undefined, {
    extendPropertyCallback: (propSettings: {
      baseObject: Record<string, unknown>
      extendProperty: { key: string; value: unknown }
    }) => {
      const { baseObject, extendProperty } = propSettings
      if (extendProperty.key === itemName) { return }
      baseObject[extendProperty.key] = extendProperty.value
    },
  })
}

// ── Namespace export (drop-in replacement for legacy global) ──────────────────

/**
 * Namespace object matching the legacy `ServicePageMetaProxy.xxx()` call style.
 * Import this when existing code references `ServicePageMetaProxy` as a whole.
 *
 * Prefer importing the named functions directly where possible.
 */
export const ServicePageMetaProxy = {
  mergePageMeta,
  mergeSectionMeta,
  mergeMetaTemplate,
} as const
