/**
 * ServicePopBottomPanelHelper
 *
 * Ported from the legacy ServiceHttpRequestHelper.js (originally a plain JS class).
 * Provides helpers for the pop-bottom-panel pattern: process label setup, and
 * the `defControlMinxin` / `defPopButtomPanelMinxin` mixin descriptor objects.
 *
 * Original location: src/components/ServiceHttpRequestHelper.js
 */

// ── Types ─────────────────────────────────────────────────────────────────────

/**
 * Minimal shape of a label object used by pop-bottom-panel components.
 */
export interface PopBottomPanelLabel {
  saveTitle?: string
  editTitle?: string
  quickEditTitle?: string
  navToEditTitle?: string
  [key: string]: unknown
}

// ── Process-label setup ───────────────────────────────────────────────────────

/**
 * Attaches Bootstrap tooltips to the standard process-action buttons using
 * labels from the supplied label object.
 *
 * @param label - Object containing `saveTitle`, `editTitle`, `quickEditTitle`
 *                and `navToEditTitle` strings.
 *
 * @remarks jQuery tooltips – TODO: replace jQuery when ported
 */
export function buildDefProcessLabel(label: PopBottomPanelLabel): void {
  // TODO: replace jQuery when ported
  ;(globalThis as unknown as Record<string, Function>)['$']?.('button.save').tooltip({
    title: label.saveTitle,
    container: 'body',
  })
  ;(globalThis as unknown as Record<string, Function>)['$']?.('button.edit').tooltip({
    title: label.editTitle,
    container: 'body',
  })
  ;(globalThis as unknown as Record<string, Function>)['$']?.('button.quickEdit').tooltip({
    title: label.quickEditTitle,
    container: 'body',
  })
  ;(globalThis as unknown as Record<string, Function>)['$']?.('button.nav-to-edit').tooltip({
    title: label.navToEditTitle,
    container: 'body',
  })
}

// ── Mixin descriptors ─────────────────────────────────────────────────────────

/**
 * Legacy Vue 2 mixin descriptor for the "control" layer of a pop-bottom panel.
 *
 * Exposes `data`, `computed`, `created`, `mounted`, and `methods` in the
 * original shape so that existing Vue 2 components can still spread this
 * object.  Each method body is preserved verbatim; Vue 3 callers should
 * migrate to the Composition API.
 *
 * Not-yet-migrated dependencies:
 * - `ServiceUtilityHelper.*` static methods beyond the ported set
 *   – TODO: replace with fully-migrated ServiceUtilityHelper when ported
 * - `ServiceAuthorHelper.initDefaultAuthorObject`
 *   – TODO: import from utils when ported
 * - `ServiceHttpRequestHelper.handleErrorWithBarWrap`
 *   – TODO: import from utils when ported
 * - `DocumentConstants`, `DocumentManagerFactory`, `PROCESSMODE_*` globals
 *   – TODO: replace with typed constants when ported
 * - jQuery `$()` usage – TODO: replace jQuery when ported
 * - `$http` calls – TODO: replace with fetch/axios when ported
 * - `generateServiceSimpleContentUnion`, `genRamdomPostIndex`, `swal`
 *   – TODO: replace global helpers when ported
 */
