/**
 * ServiceHttpRequestHelper
 *
 * Ported from the legacy ServiceHttpRequestHelper.js (originally a plain JS namespace
 * assigned piecemeal onto a var after line 9278).
 *
 * Methods that rely on jQuery ($, $.ajax, $.i18n), the legacy `swal` modal library,
 * the unported helpers (ServiceParselyMessageHelper, ServiceMessageBarHelper), or the
 * unlocated global `changeURLPar` are stubbed with TODO comments so callers can compile
 * while the migration is in progress.
 *
 * Original location: src/components/ServiceHttpRequestHelper.js (lines 9278–9637)
 */

import { traverseObjProperties } from '@/utils/ServiceUtilityHelper'

// ── Types ─────────────────────────────────────────────────────────────────────

/** Mutable label bag populated by {@link getI18nCommonMap}. */
export interface HttpRequestLabels {
  msgSystemFailure: string
  msgUnknowSystemFailure: string
  noneAuthorizedFailure: string
}

/** Shape of the error-data object returned by HTTP responses. */
export interface HttpErrorData {
  /** HTTP status code mirror. */
  errorCode?: number
  /** Sub-status string, e.g. `"401.1"` for logon-failed. */
  subErrorCode?: string
  /** Human-readable error message already resolved by the server. */
  errorMessage?: string
  /** Human-readable error title. */
  errorTitle?: string
  /** Legacy lock-error field — mapped to `errorMessage` before forwarding. */
  MSG?: string
  [key: string]: unknown
}

/** Settings bag for {@link handleErrorWithBarWrap} / {@link handleErrorCodeWrap}. */
export interface HandleErrorSettings {
  /** Optional DOM container selector to host the message bar. */
  container?: string
  /** Optional context passed through to the message bar generator. */
  context?: unknown
  /**
   * When provided, this callback receives the resolved `{ errorTitle, errorMessage, container? }`
   * instead of the default DOM/modal rendering path.
   */
  fnHMessageCallback?: (inner: { errorTitle: string; errorMessage: string; container?: string }) => void
}

/** Resolved inner settings forwarded to bar / modal rendering helpers. */
export interface InnerErrorSettings {
  errorTitle: string
  errorMessage: string
  container?: string
  context?: unknown
}

/** Settings for {@link genErrorMessage}. */
export interface GenErrorMessageSettings {
  /** Direct error text — takes priority over `label`+`key`. */
  text?: string
  /** Label map — used together with `key`. */
  label?: Record<string, string>
  /** Key into `label`. */
  key?: string
}

/** Settings for {@link loadModuleListTemplate}. */
export interface LoadModuleListTemplateSettings {
  /** URL to fetch. */
  url: string
  /** DOM selector for the select element. */
  oSelectElement: string
  /** Field name in the raw list items used as the text label. */
  selectKey: string
  /** Initial selected value; falls back to the first item. */
  initValue?: unknown
  /** Called with the resolved initial value after the list is rendered. */
  fnCallback?: (value: unknown) => void
}

// ── Sub-status constants ──────────────────────────────────────────────────────

/**
 * HTTP sub-status codes mirroring the legacy `HttpSubStatus` object.
 * Only the single value that existed in the original source is included.
 */
export const HttpSubStatus = {
  /** Sub-error code indicating a logon-failure variant of a 401 Unauthorized. */
  SC_SUBERROR_LOGONFAILED: '401.1',
} as const

// ── Module-level state (mirrors legacy object properties) ─────────────────────

/**
 * Constant property keys used to build error-message objects.
 * Mirrors `ServiceHttpRequestHelper.CONST` from the legacy source.
 */
export const CONST = {
  Prop: {
    errorMessage: 'errorMessage',
  },
} as const

/**
 * Mutable label bag for i18n strings.
 * Populated at runtime by {@link getI18nCommonMap}.
 * Mirrors `ServiceHttpRequestHelper.label` from the legacy source.
 */
export const label: HttpRequestLabels = {
  msgSystemFailure: '',
  msgUnknowSystemFailure: '',
  noneAuthorizedFailure: '',
}

/**
 * Legacy constant keys for `msgUnknowSystemFailure` / `msgSystemFailure`.
 * Mirrors the two string properties declared on the root object literal.
 */
export const msgUnknowSystemFailure = 'msgUnknowSystemFailure' as const
export const msgSystemFailure = 'msgSystemFailure' as const

// ── i18n ──────────────────────────────────────────────────────────────────────

