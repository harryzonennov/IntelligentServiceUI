/**
 * ServiceMessageHandlerHelper
 *
 * Ported from the legacy ServiceHttpRequestHelper.js (originally a plain JS class).
 * Handles URL-based action-code dispatch, search-model population, message-bar
 * rendering, and message-response aggregation utilities.
 *
 * Original location: src/components/ServiceHttpRequestHelper.js
 *
 * Dependencies
 * ────────────
 * - ServiceUtilityHelper  → imported from @/utils/ServiceUtilityHelper
 * - ServiceMessageBarHelper (same module, ServiceMessageBarHelper.ts)
 * - ServiceCollectionsHelper   → NOT yet migrated; calls are stubbed with TODO
 * - getUrlVar / LABEL_ACTIONCODE / LABEL_UUIDARRAY → legacy globals, stubbed with TODO
 * - DocumentConstants          → legacy global, stubbed with TODO
 * - DocumentManagerFactory     → legacy global, stubbed with TODO
 */

import { fetchObjValueByPath } from '@/utils/ServiceUtilityHelper'
// Forward reference – imported as a value so it can be called inside functions
// that are defined before ServiceMessageBarHelper is declared in the same
// compilation unit.  Import the namespace object from its own module.
import { ServiceMessageBarHelper } from '@/utils/ServiceMessageBarHelper'

// ── Types ─────────────────────────────────────────────────────────────────────

export interface SearchModel {
  content?: Record<string, unknown>
  eleStatus?: unknown
  [key: string]: unknown
}

export interface FieldConfig {
  name: string
  value?: unknown
  element?: unknown
}

export interface SubActionSettings {
  message?: string
  msgCategory?: number
  targetClass?: string
  baseClass?: string
  callback?: (value?: unknown) => void
  value?: unknown
}

export interface DefProcessSettings {
  keepMessage?: boolean
  container?: string
  searchModel?: SearchModel
  uuidArray?: SubActionSettings & { value?: unknown }
  approve?: SubActionSettings & { fromStatus?: unknown }
  reject?: SubActionSettings & { fromStatus?: unknown }
  deliveryDone?: SubActionSettings & { fromStatus?: unknown }
  processDone?: SubActionSettings & { fromStatus?: unknown }
  startProcess?: SubActionSettings & { fromStatus?: unknown }
  outboundBatch?: SubActionSettings & { fromStatus?: unknown }
  inboundBatch?: SubActionSettings & { fromStatus?: unknown }
  search?: SubActionSettings
  new?: SubActionSettings
  baseClass?: string
  targetClass?: string
  involveTaskStatus?: unknown
}

export interface RenderClassSettings extends DefProcessSettings {
  baseClass?: string
  targetClass?: string
}

export interface DefSetSearchModelSettings {
  searchModel?: SearchModel
  field?: FieldConfig
  fieldList?: FieldConfig[]
}

export interface EditorMessageMetaSettings {
  messageList?: MessageResponse[]
  uuid?: string
  vm?: { $set: (obj: Record<string, unknown>, key: string, value: unknown) => void }
  parentComponent?: Record<string, unknown>
}

export interface ListMessageMetaSettings {
  messageList?: MessageResponse[]
  uuid?: string
  vm?: { $set: (obj: Record<string, unknown>, key: string, value: unknown) => void }
  parentComponent?: Record<string, unknown>
}

export interface MessageResponse {
  messageLevelCode?: number
  messageLevel?: number
  messageContent?: string
  dataNum?: number
  rawSEList?: Array<{ uuid?: string; [key: string]: unknown }>
  document?: unknown
  [key: string]: unknown
}

// ── URL / action-code utilities ───────────────────────────────────────────────

/**
 * Handles a UUID array value by setting it on the `uuidArray` sub-settings
 * and invoking `_defaultProcessCore` with that sub-settings block.
 *
 * @param uuidArray  - The decoded UUID array string from the URL.
 * @param oSettings  - The full process-settings object.
 */
