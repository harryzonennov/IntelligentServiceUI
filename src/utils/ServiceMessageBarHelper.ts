/**
 * ServiceMessageBarHelper
 *
 * Ported from the legacy ServiceHttpRequestHelper.js (originally a plain JS class).
 * Renders, updates, and removes message-bar HTML elements inside a given DOM
 * container; also provides level/category filtering helpers.
 *
 * Original location: src/components/ServiceHttpRequestHelper.js
 *
 * Dependencies
 * ────────────
 * - ServiceCollectionsHelper → NOT yet migrated; calls are stubbed with TODO
 * - ServiceDOMUtilityHelper  → NOT yet migrated; calls are stubbed with TODO
 * - jQuery ($(), .prepend(), .children(), .empty(), .on(), .remove())
 *   → stubbed with `// TODO: replace jQuery when ported`
 */

// ── Types ─────────────────────────────────────────────────────────────────────

export interface MsgCategoryMap {
  SUCCESS: number
  INFO: number
  WARNING: number
  ERROR: number
}

export interface MessageLevelMap {
  INFO: number
  WARN: number
  ERROR: number
}

export interface MsgCategoryIconEntry {
  id: number
  iconClass: string
}

export interface MsgCategoryBgClassEntry {
  id: number
  class: string
}

export interface IconEntry {
  class: string
}

export interface UrlEntry {
  link: string
  text?: string
}

export interface GenerateMessageBarSettings {
  /** Message category enum value (use `MSG_CATEGORY`). */
  msgCategory: number
  /** Message text; may contain `{icon}` and `{url}` placeholders. */
  message?: string
  /** DOM container element that will receive the message bar. */
  container: Element
  /**
   * Optional context string used as an extra CSS class on the row element,
   * enabling targeted removal later.
   */
  context?: string
  /** Icon descriptors matching each `{icon}` placeholder in `message`. */
  iconArray?: IconEntry[]
  /** URL descriptors matching each `{url}` placeholder in `message`. */
  urlArray?: UrlEntry[]
}

export interface RemoveMessageBarSettings {
  /** DOM container element. */
  container?: Element
  /** Context class to target for removal (only matching children are removed). */
  context?: string
}

export interface ShowPreCheckMessageSettings {
  /** DOM container element for the message bars. */
  container: Element
}

export interface MessageResponse {
  messageLevel?: number
  messageContent?: string
  [key: string]: unknown
}

// ── Constants ─────────────────────────────────────────────────────────────────

/**
 * Message-category enum used when generating a message bar.
 */
export const MSG_CATEGORY: MsgCategoryMap = {
  SUCCESS: 1,
  INFO: 2,
  WARNING: 3,
  ERROR: 4,
}

/**
 * Message-level constants – should be consistent with `SimpleSEMessageResponse`.
 */
export const MESSAGELEVEL: MessageLevelMap = {
  INFO: 1,
  WARN: 2,
  ERROR: 3,
}

// ── Icon / background helpers ─────────────────────────────────────────────────

/**
 * Returns the full array mapping each message category to its icon CSS class.
 */
export function getMsgCategoryIconArray(): MsgCategoryIconEntry[] {
  return [
    { id: MSG_CATEGORY.SUCCESS, iconClass: 'md md-flag' },
    { id: MSG_CATEGORY.INFO, iconClass: 'nmd nmd-notifications-active' },
    { id: MSG_CATEGORY.WARNING, iconClass: 'md md-warning' },
    { id: MSG_CATEGORY.ERROR, iconClass: 'md md-cancel' },
  ]
}

/**
 * Returns the icon CSS class string for the given `msgCategory` value.
 *
 * @param msgCategory - One of the `MSG_CATEGORY` enum values.
 * @returns The icon class string, or `undefined` if not found.
 */
export function getMsgCategoryIcon(msgCategory: number): string | undefined {
  // TODO: replace ServiceCollectionsHelper.filterArray when ported
  const entry = getMsgCategoryIconArray().find((e) => e.id === msgCategory)
  return entry?.iconClass
}

