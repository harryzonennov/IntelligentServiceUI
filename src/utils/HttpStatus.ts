/**
 * HttpStatus
 *
 * Ported from the legacy ServiceHttpRequestHelper.js (originally a plain JS object literal).
 * Mirrors `org.apache.commons.httpclient.HttpStatus` constants.
 *
 * Each constant is a named export **and** a member of the `HttpStatus` namespace
 * object so that existing call-sites of the form `HttpStatus.SC_OK` continue to
 * work without modification.
 *
 * Original location: src/components/ServiceHttpRequestHelper.js
 */

// ── 1xx Informational ─────────────────────────────────────────────────────────

/** `100 Continue` (HTTP/1.1 – RFC 2616) */
export const SC_CONTINUE = 100

/** `101 Switching Protocols` (HTTP/1.1 – RFC 2616) */
export const SC_SWITCHING_PROTOCOLS = 101

/** `102 Processing` (WebDAV – RFC 2518) */
export const SC_PROCESSING = 102

// ── 2xx Success ───────────────────────────────────────────────────────────────

/** `200 OK` (HTTP/1.0 – RFC 1945) */
export const SC_OK = 200

/** `201 Created` (HTTP/1.0 – RFC 1945) */
export const SC_CREATED = 201

/** `202 Accepted` (HTTP/1.0 – RFC 1945) */
export const SC_ACCEPTED = 202

/** `203 Non-Authoritative Information` (HTTP/1.1 – RFC 2616) */
export const SC_NON_AUTHORITATIVE_INFORMATION = 203

/** `204 No Content` (HTTP/1.0 – RFC 1945) */
export const SC_NO_CONTENT = 204

/** `205 Reset Content` (HTTP/1.1 – RFC 2616) */
export const SC_RESET_CONTENT = 205

/** `206 Partial Content` (HTTP/1.1 – RFC 2616) */
export const SC_PARTIAL_CONTENT = 206

/**
 * `207 Multi-Status` (WebDAV – RFC 2518) or `207 Partial Update OK`
 * (HTTP/1.1 – draft-ietf-http-v11-spec-rev-01?)
 */
export const SC_MULTI_STATUS = 207

// ── 3xx Redirection ───────────────────────────────────────────────────────────

/** `300 Multiple Choices` (HTTP/1.1 – RFC 2616) */
export const SC_MULTIPLE_CHOICES = 300

/** `301 Moved Permanently` (HTTP/1.0 – RFC 1945) */
export const SC_MOVED_PERMANENTLY = 301

/** `302 Moved Temporarily` (sometimes `Found`) (HTTP/1.0 – RFC 1945) */
export const SC_MOVED_TEMPORARILY = 302

/** `303 See Other` (HTTP/1.1 – RFC 2616) */
export const SC_SEE_OTHER = 303

/** `304 Not Modified` (HTTP/1.0 – RFC 1945) */
export const SC_NOT_MODIFIED = 304

/** `305 Use Proxy` (HTTP/1.1 – RFC 2616) */
export const SC_USE_PROXY = 305

/** `307 Temporary Redirect` (HTTP/1.1 – RFC 2616) */
export const SC_TEMPORARY_REDIRECT = 307

// ── 4xx Client Error ──────────────────────────────────────────────────────────

/** `400 Bad Request` (HTTP/1.1 – RFC 2616) */
export const SC_BAD_REQUEST = 400

/** `401 Unauthorized` (HTTP/1.0 – RFC 1945) */
export const SC_UNAUTHORIZED = 401

/** `402 Payment Required` (HTTP/1.1 – RFC 2616) */
export const SC_PAYMENT_REQUIRED = 402

/** `403 Forbidden` (HTTP/1.0 – RFC 1945) */
export const SC_FORBIDDEN = 403

/** `404 Not Found` (HTTP/1.0 – RFC 1945) */
export const SC_NOT_FOUND = 404

/** `405 Method Not Allowed` (HTTP/1.1 – RFC 2616) */
export const SC_METHOD_NOT_ALLOWED = 405

/** `406 Not Acceptable` (HTTP/1.1 – RFC 2616) */
export const SC_NOT_ACCEPTABLE = 406

/** `407 Proxy Authentication Required` (HTTP/1.1 – RFC 2616) */
export const SC_PROXY_AUTHENTICATION_REQUIRED = 407

/** `408 Request Timeout` (HTTP/1.1 – RFC 2616) */
export const SC_REQUEST_TIMEOUT = 408

/** `409 Conflict` (HTTP/1.1 – RFC 2616) */
export const SC_CONFLICT = 409

/** `410 Gone` (HTTP/1.1 – RFC 2616) */
export const SC_GONE = 410

/** `411 Length Required` (HTTP/1.1 – RFC 2616) */
export const SC_LENGTH_REQUIRED = 411

/** `412 Precondition Failed` (HTTP/1.1 – RFC 2616) */
export const SC_PRECONDITION_FAILED = 412

/** `413 Request Entity Too Large` (HTTP/1.1 – RFC 2616) */
export const SC_REQUEST_TOO_LONG = 413