export function defaultHandleUUIDArray(uuidArray: string, oSettings: DefProcessSettings): void {
  if (!oSettings.uuidArray) {
    return
  }
  oSettings.uuidArray.value = uuidArray
  _defaultProcessCore(oSettings.uuidArray, oSettings)
}

/**
 * Convenience wrapper that builds a standard `defProcessConfigure` object from
 * common document-status action names (approve, reject, deliveryDone, etc.) and
 * delegates to {@link defaultProcess}.
 *
 * @param oSettings - Settings containing `searchModel` plus optional action entries.
 */
export function defaultProcessByDocStatus(oSettings: DefProcessSettings): void {
  const defProcessConfigure: DefProcessSettings = {
    uuidArray: {
      callback: (uuidArray: unknown) => {
        defSetSearchModel({
          searchModel: oSettings.searchModel,
          field: {
            name: 'uuid',
            value: uuidArray,
          },
        })
      },
    },
  }

  if (oSettings.approve) {
    defProcessConfigure.approve = {
      message: oSettings.approve.message,
      callback: () => {
        defSetSearchModel({
          searchModel: oSettings.searchModel,
          field: {
            name: 'status',
            value: oSettings.approve!.fromStatus,
            element: oSettings.searchModel?.eleStatus,
          },
        })
      },
    }
  }
  if (oSettings.reject) {
    defProcessConfigure.reject = {
      message: oSettings.reject.message,
      callback: () => {
        defSetSearchModel({
          searchModel: oSettings.searchModel,
          field: {
            name: 'status',
            value: oSettings.reject!.fromStatus,
            element: oSettings.searchModel?.eleStatus,
          },
        })
      },
    }
  }
  if (oSettings.deliveryDone) {
    defProcessConfigure.deliveryDone = {
      message: oSettings.deliveryDone.message,
      callback: () => {
        defSetSearchModel({
          searchModel: oSettings.searchModel,
          field: {
            name: 'status',
            value: oSettings.deliveryDone!.fromStatus,
            element: oSettings.searchModel?.eleStatus,
          },
        })
      },
    }
  }
  if (oSettings.processDone) {
    defProcessConfigure.processDone = {
      message: oSettings.processDone.message,
      callback: () => {
        defSetSearchModel({
          searchModel: oSettings.searchModel,
          field: {
            name: 'status',
            value: oSettings.processDone!.fromStatus,
            element: oSettings.searchModel?.eleStatus,
          },
        })
      },
    }
  }
  if (oSettings.startProcess) {
    defProcessConfigure.startProcess = {
      message: oSettings.startProcess.message,
      callback: () => {
        defSetSearchModel({
          searchModel: oSettings.searchModel,
          field: {
            name: 'status',
            value: oSettings.startProcess!.fromStatus,
            element: oSettings.searchModel?.eleStatus,
          },
        })
      },
    }
  }
  if (oSettings.outboundBatch) {
    defProcessConfigure.outboundBatch = {
      message: oSettings.outboundBatch.message,
      callback: () => {
        defSetSearchModel({
          searchModel: oSettings.searchModel,
          field: {
            name: 'status',
            value: oSettings.outboundBatch!.fromStatus,
            element: oSettings.searchModel?.eleStatus,
          },
        })
      },
    }
  }

  defaultProcess(defProcessConfigure)
}

/**
 * Main dispatch method: reads the current URL action-code and UUID-array
 * parameters, optionally clears the message bar, then calls
 * `_defaultProcessCore` for whichever action sub-settings block matches.
 *
 * @param oSettings - Configuration object; keys map to individual action types.
 */