/**
 * Returns the full array mapping each message category to its background CSS class.
 */
export function getMsgCategoryBackGroundClassArray(): MsgCategoryBgClassEntry[] {
  return [
    { id: MSG_CATEGORY.SUCCESS, class: 'background-messageSuccess' },
    { id: MSG_CATEGORY.INFO, class: 'background-actionGreen' },
    { id: MSG_CATEGORY.WARNING, class: 'background-messageWarn' },
    { id: MSG_CATEGORY.ERROR, class: 'background-messageError' },
  ]
}

/**
 * Returns the background CSS class string for the given `msgCategory` value.
 *
 * @param msgCategory - One of the `MSG_CATEGORY` enum values.
 * @returns The CSS class string, or `undefined` if not found.
 */
export function getMsgCategoryBackGroundClass(msgCategory: number): string | undefined {
  // TODO: replace ServiceCollectionsHelper.filterArray when ported
  const entry = getMsgCategoryBackGroundClassArray().find((e) => e.id === msgCategory)
  return entry?.class
}

// ── Message-bar lifecycle ─────────────────────────────────────────────────────

/**
 * Handler for the "close" button inside a message bar row.
 * Walks up to the nearest `.row.message-title` ancestor and removes it.
 *
 * @param event - The click event from the close button.
 */
export function removeMessage(event: Event): void {
  const el = event.currentTarget as Element
  const messageBody = el.closest('.row.message-title')
  messageBody?.remove()
}

/**
 * Main entry point for rendering a message bar inside `oSettings.container`.
 * Removes any previously rendered bar for the same context, then prepends
 * the new bar HTML.
 *
 * @param oSettings - Settings including `msgCategory`, `message`, `container`,
 *                    and optional `context`, `iconArray`, `urlArray`.
 */
export function generateMessageBar(oSettings: GenerateMessageBarSettings): void {
  const ser = new XMLSerializer()
  const messageRowElement = generateMessageBarCore(oSettings)

  // Remove duplicates with the same context first
  removeMessageBar({
    container: oSettings.container,
    context: oSettings.context,
  })

  const htmlContent = ser.serializeToString(messageRowElement)

  // TODO: replace jQuery .prepend() when ported
  // Original: oSettings.container.prepend(htmlContent)
  oSettings.container.insertAdjacentHTML('afterbegin', htmlContent)

  // TODO: replace jQuery .on("click") when ported
  const closeButtons = oSettings.container.querySelectorAll('.close-messageBar')
  closeButtons.forEach((btn) => {
    btn.addEventListener('click', (event) => removeMessage(event))
  })
}

/**
 * Builds the message-bar `<div>` DOM tree and returns the root element.
 * Does not insert it into the document.
 *
 * @param oSettings - Settings providing `msgCategory`, `message`, `context`,
 *                    `iconArray`, and `urlArray`.
 * @returns The constructed root `<div>` element.
 */
