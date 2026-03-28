/**
 * ServiceStepTutorialHelper
 *
 * Ported from the legacy ServiceHttpRequestHelper.js (originally a plain JS class).
 * Drives the step-tutorial UI feature: determines which tutorial "union" (a
 * grouped set of notification messages and focus buttons) is active and renders
 * it into the page.
 *
 * Original location: src/components/ServiceHttpRequestHelper.js
 *
 * Dependencies
 * ────────────
 * - ServiceUtilityHelper    → imported from @/utils/ServiceUtilityHelper
 * - ServiceMessageBarHelper → imported from @/utils/ServiceMessageBarHelper
 * - ServiceCollectionsHelper → NOT yet migrated; calls are stubbed with TODO
 * - ButtonCore               → legacy global, stubbed with TODO
 * - TableEmbeddedButton      → legacy global, stubbed with TODO
 * - AsyncSection             → legacy global, stubbed with TODO
 * - jQuery ($(), .addClass()) → stubbed with `// TODO: replace jQuery when ported`
 */

import {
  checkEqualsTrue,
  checkEqualsStrictFalse,
  fetchObjValueByPath,
} from '@/utils/ServiceUtilityHelper'
import { ServiceMessageBarHelper } from '@/utils/ServiceMessageBarHelper'

// ── Types ─────────────────────────────────────────────────────────────────────

export interface StepTutorialConfig {
  /**
   * When explicitly `false` / `"false"`, the entire tutorial feature is
   * disabled.  Any other truthy value enables it.
   */
  active?: unknown
  /** Array of tutorial-union configuration blocks. */
  configs?: StepTutorialUnion[]
}

export interface StepTutorialUnion {
  /** Status values that activate this union when `getStatus()` returns one. */
  activeByStatus?: string[]
  /** Custom callback that returns `true` when this union should be active. */
  activeCallback?: () => boolean
  /** Notification message configs to render when this union is active. */
  notificationMessages?: MessageConfig[]
  /** Button descriptors whose elements should receive `"focus-info"` class. */
  focusButtonArray?: unknown[]
  /** Table-action descriptors whose button elements should get `"focus-info"`. */
  focusTableActionArray?: unknown[]
}

export interface MessageConfig {
  /** `MSG_CATEGORY` enum value; defaults to `INFO`. */
  category?: number
  /** Literal message text (takes priority over `labelKey`). */
  message?: string
  /** Dot-path into `labelObj` to resolve the message text. */
  labelKey?: string
  /** Optional location descriptor for multi-section pages. */
  location?: MessageLocation
  /** Context string passed to `generateMessageBar` for targeted removal. */
  context?: string
  /** Icon descriptors matching `{icon}` placeholders in the message. */
  iconArray?: Array<{ class: string }>
  /** URL descriptors matching `{url}` placeholders in the message. */
  urlArray?: UrlUnit[]
}

export interface UrlUnit {
  link?: string
  text?: string
  /** Dot-path into `labelObj` to resolve the link text when `text` is absent. */
  labelKey?: string
}

export interface MessageLocation {
  /** Section ID used to look up the section's message container. */
  sectionId?: string
}

export interface InitStepTutorialSettings {
  /** Core configuration object for the step tutorial. */
  stepTutorialConfig?: StepTutorialConfig
  /** Label object from the parent UI controller. */
  labelObj?: Record<string, unknown>
  /** `getStatus` function from the parent UI controller. */
  getStatus?: () => string
  /**
   * Default message container used when no specific `location` container is
   * resolved.
   */
  defaultMessageContainer?: Element
}

export interface CheckTutorialActiveConditionSettings {
  stepTutorialUnion: StepTutorialUnion
  getStatus?: () => string
}

export interface LoadTutorialUnionSettings {
  stepTutorialUnion: StepTutorialUnion
  labelObj?: Record<string, unknown>
  defaultMessageContainer?: Element
}

export interface PreProcessUrlArraySettings {
  urlArray?: UrlUnit[]
  labelObj?: Record<string, unknown>
}

// ── Tutorial activation checks ────────────────────────────────────────────────

/**
 * Returns `true` when step tutorials are globally active for this page
 * (i.e. `stepTutorialConfig` is truthy and its `active` flag is not strictly
 * `false`).
 *
 * @param stepTutorialConfig - The top-level tutorial configuration object.
 */