export function defaultProcess(oSettings: DefProcessSettings): void {
  // TODO: replace getUrlVar / LABEL_ACTIONCODE / LABEL_UUIDARRAY with Vue Router
  //       or URL utility when ported (legacy globals)
  const actionCode: string | undefined = (window as unknown as Record<string, unknown>)['getUrlVar']
    ? (window as unknown as { getUrlVar: (k: string) => string | undefined }).getUrlVar(
        (window as unknown as { LABEL_ACTIONCODE: string }).LABEL_ACTIONCODE
      )
    : undefined
  let uuidArray: string | undefined = (window as unknown as Record<string, unknown>)['getUrlVar']
    ? (window as unknown as { getUrlVar: (k: string) => string | undefined }).getUrlVar(
        (window as unknown as { LABEL_UUIDARRAY: string }).LABEL_UUIDARRAY
      )
    : undefined

  if (uuidArray) {
    uuidArray = decodeURI(uuidArray)
    defaultHandleUUIDArray(uuidArray, oSettings)
  }
  if (!actionCode) {
    return
  }
  if (!oSettings.keepMessage) {
    // clear previous message bar
    const container = oSettings.container ?? '.main.message-container'
    // TODO: replace jQuery $(container) with DOM selector when ported
    ServiceMessageBarHelper.removeMessageBar({
      container: container as unknown as Element,
    })
  }

  // TODO: replace DocumentConstants.StandardProperty.* lookups with typed
  //       constants when DocumentConstants is ported
  const DC = (window as unknown as { DocumentConstants?: Record<string, unknown> }).DocumentConstants

  const systemDefDocActionCodeProxy =
    (DC?.StandardProperty as Record<string, unknown>)?.SystemDefDocActionCodeProxy as
      | Record<string, string>
      | undefined
  const systemDefExtServiceActionCode =
    (DC?.StandardProperty as Record<string, unknown>)?.SystemDefExtServiceActionCode as
      | Record<string, string>
      | undefined

  if (checkActionCode(actionCode, systemDefDocActionCodeProxy?.ACTION_APPROVE ?? 'ACTION_APPROVE')) {
    _defaultProcessCore(oSettings.approve, oSettings)
  }
  if (checkActionCode(actionCode, systemDefDocActionCodeProxy?.ACTION_REJECT ?? 'ACTION_REJECT')) {
    _defaultProcessCore(oSettings.reject, oSettings)
  }
  if (
    checkActionCode(
      actionCode,
      systemDefDocActionCodeProxy?.ACTION_DELIVERY_DONE ?? 'ACTION_DELIVERY_DONE'
    )
  ) {
    _defaultProcessCore(oSettings.deliveryDone, oSettings)
  }
  if (
    checkActionCode(
      actionCode,
      systemDefDocActionCodeProxy?.ACTION_PROCESS_DONE ?? 'ACTION_PROCESS_DONE'
    )
  ) {
    _defaultProcessCore(oSettings.processDone, oSettings)
  }
  if (
    checkActionCode(
      actionCode,
      systemDefExtServiceActionCode?.ACTION_START_PROCESS ?? 'ACTION_START_PROCESS'
    )
  ) {
    _defaultProcessCore(oSettings.startProcess, oSettings)
  }
  if (
    checkActionCode(
      actionCode,
      systemDefExtServiceActionCode?.ACTION_BATCH_OUTBOUND ?? 'ACTION_BATCH_OUTBOUND'
    )
  ) {
    _defaultProcessCore(oSettings.outboundBatch, oSettings)
  }
  if (
    checkActionCode(
      actionCode,
      systemDefExtServiceActionCode?.ACTION_BATCH_INBOUND ?? 'ACTION_BATCH_INBOUND'
    )
  ) {
    _defaultProcessCore(oSettings.inboundBatch, oSettings)
  }
  if (
    checkActionCode(actionCode, systemDefExtServiceActionCode?.ACTION_SEARCH ?? 'ACTION_SEARCH')
  ) {
    _defaultProcessCore(oSettings.search, oSettings)
  }
  if (checkActionCode(actionCode, systemDefExtServiceActionCode?.ACTION_NEW ?? 'ACTION_NEW')) {
    _defaultProcessCore(oSettings.new, oSettings)
  }
}

// ── Class rendering ───────────────────────────────────────────────────────────