/**
 * Loads the `ComElements` i18n properties file via jQuery.i18n and invokes
 * `fnCallback` when ready.
 *
 * @param fnCallback - Zero-argument callback executed after properties are loaded.
 *
 * @remarks
 * **Stubbed** – depends on `jQuery.i18n.properties`, the legacy `getI18nRootPath()`
 * global, and `getLan()` global. Replace with a Vue-i18n or vite-plugin-i18n
 * equivalent when those are ported.
 */
export function getI18nWrap(fnCallback: () => void): void {
  // TODO: replace jQuery when ported
  // Original: jQuery.i18n.properties({ name: 'ComElements', path: getI18nRootPath() + getI18nPath(), mode: 'map', language: getLan(), cache: true, callback: fnCallback })
  fnCallback()
}

/**
 * Reads the three common i18n message keys from `$.i18n.prop` and writes them
 * into the module-level {@link label} bag.
 *
 * @remarks
 * **Stubbed** – depends on `$.i18n.prop` (jQuery plugin).
 * Replace with a Vue-i18n `t()` call when ported.
 */
export function getI18nCommonMap(): void {
  // TODO: replace jQuery when ported
  // Original:
  //   label.msgSystemFailure      = $.i18n.prop('msgSystemFailure')
  //   label.msgUnknowSystemFailure = $.i18n.prop('msgUnknowSystemFailure')
  //   label.noneAuthorizedFailure  = $.i18n.prop('noneAuthorizedFailure')
}

/**
 * Returns the relative i18n path fragment for the foundation bundle.
 *
 * @returns The string `"foundation/"`.
 */
export function getI18nPath(): string {
  'use strict'
  return 'foundation/'
}

// ── Error handling ─────────────────────────────────────────────────────────────

/**
 * Generates a minimal error-message object from a settings bag.
 * Resolution priority: `oSettings.text` → `oSettings.label[oSettings.key]`.
 *
 * @param oSettings - Source settings; must supply either `text` or both `label` and `key`.
 * @returns An object with a single `errorMessage` key, or `undefined` if neither branch matches.
 */
export function genErrorMessage(
  oSettings: GenErrorMessageSettings
): Record<string, string> | undefined {
  const message: Record<string, string> = {}
  if (oSettings.text) {
    message[CONST.Prop.errorMessage] = oSettings.text
    return message
  }
  if (oSettings.label && oSettings.key) {
    message[CONST.Prop.errorMessage] = oSettings.label[oSettings.key]
    return message
  }
  return undefined
}

/**
 * Resolves an error title from `oData`, falling back to the i18n
 * `msgSystemFailure` label. Overrides the title with `noneAuthorizedFailure`
 * when the error code indicates an HTTP 401 Unauthorized.
 *
 * @param oData - The HTTP error data object.
 * @returns The resolved error title string.
 */
export function defineErrorTitle(oData: HttpErrorData): string {
  // HTTP 401 Unauthorized constant — mirrors HttpStatus.SC_UNAUTHORIZED = 401
  const SC_UNAUTHORIZED = 401
  let errorTitle: string = oData.errorTitle ?? label[msgSystemFailure]
  if (oData.errorCode === SC_UNAUTHORIZED) {
    errorTitle = label.noneAuthorizedFailure
  }
  return errorTitle
}

/**
 * Normalises a lock-error response by mapping `oData.MSG` → `oData.errorMessage`
 * then delegates to {@link handleErrorWithBarWrap}.
 *
 * @param oData     - The raw lock-error data (must contain a `MSG` field).
 * @param oSettings - Optional display-routing settings.
 */
export function handleLockErrorWithBarWrap(
  oData: HttpErrorData,
  oSettings?: HandleErrorSettings
): void {
  oData.errorMessage = oData.MSG
  handleErrorWithBarWrap(oData, oSettings)
}

/**
 * Loads i18n strings, resolves the error title and message from `oData`, then
 * either invokes `oSettings.fnHMessageCallback` or falls through to
 * {@link handleErrorByWithBar} for DOM-based message-bar rendering.
 *
 * @param oData     - The HTTP error data object.
 * @param oSettings - Optional display-routing settings.
 *
 * @remarks
 * The inner call to `handleErrorByWithBar` depends on the not-yet-ported
 * `ServiceParselyMessageHelper` and `ServiceMessageBarHelper`.
 */
