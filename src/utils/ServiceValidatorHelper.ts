/**
 * ServiceValidatorHelper
 *
 * Ported from the legacy ServiceHttpRequestHelper.js (originally a plain JS class).
 * Provides field-level validation logic, error-message display/clear helpers, and
 * DOM value-container resolution.
 *
 * jQuery / legacy DOM calls are stubbed with TODO comments; $http references
 * are not present in this class.
 *
 * Original location: src/components/ServiceHttpRequestHelper.js
 */

import { checkEmptyValue, getDomElement } from '@/utils/ServiceUtilityHelper'

// ── Types ─────────────────────────────────────────────────────────────────────

/** Numeric identifiers for the built-in validation types. */
export type DefValidType =
  | 1  // NON_EMPTY
  | 2  // POSITIVE
  | 3  // NEGATIVE
  | 4  // NON_EMPTY_ARRAY
  | 5  // NOT_NEGATIVE
  | 6  // NOT_POSITIVE
  | 7  // BOOLEAN_TRUE
  | 8  // HTTP_RESPONSE

/** Numeric identifiers for the value-type classification used during validation. */
export type ValidValueType =
  | 1  // NUMBER
  | 2  // STRING
  | 3  // ARRAY
  | 4  // BOOLEAN
  | 99 // OTHERS

/**
 * Shape of the `validType` sub-object used in validation config entries.
 */
export interface ValidTypeConfig {
  defType: DefValidType
}

/**
 * A single entry in the `configList` passed to `defaultValidateCheckArray`.
 */
export interface ValidateConfigEntry {
  /** Type-based validation rule (alternative to `validFunction`). */
  validType?: ValidTypeConfig
  /** Custom validation function that returns `true` (pass) or `false` (fail). */
  validFunction?: () => boolean
  /** The value being validated. */
  value?: unknown
  /** CSS selector or DOM string for the input element container. */
  valueContainer?: string | string[]
  /** Direct error message string to display on failure. */
  errorMessage?: string
  /** Prefix prepended to the i18n-resolved postfix error message. */
  errorMessagePrefix?: string
  /** CSS selector / string for the message container element. */
  messageContainer?: string
  /** Additional message container selectors to receive the same error. */
  messageContainerArray?: string[]
  /** Context key passed to the message bar for deduplication. */
  context?: string
}

/**
 * Settings accepted by `defaultValidateCheckArray`.
 */
export interface ValidateCheckArraySettings {
  /** Shared message container applied to any entry that omits its own. */
  messageContainer?: string
  /** Shared message container array applied to any entry that omits its own. */
  messageContainerArray?: string[]
  /** Ordered list of individual validation checks to run. */
  configList?: ValidateConfigEntry[]
}

// ── Constants ─────────────────────────────────────────────────────────────────

/** Enumeration of built-in validation types. */
export const DEF_VALID_TYPE = {
  NON_EMPTY: 1 as DefValidType,
  POSITIVE: 2 as DefValidType,
  NEGATIVE: 3 as DefValidType,
  NON_EMPTY_ARRAY: 4 as DefValidType,
  NOT_NEGATIVE: 5 as DefValidType,
  NOT_POSITIVE: 6 as DefValidType,
  BOOLEAN_TRUE: 7 as DefValidType,
  HTTP_RESPONSE: 8 as DefValidType,
} as const

/** Enumeration of value types used internally during validation. */
export const VALID_VALUE_TYPE = {
  NUMBER: 1 as ValidValueType,
  STRING: 2 as ValidValueType,
  ARRAY: 3 as ValidValueType,
  BOOLEAN: 4 as ValidValueType,
  OTHERS: 99 as ValidValueType,
} as const

/**
 * Mutable label object populated at runtime by `_getI18nCommonMap`.
 * Keys correspond to i18n property names.
 */
export const label: Record<string, string> = {
  errorPostNotEmpty: '',
  errorPostPositive: '',
  errorPostNegative: '',
  errorPostNotEmptyArray: '',
  errorPostNotNegative: '',
  errorPostNotPositive: '',
}

