/**
 * ServiceExceptionHelper
 *
 * Ported from the legacy ServiceHttpRequestHelper.js (originally a plain JS class).
 * Provides typed exception raising, handling, and i18n label resolution for
 * service-layer errors.
 *
 * Original location: src/components/ServiceHttpRequestHelper.js
 */

import { extendObject } from '@/utils/ServiceUtilityHelper'

// ── Types ─────────────────────────────────────────────────────────────────────

/** The two built-in exception class identifiers supported by the helper. */
export type ExceptionTypeName = 'ServiceError' | 'AsyncControlException'

/** Category controlling how a caught exception is surfaced to the user. */
export type HandleCategoryName = 'skip' | 'console' | 'messageContainer'

/**
 * Settings passed to `raiseException`.
 */
export interface RaiseExceptionSettings {
  /** The type of exception to construct (maps to a legacy exception class). */
  exceptionType: ExceptionTypeName
  /** The error code string used when constructing the exception. */
  errorCode: string
  /**
   * Optional context string; defaults to `errorCode` when not supplied.
   */
  context?: string
  /**
   * Optional array of substitution parameters attached to the exception via
   * `setParas`.
   */
  paras?: unknown[]
}

/**
 * Settings passed to `handleException`.
 */
export interface HandleExceptionSettings {
  /** How the exception should be surfaced. */
  handleCategory: HandleCategoryName
  /** The caught exception object. */
  exception: LegacyException
  /** Selector / DOM element string for the message container (used with `messageContainer` category). */
  messageContainer?: string
  /** Value container selector for the validator integration. */
  valueContainer?: string
  /** Resolved message (populated internally by `handleException`). */
  message?: string
}

/**
 * Minimal shape of a legacy service exception instance.
 * Full implementations live in the legacy JS runtime; this interface covers
 * only the properties accessed here.
 */
export interface LegacyException {
  name?: string
  errorCode?: string
  message?: string
  /** Present on `ServiceError` subclass instances. */
  get18nProperty?: () => I18nSettings
  getErrorCode?: () => string
  getParas?: () => unknown[] | null | undefined
  setParas?: (paras: unknown[]) => void
}

/**
 * i18n settings shape returned by `exception.get18nProperty()`.
 */
export interface I18nSettings {
  label?: Record<string, unknown>
  i18nPath?: string
  mainName?: string
  configList?: Array<{ name: string; i18nPath: string }>
}

/**
 * Settings passed to `setI18nProperties`.
 */
export interface SetI18nPropertiesSettings {
  i18nSettings: I18nSettings
  fnCallback: (oSettings: Record<string, unknown>) => void
}

// ── Constants ─────────────────────────────────────────────────────────────────

/** Enumeration of supported exception type names. */
export const EXCEPTION_TYPE = {
  ServiceError: 'ServiceError' as ExceptionTypeName,
  AsyncControlException: 'AsyncControlException' as ExceptionTypeName,
} as const

/** Enumeration of exception handling categories. */
export const HANDLE_CATEGORY = {
  SKIP: 'skip' as HandleCategoryName,
  CONSOLE: 'console' as HandleCategoryName,
  MESSAGE_CONTAINER: 'messageContainer' as HandleCategoryName,
} as const

// ── Exception class resolution ────────────────────────────────────────────────

/**
 * Returns the legacy constructor function for the given `exceptionType`.
 * Both `ServiceError` and `AsyncControlException` are legacy globals expected
 * to exist in the runtime environment.
 *
 * @param exceptionType - One of the `EXCEPTION_TYPE` values.
 * @returns The constructor, or `undefined` if not found in the global scope.
 */
export function getExceptionClass(
  exceptionType: ExceptionTypeName
): (new (...args: unknown[]) => LegacyException) | undefined {
  // TODO: replace with proper imports when legacy globals are ported
  const g = window as Record<string, unknown>
  if (exceptionType === EXCEPTION_TYPE.ServiceError) {
    return g['ServiceError'] as (new (...args: unknown[]) => LegacyException) | undefined
  }
  if (exceptionType === EXCEPTION_TYPE.AsyncControlException) {
    return g['AsyncControlException'] as (new (...args: unknown[]) => LegacyException) | undefined
  }
  return undefined
}

// ── Exception raising ─────────────────────────────────────────────────────────

/**
 * Constructs and throws an exception of the specified type.
 * If `paras` are supplied they are attached via `exceptionIns.setParas(paras)`
 * and logged to the console before throwing.
 *
 * @param oSettings - Configuration for the exception to raise.
 * @throws The constructed exception instance.
 */
export function raiseException(oSettings: RaiseExceptionSettings): never {
  const { exceptionType, errorCode, paras } = oSettings
  const context = oSettings.context ?? errorCode
  const ExceptionClass = getExceptionClass(exceptionType)
  if (!ExceptionClass) {
    throw new Error(`Unknown exception type: ${exceptionType}`)
  }
  const exceptionIns = new ExceptionClass(errorCode, context)
  if (paras) {
    console.log(
      `Exception Class:[${exceptionIns.name}] error code:]${exceptionIns.errorCode}]   parameters:${paras}`
    )
    exceptionIns.setParas?.(paras)
  }
  throw exceptionIns
}

// ── Exception handling ────────────────────────────────────────────────────────

