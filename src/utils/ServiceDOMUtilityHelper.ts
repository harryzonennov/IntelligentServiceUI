/**
 * ServiceDOMUtilityHelper
 *
 * Ported from the legacy ServiceHttpRequestHelper.js (originally a plain JS class).
 * Provides DOM element creation helpers used when generating message bars and
 * pop-over widgets programmatically.
 *
 * No jQuery is used in this class — all methods operate on native DOM APIs and
 * are safe to call in a browser or jsdom environment.
 *
 * Original location: src/components/ServiceHttpRequestHelper.js
 */

// ── Types ─────────────────────────────────────────────────────────────────────

/**
 * Settings accepted by `createDefElement`.
 */
export interface CreateDefElementSettings {
  /** HTML tag name for the element to create (e.g. `"div"`, `"span"`, `"button"`). */
  element: string
  /** Value for the `class` attribute. */
  class?: string
  /** Value for the `id` attribute. */
  id?: string
  /** Parent element to which the new element will be appended. */
  parentElement?: Element
  /** Value for the `type` attribute (e.g. `"button"`, `"hidden"`). */
  type?: string
  /**
   * Value for the legacy `:click` attribute (Vue 2 inline handler name).
   * @deprecated Use Vue 3 event binding instead.
   */
  atClick?: string
  /** Value for the `href` attribute. */
  href?: string
  /** Value for the `target` attribute. */
  target?: string
  /** Value for the `value` attribute. */
  value?: string
  /**
   * CSS class for an `<i>` icon prepended before `textContent`.
   * When both `iconClass` and `textContent` are provided, an `<i>` element
   * followed by a text node are created inside the new element.
   */
  iconClass?: string
  /** Text content appended inside the new element (after any icon). */
  textContent?: string
}

/**
 * Settings accepted by `genDefPopOverElement`.
 */
export interface GenDefPopOverElementSettings {
  /** Optional extra CSS class appended to the pop-over root `div`. */
  popClass?: string
  /** UUID stored in a hidden `input.input-UUID` inside the pop-over. */
  uuid?: string
  /** Document type stored in a hidden `input.input-docType` inside the pop-over. */
  docType?: string
  /**
   * Display text rendered as the pop-over label.
   * When absent the method returns an empty `div`.
   */
  id?: string
}

// ── Element creation utilities ────────────────────────────────────────────────

/**
 * Creates a DOM element according to `oSettings`, optionally appends it to
 * `oSettings.parentElement`, and returns it.
 *
 * When both `iconClass` and `textContent` are supplied, an inner `<i>` element
 * (with `class=iconClass`) is created, followed by a space text node and the
 * text content — mirroring the legacy convention.
 *
 * @param oSettings - Element construction parameters.
 * @returns The newly created `Element`.
 */
export function createDefElement(oSettings: CreateDefElementSettings): Element {
  const currentElement = document.createElement(oSettings.element)

  if (oSettings.class) {
    currentElement.setAttribute('class', oSettings.class)
  }
  if (oSettings.id) {
    currentElement.setAttribute('id', oSettings.id)
  }
  if (oSettings.type) {
    currentElement.setAttribute('type', oSettings.type)
  }
  if (oSettings.atClick) {
    // Legacy Vue 2 inline handler attribute — kept as-is for fidelity
    currentElement.setAttribute(':click', oSettings.atClick)
  }
  if (oSettings.href) {
    currentElement.setAttribute('href', oSettings.href)
  }
  if (oSettings.target) {
    currentElement.setAttribute('target', oSettings.target)
  }
  if (oSettings.value) {
    currentElement.setAttribute('value', oSettings.value)
  }

  if (oSettings.iconClass && oSettings.textContent) {
    // Create icon element, space, then text
    createDefElement({
      parentElement: currentElement,
      element: 'i',
      class: oSettings.iconClass,
    })
    createSpaceNode(currentElement)
    createTextNode(currentElement, oSettings.textContent)
  } else if (oSettings.textContent) {
    createTextNode(currentElement, oSettings.textContent)
  }

  if (oSettings.parentElement) {
    oSettings.parentElement.appendChild(currentElement)
  }

  return currentElement
}

/**
 * Creates a `Text` node with the given `message` and appends it to
 * `parentElement`.
 *
 * @param parentElement - The element to receive the text node.
 * @param message       - Text content for the node.
 * @returns The newly created `Text` node.
 */
export function createTextNode(parentElement: Element, message: string): Text {
  const textNode = document.createTextNode(message)
  parentElement.appendChild(textNode)
  return textNode
}

/**
 * Creates a single space `Text` node and appends it to `parentElement`.
 * Used as a visual separator between an icon and its label text.
 *
 * @param parentElement - The element to receive the space node.
 * @returns The newly created `Text` node.
 */
export function createSpaceNode(parentElement: Element): Text {
  const textNode = document.createTextNode(' ')
  parentElement.appendChild(textNode)
  return textNode
}

// ── Pop-over element ──────────────────────────────────────────────────────────

/**
 * Generates the default pop-over `div` element used to display a document
 * reference with a chat icon, display ID, and hidden UUID / docType inputs.
 *
 * Returns an empty `div` when `oSettings.id` is not provided.
 *
 * @param oSettings - Pop-over configuration.
 * @returns The constructed pop-over `HTMLDivElement`.
 */
export function genDefPopOverElement(oSettings: GenDefPopOverElementSettings): HTMLDivElement {
  const popoverElement = document.createElement('div')

  if (!oSettings.id) {
    return popoverElement
  }

  let popoverClass = 'popover-info '
  if (oSettings.popClass) {
    popoverClass += oSettings.popClass
  }
  popoverElement.setAttribute('class', popoverClass)
  popoverElement.setAttribute('data-original-title', '')
  popoverElement.setAttribute('title', '')

  // Chat icon
  const iconElement = document.createElement('i')
  iconElement.setAttribute('class', 'md md-chat content-greyblue')
  popoverElement.appendChild(iconElement)
  popoverElement.appendChild(document.createTextNode(' '))

  // Hidden UUID input
  const inputUUIDElement = document.createElement('input')
  inputUUIDElement.setAttribute('value', oSettings.uuid ?? '')
  inputUUIDElement.setAttribute('class', 'input-UUID')
  inputUUIDElement.setAttribute('type', 'hidden')

  // Display text
  const idText = document.createTextNode(oSettings.id)
  popoverElement.appendChild(idText)
  popoverElement.appendChild(inputUUIDElement)

  // Optional hidden docType input
  if (oSettings.docType) {
    const inputTypeElement = document.createElement('input')
    inputTypeElement.setAttribute('value', oSettings.docType)
    inputTypeElement.setAttribute('class', 'input-docType')
    inputTypeElement.setAttribute('type', 'hidden')
    popoverElement.appendChild(inputTypeElement)
  }

  return popoverElement
}

// ── Namespace export (drop-in replacement for legacy global) ──────────────────

/**
 * Namespace object matching the legacy `ServiceDOMUtilityHelper.xxx()` call style.
 * Import this when you need to pass `ServiceDOMUtilityHelper` as a whole to a
 * function that expects the legacy shape.
 *
 * Prefer importing the named functions directly where possible.
 */
export const ServiceDOMUtilityHelper = {
  createDefElement,
  createTextNode,
  createSpaceNode,
  genDefPopOverElement,
} as const
