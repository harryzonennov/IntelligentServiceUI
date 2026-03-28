/**
 * ServiceRightBarPanelHelper
 *
 * Ported from the legacy ServiceHttpRequestHelper.js (originally a plain JS class).
 * Provides helpers for right-bar panel i18n setup and help-document loading.
 *
 * Original location: src/components/ServiceHttpRequestHelper.js
 */

import { ServiceUtilityHelper } from '@/utils/ServiceUtilityHelper'
import { ServiceCollectionsHelper } from '@/utils/ServiceCollectionsHelper'

// ── Types ─────────────────────────────────────────────────────────────────────

/** Settings passed to {@link setDefI18nTemplate}. */
export interface SetDefI18nTemplateSettings {
  /** The Vue component instance (must expose `coreModelId`, `i18nPath`, `label`). */
  vm: Record<string, unknown>
  /** Optional callback invoked after i18n properties are set. */
  fnCallback?: () => void
}

/** Settings passed to {@link initHelpDocumentWithAction}. */
export interface InitHelpDocumentWithActionSettings {
  /** Vue component instance. */
  vm: Record<string, unknown>
  /** URL to load action-code node list. */
  getDocActionNodeListURL?: string
  /** UUID of the current document. */
  uuid?: string
  /** Document type integer. */
  documentType?: number
  /** Array of `{ key, data }` promise descriptors to resolve before core init. */
  metaArray?: Array<{ key: string; data: Promise<unknown> }>
  /** Optional cache override (defaults to `vm.cache`). */
  parentCache?: Record<string, unknown>
  /** Optional selectMeta override (defaults to `vm.selectMeta`). */
  selectMeta?: Record<string, unknown>
  /** Optional label override (defaults to `vm.label`). */
  label?: Record<string, unknown>
  /** i18n properties-file name. */
  helpDocumentName?: string | string[]
  /** Additional doc config list. */
  docConfig?: unknown[]
  /** i18n path override. */
  i18nPath?: string
  /** Error handler callback. */
  errorHandle: (error: unknown) => void
}

/** Settings passed to {@link initHelpDocumentWithDocFlow}. */
export interface InitHelpDocumentWithDocFlowSettings {
  /** Vue component instance. */
  vm: Record<string, unknown>
  /** URL to load doc-flow list. */
  getDocFlowListURL?: string
  /** UUID of the current document. */
  uuid?: string
  /** Array of `{ key, data }` promise descriptors to resolve before core init. */
  metaArray?: Array<{ key: string; data: Promise<unknown> }>
  /** Optional cache override (defaults to `vm.cache`). */
  parentCache?: Record<string, unknown>
  /** Optional selectMeta override (defaults to `vm.selectMeta`). */
  selectMeta?: Record<string, unknown>
  /** Optional label override (defaults to `vm.label`). */
  label?: Record<string, unknown>
  /** i18n properties-file name. */
  helpDocumentName?: string | string[]
  /** Additional doc config list. */
  docConfig?: unknown[]
  /** i18n path override. */
  i18nPath?: string
  /** Error handler callback. */
  errorHandle: (error: unknown) => void
}

/** Settings passed to {@link mergeHelpDocConfigure}. */
export interface MergeHelpDocConfigureSettings {
  /** Vue component instance (must expose `i18nPath`). */
  vm: Record<string, unknown>
  /** Single document name to pre-pend to the config list. */
  helpDocumentName?: string
  /** Existing doc-config array on the settings object. */
  docConfig?: unknown[]
  [key: string]: unknown
}

// ── i18n helpers ──────────────────────────────────────────────────────────────

/**
 * Default logic to call setI18nPropertiesWrapper.  Executed automatically when
 * the Vue component's `i18nPath` and (optionally) `coreModelId` are set.
 *
 * Depends on `ServiceUtilityHelper.setI18nPropertiesWrapper` (not-yet-migrated).
 * TODO: replace with migrated i18n wrapper when ported.
 */
export function setDefI18nTemplate(oSettings: SetDefI18nTemplateSettings): void {
  const vm = oSettings.vm as Record<string, unknown>
  let configList: Array<{ name: string; callback: unknown }> = []
  if (vm['coreModelId']) {
    configList = [
      {
        name: vm['coreModelId'] as string,
        callback: vm['setNodeI18nPropertiesCore'],
      },
    ]
  }
  // TODO: replace with migrated i18n wrapper when ported
  ;(ServiceUtilityHelper as unknown as Record<string, Function>)['setI18nPropertiesWrapper']?.({
    path: vm['i18nPath'],
    commonCallback: vm['setNodeI18nPropertiesCore'],
    fnCallback: oSettings.fnCallback,
    label: vm['label'],
    vm,
    configList,
  })
}