// ── Type mapping ──────────────────────────────────────────────────────────────

/**
 * Maps a `DEF_VALID_TYPE` constant to its corresponding `VALID_VALUE_TYPE`.
 *
 * @param validType - One of the `DEF_VALID_TYPE` numeric constants.
 * @returns The matching `VALID_VALUE_TYPE` value.
 */
export function mapValidToValueType(validType: DefValidType): ValidValueType {
  if (
    validType === DEF_VALID_TYPE.POSITIVE ||
    validType === DEF_VALID_TYPE.NEGATIVE ||
    validType === DEF_VALID_TYPE.NOT_POSITIVE ||
    validType === DEF_VALID_TYPE.NOT_NEGATIVE
  ) {
    return VALID_VALUE_TYPE.NUMBER
  }
  if (validType === DEF_VALID_TYPE.BOOLEAN_TRUE) {
    return VALID_VALUE_TYPE.BOOLEAN
  }
  if (validType === DEF_VALID_TYPE.NON_EMPTY_ARRAY) {
    return VALID_VALUE_TYPE.ARRAY
  }
  if (validType === DEF_VALID_TYPE.NON_EMPTY) {
    return VALID_VALUE_TYPE.STRING
  }
  return VALID_VALUE_TYPE.OTHERS
}

// ── Batch validation ──────────────────────────────────────────────────────────

/**
 * Runs every check in `oSettings.configList` in order. Stops and returns
 * `false` on the first failing check; returns `true` when all pass.
 *
 * Any entry that omits `messageContainer` / `messageContainerArray` inherits
 * the shared values from `oSettings`.
 *
 * @param oSettings - Batch validation configuration.
 * @returns `true` when all checks pass, `false` on first failure.
 */
export function defaultValidateCheckArray(oSettings: ValidateCheckArraySettings): boolean {
  if (!oSettings.configList || oSettings.configList.length === 0) return true
  for (let i = 0; i < oSettings.configList.length; i++) {
    const oSet: ValidateConfigEntry = { ...oSettings.configList[i] }
    if (!oSet.messageContainer) {
      oSet.messageContainer = oSettings.messageContainer
    }
    if (!oSet.messageContainerArray) {
      oSet.messageContainerArray = oSettings.messageContainerArray
    }
    const tmpResult = defaultValidateCheck(oSet)
    if (tmpResult === false) return false
  }
  return true
}

/**
 * Runs every check in `oSettings.configList` and returns all entries that
 * fail validation (instead of stopping on the first failure).
 *
 * @param oSettings - Batch validation configuration.
 * @returns Array of failing config entries (empty array when all pass).
 */
export function getDefValidateCheckArray(
  oSettings: ValidateCheckArraySettings
): ValidateConfigEntry[] {
  const resultArray: ValidateConfigEntry[] = []
  if (!oSettings.configList || oSettings.configList.length === 0) return resultArray
  for (let i = 0; i < oSettings.configList.length; i++) {
    const oSet = oSettings.configList[i]
    const tmpResult = defaultValidateCheck(oSet)
    if (tmpResult === false) {
      resultArray.push(oSet)
    }
  }
  return resultArray
}

// ── Single-entry validation ───────────────────────────────────────────────────

/**
 * Evaluates a single validation config entry.
 * On failure → calls `throwErrorMessageWrap` to display an error.
 * On success → calls `_clearMessageWrap` to remove any previous error.
 *
 * @param oSettings - A single validation check configuration.
 * @returns `true` when the check passes, `false` when it fails.
 */
export function defaultValidateCheck(oSettings: ValidateConfigEntry): boolean {
  const checkResult = _checkLogicCore(oSettings)
  const $valueContainer = _getValueContainer(oSettings)
  if (checkResult === false) {
    throwErrorMessageWrap(oSettings, $valueContainer)
    return false
  } else {
    _clearMessageWrap(oSettings, $valueContainer)
    return true
  }
}

// ── Core logic ────────────────────────────────────────────────────────────────

