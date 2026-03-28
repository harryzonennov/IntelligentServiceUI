/**
 * ServiceParselyMessageHelper
 *
 * Ported from the legacy ServiceHttpRequestHelper.js (originally a plain JS class).
 * Integrates with the Parsley.js validation library: resolves field error contexts,
 * fetches localised messages, locates message-container DOM elements, and wires up
 * the global Parsley field:error / field:success event handlers.
 *
 * Original location: src/components/ServiceHttpRequestHelper.js
 *
 * Dependencies
 * ────────────
 * - ServiceUtilityHelper    → imported from @/utils/ServiceUtilityHelper
 * - ServiceMessageBarHelper → imported from @/utils/ServiceMessageBarHelper
 * - ServiceCollectionsHelper → NOT yet migrated; calls are stubbed with TODO
 * - jQuery ($(), .closest(), .children()) → stubbed with
 *   `// TODO: replace jQuery when ported`
 * - window.Parsley → retained as-is (third-party library global)
 */

import { fetchObjValueByPath } from '@/utils/ServiceUtilityHelper'
import { ServiceMessageBarHelper } from '@/utils/ServiceMessageBarHelper'

// ── Types ─────────────────────────────────────────────────────────────────────

/**
 * Minimal shape of a Parsley field instance as used by this helper.
 */
export interface ParsleyFieldInstance {
  /** jQuery-wrapped input element. */
  $element: { 0: Element; closest: (selector: string) => ParsleyJQueryResult }
  /** Returns the current list of Parsley error messages for this field. */
  getErrorsMessages: () => string[]
}

/** Minimal jQuery result shape used only for DOM traversal. */
export interface ParsleyJQueryResult {
  0: Element | undefined
  children: (selector: string) => ParsleyJQueryResult
}

export interface ParselyConstants {
  MainContainer: string
  MessageContainerClass: string
  PortletBodyClass: string
  ModalBodyClass: string
  containerClass: string
}

export interface InitParsleySettings {
  /** Optional jQuery-compatible selector for a custom message container. */
  $container?: string
  /** Label object used to resolve field labels from class-name paths. */
  labelObj?: Record<string, unknown>
}

// ── Constants ─────────────────────────────────────────────────────────────────

/**
 * CSS class name constants used when locating message containers in the DOM.
 */
export const Constants: ParselyConstants = {
  MainContainer: 'main',
  MessageContainerClass: 'message-container',
  PortletBodyClass: 'portlet-body',
  ModalBodyClass: 'modal-body',
  containerClass: 'container',
}

// ── Error context resolution ──────────────────────────────────────────────────

/**
 * Reads the CSS class list of the field's element and returns the formatted
 * error context derived from the first class that contains `"content."` or
 * `"cache."`.
 *
 * @param fieldInstance - A Parsley field instance.
 * @returns The formatted context string, or `undefined` if none found.
 */
export function getErrorContext(
  fieldInstance: ParsleyFieldInstance
): string | undefined {
  const classList = fieldInstance.$element[0].classList
  // TODO: replace ServiceCollectionsHelper.checkNullList when ported
  if (!classList || classList.length === 0) {
    return undefined
  }
  for (let i = 0, len = classList.length; i < len; i++) {
    if (classList[i]?.indexOf('content.') !== -1) {
      return formatContext(classList[i])
    }
    if (classList[i]?.indexOf('cache.') !== -1) {
      return formatContext(classList[i])
    }
  }
  return undefined
}

// ── Message resolution ────────────────────────────────────────────────────────

/**
 * Builds the display message for a Parsley field error.
 * If a class name starting with `"label."` is found on the element, the
 * corresponding value is fetched from `labelObj` and prepended to the
 * Parsley error message.
 *
 * @param fieldInstance - A Parsley field instance.
 * @param labelObj      - Label lookup object.
 * @returns The resolved message string, or `null`/empty when not applicable.
 */
export function getParsleyMessageCore(
  fieldInstance: ParsleyFieldInstance,
  labelObj: Record<string, unknown>
): string | null {
  const classList = fieldInstance.$element[0].classList
  const errorMessages = fieldInstance.getErrorsMessages()
  let message: string = errorMessages?.[0] ?? ''

  // TODO: replace ServiceCollectionsHelper.checkNullList when ported
  if (!classList || classList.length === 0) {
    return null
  }

  let rawMsg: string | undefined
  for (let i = 0, len = classList.length; i < len; i++) {
    if (classList[i]?.indexOf('label.') !== -1) {
      rawMsg = classList[i]
      break
    }
  }

  if (rawMsg) {
    const labelValue = fetchObjValueByPath(labelObj, rawMsg)
    if (labelValue) {
      message = labelValue + ' ' + message
    }
  }
  return message
}

// ── Message-container location ────────────────────────────────────────────────

/**
 * Locates the nearest message container for a Parsley field instance.
 * Tries modal-body, then generic container, then portlet-body.
 *
 * @param fieldInstance - A Parsley field instance.
 * @returns The jQuery-wrapped message container, or `undefined`.
 */
export function findMessageContainer(
  fieldInstance: ParsleyFieldInstance
): ParsleyJQueryResult | undefined {
  let messageContainer = findMessageContainerCore(
    fieldInstance,
    Constants.ModalBodyClass
  )
  if (messageContainer) return messageContainer

  messageContainer = findMessageContainerCore(
    fieldInstance,
    Constants.containerClass
  )
  if (messageContainer) return messageContainer

  messageContainer = findMessageContainerCore(
    fieldInstance,
    Constants.PortletBodyClass
  )
  if (messageContainer) return messageContainer

  return undefined
}