export function handleErrorWithBarWrap(
  oData: HttpErrorData,
  oSettings?: HandleErrorSettings
): void {
  getI18nWrap(function () {
    getI18nCommonMap()
    const errorMessage = oData.errorMessage
      ? String(oData.errorMessage)
      : label[msgUnknowSystemFailure]
    const errorTitle = defineErrorTitle(oData)
    const oInnerSettings: InnerErrorSettings = { errorTitle, errorMessage }
    if (oSettings?.container) {
      oInnerSettings.container = oSettings.container
    }
    if (oSettings?.fnHMessageCallback) {
      oSettings.fnHMessageCallback(oInnerSettings)
      return
    }
    handleErrorByWithBar(oData, oInnerSettings)
  })
}

/**
 * Loads i18n strings, resolves the error title and message from `oData`, then
 * either invokes `oSettings.fnHMessageCallback` or falls through to
 * {@link handleErrorByErrorCode} for modal rendering.
 *
 * @param oData     - The HTTP error data object.
 * @param oSettings - Optional display-routing settings.
 */
export function handleErrorCodeWrap(
  oData: HttpErrorData,
  oSettings?: HandleErrorSettings
): void {
  getI18nWrap(function () {
    getI18nCommonMap()
    const errorMessage = oData.errorMessage
      ? String(oData.errorMessage)
      : label[msgUnknowSystemFailure]
    const errorTitle = defineErrorTitle(oData)
    const oInnerSettings: InnerErrorSettings = { errorTitle, errorMessage }
    if (oSettings?.container) {
      oInnerSettings.container = oSettings.container ?? undefined
    }
    if (oSettings?.fnHMessageCallback) {
      oSettings.fnHMessageCallback(oInnerSettings)
      return
    }
    handleErrorByErrorCode(oData, errorTitle, errorMessage)
  })
}

/**
 * Handles a resolved error by error code.
 * For HTTP 401 + logon-failed sub-code → delegates to {@link handleLogonFailed}.
 * For all other cases → renders a SweetAlert modal.
 *
 * @param oData        - The HTTP error data object.
 * @param errorTitle   - Resolved error title string.
 * @param errorMessage - Resolved error message string.
 *
 * @remarks
 * **Partially stubbed** – the `swal(...)` call depends on the legacy SweetAlert
 * v1 library. Replace with the project's standard dialog component when ported.
 */
export function handleErrorByErrorCode(
  oData: HttpErrorData,
  errorTitle: string,
  errorMessage: string
): void {
  // HTTP 401 Unauthorized constant — mirrors HttpStatus.SC_UNAUTHORIZED = 401
  const SC_UNAUTHORIZED = 401
  const errorCode = oData.errorCode
  let hitFlag = false
  if (errorCode && errorCode === SC_UNAUTHORIZED) {
    if (oData.subErrorCode && oData.subErrorCode === HttpSubStatus.SC_SUBERROR_LOGONFAILED) {
      hitFlag = true
      handleLogonFailed(oData)
      return
    }
  }
  if (!hitFlag) {
    // TODO: replace jQuery when ported — legacy call was: swal({ title, text, type: "error", ... })
    // swal({
    //   title: errorTitle,
    //   text: errorMessage,
    //   type: 'error',
    //   confirmButtonClass: 'btn btn-action btn-rounded-embedded',
    //   cancelButtonClass: 'btn btn-nonAction btn-rounded-embedded',
    //   confirmButtonText: label.confirm
    // })
    console.error('[ServiceHttpRequestHelper] Error dialog not yet ported:', { errorTitle, errorMessage })
  }
}

/**
 * Handles a resolved error using a message-bar in the DOM.
 * For HTTP 401 + logon-failed sub-code → delegates to {@link handleLogonFailed}.
 * Otherwise locates the container (falling back to the global default) and
 * renders a message bar.
 *
 * @param oData     - The HTTP error data object.
 * @param oSettings - Inner settings carrying resolved `errorTitle`, `errorMessage`, and optional `container`.
 *
 * @remarks
 * **Stubbed** – depends on the not-yet-ported `ServiceParselyMessageHelper.findDefGlobalContainer()`
 * and `ServiceMessageBarHelper.generateMessageBar()`.
 */