/**
 * Evaluates the validation rule and returns `true` (pass), `false` (fail), or
 * `undefined` when the rule is not applicable / unrecognised.
 *
 * @param oSettings - Validation config entry.
 * @returns `true`, `false`, or `undefined`.
 * @internal
 */
export function _checkLogicCore(oSettings: ValidateConfigEntry): boolean | undefined {
  if (oSettings.validFunction && typeof oSettings.validFunction === 'function') {
    return oSettings.validFunction()
  }
  if (oSettings.validType && oSettings.validType.defType) {
    const valueType = mapValidToValueType(oSettings.validType.defType)

    if (valueType === VALID_VALUE_TYPE.NUMBER) {
      const numberValue = _getNumberValue(oSettings.value)
      if (numberValue !== undefined || numberValue === 0) {
        if (oSettings.validType.defType === DEF_VALID_TYPE.POSITIVE) {
          return (numberValue as number) > 0
        }
        if (oSettings.validType.defType === DEF_VALID_TYPE.NOT_NEGATIVE) {
          return (numberValue as number) >= 0
        }
        if (oSettings.validType.defType === DEF_VALID_TYPE.NEGATIVE) {
          return (numberValue as number) < 0
        }
        if (oSettings.validType.defType === DEF_VALID_TYPE.NOT_POSITIVE) {
          return (numberValue as number) <= 0
        }
      }
    }

    if (valueType === VALID_VALUE_TYPE.STRING) {
      if (oSettings.validType.defType === DEF_VALID_TYPE.NON_EMPTY) {
        return !checkEmptyValue(oSettings.value)
      }
    }

    if (valueType === VALID_VALUE_TYPE.ARRAY) {
      if (oSettings.validType.defType === DEF_VALID_TYPE.NON_EMPTY_ARRAY) {
        const arr = oSettings.value as unknown[] | null | undefined
        if (!arr || arr.length === 0) return false
      }
    }

    if (valueType === VALID_VALUE_TYPE.BOOLEAN) {
      if (oSettings.validType.defType === DEF_VALID_TYPE.BOOLEAN_TRUE) {
        return oSettings.value === true
      }
    }

    if (valueType === VALID_VALUE_TYPE.OTHERS) {
      if (oSettings.validType.defType === DEF_VALID_TYPE.HTTP_RESPONSE) {
        // TODO: replace with ServiceUtilityHelper.checkHTTPResponseCode when ported
        const errorCode = (oSettings.value as Record<string, unknown> | undefined)?.errorCode
        console.warn(
          '[ServiceValidatorHelper] checkHTTPResponseCode stub — replace with ServiceUtilityHelper when ported.',
          { errorCode }
        )
        return undefined
      }
    }
  }
  return undefined
}

/**
 * Coerces `rawValue` to a number if possible; returns `undefined` otherwise.
 *
 * @param rawValue - The raw value to coerce.
 * @internal
 */
export function _getNumberValue(rawValue: unknown): number | undefined {
  if (typeof rawValue === 'number') return rawValue
  if (rawValue !== null && rawValue !== undefined && !isNaN(rawValue as number)) {
    return (rawValue as number) * 1
  }
  return undefined
}

// ── Error display / clear ─────────────────────────────────────────────────────

/**
 * Adds the `parsley-error` CSS class to the value container element(s) and
 * displays an error message bar in `oSettings.messageContainer`.
 *
 * jQuery `.toggleClass()` calls are stubbed with `TODO` comments.
 * `ServiceMessageBarHelper.generateMessageBar` is stubbed until that helper
 * is ported.
 *
 * @param oSettings        - Validation config including the error message.
 * @param $valueContainer  - Resolved DOM element selector(s) (may be `undefined`).
 */