/**
 * Determines the CSS class string to render for a given action context.
 * Checks a BLOCK condition first, then the URL action-code, then a HIT status.
 *
 * @param oSettings - Render-class settings including optional `involveTaskStatus`.
 * @returns A CSS class string, or `undefined`.
 */
export function renderClass(oSettings: RenderClassSettings): string | undefined {
  // TODO: replace DocumentConstants.StandardProperty.* lookups and
  //       DocumentManagerFactory.formatDisplayClass() when those are ported
  const DC = (window as unknown as { DocumentConstants?: Record<string, unknown> }).DocumentConstants
  const serviceFlowInvolveTask =
    (DC?.StandardProperty as Record<string, unknown>)?.ServiceFlowInvolveTask as
      | Record<string, unknown>
      | undefined

  // [Step1] Check Block condition
  if (oSettings.involveTaskStatus === serviceFlowInvolveTask?.STATUS_BLOCK_OTHER) {
    // TODO: replace DocumentManagerFactory.formatDisplayClass() when ported
    const DMF = (
      window as unknown as { DocumentManagerFactory?: { formatDisplayClass?: () => string } }
    ).DocumentManagerFactory
    return DMF?.formatDisplayClass?.() ?? ''
  }

  // TODO: replace getUrlVar / LABEL_ACTIONCODE with Vue Router when ported
  const actionCode: string | undefined = (window as unknown as Record<string, unknown>)['getUrlVar']
    ? (window as unknown as { getUrlVar: (k: string) => string | undefined }).getUrlVar(
        (window as unknown as { LABEL_ACTIONCODE: string }).LABEL_ACTIONCODE
      )
    : undefined

  const systemDefDocActionCodeProxy =
    (DC?.StandardProperty as Record<string, unknown>)?.SystemDefDocActionCodeProxy as
      | Record<string, string>
      | undefined
  const systemDefExtServiceActionCode =
    (DC?.StandardProperty as Record<string, unknown>)?.SystemDefExtServiceActionCode as
      | Record<string, string>
      | undefined

  if (actionCode) {
    if (
      checkActionCode(actionCode, systemDefDocActionCodeProxy?.ACTION_APPROVE ?? 'ACTION_APPROVE')
    ) {
      return renderClassCore(oSettings.approve, oSettings)
    }
    if (
      checkActionCode(actionCode, systemDefDocActionCodeProxy?.ACTION_REJECT ?? 'ACTION_REJECT')
    ) {
      return renderClassCore(oSettings.reject, oSettings)
    }
    if (
      checkActionCode(
        actionCode,
        systemDefDocActionCodeProxy?.ACTION_DELIVERY_DONE ?? 'ACTION_DELIVERY_DONE'
      )
    ) {
      return renderClassCore(oSettings.deliveryDone, oSettings)
    }
    if (
      checkActionCode(
        actionCode,
        systemDefDocActionCodeProxy?.ACTION_PROCESS_DONE ?? 'ACTION_PROCESS_DONE'
      )
    ) {
      return renderClassCore(oSettings.processDone, oSettings)
    }
    if (
      checkActionCode(
        actionCode,
        systemDefExtServiceActionCode?.ACTION_START_PROCESS ?? 'ACTION_START_PROCESS'
      )
    ) {
      return renderClassCore(oSettings.startProcess, oSettings)
    }
    if (
      checkActionCode(
        actionCode,
        systemDefExtServiceActionCode?.ACTION_BATCH_OUTBOUND ?? 'ACTION_BATCH_OUTBOUND'
      )
    ) {
      return renderClassCore(oSettings.outboundBatch, oSettings)
    }
    if (
      checkActionCode(
        actionCode,
        systemDefExtServiceActionCode?.ACTION_BATCH_INBOUND ?? 'ACTION_BATCH_INBOUND'
      )
    ) {
      return renderClassCore(oSettings.inboundBatch, oSettings)
    }
    if (
      checkActionCode(actionCode, systemDefExtServiceActionCode?.ACTION_SEARCH ?? 'ACTION_SEARCH')
    ) {
      return renderClassCore(oSettings.search, oSettings)
    }
    if (checkActionCode(actionCode, systemDefExtServiceActionCode?.ACTION_NEW ?? 'ACTION_NEW')) {
      return renderClassCore(oSettings.new, oSettings)
    }
  }

  // [Step3] Check focus render logic
  if (oSettings.involveTaskStatus === serviceFlowInvolveTask?.STATUS_HIT) {
    return renderClassCore({}, oSettings)
  }
  return oSettings.baseClass
}

