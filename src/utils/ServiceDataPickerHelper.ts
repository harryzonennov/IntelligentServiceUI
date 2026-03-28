/**
 * ServiceDataPickerHelper
 *
 * Ported from the legacy ServiceHttpRequestHelper.js.
 * Utilities for initialising jQuery-based date-picker widgets and for
 * combining / splitting date-time string values.
 *
 * Original location: src/components/ServiceHttpRequestHelper.js (line 7763)
 */

// ── Types ─────────────────────────────────────────────────────────────────────

export interface InitDataPickerSettings {
  /** CSS selector or DOM element passed to jQuery. */
  element: string | Element
  /** The parent content object whose field is updated on date change. */
  content: Record<string, unknown>
  /** The key inside `content` that should receive the selected date value. */
  fieldName: string
  /** Vue instance – reserved for future Vue 3 reactivity migration. */
  vue?: unknown
}

export interface InitDatePickerSettings {
  /** CSS selector or DOM element passed to jQuery. */
  element: string | Element
  /** Optional callback invoked with the newly selected date string. */
  callBack?: (val: string) => void
}

export interface SplitDatetimeResult {
  date: string
  time: string
}

// ── Date-picker initialisation ────────────────────────────────────────────────

/**
 * Initialises a Bootstrap datepicker on `oSettings.element` and wires a
 * `changeDate` handler that writes the selected value directly into
 * `oSettings.content[oSettings.fieldName]`.
 *
 * @param oSettings - Picker configuration including element, content object,
 *   and the field name to update.
 *
 * @remarks
 * TODO: replace jQuery when ported – the entire body relies on `$()` /
 * `.datepicker()` from the Bootstrap datepicker jQuery plug-in.
 */
export function initDataPicker(oSettings: InitDataPickerSettings): void {
  // TODO: replace jQuery when ported
  const $ = (window as unknown as { $: (sel: unknown) => unknown }).$
  if (!$) return

  const $el = ($ as (sel: unknown) => { datepicker: (opts?: unknown) => { on: (evt: string, fn: (e: unknown) => void) => void }; val: () => string })(oSettings.element)

  $el.datepicker({
    language: 'zh-CN',
    autoclose: true,
    clearBtn: true,
    todayBtn: true,
    format: 'yyyy-mm-dd',
  })

  $el.datepicker().on('changeDate', function (_oEvent: unknown) {
    const val = $el.val()
    oSettings.content[oSettings.fieldName] = val
    // oSettings.vue.$set(oSettings.content, oSettings.fieldName, val);
  })
}

/**
 * Initialises a Bootstrap datepicker on `oSettings.element` and wires a
 * `changeDate` handler that calls `oSettings.callBack` with the selected date
 * string.
 *
 * @param oSettings - Picker configuration including element and an optional
 *   callback.
 *
 * @remarks
 * TODO: replace jQuery when ported – the entire body relies on `$()` /
 * `.datepicker()` from the Bootstrap datepicker jQuery plug-in.
 */
export function initDatePicker(oSettings: InitDatePickerSettings): void {
  // TODO: replace jQuery when ported
  const $ = (window as unknown as { $: (sel: unknown) => unknown }).$
  if (!$) return

  const $el = ($ as (sel: unknown) => { datepicker: (opts?: unknown) => { on: (evt: string, fn: (e: unknown) => void) => void }; val: () => string })(oSettings.element)

  $el.datepicker({
    language: 'zh-CN',
    autoclose: true,
    clearBtn: true,
    todayBtn: true,
    format: 'yyyy-mm-dd',
  })

  $el.datepicker().on('changeDate', function (_oEvent: unknown) {
    const val = $el.val()
    if (oSettings.callBack) {
      oSettings.callBack(val)
    }
  })
}

// ── Date-time helpers ─────────────────────────────────────────────────────────

/**
 * Combines a date string (`"yyyy-mm-dd"`) and an optional time string
 * (`"HH:mm"`) into a single `"yyyy-MM-dd HH:mm"` datetime string.
 *
 * When `time` is omitted the current local time is appended via the legacy
 * global `getCurrentTime()`.
 *
 * @param date - Date portion in `"yyyy-mm-dd"` format.
 * @param time - Optional time portion in `"HH:mm"` format.
 * @returns Combined datetime string, or `undefined` if `date` is falsy.
 *
 * @remarks
 * TODO: replace with a date-library call when ported – relies on the legacy
 * global `getCurrentTime()`.
 */
export function genDateTime(date: string | undefined | null, time?: string | null): string | undefined {
  if (date) {
    if (time) {
      return date + ' ' + time
    } else {
      // TODO: replace legacy global getCurrentTime() when ported
      const getCurrentTime = (window as unknown as { getCurrentTime?: () => string }).getCurrentTime
      const currentTime = getCurrentTime ? getCurrentTime() : ''
      return date + ' ' + currentTime
    }
  }
  return undefined
}

/**
 * Splits a datetime string (`"yyyy-mm-dd HH:mm"`) into its date and time
 * components.
 *
 * @param datetime - A datetime string to split on whitespace.
 * @returns An object `{ date, time }`, or `undefined` when the string contains
 *   fewer than two whitespace-separated segments.
 *
 * @remarks
 * TODO: replace with ServiceStringHelper.splitBySpace when ported.
 */
export function splitDatetime(datetime: string | undefined | null): SplitDatetimeResult | undefined {
  if (!datetime || datetime === '') return undefined

  // TODO: replace with ServiceStringHelper.splitBySpace when ported
  const datetimeArray = datetime.trim().split(/\s+/)
  if (datetimeArray && datetimeArray.length > 1) {
    return {
      date: datetimeArray[0],
      time: datetimeArray[1],
    }
  }
  return undefined
}

// ── Namespace export (drop-in replacement for legacy global) ──────────────────

/**
 * Namespace object matching the legacy `ServiceDataPickerHelper.xxx()` call style.
 * Prefer importing the named functions directly where possible.
 */
export const ServiceDataPickerHelper = {
  initDataPicker,
  initDatePicker,
  genDateTime,
  splitDatetime,
} as const