// ── Help-document initialisation ──────────────────────────────────────────────

/**
 * Core helper that loads a help-document i18n file and sets the `documentList`
 * on the parent cache.
 *
 * Calls the not-yet-migrated `DocumentLineTab` and `getI18nRootPath` / `getLan`
 * globals.
 * TODO: replace legacy DocumentLineTab / getI18nRootPath / getLan when ported.
 *
 * @param oSettings - Merged settings object (same shape as the public callers).
 */
export function _initHelpDocumentCore(oSettings: InitHelpDocumentWithActionSettings): void {
  const vm = oSettings.vm as Record<string, unknown>
  let documentList: unknown[] = []
  const selectMeta = oSettings.selectMeta ?? (vm['selectMeta'] as Record<string, unknown>)
  const parentCache = oSettings.parentCache ?? (vm['cache'] as Record<string, unknown>)
  const label = oSettings.label ?? (vm['label'] as Record<string, unknown>)

  const callback = (rawJson: unknown): void => {
    // TODO: replace DocumentLineTab.mergeToFieldDocument when ported
    documentList = (
      (globalThis as unknown as Record<string, unknown>)['DocumentLineTab'] as
        | Record<string, Function>
        | undefined
    )?.['mergeToFieldDocument']?.(rawJson, label, selectMeta) as unknown[]
    ;(vm['$set'] as Function)?.(parentCache, 'documentList', documentList)
  }

  let i18nPath: string = (vm['i18nPath'] ?? (vm['getI18nPath'] as Function)?.()) as string
  if (oSettings.i18nPath) {
    i18nPath = oSettings.i18nPath
  }

  // TODO: replace DocumentLineTab.loadI18nDocument / getI18nRootPath / getLan when ported
  const DocumentLineTab = (
    globalThis as unknown as Record<string, Record<string, Function> | undefined>
  )['DocumentLineTab']
  const getI18nRootPath = (globalThis as unknown as Record<string, Function>)['getI18nRootPath']
  const getLan = (globalThis as unknown as Record<string, Function>)['getLan']

  DocumentLineTab?.['loadI18nDocument']?.({
    name: oSettings.helpDocumentName,
    path: getI18nRootPath?.() + i18nPath,
    language: getLan?.(),
    callback,
  })
}

/**
 * Provides the default template for initialising help-documents with an
 * action-code list.
 *
 * Resolves any `metaArray` promises, updates `selectMeta` data, then calls
 * {@link _initHelpDocumentCore}.  Optionally kicks off an action-code list
 * load via the not-yet-migrated `ActionCodeTab`.
 *
 * @param oSettings - Settings bag; see {@link InitHelpDocumentWithActionSettings}.
 *
 * Dependencies stubbed:
 * - `ServiceCollectionsHelper` – TODO: import from utils when ported
 * - `ActionCodeTab` – TODO: import from utils when ported
 */
export function initHelpDocumentWithAction(
  oSettings: InitHelpDocumentWithActionSettings
): void {
  const vm = oSettings.vm as Record<string, unknown>
  const metaArray = oSettings.metaArray
  const parentCache = oSettings.parentCache ?? (vm['cache'] as Record<string, unknown>)

  if (metaArray && metaArray.length > 0) {
    const dataPromiseList: Promise<unknown>[] = []
    ServiceCollectionsHelper.traverseList(metaArray, (meta: { data: Promise<unknown> }) => {
      dataPromiseList.push(meta.data)
    })
    Promise.all(dataPromiseList)
      .then((resultList) => {
        ServiceCollectionsHelper.traverseListInterrupt(
          resultList,
          (dataList: unknown, index: number) => {
            ;(vm['updateSelectMetaData'] as Function)?.(metaArray[index].key, dataList)
          }
        )
        _initHelpDocumentCore(oSettings)
      })
      .catch((error: unknown) => {
        oSettings.errorHandle(error)
      })
  } else {
    _initHelpDocumentCore(oSettings)
  }

  if (oSettings.getDocActionNodeListURL) {
    // TODO: replace ActionCodeTab.loadActionList when ported
    const ActionCodeTab = (
      globalThis as unknown as Record<string, Record<string, Function> | undefined>
    )['ActionCodeTab']
    ActionCodeTab?.['loadActionList']?.({
      $http: vm['$http'],
      actionCodeListUrl: oSettings.getDocActionNodeListURL,
      uuid: oSettings.uuid,
      documentType: oSettings.documentType,
      errorHandle: oSettings.errorHandle,
      postHandle: (actionCodeList: unknown) => {
        ;(vm['$set'] as Function)?.(parentCache, 'actionCodeList', actionCodeList)
      },
    })
  }
}

