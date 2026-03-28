/**
 * ServiceActionCodeNodeHelper
 *
 * Ported from the legacy ServiceHttpRequestHelper.js (originally a plain JS class).
 * Provides the standard label-object skeleton and i18n helpers for action-code
 * node components (Submit, Approve, Archive, etc.).
 *
 * Original location: src/components/ServiceHttpRequestHelper.js
 */

// ── Types ─────────────────────────────────────────────────────────────────────

/**
 * Full shape of the action-code-node label object.
 * All string fields start as empty strings and are populated by i18n.
 */
export interface ActionCodeNodeLabel {
  submit: string
  submitTitle: string
  submittedById: string
  submittedByName: string
  submittedByTime: string
  submitWarnTitle: string
  submitWarnText: string
  submitOKTitle: string
  submitOKComment: string
  submitNotifyMessage: string
  revokeSubmit: string
  revokeSubmitTitle: string
  revokeSubmitWarnTitle: string
  revokeSubmitWarnText: string
  revokeSubmitOKTitle: string
  revokeSubmitOKComment: string
  rejectApprove: string
  rejectApproveTitle: string
  rejectApprovedById: string
  rejectApprovedByName: string
  rejectApprovedByTime: string
  rejectApproveWarnTitle: string
  rejectApproveWarnText: string
  rejectApproveOKTitle: string
  rejectApproveOKComment: string
  approve: string
  approveTitle: string
  approvedById: string
  approvedByName: string
  approvedByTime: string
  approveWarnTitle: string
  approveWarnText: string
  approveOKTitle: string
  approveOKComment: string
  approveNotifyMessage: string
  active: string
  activeTitle: string
  activeById: string
  activeByName: string
  activeByTime: string
  activeWarnTitle: string
  activeWarnText: string
  activeOKTitle: string
  activeOKComment: string
  activeNotifyMessage: string
  archive: string
  archiveTitle: string
  archivedById: string
  archivedByName: string
  archivedByTime: string
  archiveWarnTitle: string
  archiveWarnText: string
  archiveOKTitle: string
  archiveOKComment: string
  countApprove: string
  countApprovedById: string
  countApprovedByName: string
  countApprovedByTime: string
  countApproveTitle: string
  countApproveWarnTitle: string
  countApproveWarnText: string
  countApproveOKTitle: string
  countApproveOKComment: string
  inProcess: string
  inProcessTitle: string
  inProcessById: string
  inProcessByName: string
  inProcessByTime: string
  deliveryDone: string
  deliveryDoneTitle: string
  deliveryDoneById: string
  deliveryDoneByName: string
  deliveryDoneByTime: string
  deliveryDoneWarnTitle: string
  deliveryDoneWarnText: string
  deliveryDoneNotifyMessage: string
  processDone: string
  processDoneTitle: string
  processDoneById: string
  processDoneByName: string
  processDoneByTime: string
  processDoneWarnTitle: string
  processDoneWarnText: string
  reInit: string
  reInitTitle: string
  reInitById: string
  reInitByName: string
  reInitByTime: string
  reInitWarnTitle: string
  reInitWarnText: string
  reInitOKTitle: string
  reInitOKComment: string
  reInitNotifyMessage: string
  setDeliveryCompleteWarnTitle: string
  setDeliveryCompleteWarnText: string
  setDeliveryCompleteOKTitle: string
  setDeliveryCompleteOKComment: string
  setCompleteWarnTitle: string
  setCompletedById: string
  setCompletedByName: string
  setCompletedByTime: string
  setCompleteWarnText: string
  setCompleteOKTitle: string
  setCompleteOKComment: string
  /** Optional catch-all for dynamically-added i18n keys. */
  [key: string]: string
}

/** Settings passed to {@link setI18nActionNode}. */
export interface SetI18nActionNodeSettings {
  /** jQuery.i18n instance (or compatible). */
  i18n: unknown
  /** Callback invoked with the loaded label map. */
  callback: (labelObj: ActionCodeNodeLabel) => void
}

