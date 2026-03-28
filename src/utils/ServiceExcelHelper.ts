/**
 * ServiceExcelHelper
 *
 * Ported from the legacy ServiceHttpRequestHelper.js (originally a plain JS class).
 * Provides utilities for triggering Excel file downloads and resolving file-type
 * extension mappings.
 *
 * Original location: src/components/ServiceHttpRequestHelper.js
 */

// ── Types ─────────────────────────────────────────────────────────────────────

export interface ExcelType {
  XLSX: string
  XLS: string
}

export interface ExcelPost {
  XLSX: string
  XLS: string
}

export interface ExcelConstants {
  EXCEL_TYPE: ExcelType
  POST: ExcelPost
}

export interface FileTypePostEntry {
  /** The file-type key (e.g. `"xlsx"`, `"xls"`). */
  fileType: string
  /** The file extension/post value (e.g. `"xlsx"`, `"xls"`). */
  post: string
}

export interface DownloadExcelSettings {
  /** HTTP endpoint URL. */
  url: string
  /** Base name for the downloaded file (date suffix is appended automatically). */
  reportTitle: string
  /** HTTP method – defaults to `"post"`. */
  method?: string
  /** Optional busy-loader controller with `showBusyLoading` / `hideBusyLoading`. */
  busyLoader?: {
    showBusyLoading?: () => void
    hideBusyLoading?: () => void
  }
  /** Request payload sent to the server. */
  requestData?: Record<string, unknown>
  /** Callback invoked on error. */
  errorHandle: (error: unknown) => void
  /** Excel type key used to resolve the file extension; defaults to XLSX. */
  excelType?: string
}

export interface ShowFileSettings {
  /** Base name for the downloaded file. */
  reportTitle: string
  /** Excel type key used to resolve the file extension. */
  excelType?: string
}

// ── Constants ─────────────────────────────────────────────────────────────────

/**
 * Static constants for Excel file-type identifiers and their extensions.
 */
export const CONSTANTS: ExcelConstants = {
  EXCEL_TYPE: {
    XLSX: 'xlsx',
    XLS: 'xls',
  },
  POST: {
    XLSX: 'xlsx',
    XLS: 'xls',
  },
}

// ── File-type map ─────────────────────────────────────────────────────────────

/**
 * Builds and returns the lookup array that maps file-type keys to their
 * corresponding file extensions.
 */
export function initFileTypePostMap(): FileTypePostEntry[] {
  return [
    { fileType: CONSTANTS.EXCEL_TYPE.XLS, post: CONSTANTS.POST.XLS },
    { fileType: CONSTANTS.EXCEL_TYPE.XLSX, post: CONSTANTS.POST.XLSX },
  ]
}

/**
 * Resolves the `FileTypePostEntry` for the given `fileType` key.
 * Falls back to the XLSX entry when `fileType` is falsy.
 *
 * @param fileType - An `EXCEL_TYPE` value (e.g. `"xls"`, `"xlsx"`).
 * @returns The matching `FileTypePostEntry`, or the XLSX default.
 */
export function getFilePost(fileType: string | undefined): FileTypePostEntry {
  if (!fileType) {
    return { fileType: CONSTANTS.EXCEL_TYPE.XLSX, post: CONSTANTS.POST.XLSX }
  }
  const fileTypePostMap = initFileTypePostMap()
  // TODO: replace with ServiceCollectionsHelper.filterArray when ported
  const match = fileTypePostMap.find((entry) => entry.fileType === fileType)
  return match ?? { fileType: CONSTANTS.EXCEL_TYPE.XLSX, post: CONSTANTS.POST.XLSX }
}

// ── Download ──────────────────────────────────────────────────────────────────

/**
 * Triggers an HTTP request to download an Excel file and hands the response
 * blob to {@link showFile} for browser download.
 *
 * @param oSettings - Configuration for the download request.
 *   - `url`          – HTTP endpoint.
 *   - `reportTitle`  – Base file name (date suffix appended automatically).
 *   - `method`       – HTTP method; defaults to `"post"`.
 *   - `busyLoader`   – Optional busy-loader controller.
 *   - `requestData`  – Request payload.
 *   - `errorHandle`  – Error callback.
 *   - `excelType`    – Excel type key to resolve the file extension.
 */
export function downloadExcel(oSettings: DownloadExcelSettings): void {
  oSettings.method = oSettings.method ?? 'post'
  const busyLoader = oSettings.busyLoader
  if (busyLoader?.showBusyLoading) {
    busyLoader.showBusyLoading()
  }

  // TODO: replace with fetch/axios when ported
  // Original: ServiceUtilityHelper._genHttpRequestPromise(oSettings)
  const rawPromise: Promise<{ body: unknown }> = Promise.reject(
    new Error('TODO: replace with fetch/axios when ported')
  )

  rawPromise
    .then((response) => {
      if (busyLoader?.hideBusyLoading) {
        busyLoader.hideBusyLoading()
      }
      if (!response.body) {
        oSettings.errorHandle(response)
        return
      }
      showFile(response.body, oSettings)
    })
    .catch((error: unknown) => {
      oSettings.errorHandle(error)
    })
}

/**
 * Creates a temporary `<a>` element to trigger a browser download of the
 * given blob as an Excel file.
 *
 * Includes a legacy IE `msSaveOrOpenBlob` path that is kept for fidelity but
 * will never be reached in modern browsers.
 *
 * @param blob     - The raw response body (ArrayBuffer, Blob, etc.).
 * @param oSettings - Settings supplying `reportTitle` and optional `excelType`.
 */
export function showFile(blob: unknown, oSettings: ShowFileSettings): void {
  // Ensure a proper Blob with the correct MIME type so non-Chrome browsers work
  const newBlob = new Blob([blob as BlobPart], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  })

  // Legacy IE path – kept for faithful porting; never reached in modern browsers
  const nav = window.navigator as unknown as {
    msSaveOrOpenBlob?: (blob: Blob) => void
  }
  if (nav?.msSaveOrOpenBlob) {
    nav.msSaveOrOpenBlob(newBlob)
    return
  }

  const data = window.URL.createObjectURL(newBlob)
  const link = document.createElement('a')
  link.href = data
  const date = new Date()
  const postfix = getFilePost(oSettings.excelType)
  const fileName =
    oSettings.reportTitle +
    date.getFullYear() +
    (date.getMonth() + 1) +
    date.getDate() +
    '.' +
    postfix.post
  link.download = fileName
  link.click()
}

// ── Namespace export (drop-in replacement for legacy global) ──────────────────

/**
 * Namespace object matching the legacy `ServiceExcelHelper.xxx()` call style.
 * Import this when you need to pass `ServiceExcelHelper` as a whole to a
 * function that expects the legacy shape.
 *
 * Prefer importing the named functions directly where possible.
 */
export const ServiceExcelHelper = {
  CONSTANTS,
  initFileTypePostMap,
  getFilePost,
  downloadExcel,
  showFile,
} as const