export function throwErrorMessageWrap(
  oSettings: ValidateConfigEntry,
  $valueContainer?: string | string[]
): void {
  // TODO: replace jQuery .toggleClass() when ported
  if (Array.isArray($valueContainer)) {
    if ($valueContainer.length > 0) {
      $valueContainer.forEach((item) => {
        console.warn(
          `[ServiceValidatorHelper] jQuery stub: $(${item}).toggleClass("parsley-error", true)`
        )
      })
    }
  } else {
    if ($valueContainer) {
      console.warn(
        `[ServiceValidatorHelper] jQuery stub: $(${$valueContainer}).toggleClass("parsley-error", true)`
      )
    }
  }

  _combineErrorMessage(oSettings, (errorMessage) => {
    if (oSettings.messageContainer) {
      // TODO: replace with ServiceMessageBarHelper.generateMessageBar when ported
      console.warn(
        '[ServiceValidatorHelper] ServiceMessageBarHelper.generateMessageBar stub — replace when ported.',
        {
          container: oSettings.messageContainer,
          message: errorMessage,
          context: oSettings.context,
        }
      )
    }
    if (oSettings.messageContainerArray && oSettings.messageContainerArray.length > 0) {
      oSettings.messageContainerArray.forEach((messageContainer) => {
        // TODO: replace with ServiceMessageBarHelper.generateMessageBar when ported
        console.warn(
          '[ServiceValidatorHelper] ServiceMessageBarHelper.generateMessageBar stub — replace when ported.',
          { container: messageContainer, message: errorMessage, context: oSettings.context }
        )
      })
    }
  })
}

/**
 * Resolves the error message from `oSettings` and invokes `fnCallback` with
 * it. Supports both a direct `errorMessage` string and a prefix + i18n-postfix
 * combination.
 *
 * @param oSettings  - Config entry containing message/prefix/validType.
 * @param fnCallback - Called with the final composed error message string.
 * @internal
 */
export function _combineErrorMessage(
  oSettings: ValidateConfigEntry,
  fnCallback: (errorMessage: string) => void
): void {
  if (oSettings.errorMessage) {
    fnCallback(oSettings.errorMessage)
    return
  }
  if (oSettings.errorMessagePrefix && oSettings.validType) {
    // TODO: replace with ServiceHttpRequestHelper.getI18nWrap when ported
    _getI18nCommonMap()
    if (oSettings.validType.defType === DEF_VALID_TYPE.NON_EMPTY) {
      fnCallback(oSettings.errorMessagePrefix + ' ' + label.errorPostNotEmpty)
    }
    if (oSettings.validType.defType === DEF_VALID_TYPE.POSITIVE) {
      fnCallback(oSettings.errorMessagePrefix + ' ' + label.errorPostPositive)
    }
    if (oSettings.validType.defType === DEF_VALID_TYPE.NEGATIVE) {
      fnCallback(oSettings.errorMessagePrefix + ' ' + label.errorPostNegative)
    }
    if (oSettings.validType.defType === DEF_VALID_TYPE.NON_EMPTY_ARRAY) {
      fnCallback(oSettings.errorMessagePrefix + ' ' + label.errorPostNotEmptyArray)
    }
  }
}

/**
 * Loads i18n label values into the mutable `label` object using the legacy
 * `$.i18n.prop` API.
 *
 * @remarks
 * This method relies on the jQuery i18n plugin (`$.i18n.prop`). It is stubbed
 * with a `TODO` until the i18n mechanism is migrated.
 * @internal
 */
export function _getI18nCommonMap(): void {
  // TODO: replace with Vue i18n / ServiceUtilityHelper.setI18nReflective when ported
  // Original: ServiceUtilityHelper.setI18nReflective(label, $.i18n.prop, true)
  console.warn(
    '[ServiceValidatorHelper] _getI18nCommonMap: $.i18n.prop stub — replace with Vue i18n when ported.'
  )
}

/**
 * Removes the `parsley-error` CSS class from the value container element(s)
 * and clears the error message bar from `oSettings.messageContainer`.
 *
 * jQuery / `ServiceMessageBarHelper.removeMessageBar` calls are stubbed with
 * `TODO` comments.
 *
 * @param oSettings        - Validation config with container selectors and context.
 * @param $valueContainer  - Resolved DOM element selector(s).
 * @internal
 */