// ── Label-object factory ──────────────────────────────────────────────────────

/**
 * Default label object used by action-code-node components.
 * All fields are initialised to empty strings; call {@link setI18nProperties}
 * to populate them from the i18n properties file.
 */
export const defLabelObj: ActionCodeNodeLabel = {
  submit: '',
  submitTitle: '',
  submittedById: '',
  submittedByName: '',
  submittedByTime: '',
  submitWarnTitle: '',
  submitWarnText: '',
  submitOKTitle: '',
  submitOKComment: '',
  submitNotifyMessage: '',
  revokeSubmit: '',
  revokeSubmitTitle: '',
  revokeSubmitWarnTitle: '',
  revokeSubmitWarnText: '',
  revokeSubmitOKTitle: '',
  revokeSubmitOKComment: '',
  rejectApprove: '',
  rejectApproveTitle: '',
  rejectApprovedById: '',
  rejectApprovedByName: '',
  rejectApprovedByTime: '',
  rejectApproveWarnTitle: '',
  rejectApproveWarnText: '',
  rejectApproveOKTitle: '',
  rejectApproveOKComment: '',
  approve: '',
  approveTitle: '',
  approvedById: '',
  approvedByName: '',
  approvedByTime: '',
  approveWarnTitle: '',
  approveWarnText: '',
  approveOKTitle: '',
  approveOKComment: '',
  approveNotifyMessage: '',
  active: '',
  activeTitle: '',
  activeById: '',
  activeByName: '',
  activeByTime: '',
  activeWarnTitle: '',
  activeWarnText: '',
  activeOKTitle: '',
  activeOKComment: '',
  activeNotifyMessage: '',
  archive: '',
  archiveTitle: '',
  archivedById: '',
  archivedByName: '',
  archivedByTime: '',
  archiveWarnTitle: '',
  archiveWarnText: '',
  archiveOKTitle: '',
  archiveOKComment: '',
  countApprove: '',
  countApprovedById: '',
  countApprovedByName: '',
  countApprovedByTime: '',
  countApproveTitle: '',
  countApproveWarnTitle: '',
  countApproveWarnText: '',
  countApproveOKTitle: '',
  countApproveOKComment: '',
  inProcess: '',
  inProcessTitle: '',
  inProcessById: '',
  inProcessByName: '',
  inProcessByTime: '',
  deliveryDone: '',
  deliveryDoneTitle: '',
  deliveryDoneById: '',
  deliveryDoneByName: '',
  deliveryDoneByTime: '',
  deliveryDoneWarnTitle: '',
  deliveryDoneWarnText: '',
  deliveryDoneNotifyMessage: '',
  processDone: '',
  processDoneTitle: '',
  processDoneById: '',
  processDoneByName: '',
  processDoneByTime: '',
  processDoneWarnTitle: '',
  processDoneWarnText: '',
  reInit: '',
  reInitTitle: '',
  reInitById: '',
  reInitByName: '',
  reInitByTime: '',
  reInitWarnTitle: '',
  reInitWarnText: '',
  reInitOKTitle: '',
  reInitOKComment: '',
  reInitNotifyMessage: '',
  setDeliveryCompleteWarnTitle: '',
  setDeliveryCompleteWarnText: '',
  setDeliveryCompleteOKTitle: '',
  setDeliveryCompleteOKComment: '',
  setCompleteWarnTitle: '',
  setCompletedById: '',
  setCompletedByName: '',
  setCompletedByTime: '',
  setCompleteWarnText: '',
  setCompleteOKTitle: '',
  setCompleteOKComment: '',
}

// ── Label accessor ────────────────────────────────────────────────────────────

/**
 * Returns the default action-code-node label object.
 *
 * Callers that need an isolated copy should spread / clone the result.
 */
export function getDefLabel(): ActionCodeNodeLabel {
  return defLabelObj
}