export function checkStepTutorialActive(
  stepTutorialConfig: StepTutorialConfig | undefined
): boolean {
  if (!stepTutorialConfig || checkEqualsStrictFalse(stepTutorialConfig.active)) {
    return false
  }
  return true
}

/**
 * Determines whether a specific tutorial union should be displayed.
 * Checks `activeByStatus` against the current status first; falls back to
 * `activeCallback` if present.
 *
 * @param oSettings - Settings providing `stepTutorialUnion` and `getStatus`.
 * @returns `true` when the union is active, otherwise `undefined`.
 */
export function checkTutorialActiveCondition(
  oSettings: CheckTutorialActiveConditionSettings
): boolean | undefined {
  const { stepTutorialUnion, getStatus } = oSettings

  // TODO: replace ServiceCollectionsHelper.checkNullList when ported
  if (
    stepTutorialUnion.activeByStatus &&
    stepTutorialUnion.activeByStatus.length > 0 &&
    getStatus
  ) {
    const status = getStatus()
    if (stepTutorialUnion.activeByStatus.includes(status)) {
      return true
    }
  }

  if (stepTutorialUnion.activeCallback) {
    return stepTutorialUnion.activeCallback()
  }

  return undefined
}

// ── Tutorial initialisation ───────────────────────────────────────────────────

/**
 * Main entry point.  Iterates `stepTutorialConfig.configs` and calls
 * {@link loadTutorialUnion} for each union whose activation condition is met.
 *
 * @param oSettings - Settings providing `stepTutorialConfig`, `labelObj`,
 *                    `getStatus`, and `defaultMessageContainer`.
 */
export function initStepTutorial(oSettings: InitStepTutorialSettings): void {
  const { stepTutorialConfig, labelObj, getStatus, defaultMessageContainer } = oSettings

  if (!checkStepTutorialActive(stepTutorialConfig)) {
    return
  }

  // TODO: replace ServiceCollectionsHelper.traverseListInterrupt when ported
  for (const stepTutorialUnion of stepTutorialConfig!.configs ?? []) {
    const unionActive = checkTutorialActiveCondition({
      stepTutorialUnion,
      getStatus,
    })
    if (checkEqualsTrue(unionActive)) {
      loadTutorialUnion({
        stepTutorialUnion,
        labelObj,
        defaultMessageContainer,
      })
    }
  }
}

// ── Tutorial rendering ────────────────────────────────────────────────────────

/**
 * Renders a single tutorial union:
 *   1. Iterates `notificationMessages` and calls `generateMessageBar` for each.
 *   2. Applies `"focus-info"` class to `focusButtonArray` button elements.
 *   3. Applies `"focus-info"` class to `focusTableActionArray` button elements
 *      (deferred 1 000 ms to ensure the table has rendered).
 *
 * @param oSettings - Settings providing `stepTutorialUnion`, `labelObj`, and
 *                    `defaultMessageContainer`.
 */