export const defControlMinxin: Record<string, unknown> = {
  data: function () {
    'use strict'
    // TODO: replace ServiceUtilityHelper.getComLabelObject / DocumentConstants when ported
    const ServiceUtilityHelper = (globalThis as unknown as Record<string, Record<string, Function>>)[
      'ServiceUtilityHelper'
    ]
    const DocumentConstants = (globalThis as unknown as Record<string, unknown>)['DocumentConstants'] as
      | Record<string, unknown>
      | undefined
    return {
      label: ServiceUtilityHelper?.['getComLabelObject']?.() ?? {},
      content: {},
      author: {},
      metaConfig: {
        pageCategory: (
          (DocumentConstants?.['StandardProperty'] as Record<string, unknown> | undefined)?.[
            'PageCategory'
          ] as Record<string, unknown> | undefined
        )?.['PAGE'],
      },
      itemEvent: undefined,
      processMode: undefined,
      postLoadData: undefined,
      coreUUID: undefined,
      postRefresh: undefined,
      postRefreshContent: undefined,
      customErrorHandle: undefined,
    }
  },

  computed: {
    coreControlId(this: Record<string, unknown>) {
      return 'coreControl' + this['coreUUID']
    },
    eleMessageContainer(this: Record<string, unknown>) {
      return 'message-container-' + this['coreUUID']
    },
    eleBgSectionId(this: Record<string, unknown>) {
      return 'bgSection' + this['coreUUID']
    },
  },

  created(this: Record<string, unknown>) {
    const vm = this
    ;(vm['initCoreUUID'] as Function)?.()
    ;(vm['initSubComponents'] as Function)?.()
    ;(vm['initAuthorResourceCheck'] as Function)?.()
  },

  mounted(this: Record<string, unknown>) {
    // TODO: replace jQuery-style $nextTick when ported
    ;(this['$nextTick'] as Function)?.(
      function (this: Record<string, unknown>) {
        const vm = this
        ;(vm['setI18nPropertiesBasic'] as Function)?.()
        if (vm['initSelectConfigure']) {
          ;(vm['initSelectConfigure'] as Function)?.()
        }
      }.bind(this)
    )
  },

  methods: {
    /** Initial register sub-components. */
    initSubComponents(this: Record<string, unknown>) {
      'use strict'
      // TODO: replace Vue.component registration when ported to Vue 3
      const Vue = (globalThis as unknown as Record<string, unknown>)['Vue'] as
        | Record<string, Function>
        | undefined
      const LabelHelpIcon = (globalThis as unknown as Record<string, unknown>)['LabelHelpIcon']
      const PortTitleHelpIcon = (globalThis as unknown as Record<string, unknown>)['PortTitleHelpIcon']
      Vue?.['component']?.('label-help-icon', LabelHelpIcon)
      Vue?.['component']?.('port-title-help-icon', PortTitleHelpIcon)
    },

    initCoreUUID(this: Record<string, unknown>) {
      'use strict'
      // TODO: replace genRamdomPostIndex when ported
      const genRamdomPostIndex = (globalThis as unknown as Record<string, Function>)[
        'genRamdomPostIndex'
      ]
      this['coreUUID'] = genRamdomPostIndex?.()
    },

    initAuthorResourceCheck(this: Record<string, unknown>) {
      'use strict'
      const vm = this
      // TODO: replace ServiceAuthorHelper.initDefaultAuthorObject when ported
      const ServiceAuthorHelper = (
        globalThis as unknown as Record<string, Record<string, Function> | undefined>
      )['ServiceAuthorHelper']
      // TODO: replace ServiceUtilityHelper.handleErrorUIDefault when ported
      const ServiceUtilityHelper = (
        globalThis as unknown as Record<string, Record<string, Function> | undefined>
      )['ServiceUtilityHelper']
      ServiceAuthorHelper?.['initDefaultAuthorObject']?.({
        vm,
        errorHandle: ServiceUtilityHelper?.['handleErrorUIDefault'],
      })
    },

    checkEditAccess(this: Record<string, unknown>): boolean {
      'use strict'
      const vm = this
      const author = vm['author'] as Record<string, unknown> | undefined
      const actionCode = author?.['actionCode'] as Record<string, unknown> | undefined
      return !!(author && actionCode && actionCode['Edit'] === true)
    },

    saveModuleSync(this: Record<string, unknown>): Promise<boolean> {
      'use strict'
      const vm = this
      return new Promise<boolean>((resolve) => {
        if ((vm['checkEditAccess'] as Function)?.()) {
          ;(vm['saveModule'] as Function)?.({
            blockRefreshContent: true,
            blockPostRefresh: true,
          })
            ?.then(() => resolve(true))
            ?.catch(() => resolve(false))
        } else {
          resolve(true)
        }
      })
    },

    newModuleSync(this: Record<string, unknown>, baseUUID: unknown): Promise<boolean> {
      'use strict'
      const vm = this
      return new Promise<boolean>((resolve) => {
        if ((vm['checkEditAccess'] as Function)?.()) {
          ;(vm['newModuleService'] as Function)?.({ baseUUID })
            ?.then(() => resolve(true))
            ?.catch(() => resolve(false))
        } else {
          resolve(true)
        }
      })
    },

    initItemQuickHandler(this: Record<string, unknown>, baseUUID: unknown) {
      'use strict'
      const vm = this
      const itemQuickAction = (vm['$refs'] as Record<string, unknown>)?.['itemQuickAction'] as
        | Record<string, Function>
        | undefined
      if (itemQuickAction?.['initConfig']) {
        itemQuickAction['initConfig']({
          processMode: vm['processMode'],
          seperatorFlag: true,
          baseUUID,
          updateHandler: vm['saveModuleSync'],
          newModuleHandler: vm['newModuleSync'],
          itemEvent: vm['itemEvent'],
        })
      }
    },

    setI18nCommonProperties(this: Record<string, unknown>) {
      // TODO: replace ServiceUtilityHelper.setI18nCommonCallback when ported
      const ServiceUtilityHelper = (
        globalThis as unknown as Record<string, Record<string, Function> | undefined>
      )['ServiceUtilityHelper']
      ServiceUtilityHelper?.['setI18nCommonCallback']?.(this['label'])
      // TODO: replace jQuery when ported
      const $ = (globalThis as unknown as Record<string, Function>)['$']
      $?.('button.save').tooltip({ title: (this['label'] as Record<string, unknown>)?.['saveTitle'] })
      $?.('button.nav-to-edit').tooltip({
        title: (this['label'] as Record<string, unknown>)?.['navToEditTitle'],
      })
    },

    setI18nPropertiesBasic(this: Record<string, unknown>) {
      // TODO: replace ServiceUtilityHelper.setI18nCommonCallback when ported
      const ServiceUtilityHelper = (
        globalThis as unknown as Record<string, Record<string, Function> | undefined>
      )['ServiceUtilityHelper']
      ServiceUtilityHelper?.['setI18nCommonCallback']?.(this['label'])
    },

    /** Returns the CSS selector for the current message container. */
    getDefMessageContainer(this: Record<string, unknown>): string {
      // TODO: replace jQuery when ported
      const $ = (globalThis as unknown as Record<string, Function>)['$']
      const targetMessageCon = $?.('#' + this['eleMessageContainer'])
      if (targetMessageCon && targetMessageCon.length > 0) {
        return '#' + this['eleMessageContainer']
      }
      return '.main.message-container'
    },

    checkForPage(this: Record<string, unknown>): boolean {
      // TODO: replace DocumentConstants when ported
      const DocumentConstants = (globalThis as unknown as Record<string, unknown>)[
        'DocumentConstants'
      ] as Record<string, unknown> | undefined
      const ConstPage = (
        (DocumentConstants?.['StandardProperty'] as Record<string, unknown> | undefined)?.[
          'PageCategory'
        ]
      ) as Record<string, unknown> | undefined
      const pageCategory = (this['metaConfig'] as Record<string, unknown>)?.['pageCategory']
      return pageCategory === ConstPage?.['PAGE']
    },

    checkForPanel(this: Record<string, unknown>): boolean {
      // TODO: replace DocumentConstants when ported
      const DocumentConstants = (globalThis as unknown as Record<string, unknown>)[
        'DocumentConstants'
      ] as Record<string, unknown> | undefined
      const ConstPage = (
        (DocumentConstants?.['StandardProperty'] as Record<string, unknown> | undefined)?.[
          'PageCategory'
        ]
      ) as Record<string, unknown> | undefined
      const pageCategory = (this['metaConfig'] as Record<string, unknown>)?.['pageCategory']
      return (
        pageCategory === ConstPage?.['PANEL_DOWN'] || pageCategory === ConstPage?.['PANEL_RIGHT']
      )
    },

    displayForNavToPage(this: Record<string, unknown>): unknown {
      // TODO: replace DocumentManagerFactory / PROCESSMODE_EDIT when ported
      const DocumentManagerFactory = (
        globalThis as unknown as Record<string, Record<string, Function> | undefined>
      )['DocumentManagerFactory']
      return DocumentManagerFactory?.['formatDisplayClass']?.(
        (this['checkForPanel'] as Function)?.()
      )
    },

    displayForPanel(this: Record<string, unknown>): unknown {
      // TODO: replace DocumentManagerFactory when ported
      const DocumentManagerFactory = (
        globalThis as unknown as Record<string, Record<string, Function> | undefined>
      )['DocumentManagerFactory']
      return DocumentManagerFactory?.['formatDisplayClass']?.(
        (this['checkForPanel'] as Function)?.()
      )
    },

    displayForPage(this: Record<string, unknown>): unknown {
      // TODO: replace DocumentManagerFactory when ported
      const DocumentManagerFactory = (
        globalThis as unknown as Record<string, Record<string, Function> | undefined>
      )['DocumentManagerFactory']
      return DocumentManagerFactory?.['formatDisplayClass']?.(
        (this['checkForPage'] as Function)?.()
      )
    },

    displayForEdit(this: Record<string, unknown>): unknown {
      // TODO: replace DocumentManagerFactory when ported
      const DocumentManagerFactory = (
        globalThis as unknown as Record<string, Record<string, Function> | undefined>
      )['DocumentManagerFactory']
      const actionCode = (this['author'] as Record<string, unknown>)?.['actionCode'] as
        | Record<string, unknown>
        | undefined
      return DocumentManagerFactory?.['formatDisplayClass']?.(
        actionCode?.['Edit'] === true ? true : undefined
      )
    },

    displayForEditInPanel(this: Record<string, unknown>): unknown {
      // TODO: replace ServiceUtilityHelper.displayForCore when ported
      const ServiceUtilityHelper = (
        globalThis as unknown as Record<string, Record<string, Function> | undefined>
      )['ServiceUtilityHelper']
      const vm = this
      const actionCode = (this['author'] as Record<string, unknown>)?.['actionCode'] as
        | Record<string, unknown>
        | undefined
      return ServiceUtilityHelper?.['displayForCore']?.({
        accessActionCode: actionCode?.['Edit'],
        checkCallback: () => (vm['checkForPanel'] as Function)?.(),
      })
    },

    newModuleService(this: Record<string, unknown>, oSettings: Record<string, unknown>): Promise<unknown> | undefined {
      'use strict'
      const vm = this
      // TODO: replace generateServiceSimpleContentUnion when ported
      const generateServiceSimpleContentUnion = (globalThis as unknown as Record<string, Function>)[
        'generateServiceSimpleContentUnion'
      ]
      const requestData = generateServiceSimpleContentUnion?.('baseUUID', oSettings['baseUUID'])
      // TODO: replace ServiceUtilityHelper.httpRequest / $http calls with fetch/axios when ported
      const ServiceUtilityHelper = (
        globalThis as unknown as Record<string, Record<string, Function> | undefined>
      )['ServiceUtilityHelper']
      return ServiceUtilityHelper?.['httpRequest']?.({
        url: vm['newModuleServiceURL'],
        $http: vm['$http'],
        method: 'post',
        requestData,
        errorHandle: vm['customErrorHandle'] ?? vm['errorHandle'],
        postHandle: (oData: Record<string, unknown>) => {
          if (vm['startTabKey']) {
            // TODO: replace ServiceUtilityHelper.clickTab when ported
            ServiceUtilityHelper?.['clickTab']?.({
              containerId: vm['coreControlId'],
              tabKey: vm['startTabKey'],
            })
          }
          ;(vm['setModuleToUI'] as Function)?.(oData['content'])
          if (!(oSettings?.['blockPostRefresh'] === true)) {
            if (vm['postLoadData']) {
              ;(vm['postLoadData'] as Function)?.(oData['content'])
            }
          }
        },
      })
    },

    loadModule(this: Record<string, unknown>, oSettings: Record<string, unknown>) {
      const vm = this
      const baseUUID = oSettings['baseUUID']
      const processMode = Number(oSettings['processMode'])
      const postLoadData = oSettings['postLoadData']
      const PROCESSMODE_NEW = (globalThis as unknown as Record<string, unknown>)['PROCESSMODE_NEW']
      const PROCESSMODE_EDIT = (globalThis as unknown as Record<string, unknown>)['PROCESSMODE_EDIT']
      const ServiceUtilityHelper = (
        globalThis as unknown as Record<string, Record<string, Function> | undefined>
      )['ServiceUtilityHelper']
      const $ = (globalThis as unknown as Record<string, Function>)['$']

      if (processMode > 0) {
        ;(vm['$set'] as Function)?.(vm, 'processMode', processMode)
      }
      if (oSettings['postRefresh']) {
        ;(vm['$set'] as Function)?.(vm, 'postRefresh', oSettings['postRefresh'])
      }
      if (oSettings['postRefreshContent']) {
        ;(vm['$set'] as Function)?.(vm, 'postRefreshContent', oSettings['postRefreshContent'])
      }
      if (oSettings['$event']) {
        ;(vm['$set'] as Function)?.(vm, 'itemEvent', oSettings['$event'])
      }
      if (oSettings['validateUpdate']) {
        ;(vm['$set'] as Function)?.(vm, 'validateUpdate', oSettings['validateUpdate'])
      }
      if (oSettings['errorHandle']) {
        ;(vm['$set'] as Function)?.(vm, 'errorHandle', oSettings['errorHandle'])
      }
      if (oSettings['customErrorHandle']) {
        ;(vm['$set'] as Function)?.(vm, 'customErrorHandle', oSettings['customErrorHandle'])
      }
      if (oSettings['postLoadData']) {
        ;(vm['$set'] as Function)?.(vm, 'postLoadData', oSettings['postLoadData'])
      }
      ;(vm['$set'] as Function)?.(
        vm['metaConfig'],
        'pageCategory',
        oSettings['pageCategory']
      )
      if ((vm['$refs'] as Record<string, unknown>)?.['itemQuickAction']) {
        ;(vm['initItemQuickHandler'] as Function)?.(baseUUID)
      }
      if (vm['processMode'] === PROCESSMODE_NEW) {
        ;(vm['newModuleService'] as Function)?.({ baseUUID })
      }
      if (vm['processMode'] === PROCESSMODE_EDIT) {
        // TODO: replace ServiceUtilityHelper.loadEditModuleDefault / $http when ported
        ServiceUtilityHelper?.['loadEditModuleDefault']?.({
          editUrl: vm['loadModuleEditURL'],
          viewUrl: vm['loadModuleViewURL'],
          messageContainer: $?.((vm['getDefMessageContainer'] as Function)?.()),
          uuid: baseUUID,
          author: vm['author'],
          $http: vm['$http'],
          errorHandle: vm['customErrorHandle'] ?? vm['errorHandle'],
          postSet: (content: unknown) => {
            if (vm['startTabKey']) {
              ServiceUtilityHelper?.['clickTab']?.({
                containerId: vm['coreControlId'],
                tabKey: vm['startTabKey'],
              })
            }
            const promiseAllList = (vm['setModuleToUI'] as Function)?.(content)
            if (promiseAllList && oSettings['promiseAllCallback']) {
              Promise.all(promiseAllList)
                .then((value) => {
                  ;(oSettings['promiseAllCallback'] as Function)?.(value)
                })
                .catch((error) => {
                  ;(vm['errorHandle'] as Function)?.(error)
                })
            }
            if (postLoadData) {
              ;(postLoadData as Function)?.(content)
            }
          },
        })
      }
    },

    saveModule(
      this: Record<string, unknown>,
      oSettings?: Record<string, unknown>
    ): Promise<unknown> | undefined {
      const vm = this
      if (vm['validateUpdate']) {
        if ((vm['validateUpdate'] as Function)?.() === false) return
      }
      // TODO: replace ServiceUtilityHelper.httpRequest / $http with fetch/axios when ported
      const ServiceUtilityHelper = (
        globalThis as unknown as Record<string, Record<string, Function> | undefined>
      )['ServiceUtilityHelper']
      const $ = (globalThis as unknown as Record<string, Function>)['$']
      return ServiceUtilityHelper?.['httpRequest']?.({
        url: vm['saveModuleURL'],
        $http: vm['$http'],
        method: 'post',
        requestData: vm['content'],
        errorHandle: vm['errorHandle'],
        postHandle: (oData: Record<string, unknown>) => {
          // TODO: replace $.Notification.notify when ported
          const label = vm['label'] as Record<string, unknown>
          ;($ as unknown as Record<string, Record<string, Function>>)?.['Notification']?.[
            'notify'
          ]?.('success', 'top center', label?.['msgSaveOK'], label?.['msgSaveOKComment'])
          if (!(oSettings?.['blockRefreshContent'] === true)) {
            ;(vm['setModuleToUI'] as Function)?.(oData['content'])
          }
          if (oSettings?.['blockPostRefresh'] === true) {
            if (vm['postRefreshContent']) {
              ;(vm['postRefreshContent'] as Function)?.(oData['content'])
            }
          } else {
            if (vm['postRefresh']) {
              ;(vm['postRefresh'] as Function)?.(oData['content'])
            }
          }
        },
      })
    },

    errorHandle(this: Record<string, unknown>, oData: unknown) {
      const vm = this
      ;(vm['$emit'] as Function)?.('errorRaise', oData)
      if (vm['customErrorHandle'] && typeof vm['customErrorHandle'] === 'function') {
        ;(vm['customErrorHandle'] as Function)?.(oData)
      } else {
        // TODO: replace ServiceHttpRequestHelper.handleErrorWithBarWrap when ported
        const ServiceHttpRequestHelper = (
          globalThis as unknown as Record<string, Record<string, Function> | undefined>
        )['ServiceHttpRequestHelper']
        const $ = (globalThis as unknown as Record<string, Function>)['$']
        ServiceHttpRequestHelper?.['handleErrorWithBarWrap']?.(oData, {
          container: $?.((vm['getDefMessageContainer'] as Function)?.()),
        })
      }
    },

    navToEditAPI(this: Record<string, unknown>, oSettings: Record<string, unknown>) {
      const vm = this
      const PROCESSMODE_NEW = (globalThis as unknown as Record<string, unknown>)['PROCESSMODE_NEW']
      const PROCESSMODE_EDIT = (globalThis as unknown as Record<string, unknown>)['PROCESSMODE_EDIT']
      // TODO: replace ServiceUtilityHelper.navigateToNewModule / navigateToEditModule when ported
      const ServiceUtilityHelper = (
        globalThis as unknown as Record<string, Record<string, Function> | undefined>
      )['ServiceUtilityHelper']
      if (vm['processMode'] === PROCESSMODE_NEW) {
        ServiceUtilityHelper?.['navigateToNewModule']?.({
          uuid: oSettings['parentNodeUUID'],
          $http: vm['$http'],
          author: vm['author'],
          editorPage: vm['editorPage'],
        })
      }
      if (vm['processMode'] === PROCESSMODE_EDIT) {
        // TODO: replace swal when ported
        const swal = (globalThis as unknown as Record<string, Function>)['swal']
        const label = vm['label'] as Record<string, unknown>
        ServiceUtilityHelper?.['navigateToEditModule']?.({
          uuid: oSettings['uuid'],
          $http: vm['$http'],
          author: vm['author'],
          editorPage: vm['editorPage'],
          preLockURL: vm['preLockURL'],
          errorHandle: vm['errorHandle'],
          lockFailureHandle: (oData: Record<string, unknown>) => {
            swal?.(label?.['lockFailureMessage'], oData?.['MSG'])
          },
        })
      }
    },
  },
}

