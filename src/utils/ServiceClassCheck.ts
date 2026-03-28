/**
 * ServiceClassCheck
 *
 * Ported from the legacy ServiceHttpRequestHelper.js (originally a plain JS class).
 * Provides runtime checks for the presence of legacy global component constructors,
 * allowing feature-flagging of optional widget availability.
 *
 * Original location: src/components/ServiceHttpRequestHelper.js
 */

// ── Component presence checks ─────────────────────────────────────────────────

/**
 * Returns `true` if the legacy global `ActionCodeTab` constructor is defined
 * in the current runtime environment.
 */
export function checkActionCodeTab(): boolean | undefined {
  if (typeof (window as Record<string, unknown>)['ActionCodeTab'] !== 'undefined') {
    return true
  }
  return undefined
}

/**
 * Returns `true` if the legacy global `ButtonCore` constructor is defined.
 */
export function checkButtonCore(): boolean | undefined {
  if (typeof (window as Record<string, unknown>)['ButtonCore'] !== 'undefined') {
    return true
  }
  return undefined
}

/**
 * Returns `true` if the legacy global `CustomerContactUnion` constructor is defined.
 */
export function checkCustomerContactUnion(): boolean | undefined {
  if (typeof (window as Record<string, unknown>)['CustomerContactUnion'] !== 'undefined') {
    return true
  }
  return undefined
}

/**
 * Returns `true` if the legacy global `DocActionModal` constructor is defined.
 */
export function checkDocActionModal(): boolean | undefined {
  if (typeof (window as Record<string, unknown>)['DocActionModal'] !== 'undefined') {
    return true
  }
  return undefined
}

/**
 * Returns `true` if the legacy global `DocAdminDataUnion` constructor is defined.
 */
export function checkDocAdminDataUnion(): boolean | undefined {
  if (typeof (window as Record<string, unknown>)['DocAdminDataUnion'] !== 'undefined') {
    return true
  }
  return undefined
}

/**
 * Returns `true` if the legacy global `DocumentLineTab` constructor is defined.
 */
export function checkDocumentLineTab(): boolean | undefined {
  if (typeof (window as Record<string, unknown>)['DocumentLineTab'] !== 'undefined') {
    return true
  }
  return undefined
}

/**
 * Returns `true` if the legacy global `ExcelUploadModal` constructor is defined.
 */
export function checkExcelUploadModal(): boolean | undefined {
  if (typeof (window as Record<string, unknown>)['ExcelUploadModal'] !== 'undefined') {
    return true
  }
  return undefined
}

/**
 * Registers the `ItemQuickAction` Vue component if the legacy global is defined.
 * NOTE: The legacy code called `Vue.component(...)`. In Vue 3 this is handled
 * via `app.component(...)`. Replace with your app's registration mechanism.
 *
 * @param registerFn - Optional callback invoked with `('item-quick-action', ItemQuickAction)`
 *                     when the global is present.
 */
export function checkItemQuickAction(
  registerFn?: (name: string, component: unknown) => void
): void {
  const ItemQuickAction = (window as Record<string, unknown>)['ItemQuickAction']
  if (typeof ItemQuickAction !== 'undefined') {
    // TODO: replace with Vue 3 app.component() registration when ported
    if (registerFn) {
      registerFn('item-quick-action', ItemQuickAction)
    }
  }
}

/**
 * Returns `true` if the legacy global `LabelHelpIcon` constructor is defined.
 */
export function checkLabelHelpIcon(): boolean | undefined {
  if (typeof (window as Record<string, unknown>)['LabelHelpIcon'] !== 'undefined') {
    return true
  }
  return undefined
}

/**
 * Returns `true` if the legacy global `MaterialRegisteredUnit` constructor is defined.
 */
export function checkMaterialRegisteredUnit(): boolean | undefined {
  if (typeof (window as Record<string, unknown>)['MaterialRegisteredUnit'] !== 'undefined') {
    return true
  }
  return undefined
}

/**
 * Returns `true` if the legacy global `MaterialTypeSelect` constructor is defined.
 */
export function checkMaterialTypeSelect(): boolean | undefined {
  if (typeof (window as Record<string, unknown>)['MaterialTypeSelect'] !== 'undefined') {
    return true
  }
  return undefined
}

/**
 * Returns `true` if the legacy global `MaterialSkuSelect` constructor is defined.
 */
export function checkMaterialSkuSelect(): boolean | undefined {
  if (typeof (window as Record<string, unknown>)['MaterialSkuSelect'] !== 'undefined') {
    return true
  }
  return undefined
}