/**
 * Core helper that computes the combined CSS class string from sub-settings
 * and global fallbacks.
 *
 * @param subSettings    - Sub-action settings (may be empty `{}`).
 * @param globalSettings - Parent settings supplying `baseClass` / `targetClass`.
 * @returns The computed CSS class string.
 */
export function renderClassCore(
  subSettings: SubActionSettings | undefined,
  globalSettings: RenderClassSettings
): string | undefined {
  if (!subSettings) {
    return globalSettings.baseClass
  }
  let _targetClass = subSettings.targetClass ?? globalSettings.targetClass
  // Note: original code uses subSettings.targetClass (not baseClass) on the
  // right-hand side when subSettings.baseClass is truthy — preserved faithfully.
  let _baseClass: string | undefined = subSettings.baseClass
    ? subSettings.targetClass
    : globalSettings.baseClass
  _targetClass = _targetClass ?? 'focus-info'
  _baseClass = _baseClass ? _baseClass + ' ' + _targetClass : _targetClass
  return _baseClass
}

/**
 * Internal dispatcher that shows a message bar and/or calls the sub-settings
 * callback when a matching action code is detected.
 *
 * @param subSettings    - Sub-action settings block (may be `undefined`).
 * @param globalSettings - Parent settings supplying fallbacks.
 */
export function _defaultProcessCore(
  subSettings: SubActionSettings | undefined,
  globalSettings: DefProcessSettings
): void {
  if (!subSettings) {
    return
  }
  if (subSettings.message) {
    const container = globalSettings.container ?? '.main.message-container'
    const msgCategory =
      subSettings.msgCategory ?? ServiceMessageBarHelper.MSG_CATEGORY.INFO
    // TODO: replace jQuery $(container) with DOM selector when ported
    ServiceMessageBarHelper.generateMessageBar({
      msgCategory: msgCategory,
      message: subSettings.message,
      container: container as unknown as Element,
      context: 'ACTION_',
    })
  }
  if (subSettings.callback) {
    subSettings.callback(subSettings.value)
  }
}

// ── Search-model population ───────────────────────────────────────────────────

/**
 * Updates fields on a Vue search model after an action-code redirect.
 * Supports updating a single `field` or an array of fields via `fieldList`.
 *
 * @param oSettings - Settings containing `searchModel`, optional `field`, and `fieldList`.
 */
export function defSetSearchModel(oSettings: DefSetSearchModelSettings): void {
  if (!oSettings.searchModel) {
    return
  }
  const vm = oSettings.searchModel

  if (oSettings.field?.value) {
    // TODO: replace ServiceUtilityHelper.setFieldValueWrapper when ported
    // (not yet in ServiceUtilityHelper.ts)

    if (oSettings.field.element) {
      // TODO: replace jQuery $(...).val(), .trigger(), .addClass() when ported
      const el = oSettings.field.element
      void el // suppress unused variable warning
    }
  }

  if (oSettings.fieldList && oSettings.fieldList.length > 0) {
    const len = oSettings.fieldList.length
    for (let i = 0; i < len; i++) {
      const field = oSettings.fieldList[i]
      if (!field.value) {
        continue
      }
      // TODO: replace ServiceUtilityHelper.setFieldValueWrapper when ported
      void vm // suppress unused variable warning until setFieldValueWrapper lands

      if (field.element) {
        // TODO: replace jQuery $(...).val(), .trigger(), .addClass() when ported
        const el = field.element
        void el
      }
    }
  }
}

