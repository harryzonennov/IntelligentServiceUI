import { createI18n } from 'vue-i18n'

// Eager-load locales (small files)
import zhCNPurchaseContract from './zh-CN/supplyChain/PurchaseContract.json'
import enPurchaseContract from './en/supplyChain/PurchaseContract.json'

const messages = {
  'zh-CN': {
    purchaseContract: zhCNPurchaseContract,
  },
  en: {
    purchaseContract: enPurchaseContract,
  },
}

export const i18n = createI18n({
  legacy: false,
  locale: 'zh-CN',
  fallbackLocale: 'en',
  messages,
})