export function loadTutorialUnion(oSettings: LoadTutorialUnionSettings): void {
  const { labelObj, stepTutorialUnion, defaultMessageContainer } = oSettings
  const { notificationMessages, focusButtonArray, focusTableActionArray } = stepTutorialUnion

  // ── Notification messages ──────────────────────────────────────────────────
  // TODO: replace ServiceCollectionsHelper.traverseListInterrupt when ported
  for (const messageConfig of notificationMessages ?? []) {
    const msgCategory =
      messageConfig.category ?? ServiceMessageBarHelper.MSG_CATEGORY.INFO
    const message: string | undefined = messageConfig.message
      ? messageConfig.message
      : (fetchObjValueByPath(labelObj ?? {}, messageConfig.labelKey ?? '') as string | undefined)

    let messageContainer = getNotificationMessageContainer(messageConfig.location)
    if (!messageContainer) {
      messageContainer = defaultMessageContainer
    }

    if (message && messageContainer) {
      _preProcessUrlArray({
        urlArray: messageConfig.urlArray,
        labelObj,
      })
      ServiceMessageBarHelper.generateMessageBar({
        msgCategory,
        message,
        iconArray: messageConfig.iconArray,
        urlArray: messageConfig.urlArray as Array<{ link: string; text?: string }> | undefined,
        container: messageContainer,
        context: messageConfig.context,
      })
    } else {
      // TODO: raise exception when message or container is missing
    }
  }

  // ── Focus buttons ──────────────────────────────────────────────────────────
  // TODO: replace ServiceCollectionsHelper.traverseListInterrupt when ported
  for (const focusButton of focusButtonArray ?? []) {
    // TODO: replace ButtonCore.generateButtonIdPrefix when ported
    const ButtonCore = (
      window as unknown as { ButtonCore?: { generateButtonIdPrefix?: (btn: unknown) => string } }
    ).ButtonCore
    const buttonIdPrefix = ButtonCore?.generateButtonIdPrefix?.(focusButton) ?? ''
    if (buttonIdPrefix) {
      // TODO: replace jQuery $("[id^='...']").addClass() when ported
      const elements = document.querySelectorAll(`[id^='${buttonIdPrefix}']`)
      if (elements.length > 0) {
        elements.forEach((el) => el.classList.add('focus-info'))
      }
    }
  }

  // ── Focus table actions ────────────────────────────────────────────────────
  // TODO: replace ServiceCollectionsHelper.traverseListInterrupt when ported
  for (const focusTableAction of focusTableActionArray ?? []) {
    // TODO: replace TableEmbeddedButton.getButtonIdPrefix when ported
    const TableEmbeddedButton = (
      window as unknown as {
        TableEmbeddedButton?: { getButtonIdPrefix?: (action: unknown) => string }
      }
    ).TableEmbeddedButton
    const actionIdPrefix =
      TableEmbeddedButton?.getButtonIdPrefix?.(focusTableAction) ?? ''
    if (actionIdPrefix) {
      // Deferred to ensure the table has rendered before querying the DOM
      setTimeout(() => {
        // TODO: replace jQuery $("[id^='...']").addClass() when ported
        const elements = document.querySelectorAll(`[id^='${actionIdPrefix}']`)
        if (elements.length > 0) {
          elements.forEach((el) => el.classList.add('focus-info'))
        }
      }, 1000)
    }
  }
}

// ── URL array pre-processing ──────────────────────────────────────────────────

/**
 * Pre-processes a `urlArray` so that any entry whose `text` is absent but
 * whose `labelKey` is present has its `text` resolved from `labelObj`.
 *
 * @param oSettings - Settings providing `urlArray` and `labelObj`.
 */
export function _preProcessUrlArray(oSettings: PreProcessUrlArraySettings): void {
  const { urlArray, labelObj } = oSettings
  if (!urlArray) return

  // TODO: replace ServiceCollectionsHelper.traverseListInterrupt when ported
  for (const urlUnit of urlArray) {
    if (urlUnit.labelKey && !urlUnit.text) {
      urlUnit.text = fetchObjValueByPath(labelObj ?? {}, urlUnit.labelKey) as string | undefined
    }
  }
}

// ── Message-container resolution ──────────────────────────────────────────────

/**
 * Resolves the DOM message container for a given `location` descriptor.
 * Currently supports resolution by `sectionId` via `AsyncSection`.
 *
 * @param location - The `MessageLocation` descriptor from a `MessageConfig`.
 * @returns The resolved container `Element`, or `undefined`.
 */
export function getNotificationMessageContainer(
  location: MessageLocation | undefined
): Element | undefined {
  if (!location) {
    return undefined
  }
  const { sectionId } = location
  if (sectionId) {
    // TODO: replace AsyncSection.getSectionMessageContainer when ported
    const AsyncSection = (
      window as unknown as {
        AsyncSection?: { getSectionMessageContainer?: (id: string) => Element | undefined }
      }
    ).AsyncSection
    return AsyncSection?.getSectionMessageContainer?.(sectionId)
  }
  return undefined
}

// ── Namespace export (drop-in replacement for legacy global) ──────────────────

/**
 * Namespace object matching the legacy `ServiceStepTutorialHelper.xxx()` call style.
 * Import this when you need to pass `ServiceStepTutorialHelper` as a whole to a
 * function that expects the legacy shape.
 *
 * Prefer importing the named functions directly where possible.
 */
export const ServiceStepTutorialHelper = {
  checkStepTutorialActive,
  checkTutorialActiveCondition,
  initStepTutorial,
  loadTutorialUnion,
  _preProcessUrlArray,
  getNotificationMessageContainer,
} as const