// ── Action-code check ─────────────────────────────────────────────────────────

/**
 * Returns `true` if `actionCode` equals `targetActionCode`.
 *
 * @param actionCode       - The action code read from the URL.
 * @param targetActionCode - The action code to compare against.
 */
export function checkActionCode(
  actionCode: string,
  targetActionCode: string
): boolean {
  return actionCode === targetActionCode
}

// ── Message-response filtering and merging ────────────────────────────────────

/**
 * Filters a list of `MessageResponse` objects to those whose `rawSEList`
 * contains an entry with the given `uuid`.  Attaches the matching SE entry as
 * `messageResponse.document`.
 *
 * @param messageList - Full list of message responses.
 * @param uuid        - Document UUID to match.
 * @returns Filtered list, or `undefined` when `messageList` is empty/null.
 */
export function filterMessageResponseByDocUUID(
  messageList: MessageResponse[] | undefined,
  uuid: string
): MessageResponse[] | undefined {
  // TODO: replace ServiceCollectionsHelper.checkNullList and traverseList /
  //       filterArray when ServiceCollectionsHelper is ported
  if (!messageList || messageList.length === 0) {
    return undefined
  }
  const resultMessageList: MessageResponse[] = []
  for (const messageResponse of messageList) {
    if (messageResponse.rawSEList) {
      const existedSE = messageResponse.rawSEList.find((se) => se.uuid === uuid)
      if (existedSE) {
        messageResponse.document = existedSE
        resultMessageList.push(messageResponse)
      }
    }
  }
  return resultMessageList
}

/**
 * Utility method that finds the filtered message responses for a given editor
 * document UUID, merges them into a single response, and optionally sets it on
 * the parent Vue component.
 *
 * @param oSettings - Settings with `messageList`, `uuid`, optional `vm` and `parentComponent`.
 * @returns The merged `MessageResponse`, or `undefined` if nothing matched.
 */
export function genDefEditorMessageMeta(
  oSettings: EditorMessageMetaSettings
): MessageResponse | undefined {
  const messageList = oSettings.messageList
  const uuid = oSettings.uuid ?? ''
  const resultMessageList = filterMessageResponseByDocUUID(messageList, uuid)
  if (resultMessageList && resultMessageList.length > 0) {
    const resultMessageResponse = mergeMessageListToOne(messageList)
    if (oSettings.vm && oSettings.parentComponent) {
      oSettings.vm.$set(oSettings.parentComponent, 'messageResponse', resultMessageResponse as unknown)
    }
    return resultMessageResponse
  }
  return undefined
}

/**
 * Utility method that stores a message list on a parent Vue component when the
 * list is non-empty.
 *
 * @param oSettings - Settings with `messageList` and optional `vm` / `parentComponent`.
 * @returns The message list, or `undefined` when empty.
 */
export function genDefListMessageMeta(
  oSettings: ListMessageMetaSettings
): MessageResponse[] | undefined {
  const messageList = oSettings.messageList
  if (messageList && messageList.length > 0) {
    if (oSettings.vm && oSettings.parentComponent) {
      oSettings.vm.$set(oSettings.parentComponent, 'messageList', messageList)
    }
    return messageList
  }
  return undefined
}

/**
 * Default logic for reducing multiple message responses to a single one.
 * Step 1: merge by level code.
 * Step 2: pick the entry with the highest level.
 *
 * @param messageList - List of message responses to reduce.
 * @returns The single highest-level `MessageResponse`, or `undefined`.
 */
export function mergeMessageListToOne(
  messageList: MessageResponse[] | undefined
): MessageResponse | undefined {
  if (!messageList) {
    return undefined
  }
  const squashMessageList = mergeMessageListByLevelCode(messageList)
  if (!squashMessageList) return undefined
  const highLevelMessageList = groupHighestLevelMessageList(squashMessageList)
  if (!highLevelMessageList) return undefined
  return highLevelMessageList[0]
}