// ── i18n helpers ──────────────────────────────────────────────────────────────

/**
 * Convenience wrapper that loads the `DocActionNode` properties file and passes
 * the built-in {@link setI18nProperties} callback.
 *
 * @param i18n - jQuery.i18n instance (or compatible).
 *
 * @remarks
 * TODO: replace legacy jQuery.i18n when ported.
 */
export function setI18nActionNodeWrapper(i18n: unknown): void {
  setI18nActionNode(i18n, setI18nProperties)
}

/**
 * Loads the `DocActionNode` i18n properties file via the supplied `i18n`
 * instance and calls `callback` with the loaded label map.
 *
 * @param i18n     - jQuery.i18n instance (or compatible).
 * @param callback - Function to invoke once i18n is loaded.
 * @returns The return value of `i18n.properties` (typically a jQuery promise).
 *
 * @remarks
 * TODO: replace `getI18nRootPath` / `getLan` globals and jQuery.i18n when ported.
 */
export function setI18nActionNode(
  i18n: unknown,
  callback: (labelObj: ActionCodeNodeLabel) => void
): unknown {
  // TODO: replace getI18nRootPath / getLan globals when ported
  const getI18nRootPath = (globalThis as unknown as Record<string, Function>)['getI18nRootPath']
  const getLan = (globalThis as unknown as Record<string, Function>)['getLan']

  return (i18n as Record<string, Function>)['properties']?.({
    name: 'DocActionNode',
    path: getI18nRootPath?.() + 'foundation/',
    mode: 'map',
    cache: true,
    language: getLan?.(),
    callback,
  })
}

/**
 * Reflectively populates all string fields of `labelObj` from the loaded i18n
 * map, then attaches Bootstrap tooltips to the standard action buttons.
 *
 * @param labelObj - The label object to populate (mutated in place).
 *
 * @remarks
 * - Uses `ServiceUtilityHelper.setI18nReflective` from `@/utils/ServiceUtilityHelper`.
 * - jQuery tooltip calls – TODO: replace jQuery when ported.
 * - `$.i18n.prop` global – TODO: replace when ported.
 */
export function setI18nProperties(labelObj: ActionCodeNodeLabel): void {
  const $ = (globalThis as unknown as Record<string, unknown>)['$'] as
    | Record<string, unknown>
    | undefined

  // TODO: replace ServiceUtilityHelper.setI18nReflective with migrated helper when ported
  const ServiceUtilityHelper = (
    globalThis as unknown as Record<string, Record<string, Function> | undefined>
  )['ServiceUtilityHelper']
  ServiceUtilityHelper?.['setI18nReflective']?.(
    labelObj as unknown as Record<string, unknown>,
    ($ as Record<string, Function> | undefined)?.['i18n']?.['prop'],
    true
  )

  // TODO: replace jQuery tooltip calls when ported
  const $fn = $ as Record<string, Function> | undefined
  $fn?.('button.approve').tooltip({ title: labelObj.approveTitle })
  $fn?.('button.countApprove').tooltip({ title: labelObj.countApproveTitle })
  $fn?.('button.rejectApprove').tooltip({ title: labelObj.rejectApproveTitle })
  $fn?.('button.submit').tooltip({ title: labelObj.submitTitle })
  $fn?.('button.revokeSubmit').tooltip({ title: labelObj.revokeSubmitTitle })
  $fn?.('button.setComplete').tooltip({ title: labelObj.setCompleteOKTitle })
}

// ── Namespace export (drop-in replacement for legacy global) ──────────────────

/**
 * Namespace object matching the legacy `ServiceActionCodeNodeHelper.xxx()` call
 * style.  Prefer importing the named functions directly where possible.
 */
export const ServiceActionCodeNodeHelper = {
  defLabelObj,
  getDefLabel,
  setI18nActionNodeWrapper,
  setI18nActionNode,
  setI18nProperties,
} as const