export function handleErrorByWithBar(
  oData: HttpErrorData,
  oSettings: InnerErrorSettings
): void {
  // HTTP 401 Unauthorized constant — mirrors HttpStatus.SC_UNAUTHORIZED = 401
  const SC_UNAUTHORIZED = 401
  const errorCode = oData.errorCode
  let hitFlag = false
  if (errorCode && errorCode === SC_UNAUTHORIZED) {
    if (oData.subErrorCode && oData.subErrorCode === HttpSubStatus.SC_SUBERROR_LOGONFAILED) {
      hitFlag = true
      handleLogonFailed(oData)
      return
    }
  }
  if (!hitFlag) {
    if (!oSettings.container) {
      // TODO: replace with not-yet-migrated util when ported
      // oSettings.container = ServiceParselyMessageHelper.findDefGlobalContainer()
    }
    if (oSettings.container) {
      // TODO: replace with not-yet-migrated util when ported
      // ServiceMessageBarHelper.generateMessageBar({
      //   msgCategory: ServiceMessageBarHelper.MSG_CATEGORY.ERROR,
      //   message: oSettings.errorMessage,
      //   container: oSettings.container,
      //   context: oSettings.context
      // })
      console.error('[ServiceHttpRequestHelper] Message bar not yet ported:', oSettings)
    }
  }
}

/**
 * Handles a logon failure (HTTP 401 + sub-code `401.1`) by extracting the
 * current pathname, merging existing URL parameters with the error codes, then
 * redirecting the browser to `index.html` with those parameters.
 *
 * @param oData - Must contain `errorCode` and `subErrorCode`.
 */
export function handleLogonFailed(oData: HttpErrorData): void {
  const paras: Record<string, string> = {}
  paras.errorCode = String(oData.errorCode ?? '')
  paras.subErrorCode = String(oData.subErrorCode ?? '')

  const aunion = document.createElement('a')
  aunion.href = document.location.href
  paras.pathname = aunion.pathname

  if (aunion.pathname) {
    const array = aunion.pathname.split('/')
    if (array && array.length === 2) {
      paras.pathname = array[1]
    }
    if (array && array.length > 2) {
      paras.pathname = array[2]
    }
  }

  const preParas = getUrlVars()
  mergeUrlParas(paras, preParas)
  const resultURL = 'index.html' + '?' + urlEncode(paras)
  window.location.href = resultURL
}

// ── URL utilities ─────────────────────────────────────────────────────────────

/**
 * Merges URL parameters from `preParas` into `paras`, only adding keys that
 * do not already exist in `paras` (new values take priority).
 *
 * @param paras    - Target parameter object (mutated in place).
 * @param preParas - Existing URL parameters to merge in where keys are absent.
 */
export function mergeUrlParas(
  paras: Record<string, string>,
  preParas: Record<string, string>
): void {
  traverseObjProperties(preParas as Record<string, unknown>, function (prop) {
    if (!paras[prop.key]) {
      paras[prop.key] = String(prop.value ?? '')
    }
  })
}

/**
 * Encodes a plain object into a URL query string.
 * Each key and value is passed through `encodeURIComponent` and pairs are
 * joined with `&`.
 *
 * @param paras - Object whose own enumerable string properties are encoded.
 * @returns A query string without a leading `?`, e.g. `"a=1&b=two"`.
 *
 * @example
 * urlEncode({ foo: 'bar', n: '42' }) // → 'foo=bar&n=42'
 */
export function urlEncode(paras: Record<string, string>): string {
  let result = ''
  traverseObjProperties(paras as Record<string, unknown>, function (para) {
    result = result
      .concat(encodeURIComponent(para.key) + '=' + encodeURIComponent(String(para.value ?? '')))
      .concat('&')
  })
  return result.slice(0, -1)
}

/**
 * Parses the query string of the current browser URL into a plain key-value object.
 *
 * @returns An object where each key is a query-parameter name and each value is
 *          its decoded string value.
 */
export function getUrlVars(): Record<string, string> {
  const urlObj = new URL(window.location.href)
  const searchParams = urlObj.searchParams
  const paramsObj: Record<string, string> = {}
  const entries = Array.from(searchParams.entries())
  entries.forEach(function (entry) {
    const key = entry[0]
    const value = entry[1]
    paramsObj[key] = value
  })
  return paramsObj
}

/**
 * Appends or replaces URL query parameters based on the string/number properties
 * of `requestData`. Object-typed values are silently skipped (matching legacy behaviour).
 *
 * @param url         - The base URL string to modify.
 * @param requestData - An object whose primitive properties are applied as query params.
 * @returns The modified URL string, or the original `url` if `requestData` is falsy / non-object.
 *
 * @remarks
 * **Partially stubbed** – delegates each parameter update to `changeURLPar`, which is a
 * free function defined in a legacy JS file that has not yet been migrated.
 * Replace the inner call with the ported equivalent when available.
 */