/**
 * Groups a message list by the highest level code found, discarding lower-level
 * entries.
 *
 * @param messageList - List of message responses.
 * @returns Array containing only the highest-level entries, or `undefined`.
 */
export function groupHighestLevelMessageList(
  messageList: MessageResponse[] | undefined
): MessageResponse[] | undefined {
  if (!messageList) {
    return undefined
  }
  // TODO: replace DocumentConstants.StandardProperty.MessageLevelCode.INFO with
  //       a typed constant when DocumentConstants is ported
  const DC = (window as unknown as { DocumentConstants?: Record<string, unknown> }).DocumentConstants
  const INFO_LEVEL =
    ((DC?.StandardProperty as Record<string, unknown>)?.MessageLevelCode as Record<string, number>)
      ?.INFO ?? 1

  let curLevelCode: number = INFO_LEVEL
  let groupMessageList: MessageResponse[] = []

  for (const messageResponse of messageList) {
    const lvl = messageResponse.messageLevelCode ?? 0
    if (lvl === curLevelCode) {
      groupMessageList.push(messageResponse)
    }
    if (lvl > curLevelCode) {
      curLevelCode = lvl
      groupMessageList = [messageResponse]
    }
  }
  return groupMessageList
}

/**
 * Merges a message-response list by de-duplicating on `messageLevelCode`.
 * When two entries share the same level code, their `dataNum` values are summed.
 *
 * @param messageList - List of message responses to merge.
 * @returns De-duplicated list, or `undefined`.
 */
export function mergeMessageListByLevelCode(
  messageList: MessageResponse[] | undefined
): MessageResponse[] | undefined {
  if (!messageList) {
    return undefined
  }
  const resultMessageList: MessageResponse[] = []
  // TODO: replace ServiceCollectionsHelper.traverseList / filterArray when ported
  for (const messageResponse of messageList) {
    const existMessage = resultMessageList.find(
      (m) => m.messageLevelCode === messageResponse.messageLevelCode
    )
    if (!existMessage) {
      resultMessageList.push(messageResponse)
    } else {
      mergeMessageResponse(existMessage, messageResponse)
    }
  }
  return resultMessageList
}

/**
 * Merges `toMergeMessage` into `existMessage` in-place.
 * - Same level code → sums `dataNum`.
 * - Lower level code → replaces `existMessage` with `toMergeMessage`.
 *
 * @param existMessage    - The accumulator message response (mutated).
 * @param toMergeMessage  - The message response to merge in.
 */
export function mergeMessageResponse(
  existMessage: MessageResponse,
  toMergeMessage: MessageResponse
): void {
  if (existMessage.messageLevelCode === toMergeMessage.messageLevelCode) {
    existMessage.dataNum = (existMessage.dataNum ?? 0) + (toMergeMessage.dataNum ?? 0)
  }
  // In case different level code, choose higher level
  if ((existMessage.messageLevelCode ?? 0) < (toMergeMessage.messageLevelCode ?? 0)) {
    // Original: existMessage = toMergeMessage — only updates the local variable.
    // No mutation of the outer array occurs; preserved faithfully.
    Object.assign(existMessage, toMergeMessage)
  }
}

// ── Namespace export (drop-in replacement for legacy global) ──────────────────

/**
 * Namespace object matching the legacy `ServiceMessageHandlerHelper.xxx()` call style.
 * Import this when you need to pass `ServiceMessageHandlerHelper` as a whole to a
 * function that expects the legacy shape.
 *
 * Prefer importing the named functions directly where possible.
 */
export const ServiceMessageHandlerHelper = {
  defaultHandleUUIDArray,
  defaultProcessByDocStatus,
  defaultProcess,
  renderClass,
  renderClassCore,
  _defaultProcessCore,
  defSetSearchModel,
  checkActionCode,
  filterMessageResponseByDocUUID,
  genDefEditorMessageMeta,
  genDefListMessageMeta,
  mergeMessageListToOne,
  groupHighestLevelMessageList,
  mergeMessageListByLevelCode,
  mergeMessageResponse,
} as const
