/**
 * Constants class for system configure resources.
 * Should be consistent with backend constant interfaces:
 * IServicePlatformSysConfigureConstants and its sub-interfaces.
 *
 * Converted from var SysConfigureConstants = { ... } in DocumentConstants.js.
 */

// ── Extension Union constants ─────────────────────────────────────────────────

/** Keys for the Extension Union configuration group. */
export function getExtensionUnionKeys(): {
  LogDeliveryApproveProcess: string
  Delivery_001Process: string
  LogDeliveryCategory: string
} {
  return {
    LogDeliveryApproveProcess: 'LogDeliveryApproveProcess',
    Delivery_001Process: 'Delivery_001Process',
    LogDeliveryCategory: 'LogDeliveryCategory',
  }
}

// ── Code Value Union constants ────────────────────────────────────────────────

/** Values for code value entries within Extension Union groups. */
export function getCodeValueUnionKeys(): {
  Delivery_001Process_Auto: string
  Delivery_001Process_Manual: string
  LogDeliveryCategory_Standard: string
  LogDeliveryCategory_Manual: string
  LogDeliveryApproveProcess_Standard: string
  LogDeliveryApproveProcess_AutoApprove: string
  CurrencyCodeSetting_USD: string
  CurrencyCodeSetting_CNY: string
  CurrencyCodeSetting_NZD: string
} {
  return {
    Delivery_001Process_Auto: '1',
    Delivery_001Process_Manual: '2',
    LogDeliveryCategory_Standard: '1',
    LogDeliveryCategory_Manual: '2',
    LogDeliveryApproveProcess_Standard: '1',
    LogDeliveryApproveProcess_AutoApprove: '2',
    CurrencyCodeSetting_USD: 'USD',
    CurrencyCodeSetting_CNY: 'CNY',
    CurrencyCodeSetting_NZD: 'NZD',
  }
}

// ── Code Value Collection constants ───────────────────────────────────────────

/** Keys that identify code value collections. */
export function getCodeValueCollectionKeys(): {
  CurrencyCodeSetting: string
} {
  return {
    CurrencyCodeSetting: 'PlatformCurrencyCodeSetting',
  }
}

// ── Namespace object (drop-in compatibility) ──────────────────────────────────

export const SysConfigureConstants = {
  ExtensionUnion: {
    LogDeliveryApproveProcess: 'LogDeliveryApproveProcess',
    Delivery_001Process: 'Delivery_001Process',
    LogDeliveryCategory: 'LogDeliveryCategory',
  },
  CodeValueUnion: {
    Delivery_001Process_Auto: '1',
    Delivery_001Process_Manual: '2',
    LogDeliveryCategory_Standard: '1',
    LogDeliveryCategory_Manual: '2',
    LogDeliveryApproveProcess_Standard: '1',
    LogDeliveryApproveProcess_AutoApprove: '2',
    CurrencyCodeSetting_USD: 'USD',
    CurrencyCodeSetting_CNY: 'CNY',
    CurrencyCodeSetting_NZD: 'NZD',
  },
  CodeValueCollection: {
    CurrencyCodeSetting: 'PlatformCurrencyCodeSetting',
  },
} as const