/**
 * Legacy Vue 2 mixin descriptor for the pop-bottom-panel wrapper component.
 *
 * Not-yet-migrated dependencies:
 * - `ServiceUtilityHelper.setI18nCommonCallback` – TODO: migrate when ported
 * - `NavigationPanelIns`, `RightBarTemplate` globals – TODO: replace when ported
 * - `DocumentConstants.StandardProperty.PageCategory` – TODO: replace when ported
 * - `getCommonI18n`, `jQuery` – TODO: replace when ported
 */
export const defPopButtomPanelMinxin: Record<string, unknown> = {
  data: function () {
    'use strict'
    // TODO: replace ServiceUtilityHelper.getComLabelObject when ported
    const ServiceUtilityHelper = (globalThis as unknown as Record<string, Record<string, Function>>)[
      'ServiceUtilityHelper'
    ]
    return {
      label: ServiceUtilityHelper?.['getComLabelObject']?.() ?? {},
      postPanel: {},
    }
  },

  created(this: Record<string, unknown>) {
    ;(this['initSubComponents'] as Function)?.()
  },

  mounted(this: Record<string, unknown>) {
    ;(this['$nextTick'] as Function)?.(
      function (this: Record<string, unknown>) {
        ;(this['setI18nProperties'] as Function)?.()
      }.bind(this)
    )
  },

  methods: {
    initSubComponents(this: Record<string, unknown>) {
      'use strict'
      // TODO: replace Vue.component registration when ported to Vue 3
      const Vue = (globalThis as unknown as Record<string, unknown>)['Vue'] as
        | Record<string, Function>
        | undefined
      const PopBottomPanel = (globalThis as unknown as Record<string, unknown>)['PopBottomPanel']
      Vue?.['component']?.('pop-bottom-panel', PopBottomPanel)
    },

    saveModule(this: Record<string, unknown>) {
      const vm = this
      const control = (vm['$refs'] as Record<string, unknown>)?.['control'] as
        | Record<string, Function>
        | undefined
      control?.['saveModule']?.()
    },

    setI18nCommonProperties(this: Record<string, unknown>) {
      // TODO: replace ServiceUtilityHelper.setI18nCommonCallback when ported
      const ServiceUtilityHelper = (
        globalThis as unknown as Record<string, Record<string, Function> | undefined>
      )['ServiceUtilityHelper']
      ServiceUtilityHelper?.['setI18nCommonCallback']?.(this['label'])
    },

    setI18nProperties(this: Record<string, unknown>) {
      // TODO: replace getCommonI18n / jQuery.i18n when ported
      const getCommonI18n = (globalThis as unknown as Record<string, Function>)['getCommonI18n']
      const jQuery = (globalThis as unknown as Record<string, unknown>)['jQuery']
      getCommonI18n?.(
        (jQuery as Record<string, unknown>)?.['i18n'],
        this['setI18nCommonProperties']
      )
    },

    openRightSideBar(this: Record<string, unknown>, key: unknown) {
      // TODO: replace NavigationPanelIns / RightBarTemplate when ported
      const NavigationPanelIns = (
        globalThis as unknown as Record<string, Record<string, Function> | undefined>
      )['NavigationPanelIns']
      const RightBarTemplate = (globalThis as unknown as Record<string, unknown>)[
        'RightBarTemplate'
      ] as Record<string, unknown> | undefined
      NavigationPanelIns?.['openRightSideBar']?.(
        (RightBarTemplate?.['TABS'] as Record<string, unknown>)?.['tab2'],
        key
      )
    },

    controlErrorHandle(this: Record<string, unknown>, _oData: unknown) {
      const vm = this
      const popBottomPanel = (vm['$refs'] as Record<string, unknown>)?.['popBottomPanel'] as
        | Record<string, Function>
        | undefined
      popBottomPanel?.['hideBusyLoading']?.()
      popBottomPanel?.['refreshPanel']?.()
    },

    changeUIHandler(this: Record<string, unknown>) {
      const vm = this
      const popBottomPanel = (vm['$refs'] as Record<string, unknown>)?.['popBottomPanel'] as
        | Record<string, Function>
        | undefined
      if (popBottomPanel) {
        popBottomPanel['refreshPanel']?.()
      }
    },

    loadPanel(this: Record<string, unknown>, oSettings: Record<string, unknown>) {
      const vm = this
      ;(vm['loadPanelCore'] as Function)?.(oSettings)
    },

    openPanel(this: Record<string, unknown>, oSettings: Record<string, unknown>) {
      const vm = this
      ;(vm['$set'] as Function)?.(vm, 'postPanel', oSettings['postPanel'])
      ;(vm['showBusyLoading'] as Function)?.()
      const popBottomPanel = (vm['$refs'] as Record<string, unknown>)?.['popBottomPanel'] as
        | Record<string, Function>
        | undefined
      popBottomPanel?.['showPanel']?.({
        elementClass: oSettings['elementClass'],
        compensateSection: oSettings['compensateSection'],
        postLoadPanel: () => {
          buildDefProcessLabel(vm['label'] as PopBottomPanelLabel)
        },
      })
    },

    hidePanel(this: Record<string, unknown>) {
      const vm = this
      const popBottomPanel = (vm['$refs'] as Record<string, unknown>)?.['popBottomPanel'] as
        | Record<string, Function>
        | undefined
      popBottomPanel?.['hidePanel']?.()
    },

    showBusyLoading(this: Record<string, unknown>) {
      const vm = this
      const popBottomPanel = (vm['$refs'] as Record<string, unknown>)?.['popBottomPanel'] as
        | Record<string, Function>
        | undefined
      popBottomPanel?.['showBusyLoading']?.()
    },

    hideBusyLoading(this: Record<string, unknown>) {
      const vm = this
      const popBottomPanel = (vm['$refs'] as Record<string, unknown>)?.['popBottomPanel'] as
        | Record<string, Function>
        | undefined
      popBottomPanel?.['hideBusyLoading']?.()
    },

    loadPanelCore(this: Record<string, unknown>, oSettings: Record<string, unknown>) {
      const vm = this
      ;(vm['openPanel'] as Function)?.(oSettings)

      let $event: unknown
      if (oSettings['$event']) {
        const raw = oSettings['$event'] as Record<string, unknown>
        $event = raw['oEvent'] ?? raw
      }

      const parentControl = (
        (vm['$refs'] as Record<string, unknown>)?.['control']
          ? (vm['$refs'] as Record<string, unknown>)['control']
          : vm
      ) as Record<string, Function>

      // TODO: replace DocumentConstants.StandardProperty.PageCategory.PANEL_DOWN when ported
      const DocumentConstants = (globalThis as unknown as Record<string, unknown>)[
        'DocumentConstants'
      ] as Record<string, unknown> | undefined
      const panelDown = (
        (
          (DocumentConstants?.['StandardProperty'] as Record<string, unknown>)?.[
            'PageCategory'
          ] as Record<string, unknown> | undefined
        )?.['PANEL_DOWN']
      )

      parentControl['loadModule']?.({
        baseUUID: oSettings['baseUUID'],
        $event,
        processMode: oSettings['processMode'],
        pageCategory: panelDown,
        errorHandle: oSettings['errorHandle'],
        postRefresh: oSettings['postRefresh'],
        postRefreshContent: oSettings['postRefreshContent'],
        postPanel: oSettings['postPanel'],
        paras: oSettings['paras'],
        postLoadData: (_oData: unknown) => {
          ;(vm['hideBusyLoading'] as Function)?.()
          setTimeout(() => {
            const popBottomPanel = (vm['$refs'] as Record<string, unknown>)?.['popBottomPanel'] as
              | Record<string, Function>
              | undefined
            popBottomPanel?.['refreshPanel']?.()
          }, 500)
        },
        promiseAllCallback: oSettings['promiseAllCallback'],
      })
    },
  },
}

// ── Namespace export (drop-in replacement for legacy global) ──────────────────

/**
 * Namespace object matching the legacy `ServicePopBottomPanelHelper.xxx()` call
 * style.  Prefer importing the named functions directly where possible.
 */
export const ServicePopBottomPanelHelper = {
  buildDefProcessLabel,
  defControlMinxin,
  defPopButtomPanelMinxin,
} as const
