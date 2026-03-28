/**
 * Document content property constants (status codes and status icons).
 * Should be consistent with backend platform constants.
 *
 * Converted from var DocumentContentProp = { ... } in DocumentConstants.js.
 */

// ── Status codes ──────────────────────────────────────────────────────────────

/** Document is in initial / draft state. */
export const STATUS_INITIAL = 1
/** Document has been approved. */
export const STATUS_APPROVED = 2
/** Delivery has been completed. */
export const STATUS_DELIVERY_DONE = 4
/** Processing has been completed. */
export const STATUS_PROCESS_DONE = 5
/** Document has been submitted for approval. */
export const STATUS_SUBMITTED = 299
/** Document is active / in-use. */
export const STATUS_ACTIVE = 305
/** Document is in-process. */
export const STATUS_INPROCESS = 310
/** Submission has been revoked. */
export const STATUS_REVOKE_SUBMIT = 699
/** Approval has been rejected. */
export const STATUS_REJECT_APPROVAL = 790
/** Document is blocked. */
export const STATUS_BLOCKED = 910
/** Document has been archived. */
export const STATUS_ARCHIVED = 980
/** Document has been canceled. */
export const STATUS_CANCELED = 990

// ── Status icon CSS classes ───────────────────────────────────────────────────

export const STATUS_ICON_INITIAL = 'md md-remove-circle-outline content-grey'
export const STATUS_ICON_INPROCESS = 'md md-restore content-orange'
export const STATUS_ICON_APPROVED = 'md md-spellcheck content-peach-red'
export const STATUS_ICON_DELIVERY_DONE = 'md md md-done-all content-green'
export const STATUS_ICON_ACTIVE = 'nmd nmd-play-circle-filled content-peach-red'
export const STATUS_ICON_PROCESS_DONE = 'md md md-done-all content-green'
export const STATUS_ICON_SUBMITTED = 'nmd nmd-format-color-text content-orange'
export const STATUS_ICON_BLOCKED = 'md md-block content-red'
export const STATUS_ICON_REVOKE_SUBMIT = 'nmd nmd-gavel content-darkblue1'
export const STATUS_ICON_REJECT_APPROVAL = 'nmd nmd-do-not-disturb-alt content-peach-red'
export const STATUS_ICON_ARCHIVED = 'nmd nmd-sd-storage content-grey'
export const STATUS_ICON_CANCELED = 'nmd nmd-delete-forever content-grey'

// ── Namespace object (drop-in compatibility) ──────────────────────────────────

export const DocumentContentProp = {
  status: {
    INITIAL: STATUS_INITIAL,
    APPROVED: STATUS_APPROVED,
    DELIVERY_DONE: STATUS_DELIVERY_DONE,
    PROCESS_DONE: STATUS_PROCESS_DONE,
    SUBMITTED: STATUS_SUBMITTED,
    ACTIVE: STATUS_ACTIVE,
    INPROCESS: STATUS_INPROCESS,
    REVOKE_SUBMIT: STATUS_REVOKE_SUBMIT,
    REJECT_APPROVAL: STATUS_REJECT_APPROVAL,
    BLOCKED: STATUS_BLOCKED,
    ARCHIVED: STATUS_ARCHIVED,
    CANCELED: STATUS_CANCELED,
  },
  statusIcon: {
    INITIAL: STATUS_ICON_INITIAL,
    INPROCESS: STATUS_ICON_INPROCESS,
    APPROVED: STATUS_ICON_APPROVED,
    DELIVERY_DONE: STATUS_ICON_DELIVERY_DONE,
    ACTIVE: STATUS_ICON_ACTIVE,
    PROCESS_DONE: STATUS_ICON_PROCESS_DONE,
    SUBMITTED: STATUS_ICON_SUBMITTED,
    BLOCKED: STATUS_ICON_BLOCKED,
    REVOKE_SUBMIT: STATUS_ICON_REVOKE_SUBMIT,
    REJECT_APPROVAL: STATUS_ICON_REJECT_APPROVAL,
    ARCHIVED: STATUS_ICON_ARCHIVED,
    CANCELED: STATUS_ICON_CANCELED,
  },
} as const
