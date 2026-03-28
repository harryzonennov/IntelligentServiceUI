/**
 * ServiceAuthorHelper
 *
 * Ported from the legacy ServiceHttpRequestHelper.js (originally a plain JS class).
 * Provides wrapper methods for loading and resolving authorization objects.
 *
 * Original location: src/components/ServiceHttpRequestHelper.js (lines 75–123)
 */

// ── Types ─────────────────────────────────────────────────────────────────────

export interface AuthorObject {
  resourceId: string
  actionCode: Record<string, boolean>
}

export interface LoadingComponent {
  hideBusyLoading?: () => void
}

export interface InitDefaultAuthorObjectSettings {
  /** Vue instance — typed as unknown until Vue 3 migration is complete */
  vm: {
    $http: unknown
    $set: (target: unknown, key: string, value: unknown) => void
    author: { resourceId: string; actionCode: Record<string, unknown> }
  }
  loadingComponent?: LoadingComponent
  errorHandle: (reason: unknown) => void
}

export interface GetAuthorPromiseSettings {
  /** $http service — stub until migrated to fetch/axios */
  $http: unknown
  author: { resourceId: string; actionCode: Record<string, unknown> }
}

// ── Authorization helpers ─────────────────────────────────────────────────────

/**
 * Wrapper method to update the authorization object on a Vue instance.
 * Calls `ServiceApplicationFactory.getAuthorizationObject` (legacy global),
 * resolves the result back onto `vm.author`, and delegates errors to
 * `oSettings.errorHandle`.
 *
 * @param oSettings - Settings bag containing the Vue instance, an optional
 *   loading component, and an error-handler callback.
 * @returns The authorization promise returned by `ServiceApplicationFactory`.
 */
export function initDefaultAuthorObject(
  oSettings: InitDefaultAuthorObjectSettings
): Promise<AuthorObject> {
  const vm = oSettings.vm

  // TODO: replace with fetch/axios when ported — currently delegates to legacy $http via ServiceApplicationFactory
  const authorPromise: Promise<AuthorObject> = (
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (globalThis as any).ServiceApplicationFactory
  ).getAuthorizationObject(
    vm.$http,
    vm.author.resourceId,
    vm.author.actionCode
  )

  authorPromise.then(
    (oResult: AuthorObject) => {
      vm.$set(vm, 'author', oResult)
    },
    (reason: unknown) => {
      if (oSettings.loadingComponent?.hideBusyLoading) {
        oSettings.loadingComponent.hideBusyLoading()
      }
      _processSpecError(reason)
      oSettings.errorHandle(reason)
    }
  ).catch((error: unknown) => {
    if (oSettings.loadingComponent?.hideBusyLoading) {
      oSettings.loadingComponent.hideBusyLoading()
    }
    _processSpecError(error)
    oSettings.errorHandle(error)
  })

  return authorPromise
}

/**
 * Internal helper: mutates the error object's `errorMessage` when the error
 * code matches HTTP 204 (No Content), indicating a missing authorization resource.
 *
 * @param error - Raw error object from the authorization promise rejection.
 */
export function _processSpecError(error: unknown): void {
  // TODO: replace with fetch/axios when ported — HttpStatus is a legacy global
  const httpStatusNoContent: number = (globalThis as any).HttpStatus?.SC_NO_CONTENT ?? 204
  if (error && typeof error === 'object') {
    const err = error as Record<string, unknown>
    if (Number(err['errorCode']) === httpStatusNoContent) {
      err['errorMessage'] = '权限资源加载错误'
    }
  }
}

/**
 * Wrapper method to obtain the authorization union promise for a resource.
 * Delegates to `ServiceApplicationFactory.getAuthorizationUnion` (legacy global).
 *
 * @param oSettings - Settings bag containing `$http`, and `author` with
 *   `resourceId` and `actionCode`.
 * @returns A promise that resolves to the authorization result object.
 */
export function getAuthorPromise(oSettings: GetAuthorPromiseSettings): Promise<AuthorObject> {
  // TODO: replace with fetch/axios when ported — currently delegates to legacy $http via ServiceApplicationFactory
  return (
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (globalThis as any).ServiceApplicationFactory
  ).getAuthorizationUnion(
    oSettings.$http,
    oSettings.author.resourceId,
    oSettings.author.actionCode
  )
}

// ── Namespace export (drop-in replacement for legacy global) ──────────────────

/**
 * Namespace object matching the legacy `ServiceAuthorHelper.xxx()` call style.
 * Import this when you need to pass `ServiceAuthorHelper` as a whole to a
 * function that expects the legacy shape.
 *
 * Prefer importing the named functions directly where possible.
 */
export const ServiceAuthorHelper = {
  initDefaultAuthorObject,
  _processSpecError,
  getAuthorPromise,
} as const