/**
 * Looks for a `.message-container` child inside the nearest ancestor matching
 * `parentContainerClass` relative to `fieldInstance.$element`.
 *
 * @param fieldInstance        - A Parsley field instance (or jQuery-wrapped element).
 * @param parentContainerClass - CSS class of the ancestor to start from.
 * @returns The jQuery-wrapped container, or `undefined`.
 */
export function findMessageContainerCore(
  fieldInstance: ParsleyFieldInstance | { $element?: ParsleyFieldInstance['$element'] },
  parentContainerClass: string
): ParsleyJQueryResult | undefined {
  // TODO: replace jQuery .closest() / .children() when ported
  const $element =
    (fieldInstance as ParsleyFieldInstance).$element ??
    (fieldInstance as { $element?: ParsleyFieldInstance['$element'] }).$element
  if (!$element) return undefined

  const parentContainer = $element.closest('.' + parentContainerClass)
  if (parentContainer?.[0]) {
    const messageContainer = parentContainer.children(
      '.' + Constants.MessageContainerClass
    )
    if (messageContainer?.[0]) {
      return messageContainer
    }
  }
  return undefined
}

/**
 * Finds the global default message container by cascading through several
 * fallback selectors.
 *
 * @returns The jQuery-wrapped container element, or `undefined`.
 */
export function findDefGlobalContainer(): Element | undefined {
  // TODO: replace jQuery $() with document.querySelector when ported

  let messageContainer: Element | null = document.querySelector(
    `.${Constants.MainContainer}.${Constants.MessageContainerClass}`
  )
  if (messageContainer) return messageContainer

  messageContainer = document.querySelector(`.${Constants.MessageContainerClass}`)
  if (messageContainer) return messageContainer

  messageContainer = document.querySelector(`.${Constants.containerClass}`)
  if (messageContainer) return messageContainer

  messageContainer = document.querySelector(`.${Constants.ModalBodyClass}`)
  if (messageContainer) return messageContainer

  messageContainer = document.querySelector(`.${Constants.PortletBodyClass}`)
  if (messageContainer) return messageContainer

  return undefined
}

// ── Parsley integration ───────────────────────────────────────────────────────

/**
 * Wires up global Parsley `field:error` and `field:success` event listeners.
 *
 * - On `field:error`: resolves the message, locates the container, and calls
 *   `ServiceMessageBarHelper.generateMessageBar`.
 * - On `field:success`: removes the message bar for the resolved error context.
 *
 * @param oSettings - Settings providing an optional custom container selector
 *                    and the label object for message resolution.
 */
export function initParsleyConfigureWrapper(oSettings: InitParsleySettings): void {
  // TODO: replace jQuery $(oSettings.$container) when ported
  const customContainer: Element | undefined = oSettings.$container
    ? (document.querySelector(oSettings.$container) ?? undefined)
    : undefined

  // window.Parsley is retained as-is (third-party global)
  const Parsley = (window as unknown as { Parsley?: {
    on: (event: string, handler: (this: ParsleyFieldInstance) => void) => void
  } }).Parsley

  if (!Parsley) {
    // TODO: raise an error or warning when Parsley is not loaded
    return
  }

  Parsley.on('field:error', function (this: ParsleyFieldInstance) {
    const message = getParsleyMessageCore(this, oSettings.labelObj ?? {})
    const container = customContainer ?? findMessageContainer(this)
    const errorContext = getErrorContext(this)
    if (container) {
      ServiceMessageBarHelper.generateMessageBar({
        msgCategory: ServiceMessageBarHelper.MSG_CATEGORY.ERROR,
        message: message ?? undefined,
        container: container as unknown as Element,
        context: errorContext,
      })
    }
  })

  Parsley.on('field:success', function (this: ParsleyFieldInstance) {
    const container = customContainer ?? findMessageContainer(this)
    const errorContext = getErrorContext(this)
    ServiceMessageBarHelper.removeMessageBar({
      container: container as unknown as Element | undefined,
      context: errorContext,
    })
  })
}

// ── Context formatting ────────────────────────────────────────────────────────

/**
 * Replaces all `.` characters with `-` in a raw CSS class context string so
 * that it can be used safely as a CSS selector fragment.
 *
 * @param rawContext - The raw context string (e.g. `"content.purchaseContract.id"`).
 * @returns The formatted context string, or `undefined` for falsy input.
 */
export function formatContext(rawContext: string | undefined): string | undefined {
  if (!rawContext) {
    return undefined
  }
  return rawContext.replace(/\./g, '-')
}

// ── Namespace export (drop-in replacement for legacy global) ──────────────────

/**
 * Namespace object matching the legacy `ServiceParselyMessageHelper.xxx()` call style.
 * Import this when you need to pass `ServiceParselyMessageHelper` as a whole to a
 * function that expects the legacy shape.
 *
 * Prefer importing the named functions directly where possible.
 */
export const ServiceParselyMessageHelper = {
  Constants,
  getErrorContext,
  getParsleyMessageCore,
  findMessageContainer,
  findMessageContainerCore,
  findDefGlobalContainer,
  initParsleyConfigureWrapper,
  formatContext,
} as const