export function changeURLParas(
  url: string,
  requestData: Record<string, unknown> | null | undefined
): string {
  if (!requestData || typeof requestData !== 'object') {
    return url
  }
  const keys = Object.keys(requestData)
  let resultUrl = url
  const len = keys ? keys.length : 0
  for (let i = 0; i < len; i++) {
    const val = requestData[keys[i]]
    if (typeof val === 'string' || typeof val === 'number') {
      if (!val) {
        continue
      }
      // TODO: replace with not-yet-migrated util when ported
      // resultUrl = changeURLPar(resultUrl, keys[i], val)
      // Inline fallback: append/replace via URLSearchParams
      try {
        const parsed = new URL(resultUrl, window.location.href)
        parsed.searchParams.set(keys[i], String(val))
        resultUrl = parsed.toString()
      } catch {
        // If URL parsing fails, leave the url unchanged for this param
      }
    }
    if (typeof val === 'object') {
      // intentionally skipped — mirrors legacy behaviour
    }
  }
  return resultUrl
}

// ── Data loading ──────────────────────────────────────────────────────────────

/**
 * Fetches a JSON list from `url`, formats it as a select2-compatible list via
 * `ServiceUtilityHelper.formatSelectResult`, then populates the DOM select element
 * with select2 and sets its initial value.
 *
 * @param url            - Endpoint URL that returns `{ content: T[] }`.
 * @param oSelectElement - CSS/jQuery selector for the target `<select>` element.
 * @param selectKey      - Field name on each list item used as the display text.
 * @param initValue      - Optional initial value; falls back to the first item's id.
 * @param fnCallback     - Optional callback invoked with the resolved initial value.
 *
 * @remarks
 * **Stubbed** – depends on `$.ajax`, `$(selector).select2()`, and
 * `ServiceUtilityHelper.formatSelectResult` (not yet in the ported helper).
 * Replace with a `fetch`/axios call and the project's select component when ported.
 */
export function loadModuleListTemplate(
  url: string,
  oSelectElement: string,
  selectKey: string,
  initValue?: unknown,
  fnCallback?: (value: unknown) => void
): void {
  // TODO: replace with fetch/axios when ported — legacy used $.ajax GET with JSON
  // TODO: replace jQuery when ported — legacy used $(oSelectElement).select2({ data: formatList })
  // TODO: replace with not-yet-migrated util when ported — ServiceUtilityHelper.formatSelectResult
  console.warn(
    '[ServiceHttpRequestHelper] loadModuleListTemplate is not yet ported:',
    { url, oSelectElement, selectKey, initValue }
  )
  if (fnCallback && typeof fnCallback === 'function') {
    fnCallback(initValue ?? undefined)
  }
}

/**
 * Returns the cached role list stored on the module namespace.
 *
 * @returns The `roleList` array, or `undefined` if it has not been populated yet.
 *
 * @remarks
 * The original populated `ServiceHttpRequestHelper.roleList` from a separate
 * fetch call not present in the ported block. The property is retained here
 * as a typed field for forward-compatibility.
 */
export let roleList: unknown[] | undefined = undefined

export function getRoleList(): unknown[] | undefined {
  return roleList
}

// ── Namespace export (drop-in replacement for legacy global) ──────────────────

/**
 * Namespace object matching the legacy `ServiceHttpRequestHelper.xxx()` call style.
 * Import this when you need to pass `ServiceHttpRequestHelper` as a whole to a
 * function that expects the legacy shape.
 *
 * Prefer importing the named functions directly where possible.
 */
export const ServiceHttpRequestHelper = {
  // ── Constants / state ──
  msgUnknowSystemFailure,
  msgSystemFailure,
  label,
  CONST,
  HttpSubStatus,
  roleList,

  // ── i18n ──
  getI18nWrap,
  getI18nCommonMap,
  getI18nPath,

  // ── Error handling ──
  genErrorMessage,
  defineErrorTitle,
  handleLockErrorWithBarWrap,
  handleErrorWithBarWrap,
  handleErrorCodeWrap,
  handleErrorByErrorCode,
  handleErrorByWithBar,
  handleLogonFailed,

  // ── URL utilities ──
  mergeUrlParas,
  urlEncode,
  getUrlVars,
  changeURLParas,

  // ── Data loading ──
  loadModuleListTemplate,
  getRoleList,
} as const