export function generateMessageBarCore(oSettings: GenerateMessageBarSettings): HTMLElement {
  const messageRowElement = document.createElement('div')
  const messageTitleClass = oSettings.context
    ? `row message-title ${oSettings.context}`
    : 'row message-title'
  messageRowElement.setAttribute('class', messageTitleClass)

  const col12Element = document.createElement('div')
  col12Element.setAttribute('class', 'col-sm-12')
  messageRowElement.appendChild(col12Element)

  const messageTitleBox = document.createElement('div')
  const backgroundClass = getMsgCategoryBackGroundClass(oSettings.msgCategory) ?? ''
  messageTitleBox.setAttribute('class', `message-title-box ${backgroundClass}`)
  col12Element.appendChild(messageTitleBox)

  const iconElement = document.createElement('i')
  const iconClass = getMsgCategoryIcon(oSettings.msgCategory) ?? ''
  iconElement.setAttribute('class', iconClass)
  messageTitleBox.appendChild(iconElement)

  // TODO: replace ServiceDOMUtilityHelper.createSpaceNode when ported
  messageTitleBox.appendChild(document.createTextNode('\u00a0'))

  // TODO: replace ServiceDOMUtilityHelper.createDefElement when ported
  const spanMessage = document.createElement('span')
  spanMessage.setAttribute('class', 'page-title content-darkblue')
  messageTitleBox.appendChild(spanMessage)

  generateMessageElement(oSettings, spanMessage)

  // TODO: replace ServiceDOMUtilityHelper.createDefElement (portlet-widgets) when ported
  const portletWidgets = document.createElement('div')
  portletWidgets.setAttribute('class', 'portlet-widgets')
  messageTitleBox.appendChild(portletWidgets)

  // TODO: replace ServiceDOMUtilityHelper.createDefElement (button) when ported
  const closeMessageButton = document.createElement('button')
  closeMessageButton.setAttribute('type', 'button')
  closeMessageButton.setAttribute('data-at-click', 'closeMessage')
  portletWidgets.appendChild(closeMessageButton)

  // TODO: replace ServiceDOMUtilityHelper.createDefElement (ion-close-round) when ported
  const ionClose = document.createElement('i')
  ionClose.setAttribute('class', 'ion-close-round close-messageBar')
  closeMessageButton.appendChild(ionClose)

  return messageRowElement
}

/**
 * Populates `spanMessage` with the message content.
 * Handles three cases:
 *   1. Pure-text messages → appended as a text node.
 *   2. Messages with `{icon}` placeholders → matched against `iconArray`.
 *   3. Messages with `{url}` placeholders → matched against `urlArray`.
 *
 * @param oSettings   - Settings providing `message`, `iconArray`, and `urlArray`.
 * @param spanMessage - The `<span>` element to populate.
 */
export function generateMessageElement(
  oSettings: GenerateMessageBarSettings,
  spanMessage: HTMLElement
): void {
  const message = oSettings.message
  if (!message) {
    return
  }

  let pureText = true
  if (message.includes('{icon}')) pureText = false
  if (message.includes('{url}')) pureText = false

  if (!pureText) {
    const messageList = message.split(/(\{icon\}|\{url\})/)
    let iconIndex = 0
    let urlIndex = 0
    const iconArray = oSettings.iconArray ?? []
    const urlArray = oSettings.urlArray ?? []

    // TODO: replace ServiceCollectionsHelper.traverseListInterrupt when ported
    for (const msgPart of messageList) {
      if (msgPart === '{icon}') {
        const icon = iconArray[iconIndex++]
        if (icon) {
          // TODO: replace ServiceDOMUtilityHelper.createDefElement when ported
          const iconEl = document.createElement('i')
          iconEl.setAttribute('class', icon.class)
          spanMessage.appendChild(iconEl)
        }
        continue
      }
      if (msgPart === '{url}') {
        const url = urlArray[urlIndex++]
        if (url) {
          // TODO: replace ServiceDOMUtilityHelper.createDefElement when ported
          const anchor = document.createElement('a')
          anchor.setAttribute('href', url.link)
          if (url.text) anchor.textContent = url.text
          spanMessage.appendChild(anchor)
        }
        continue
      }
      // TODO: replace ServiceDOMUtilityHelper.createTextNode when ported
      spanMessage.appendChild(document.createTextNode(msgPart))
    }
  }

  if (pureText) {
    // TODO: replace ServiceDOMUtilityHelper.createTextNode when ported
    spanMessage.appendChild(document.createTextNode(message))
  }
}

/**
 * Removes message-bar rows from `oSettings.container`.
 *
 * - If `context` is provided, removes only the child row(s) whose class
 *   includes that context.
 * - If only `container` is provided (no `context`), empties the container.
 * - If neither is provided, removes all `.message-title` children from every
 *   `.message-container` element on the page.
 *
 * @param oSettings - Settings providing optional `container` and `context`.
 */
