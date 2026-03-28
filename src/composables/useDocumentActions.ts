import { DOC_STATUS } from './useDocumentEditor'

/**
 * Maps action-code keys to the DOC_STATUS integer for workflow transitions.
 * Replaces displayForActionCodeCore / getDefActionCodeMatrix from SerDocumentControlHelper.
 */
export const ACTION_CODE = {
  SUBMIT: DOC_STATUS.SUBMITTED,
  REVOKE_SUBMIT: DOC_STATUS.INITIAL,
  APPROVE: DOC_STATUS.APPROVED,
  REJECT_APPROVE: DOC_STATUS.REJECTED,
  COUNTAPPROVE: DOC_STATUS.INITIAL,       // counter-approve → back to initial
  DELIVERY_DONE: DOC_STATUS.DELIVERY_DONE,
  PROCESS_DONE: DOC_STATUS.PROCESS_DONE,
} as const

export type ActionCodeKey = keyof typeof ACTION_CODE