/**
 * Handles a caught exception according to the specified `handleCategory`.
 *
 * - `skip`             → no-op.
 * - `console`          → logs to `console.error`.
 * - `messageContainer` → calls `ServiceValidatorHelper.throwErrorMessageWrap`
 *                        (stubbed until that helper is available).
 *
 * When `exception.get18nProperty` is defined (standard service exception), the
 * i18n label is resolved before displaying the message; otherwise
 * `exception.message` is used directly.
 *
 * @param oSettings - Handling configuration including the exception and category.
 */
export function handleException(oSettings: HandleExceptionSettings): void {
  const { handleCategory, exception } = oSettings
  if (handleCategory === HANDLE_CATEGORY.SKIP) {
    return
  }
  if (exception.get18nProperty) {
    // Standard service exception: resolve i18n label then handle
    setI18nProperties(exception.get18nProperty(), (i18nResult) => {
      const label = (i18nResult.label ?? i18nResult.labelObject) as Record<string, unknown> | undefined
      // TODO: replace ServiceStringHelper.formatStrings when ServiceStringHelper is imported
      const rawMessage = label ? (label[exception.getErrorCode?.() ?? ''] as string | undefined) : undefined
      const paras = exception.getParas?.()
      let message: string | undefined = rawMessage
      if (paras && Array.isArray(paras) && paras.length > 0 && rawMessage) {
        // TODO: replace with ServiceStringHelper.formatStrings(message, paras) when ported
        message = paras.reduce<string>(
          (acc, para) => acc.replace('[%S]', String(para)),
          rawMessage
        )
      }
      const inner: HandleExceptionSettings = { ...oSettings, message, exception }
      handleExceptionCore(inner)
    })
  } else {
    const inner: HandleExceptionSettings = { ...oSettings, message: exception.message, exception }
    handleExceptionCore(inner)
  }
}

/**
 * Core dispatcher: routes to the appropriate output channel after the message
 * has been resolved.
 *
 * @param oSettings - Settings including the resolved `message` and `exception`.
 */
export function handleExceptionCore(oSettings: HandleExceptionSettings): void {
  const { handleCategory, message, exception } = oSettings
  if (handleCategory === HANDLE_CATEGORY.MESSAGE_CONTAINER) {
    // TODO: replace with ServiceValidatorHelper.throwErrorMessageWrap when ported
    const container = oSettings.messageContainer ?? '.main.message-container'
    console.warn(
      '[ServiceExceptionHelper] throwErrorMessageWrap stub — replace with ServiceValidatorHelper when ported.',
      { container, message, context: exception.errorCode ?? message }
    )
  }
  if (handleCategory === HANDLE_CATEGORY.CONSOLE) {
    console.error(message)
  }
}

// ── i18n utilities ────────────────────────────────────────────────────────────

/**
 * Returns the base label object populated with empty strings.
 * This is extended with resource-specific i18n values at runtime.
 */
export function getBaseLabelObject(): Record<string, string> {
  return {
    typeSystemError: '',
    paraSystemWrong: '',
    embActionError: '',
    paraWrongPreStatus: '',
    paraWrongConfig: '',
    paraMissConfig: '',
    typeNoSelectItem: '',
    typeNoValidData: '',
    paraMissConfigSpecifer: '',
    para2OverAmountPreprofDoc: '',
  }
}

/**
 * Merges `i18nSettings.label` with the base label object, builds the config
 * list (always prepending a `ServiceError / systemResource` entry), and
 * delegates to `ServiceUtilityHelper.setNodeI18nPropertiesByConfig`.
 *
 * @param i18nSettings - i18n label/config from the exception.
 * @param fnCallback   - Invoked with the resolved label settings object.
 *
 * @remarks
 * `ServiceUtilityHelper.setNodeI18nPropertiesByConfig` is not yet migrated.
 * This call is stubbed until that method is available.
 */
export function setI18nProperties(
  i18nSettings: I18nSettings,
  fnCallback: (oSettings: Record<string, unknown>) => void
): void {
  const labelObject = extendObject(
    getBaseLabelObject() as Record<string, unknown>,
    (i18nSettings.label ?? {}) as Record<string, unknown>,
    { withEmpty: true }
  ) as Record<string, unknown>

  const i18nPath = i18nSettings.i18nPath ?? 'systemResource'
  let configList: Array<{ name: string; i18nPath: string }> = [
    { name: 'ServiceError', i18nPath: 'systemResource' },
  ]

  // TODO: replace ServiceCollectionsHelper.checkNullList when ServiceCollectionsHelper is ported
  if (i18nSettings.configList && i18nSettings.configList.length > 0) {
    configList = configList.concat(i18nSettings.configList)
  }

  const localI18nConfig = {
    i18nPath,
    mainName: i18nSettings.mainName,
    labelObject,
    configList,
  }

  // TODO: replace with ServiceUtilityHelper.setNodeI18nPropertiesByConfig when ported
  console.warn(
    '[ServiceExceptionHelper] setNodeI18nPropertiesByConfig stub — replace when ServiceUtilityHelper is fully ported.',
    localI18nConfig
  )
  fnCallback({ i18nConfig: localI18nConfig, labelObject })
}

// ── Namespace export (drop-in replacement for legacy global) ──────────────────

/**
 * Namespace object matching the legacy `ServiceExceptionHelper.xxx()` call style.
 * Import this when you need to pass `ServiceExceptionHelper` as a whole to a
 * function that expects the legacy shape.
 *
 * Prefer importing the named functions directly where possible.
 */
export const ServiceExceptionHelper = {
  EXCEPTION_TYPE,
  HANDLE_CATEGORY,
  getExceptionClass,
  raiseException,
  handleException,
  handleExceptionCore,
  getBaseLabelObject,
  setI18nProperties,
} as const