export function removeMessageBar(oSettings: RemoveMessageBarSettings): void {
  if (oSettings?.container) {
    if (oSettings.context) {
      // Escape dots so the class-name selector works correctly
      const escapedContext = oSettings.context.replace(/\./g, '\\\\.')
      // TODO: replace jQuery .children() + .remove() when ported
      const children = oSettings.container.querySelectorAll(
        `.message-title.${escapedContext}`
      )
      children.forEach((el) => el.remove())
    } else {
      // TODO: replace jQuery .empty() when ported
      while (oSettings.container.firstChild) {
        oSettings.container.removeChild(oSettings.container.firstChild)
      }
    }
  } else {
    // TODO: replace jQuery $(".message-container") when ported
    const containers = document.querySelectorAll('.message-container')
    containers.forEach((container) => {
      const deleteContent = container.querySelectorAll('.message-title')
      deleteContent.forEach((el) => el.remove())
    })
  }
}

// ── Pre-check message rendering ───────────────────────────────────────────────

/**
 * Renders warning and error message bars for all entries in
 * `messageResponseList`, placing them in `oSetting.container`.
 *
 * @param messageResponseList - List of message responses to render.
 * @param oSetting            - Settings providing the `container`.
 */
export function showPreCheckMessage(
  messageResponseList: MessageResponse[],
  oSetting: ShowPreCheckMessageSettings
): void {
  const warnMessageResponseList = filterMessageByLevel(
    MESSAGELEVEL.WARN,
    messageResponseList
  )
  const errorMessageResponseList = filterMessageByLevel(
    MESSAGELEVEL.ERROR,
    messageResponseList
  )

  if (warnMessageResponseList && warnMessageResponseList.length > 0) {
    for (let i = 0; i < warnMessageResponseList.length; i++) {
      const messageResponse = warnMessageResponseList[i]
      generateMessageBar({
        msgCategory: MSG_CATEGORY.WARNING,
        message: messageResponse.messageContent,
        container: oSetting.container,
        context: `warnMessage${i}`,
      })
    }
  }

  if (errorMessageResponseList && errorMessageResponseList.length > 0) {
    for (let i = 0; i < errorMessageResponseList.length; i++) {
      const messageResponse = errorMessageResponseList[i]
      generateMessageBar({
        msgCategory: MSG_CATEGORY.ERROR,
        message: messageResponse.messageContent,
        container: oSetting.container,
        context: `errorMessage${i}`,
      })
    }
  }
}

/**
 * Filters a message-response list to only those entries whose `messageLevel`
 * matches the specified `level`.
 *
 * @param level               - The message level to keep (use `MESSAGELEVEL` constants).
 * @param messageResponseList - The full list to filter.
 * @returns Filtered list, or `undefined` when the input list is empty/falsy.
 */
export function filterMessageByLevel(
  level: number,
  messageResponseList: MessageResponse[] | undefined
): MessageResponse[] | undefined {
  if (!messageResponseList || messageResponseList.length === 0) {
    return undefined
  }
  const resultList: MessageResponse[] = []
  for (const messageResponse of messageResponseList) {
    // Original uses loose equality (==) – preserved faithfully
    if (level == messageResponse.messageLevel) { // eslint-disable-line eqeqeq
      resultList.push(messageResponse)
    }
  }
  return resultList
}

// ── Namespace export (drop-in replacement for legacy global) ──────────────────

/**
 * Namespace object matching the legacy `ServiceMessageBarHelper.xxx()` call style.
 * Import this when you need to pass `ServiceMessageBarHelper` as a whole to a
 * function that expects the legacy shape.
 *
 * Prefer importing the named functions directly where possible.
 */
export const ServiceMessageBarHelper = {
  MSG_CATEGORY,
  MESSAGELEVEL,
  getMsgCategoryIconArray,
  getMsgCategoryIcon,
  getMsgCategoryBackGroundClassArray,
  getMsgCategoryBackGroundClass,
  removeMessage,
  generateMessageBar,
  generateMessageBarCore,
  generateMessageElement,
  removeMessageBar,
  showPreCheckMessage,
  filterMessageByLevel,
} as const