export function _clearMessageWrap(
  oSettings: ValidateConfigEntry,
  $valueContainer?: string | string[]
): void {
  // TODO: replace jQuery .toggleClass() when ported
  if (Array.isArray($valueContainer)) {
    if ($valueContainer.length > 0) {
      $valueContainer.forEach((item) => {
        console.warn(
          `[ServiceValidatorHelper] jQuery stub: $(${item}).toggleClass("parsley-error", false)`
        )
      })
    }
  } else {
    if ($valueContainer) {
      console.warn(
        `[ServiceValidatorHelper] jQuery stub: $(${$valueContainer}).toggleClass("parsley-error", false)`
      )
    }
  }
  // TODO: replace with ServiceMessageBarHelper.removeMessageBar when ported
  if (oSettings.messageContainer) {
    console.warn(
      '[ServiceValidatorHelper] ServiceMessageBarHelper.removeMessageBar stub — replace when ported.',
      { container: oSettings.messageContainer, context: oSettings.context }
    )
  }
  if (oSettings.messageContainerArray && oSettings.messageContainerArray.length > 0) {
    oSettings.messageContainerArray.forEach((messageContainer) => {
      console.warn(
        '[ServiceValidatorHelper] ServiceMessageBarHelper.removeMessageBar stub — replace when ported.',
        { container: messageContainer, context: oSettings.context }
      )
    })
  }
}

// ── Value container resolution ────────────────────────────────────────────────

/**
 * Resolves the DOM element selector for the value container defined in
 * `oSettings`. Handles both scalar and array `valueContainer` configurations.
 *
 * jQuery lookups are stubbed; the method returns the selector string(s) for
 * consumers to use with their preferred DOM API.
 *
 * @param oSettings - Validation config entry.
 * @returns Resolved selector string(s), or `undefined`.
 * @internal
 */
export function _getValueContainer(
  oSettings: ValidateConfigEntry
): string | string[] | undefined {
  if (Array.isArray(oSettings.valueContainer)) {
    const resultArray: string[] = []
    if (oSettings.valueContainer.length > 0) {
      oSettings.valueContainer.forEach((item) => {
        const itemResult = _getValueContainerUnion(item)
        if (itemResult) {
          resultArray.push(itemResult)
        }
      })
    }
    return resultArray
  } else {
    return _getValueContainerUnion(oSettings.valueContainer)
  }
}

/**
 * Normalises a single value-container selector via `getDomElement` and returns
 * it when valid.
 *
 * jQuery `$(selector)` lookups and the `select2-container` special case are
 * stubbed with `TODO` comments — replace with Vue 3 template-ref resolution.
 *
 * @param valueContainer - A raw selector string or `undefined`.
 * @returns The normalised selector string, or `undefined`.
 * @internal
 */
export function _getValueContainerUnion(
  valueContainer: string | undefined
): string | undefined {
  const resolved = getDomElement(valueContainer)
  if (!resolved) return undefined
  // TODO: replace jQuery $(selector) lookup when ported
  // Original logic used $(valueContainer).length and checked [0].tagName === "SELECT"
  // to return $(valueContainer).next("span.select2-container").find(".select2-selection")
  return resolved
}

// ── Namespace export (drop-in replacement for legacy global) ──────────────────

/**
 * Namespace object matching the legacy `ServiceValidatorHelper.xxx()` call style.
 * Import this when you need to pass `ServiceValidatorHelper` as a whole to a
 * function that expects the legacy shape.
 *
 * Prefer importing the named functions directly where possible.
 */
export const ServiceValidatorHelper = {
  DEF_VALID_TYPE,
  VALID_VALUE_TYPE,
  label,
  mapValidToValueType,
  defaultValidateCheckArray,
  getDefValidateCheckArray,
  defaultValidateCheck,
  _checkLogicCore,
  _getNumberValue,
  throwErrorMessageWrap,
  _combineErrorMessage,
  _getI18nCommonMap,
  _clearMessageWrap,
  _getValueContainer,
  _getValueContainerUnion,
} as const