/**
 * Returns `true` if the legacy global `MessageDataUnion` constructor is defined.
 */
export function checkMessageDataUnion(): boolean | undefined {
  if (typeof (window as Record<string, unknown>)['MessageDataUnion'] !== 'undefined') {
    return true
  }
  return undefined
}

/**
 * Returns `true` if the legacy global `MessageTemplateSelect` constructor is defined.
 */
export function checkMessageTemplateSelect(): boolean | undefined {
  if (typeof (window as Record<string, unknown>)['MessageTemplateSelect'] !== 'undefined') {
    return true
  }
  return undefined
}

/**
 * Returns `true` if the legacy global `PopPanelCompensateSection` constructor is defined.
 */
export function checkPopPanelCompensateSection(): boolean | undefined {
  if (typeof (window as Record<string, unknown>)['PopPanelCompensateSection'] !== 'undefined') {
    return true
  }
  return undefined
}

/**
 * Returns `true` if the legacy global `PopBottomPanel` constructor is defined.
 */
export function checkPopBottomPanel(): boolean | undefined {
  if (typeof (window as Record<string, unknown>)['PopBottomPanel'] !== 'undefined') {
    return true
  }
  return undefined
}

/**
 * Returns `true` if the legacy global `PopupLabel` constructor is defined.
 */
export function checkPopupLabel(): boolean | undefined {
  if (typeof (window as Record<string, unknown>)['PopupLabel'] !== 'undefined') {
    return true
  }
  return undefined
}

/**
 * Returns `true` if the legacy global `PortTitleHelpIcon` constructor is defined.
 */
export function checkPortTitleHelpIcon(): boolean | undefined {
  if (typeof (window as Record<string, unknown>)['PortTitleHelpIcon'] !== 'undefined') {
    return true
  }
  return undefined
}

/**
 * Returns `true` if the legacy global `RightBarTimeline` constructor is defined.
 */
export function checkRightBarTimeline(): boolean | undefined {
  if (typeof (window as Record<string, unknown>)['RightBarTimeline'] !== 'undefined') {
    return true
  }
  return undefined
}

/**
 * Returns `true` if the legacy global `RightBarDocFlow` constructor is defined.
 */
export function checkRightBarDocFlow(): boolean | undefined {
  if (typeof (window as Record<string, unknown>)['RightBarDocFlow'] !== 'undefined') {
    return true
  }
  return undefined
}

/**
 * Returns `true` if the legacy global `StoreAvailableItemList` constructor is defined.
 */
export function checkStoreAvailableItemList(): boolean | undefined {
  if (typeof (window as Record<string, unknown>)['StoreAvailableItemList'] !== 'undefined') {
    return true
  }
  return undefined
}

/**
 * Returns `true` if the legacy global `WarehouseAndAreaUnion` constructor is defined.
 */
export function checkWarehouseAndAreaUnion(): boolean | undefined {
  if (typeof (window as Record<string, unknown>)['WarehouseAndAreaUnion'] !== 'undefined') {
    return true
  }
  return undefined
}

/**
 * Returns `true` if the legacy global `WarehouseSelect` constructor is defined.
 */
export function checkWarehouseSelect(): boolean | undefined {
  if (typeof (window as Record<string, unknown>)['WarehouseSelect'] !== 'undefined') {
    return true
  }
  return undefined
}

// ── Namespace export (drop-in replacement for legacy global) ──────────────────

/**
 * Namespace object matching the legacy `ServiceClassCheck.xxx()` call style.
 * Import this when you need to pass `ServiceClassCheck` as a whole to a
 * function that expects the legacy shape.
 *
 * Prefer importing the named functions directly where possible.
 */
export const ServiceClassCheck = {
  checkActionCodeTab,
  checkButtonCore,
  checkCustomerContactUnion,
  checkDocActionModal,
  checkDocAdminDataUnion,
  checkDocumentLineTab,
  checkExcelUploadModal,
  checkItemQuickAction,
  checkLabelHelpIcon,
  checkMaterialRegisteredUnit,
  checkMaterialTypeSelect,
  checkMaterialSkuSelect,
  checkMessageDataUnion,
  checkMessageTemplateSelect,
  checkPopPanelCompensateSection,
  checkPopBottomPanel,
  checkPopupLabel,
  checkPortTitleHelpIcon,
  checkRightBarTimeline,
  checkRightBarDocFlow,
  checkStoreAvailableItemList,
  checkWarehouseAndAreaUnion,
  checkWarehouseSelect,
} as const