/** `414 Request-URI Too Long` (HTTP/1.1 – RFC 2616) */
export const SC_REQUEST_URI_TOO_LONG = 414

/** `415 Unsupported Media Type` (HTTP/1.1 – RFC 2616) */
export const SC_UNSUPPORTED_MEDIA_TYPE = 415

/** `416 Requested Range Not Satisfiable` (HTTP/1.1 – RFC 2616) */
export const SC_REQUESTED_RANGE_NOT_SATISFIABLE = 416

/** `417 Expectation Failed` (HTTP/1.1 – RFC 2616) */
export const SC_EXPECTATION_FAILED = 417

/**
 * `419 Insufficient Space on Resource` (WebDAV – draft-ietf-webdav-protocol-05?)
 * or `419 Proxy Re-authentication Required` (HTTP/1.1 drafts?)
 */
export const SC_INSUFFICIENT_SPACE_ON_RESOURCE = 419

/**
 * `420 Method Failure` (WebDAV – draft-ietf-webdav-protocol-05?)
 */
export const SC_METHOD_FAILURE = 420

/** `422 Unprocessable Entity` (WebDAV – RFC 2518) */
export const SC_UNPROCESSABLE_ENTITY = 422

/** `423 Locked` (WebDAV – RFC 2518) */
export const SC_LOCKED = 423

/** `424 Failed Dependency` (WebDAV – RFC 2518) */
export const SC_FAILED_DEPENDENCY = 424

// ── 5xx Server Error ──────────────────────────────────────────────────────────

/** `500 Internal Server Error` (HTTP/1.0 – RFC 1945) */
export const SC_INTERNAL_SERVER_ERROR = 500

/** `501 Not Implemented` (HTTP/1.0 – RFC 1945) */
export const SC_NOT_IMPLEMENTED = 501

/** `502 Bad Gateway` (HTTP/1.0 – RFC 1945) */
export const SC_BAD_GATEWAY = 502

/** `503 Service Unavailable` (HTTP/1.0 – RFC 1945) */
export const SC_SERVICE_UNAVAILABLE = 503

/** `504 Gateway Timeout` (HTTP/1.1 – RFC 2616) */
export const SC_GATEWAY_TIMEOUT = 504

/** `505 HTTP Version Not Supported` (HTTP/1.1 – RFC 2616) */
export const SC_HTTP_VERSION_NOT_SUPPORTED = 505

/** `507 Insufficient Storage` (WebDAV – RFC 2518) */
export const SC_INSUFFICIENT_STORAGE = 507

// ── Namespace export (drop-in replacement for legacy global) ──────────────────

/**
 * Namespace object matching the legacy `HttpStatus.SC_xxx` access style.
 * Import this when you need to reference `HttpStatus` as a whole (e.g. when
 * comparing against `HttpStatus.SC_NO_CONTENT`).
 *
 * Prefer importing the individual named constants directly where possible.
 */
export const HttpStatus = {
  SC_CONTINUE,
  SC_SWITCHING_PROTOCOLS,
  SC_PROCESSING,
  SC_OK,
  SC_CREATED,
  SC_ACCEPTED,
  SC_NON_AUTHORITATIVE_INFORMATION,
  SC_NO_CONTENT,
  SC_RESET_CONTENT,
  SC_PARTIAL_CONTENT,
  SC_MULTI_STATUS,
  SC_MULTIPLE_CHOICES,
  SC_MOVED_PERMANENTLY,
  SC_MOVED_TEMPORARILY,
  SC_SEE_OTHER,
  SC_NOT_MODIFIED,
  SC_USE_PROXY,
  SC_TEMPORARY_REDIRECT,
  SC_BAD_REQUEST,
  SC_UNAUTHORIZED,
  SC_PAYMENT_REQUIRED,
  SC_FORBIDDEN,
  SC_NOT_FOUND,
  SC_METHOD_NOT_ALLOWED,
  SC_NOT_ACCEPTABLE,
  SC_PROXY_AUTHENTICATION_REQUIRED,
  SC_REQUEST_TIMEOUT,
  SC_CONFLICT,
  SC_GONE,
  SC_LENGTH_REQUIRED,
  SC_PRECONDITION_FAILED,
  SC_REQUEST_TOO_LONG,
  SC_REQUEST_URI_TOO_LONG,
  SC_UNSUPPORTED_MEDIA_TYPE,
  SC_REQUESTED_RANGE_NOT_SATISFIABLE,
  SC_EXPECTATION_FAILED,
  SC_INSUFFICIENT_SPACE_ON_RESOURCE,
  SC_METHOD_FAILURE,
  SC_UNPROCESSABLE_ENTITY,
  SC_LOCKED,
  SC_FAILED_DEPENDENCY,
  SC_INTERNAL_SERVER_ERROR,
  SC_NOT_IMPLEMENTED,
  SC_BAD_GATEWAY,
  SC_SERVICE_UNAVAILABLE,
  SC_GATEWAY_TIMEOUT,
  SC_HTTP_VERSION_NOT_SUPPORTED,
  SC_INSUFFICIENT_STORAGE,
} as const