/**
 * Provides the default template for initialising help-documents with a
 * document-flow list.
 *
 * Resolves any `metaArray` promises, updates `selectMeta` data, then calls
 * {@link _initHelpDocumentCore}.  Optionally kicks off a doc-flow list load
 * via the not-yet-migrated `DocMatItemFlowTab`.
 *
 * @param oSettings - Settings bag; see {@link InitHelpDocumentWithDocFlowSettings}.
 *
 * Dependencies stubbed:
 * - `ServiceCollectionsHelper` – TODO: import from utils when ported
 * - `DocMatItemFlowTab` – TODO: import from utils when ported
 */
export function initHelpDocumentWithDocFlow(
  oSettings: InitHelpDocumentWithDocFlowSettings
): void {
  const vm = oSettings.vm as Record<string, unknown>
  const metaArray = oSettings.metaArray
  const parentCache = oSettings.parentCache ?? (vm['cache'] as Record<string, unknown>)

  if (metaArray && metaArray.length > 0) {
    const dataPromiseList: Promise<unknown>[] = []
    ServiceCollectionsHelper.traverseList(metaArray, (meta: { data: Promise<unknown> }) => {
      dataPromiseList.push(meta.data)
    })
    Promise.all(dataPromiseList)
      .then((resultList) => {
        ServiceCollectionsHelper.traverseListInterrupt(
          resultList,
          (dataList: unknown, index: number) => {
            ;(vm['updateSelectMetaData'] as Function)?.(metaArray[index].key, dataList)
          }
        )
        _initHelpDocumentCore(oSettings as InitHelpDocumentWithActionSettings)
      })
      .catch((error: unknown) => {
        oSettings.errorHandle(error)
      })
  } else {
    _initHelpDocumentCore(oSettings as InitHelpDocumentWithActionSettings)
  }

  if (oSettings.getDocFlowListURL) {
    // TODO: replace DocMatItemFlowTab.loadDocFlowList when ported
    const DocMatItemFlowTab = (
      globalThis as unknown as Record<string, Record<string, Function> | undefined>
    )['DocMatItemFlowTab']
    DocMatItemFlowTab?.['loadDocFlowList']?.({
      $http: vm['$http'],
      docFlowListUrl: oSettings.getDocFlowListURL,
      uuid: oSettings.uuid,
      errorHandle: oSettings.errorHandle,
      postHandle: (docFlowList: unknown) => {
        ;(vm['$set'] as Function)?.(parentCache, 'docFlowList', docFlowList)
        ;(vm['$set'] as Function)?.(parentCache, 'activeKey', oSettings.uuid)
      },
    })
  }
}

// ── Doc-configure merging ─────────────────────────────────────────────────────

/**
 * Merges `helpDocumentName` and `docConfig` arrays from multiple sources onto
 * `oSettings.docConfig`, and returns the mutated `oSettings` object.
 *
 * @param oSettings     - The working settings object (mutated in place).
 * @param docConfigList - Additional doc-config entries to append.
 * @returns The mutated `oSettings`.
 */
export function mergeHelpDocConfigure(
  oSettings: MergeHelpDocConfigureSettings,
  docConfigList?: unknown[]
): MergeHelpDocConfigureSettings {
  const vmInstance = oSettings.vm as Record<string, unknown>
  let configList: unknown[] = []

  if (oSettings.helpDocumentName) {
    configList.push({
      path: vmInstance['i18nPath'],
      name: oSettings.helpDocumentName,
    })
  }
  if (oSettings.docConfig) {
    configList = configList.concat(oSettings.docConfig)
  }
  if (docConfigList) {
    configList = configList.concat(docConfigList)
  }
  oSettings.docConfig = configList
  return oSettings
}

// ── Namespace export (drop-in replacement for legacy global) ──────────────────

/**
 * Namespace object matching the legacy `ServiceRightBarPanelHelper.xxx()` call
 * style.  Prefer importing the named functions directly where possible.
 */
export const ServiceRightBarPanelHelper = {
  setDefI18nTemplate,
  _initHelpDocumentCore,
  initHelpDocumentWithAction,
  initHelpDocumentWithDocFlow,
  mergeHelpDocConfigure,
} as const
