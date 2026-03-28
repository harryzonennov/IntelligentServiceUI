/**
 * Basic Controller Vue class
 * @constructor
 */
var ServiceBasicControlHelper = function () {

};

/**
 * Be consistent with backend constants: SerExtendPageSetting.status
 * @type {{INIT: number, ACTIVE: number, SUBMITTED: number, ARCHIVED: number, APPROVED: number}}
 */
ServiceBasicControlHelper.PAGE_STATUS = {
    APPROVED : DocumentContentProp.status.APPROVED,
    INIT : DocumentContentProp.status.INITIAL,
    SUBMITTED : DocumentContentProp.status.SUBMITTED,
    ACTIVE : DocumentContentProp.status.ACTIVE,
    ARCHIVED : DocumentContentProp.status.ARCHIVED,
};

/**
 * Default controller mixin
 */
ServiceBasicControlHelper.defControlMixin = {
    data: function () {
        return {
            label: ServiceUtilityHelper.getComLabelObject(),
            content: {},
            meta: {
                pageMeta: undefined
            },
            author: {
                resourceId: '',
                actionCode: {
                    Edit: false,
                    View: false,
                    AuditDoc: false,
                    PriceInfo: false,
                    Delete: false,
                    Excel: false
                }
            },
            docActionConfigureList: [],
            extraAuthorArray: [],
            coreUUID: undefined,
            developmentMode: true, // development mode, when switch on, will convert latest standard page meta to system configure
            customErrorHandle: undefined
        };
    },

    computed: {

        coreControlId: function () {
            return 'serviceControl-' + this.coreUUID;
        },

        eleMessageContainer: function () {
            return 'message-container-' + this.coreUUID;
        }
    },

    watch:{
        "meta.pageMeta": function () {
            this.postUpdatePageMeta();
        }
    },

    created: function () {
        var vm = this;
        vm.initCoreUUID();
        vm.initSubComponentBasic();
    },

    mounted: function () {
        var vm = this;
        vm.mountedEnvironment();
    },

    methods: {

        /**
         * Init core container uuid
         */
        initCoreUUID: function () {
            "use strict";
            this.coreUUID = genRamdomPostIndex();
        },

        initSubComponentBasic: function () {
            "use strict";
            Vue.component("label-help-icon", LabelHelpIcon);
            Vue.component("port-title-help-icon", PortTitleHelpIcon);
            if (typeof ServiceDataTableFrame !== 'undefined') {
                Vue.component("service-data-table-frame", ServiceDataTableFrame);
            }
            if (typeof PopPanelCompensateSection !== 'undefined') {
                Vue.component("pop-panel-compensate-section", PopPanelCompensateSection);
            }
            if (typeof ExpandButtonPair !== 'undefined') {
                Vue.component("expand-button-pair", ExpandButtonPair);
            }
            Vue.component("embedded-process-button-core", EmbeddedProcessButtonCore);
            Vue.component("embedded-process-button-array", EmbeddedProcessButtonArray);
            Vue.component("process-button-array", ProcessButtonArray);
            Vue.component("async-editor-control", AsyncEditorControl);
            if (ServiceClassCheck.checkDocAdminDataUnion()) {
                Vue.component("doc-admin-data-union", DocAdminDataUnion);
            }
            if (typeof MessageDataUnion !== 'undefined') {
                Vue.component("message-data-union", MessageDataUnion);
            }
            if (ServiceClassCheck.checkDocActionModal()) {
                Vue.component("doc-action-modal", DocActionModal);
            }
            if (typeof DocumentItemMultiSelectFactory !== 'undefined') {
                Vue.component("document-item-multi-select-factory", DocumentItemMultiSelectFactory);
            }
        },

        setDefI18nProperties: function (fnCallback) {
            "use strict";
            var vm = this;
            vm.setNodeI18nPropertiesRightBar();
            vm.setNodeI18nPropertiesByConfig(fnCallback);
        },

        setNodeI18nPropertiesRightBar: function () {
            var vm = this;
            vm.label.rightBar.tab1Title = $.i18n.prop('tab1Title');
            vm.label.rightBar.tab2Title = $.i18n.prop('tab2Title');
        },

        switchMultiValueIcon: function (event) {
            $(event.target).toggleClass("ion-plus-round");
            $(event.target).toggleClass("ion-minus-round");
        },

        setDefI18nElements: function () {
            $('button.save').tooltip({title: $.i18n.prop('saveTitle'), container:'body'});
            $('button.edit').tooltip({title: $.i18n.prop('editTitle'), container:'body'});
            $('button.quickEdit').tooltip({title: $.i18n.prop('quickEditTitle'), container:'body'});
            $('button.nav-to-edit').tooltip({title: $.i18n.prop('navToEditTitle'), container:'body'});
        },

        setNodeI18nPropertiesByConfig: function (fnCallback) {
            var vm = this;
            var i18nConfig = vm.getI18nConfig();
            if (!i18nConfig.labelObject) {
                i18nConfig.labelObject = vm.label;
            }
            ServiceUtilityHelper.setNodeI18nPropertiesByConfig({
                i18nConfig: i18nConfig,
                fnCallback: function () {
                    vm.setNodeI18nPropertiesRightBar();
                    vm.setDefI18nElements();
                    if (fnCallback) {
                        vm.$nextTick(function () {
                            fnCallback();
                        }.bind(vm));
                    }
                }
            });
        },

        genSetI18nReflectiveProperties: function (subPath, labelObject, overwrite) {
            var labelObj = subPath ? labelObject[subPath] : labelObject;
            return function () {
                ServiceUtilityHelper.setI18nReflective(labelObj, $.i18n.prop, overwrite);
            };
        },

        /**
         * Get Current Detailed Page URL
         */
        getPageURL: function () {

        },

        /**
         * Get Current Detailed Page ID
         * It by default get the current page URL
         */
        getPageId: function () {
            // return this.getPageURL();
        },

        mountedEnvironment: function() {
            var vm = this;
            if (vm.developmentMode === true) {
                var defPageMetaJson = vm.genDefPageMetaJson();
                if (defPageMetaJson) {
                    console.log(defPageMetaJson);
                    vm.updatePageMetaToSystemConfigure();
                }
            }
        },

        updatePageMetaToSystemConfigure: function() {
            //TODO to be implemented
        },

        /**
         * Default way to init Authorization check.
         * Pre-requisite: need to set structure: [data.author] Or overwrite getResourceId.
         * In case need to overwrite this logic, need to overwrite this method
         */
        initAuthorResourceCheck: function () {
            "use strict";
            var vm = this;
            if (!vm.author) {
                return;
            }
            if (!vm.author.resourceId) {
                vm.author.resourceId = vm.getResourceId();
            }
            ServiceAuthorHelper.initDefaultAuthorObject({
                vm: vm,
                errorHandle: ServiceUtilityHelper.handleErrorUIDefault
            });
        },

        initExtraAuthorResourceCheck: function(extraAuthorResourceList) {
            // loop the extra authorization configure in the button
            var vm = this;
            ServiceCollectionsHelper.traverseListInterrupt(extraAuthorResourceList, function (extraAuthorResourceId, index) {
                var extraAuthor = ServiceCollectionsHelper.filterArray(extraAuthorResourceId, 'resourceId',vm.extraAuthorArray);
                if (!extraAuthor) {
                    extraAuthor = {
                        resourceId: extraAuthorResourceId,
                        actionCode: {
                            Edit: false,
                            View: false,
                            AuditDoc: false,
                            PriceInfo: false,
                            Delete: false,
                            Excel: false
                        }
                    };
                }
                ServiceApplicationFactory.getAuthorizationObject(vm.$http, extraAuthorResourceId, extraAuthor.actionCode).then(function(oResult) {
                    extraAuthor = oResult;
                }, function (reason) {
                    ServiceUtilityHelper.handleErrorUIDefault(reason);
                });
            });
        },

        /**
         * [API] ToBe implemented in sub class: Call back function after set 18n is finished.
         */
        setI18nCallback: function () {
            var vm = this;
            vm.setI18nCallbackBasic();

        },
        /**
         * ToBe implemented in sub class: Set i18n logic
         */
        setI18nProperties: function (fnCallback) {
            "use strict";
            var vm = this;
            vm.setDefI18nProperties(fnCallback);
        },

        /**
         * ToBe implemented in sub class: How to render this page
         */
        getDefaultPageMeta: function () {

        },

        /**
         * Convert the Default page meta from JS Object to stanard JSON Object
         */
        genDefPageMetaJson: function () {
            var vm = this;
            var defPageMeta = vm.getDefaultPageMeta();
            var resultMetaJson = {};
            ServiceUtilityHelper.extendObjectRecursive(resultMetaJson, defPageMeta, {
                extendPropertyCallback: function (propSettings) {
                    var baseObject = propSettings.baseObject;
                    var extendProperty = propSettings.extendProperty;
                    if (typeof extendProperty === 'function') {
                        // Skip if the default property value is function type
                        return;
                    }
                    var hiddenPageMetaJsonKeys = vm.getReservedPageMetaJsonKeys().hidden;
                    if (hiddenPageMetaJsonKeys.includes(extendProperty.key)) {
                        return;
                    }
                    baseObject[extendProperty.key] = extendProperty.value;
                }
            });
            return JSON.stringify(resultMetaJson);
        },

        /**
         * Get the Json Keys in the Page meta, which will be hidden or reserved by systems
         * @return {*[]}
         */
        getReservedPageMetaJsonKeys: function () {
            return {
                reserved: ['pageId', 'pageCategory', 'serviceManager', 'i18nPath'],
                hidden: ['labelObject', 'parentVue', 'parentContent', 'helpDocumentName']
            };
        },
        /**
         * ToBe implemented in sub class: Get label for model title
         */
        getModelTitleLabel: function () {
            return this.label.modelTitle;
        },

        /**
         * ToBe implemented in each editor controller: get reference page instance
         */
        getPageRef: function () {
            var vm = this;
            return vm.$refs.corePage;
        },

        /**
         * ToBe implemented in each editor controller: get reference page instance
         */
        getRefPageCompensation: function () {
            var vm = this;
            return vm.getPageRef().getPageBottomCompensationInstance(vm.meta.pageMeta.pageId);
        },

        /**
         * [API] ToBe implemented in sub class: Get resource id for each edit controller
         */
        getResourceId: function () {
            var serviceManager = this.getServiceManager();
            if (serviceManager && serviceManager.getResourceId) {
                return serviceManager.getResourceId();
            }
        },

        /**
         * [API] ToBe implemented in sub class: Get document type for each edit controller
         */
        getDocumentType: function () {
            var serviceManager = this.getServiceManager();
            if (serviceManager && serviceManager.getDocumentType) {
                return serviceManager.getDocumentType();
            }
        },

        /**
         * [API] ToBe implemented in sub class: Get execution API URL prefix
         */
        getPrefixURL: function () {
            var serviceManager = this.getServiceManager();
            if (serviceManager && serviceManager.getRootNodeInstId) {
                return serviceManager.getRootNodeInstId();
            }
        },

        /**
         * [API][Optional] ToBe implemented in each editor controller:
         * get i18n configure, if this configure is set, then i18n setting will be executed in automatic way
         */
        getI18nConfig: function () {
            var serviceManager = this.getServiceManager();
            if (serviceManager && serviceManager.getI18nRootConfig) {
                return serviceManager.getI18nRootConfig();
            }
        },

        /**
         * [API][Optional] ToBe implemented in each editor controller:
         * get service manager instance
         */
        getServiceManager: function () {
        },

        /**
         * [API] ToBe implemented in sub class: Get Current Edit page URL
         */
        getEditPageURL: function () {
            var serviceManager = this.getServiceManager();
            if (serviceManager && serviceManager.getDefaultDocumentEditorPage) {
                return serviceManager.getDefaultDocumentEditorPage();
            }
        },

        /**
         * Main API to get page meta and update to meta.pageMeta
         */
        getPageMeta: function () {
            "use strict";
            var vm = this;
            var defaultPageMeta = vm.getDefaultPageMeta();
            if (defaultPageMeta) {
                vm.$set(vm.meta, "pageMeta", defaultPageMeta);
            }
            vm.setCustomPageMetaWrapper({
                defaultPageMeta: defaultPageMeta
            });
            return vm.meta.pageMeta;
        },

        /**
         * The method after the "pageMeta" is updated
         */
        postUpdatePageMeta: function() {
            var vm = this;
            var extraAuthorResourceList = vm.getExtraAuthorResourceFromPage();
            if (!ServiceCollectionsHelper.checkNullList(extraAuthorResourceList)) {
                vm.initExtraAuthorResourceCheck(extraAuthorResourceList);
            }
        },

        getExtraAuthorResourceFromPage: function() {
            // empty, should be implemented in each
        },

        /**
         * Logic to re-render the page meta in case there is custom page meta provided.
         * @param oSettings
         *  -- {Function} renderCallback : render method for pageMeta before finally assign to property
         *  -- {JSON} defaultPageMeta
         */
        setCustomPageMetaWrapper: function(oSettings) {
            var vm = this;
            var defaultPageMeta = oSettings.defaultPageMeta;
            var customPageMetaPromise = vm.getCustomPageMeta();
            if (customPageMetaPromise) {
                customPageMetaPromise.then(function (content) {
                    var configPageMeta = JSON.parse(content.pageMeta);
                    ServicePageMetaProxy.mergePageMeta({
                        defaultPageMeta: defaultPageMeta,
                        pageMeta: configPageMeta
                    });
                    var renderCallback = oSettings.renderCallback;
                    if (renderCallback) {
                        configPageMeta = renderCallback({
                            pageMeta: configPageMeta
                        });
                    }
                    vm.$set(vm.meta, "pageMeta", configPageMeta);
                });
            }
        },

        /**
         * Provide UI controller default message container
         */
        getDefMessageContainer: function () {
            var targetMessageCon = $('#' + this.eleMessageContainer);
            if (targetMessageCon && targetMessageCon.length > 0) {
                return '#' + this.eleMessageContainer;
            } else {
                return '.main.message-container';
            }
        },

        /**
         * Default hideBusyLoading for Super Controller, find reference page by `getPageRef()` and call hideBusyLoading
         */
        hideBusyLoading: function() {
            var vm = this;
            vm.getPageRef().hideBusyLoading();
        },

        /**
         * Default showBusyLoading for Super Controller, find reference page by `getPageRef()` and call showBusyLoading
         */
        showBusyLoading: function() {
            var vm = this;
            vm.getPageRef().showBusyLoading();
        },

        errorHandle: function (oData) {
            var vm = this;
            vm.$emit('errorRaise', oData);
            vm.hideBusyLoading();
            if (vm.customErrorHandle && typeof vm.customErrorHandle === 'function') {
                vm.customErrorHandle(oData);
            } else {
                ServiceHttpRequestHelper.handleErrorWithBarWrap(oData, {
                    container: $(vm.getDefMessageContainer())
                });
            }
        },

        checkEditAccess: function () {
            "use strict";
            var vm = this;
            return vm.author && vm.author.actionCode && vm.author.actionCode.Edit === true;
        },

        /**
         * TODO: to make tabs configurable
         * @param key
         */
        openRightSideBar: function (key) {
            var vm = this;
            NavigationPanelIns.openRightSideBarHandler({
                tab: RightBarTemplate.TABS.tab2,
                key: key,
                controller: vm.getPageRef()
            });
        },

        setI18nCallbackBasic: function () {
            var vm = this;
            vm.initProcessButtonFromPageMeta();
        },

        /**
         * [API] ToBe implemented in each document controller: get document action code matrix, if this matrix is set,
         * this super class can provide default standard action code.
         */
        getActionCodeMatrix: function () {

        },

        /**
         * Display for Action Code button
         */
        displayForActionCodeCore: function (actionCodeHeader, oSettings) {
            var vm = this;
            var actionCodeMatrix = vm.getActionCodeMatrix();
            var actionCodeUnit = actionCodeMatrix[actionCodeHeader];
            if (!actionCodeMatrix || !actionCodeUnit || !actionCodeUnit.actionCode) {
                return;
            }
            var involveTaskStatus = actionCodeUnit.involveTaskStatus ? actionCodeUnit.involveTaskStatus : undefined;
            if (!involveTaskStatus && oSettings && oSettings.involveTaskStatus) {
                involveTaskStatus = oSettings.involveTaskStatus;
            }
            var renderModel = actionCodeUnit.renderModel ? actionCodeUnit.renderModel : undefined;
            if (!involveTaskStatus && oSettings && oSettings.renderModel) {
                renderModel = oSettings.renderModel;
            }
            return this.displayForActionCodeConfig({
                targetActionCode: actionCodeUnit.actionCode,
                renderModel: renderModel,
                involveTaskStatus: involveTaskStatus
            });
        },

        displayForActionCodeConfig: function (oSettings) {
            var vm = this;
            return ServiceUtilityHelper.displayForActionCodeConfig({
                currentStatus: vm.getStatus() * 1,
                processMode:vm.processMode,
                docActionConfigureList: this.docActionConfigureList,
                targetActionCode: oSettings.targetActionCode,
                accessActionCodeModel: this.author.actionCode,
                renderModel: oSettings.renderModel,
                involveTaskStatus: oSettings.involveTaskStatus,
            });
        },

        /**
         * [Internal] Execute standard document action .
         */
        executeDocActionCore: function (actionCodeHeader) {
            var vm = this;
            // Get the action code matrix which can be configured in page controller
            var actionCodeMatrix = vm.getActionCodeMatrix();
            var actionCodeUnit = actionCodeMatrix[actionCodeHeader];
            if (!actionCodeMatrix || !actionCodeUnit || !actionCodeUnit.actionCode) {
                return;
            }
            // Default validate before submit
            var checkResult = vm.validateSubmit();
            if (checkResult === false) {
                return;
            }
            // Get the system default action code matrix configured in the super controller class
            var defActionCodeUnit = vm.getDefActionCodeMatrix()[actionCodeHeader];
            var defWarnTitle = defActionCodeUnit ? defActionCodeUnit.warnTitle : undefined;
            var defWarnText = defActionCodeUnit ? defActionCodeUnit.warnText : undefined;
            var warnTitle = actionCodeUnit.warnTitle ? actionCodeUnit.warnTitle : defWarnTitle;
            var warnText = actionCodeUnit.warnText ? actionCodeUnit.warnText : defWarnText;
            var doneFlag = false;
            if (actionCodeUnit.callback) {
                // In case custom callback
                actionCodeUnit.callback();
                doneFlag = true;
            }
            if (doneFlag === false && actionCodeUnit.docItemMultiSelectConfig) {
                // In case using DocItemMultiSelect mode
                vm.executeDocItemSelectWrapper(actionCodeUnit);
                doneFlag = true;
            }
            if (doneFlag === false) {
                // In case default action execution template
                vm.getDocActionModel().initLoad(vm.genActionNodeInitConfigure({
                    warnTitle: warnTitle,
                    warnText: warnText,
                    preValidate: actionCodeUnit.preValidate,
                    actionCode: actionCodeUnit.actionCode
                }));
            }
        },

        /**
         * Execute Doc Item multiple select wrapper
         * @param oSettings
         */
        executeDocItemSelectWrapper: function (oSettings) {
            var vm = this;
            var docItemMultiSelectConfig = oSettings.docItemMultiSelectConfig;
            var msgDoneOK = docItemMultiSelectConfig.msgDoneOK ? docItemMultiSelectConfig.msgDoneOK : vm.label.msgSaveOK;
            var msgDoneOKComment = docItemMultiSelectConfig.msgDoneOKComment ? docItemMultiSelectConfig.msgDoneOKComment : vm.label.msgSaveOKComment;
            docItemMultiSelectConfig.fnExecutionDone = docItemMultiSelectConfig.fnExecutionDone ? docItemMultiSelectConfig.fnExecutionDone : function () {
                $.Notification.notify('success', 'top center', msgDoneOK, msgDoneOKComment);
                vm.refreshEditView();
            }.bind(this);
            if (!docItemMultiSelectConfig.actionCode) {
                docItemMultiSelectConfig.actionCode = oSettings.actionCode;
            }
            docItemMultiSelectConfig.multiSelectFactory.initBatchSelection(
                docItemMultiSelectConfig
            );
        },

        /**
         * Overwrite: init main process button by parsing page meta
         */
        initProcessButtonFromPageMeta: function () {
            var vm = this;
            var refPage = vm.getPageRef();
            refPage.initProcessButtonFromPageMeta({
                actionConfigurePromise: vm.initDocActionConfigureList(),
                actionCodeMatrix: vm.getActionCodeMatrix()
            });
        },

        /**
         * Document related common class
         */
        initDocActionConfigureList: function () {
            var vm = this;
            if (vm.getDocActionConfigureListURL) {
                return new Promise(function (resolve, reject) {
                    ServiceUtilityHelper.httpRequest({
                        url: vm.getDocActionConfigureListURL,
                        $http: vm.$http,
                        errorHandle: function (oData) {
                            vm.errorHandle(oData);
                            reject(oData);
                        },
                        postHandle: function (oData) {
                            vm.$set(vm, 'docActionConfigureList', oData.content);
                            resolve(oData.content);
                        }.bind(this)
                    });
                });
            }
        },

        displayForEdit: function () {
            return DocumentManagerFactory.formatDisplayClass(this.author.actionCode.Edit === true ? true : undefined);
        },

        displayForExcel: function () {
            return DocumentManagerFactory.formatDisplayClass(this.author.actionCode.Excel === true ? true : undefined);
        },

        displayForPrice: function () {
            return DocumentManagerFactory.formatDisplayClass(this.author.actionCode.PriceInfo === true ? true : undefined);
        },

        /**
         * [Internal] Provide system default action code matrix
         */
        getDefActionCodeMatrix: function () {
            var vm = this;
            return {
                submit: {
                    warnTitle: vm.label.actionNode.submitWarnTitle,
                    warnText: vm.label.actionNode.submitWarnText,
                    actionCode: DocumentConstants.StandardProperty.SystemDefDocActionCodeProxy.ACTION_SUBMIT,
                    focusButtonInGuide: true,
                    notifyLabelKeyInGuide:'submitNotifyMessage'
                },
                revokeSubmit: {
                    warnTitle: vm.label.actionNode.revokeSubmitWarnTitle,
                    warnText: vm.label.actionNode.revokeSubmitWarnText,
                    actionCode: DocumentConstants.StandardProperty.SystemDefDocActionCodeProxy.ACTION_REVOKE_SUBMIT
                },
                approve: {
                    warnTitle: vm.label.actionNode.approveWarnTitle,
                    warnText: vm.label.actionNode.approveWarnText,
                    actionCode: DocumentConstants.StandardProperty.SystemDefDocActionCodeProxy.ACTION_APPROVE,
                    focusButtonInGuide: true,
                    notifyLabelKeyInGuide:'approveNotifyMessage'
                },
                rejectApprove: {
                    warnTitle: vm.label.actionNode.rejectApproveWarnTitle,
                    warnText: vm.label.actionNode.rejectApproveWarnText,
                    actionCode: DocumentConstants.StandardProperty.SystemDefDocActionCodeProxy.ACTION_REJECT_APPROVE
                },
                countApprove: {
                    warnTitle: vm.label.actionNode.countApproveWarnTitle,
                    warnText: vm.label.actionNode.countApproveWarnText,
                    actionCode: DocumentConstants.StandardProperty.SystemDefDocActionCodeProxy.ACTION_COUNTAPPROVE
                },
                deliveryDone: {
                    warnTitle: vm.label.actionNode.deliveryDoneWarnTitle,
                    warnText: vm.label.actionNode.deliveryDoneWarnText,
                    actionCode: DocumentConstants.StandardProperty.SystemDefDocActionCodeProxy.ACTION_DELIVERY_DONE,
                    focusButtonInGuide: true,
                    notifyLabelKeyInGuide:'deliveryDoneNotifyMessage'
                },
                processDone: {
                    warnTitle: vm.label.actionNode.processDoneWarnTitle,
                    warnText: vm.label.actionNode.processDoneWarnText,
                    actionCode: DocumentConstants.StandardProperty.SystemDefDocActionCodeProxy.ACTION_PROCESS_DONE
                },
                active: {
                    warnTitle: vm.label.actionNode.activeWarnTitle,
                    warnText: vm.label.actionNode.activeWarnText,
                    actionCode: DocumentConstants.StandardProperty.SystemDefDocActionCodeProxy.ACTION_ACTIVE,
                    focusButtonInGuide: true,
                    notifyLabelKeyInGuide:'approveNotifyMessage'
                },
                reInit: {
                    warnTitle: vm.label.actionNode.reInitWarnTitle,
                    warnText: vm.label.actionNode.reInitWarnText,
                    actionCode: DocumentConstants.StandardProperty.SystemDefDocActionCodeProxy.ACTION_REINIT
                },
                archive: {
                    warnTitle: vm.label.actionNode.archiveWarnTitle,
                    warnText: vm.label.actionNode.archiveWarnText,
                    actionCode: DocumentConstants.StandardProperty.SystemDefDocActionCodeProxy.ACTION_ARCHIVE
                }
            };
        },

        genActionNodeInitConfigure: function (oSettings) {
            var vm = this;
            if (!oSettings.targetUrl) {
                oSettings.targetUrl = vm.executeDocActionURL;
            }
            if (!oSettings.serviceUIModel) {
                oSettings.serviceUIModel = vm.content;
            }
            if (!oSettings.postHandle) {
                oSettings.postHandle = vm.refreshEditView;
            }
            if (!oSettings.getActionCodeURL) {
                oSettings.getActionCodeURL = vm.getActionCodeMapURL;
            }
            if (!oSettings.actionIconMap) {
                oSettings.actionIconMap = vm.getActionCodeIconMap();
            }
            return oSettings;
        },

        /**
         * [API] ToBe implemented in each document controller: get document action code icon map, in case custom action code map provided
         */
        getActionCodeIconMap: function () {
            return ServiceUtilityHelper.getActionCodeIconMap();
        },

        /**
         * Get custom configured page meta from backend, and return promise
         */
        getCustomPageMeta: function () {
            var vm = this;
            var pageId = vm.getPageId();
            if (!pageId) {
                return;
            }
            var requestUrl = '../serExtendPageSetting/loadModuleViewById.html?id=' + pageId;
            var serExtendPageSettingServiceUIModel;
            var promise = new Promise(function (resolve) {
                ServiceUtilityHelper.httpRequest({
                    url: requestUrl,
                    $http: vm.$http,
                    errorHandle: vm.errorHandle,
                    postHandle: function (oData) {
                        serExtendPageSettingServiceUIModel = oData.content;
                        var serExtendPageSettingUIModel = serExtendPageSettingServiceUIModel.serExtendPageSettingUIModel;
                        var serExtendPageMetadataUIModel;
                        if (serExtendPageSettingUIModel && serExtendPageSettingUIModel.status * 1 === ServiceBasicControlHelper.PAGE_STATUS.ACTIVE) {
                            var serExtendPageMetadataUIModelList = serExtendPageSettingServiceUIModel.serExtendPageMetadataUIModelList;
                            if (serExtendPageMetadataUIModelList && !ServiceCollectionsHelper.checkNullList(serExtendPageMetadataUIModelList)) {
                                serExtendPageMetadataUIModel = serExtendPageMetadataUIModelList[0].serExtendPageMetadataUIModel;
                            }
                        }
                        if (serExtendPageMetadataUIModel) {
                            resolve({pageMeta: serExtendPageMetadataUIModel.pageMeta});
                        }
                    }.bind(this)
                });
            });
            return promise;
        }

    }
};

var ServiceListControlHelper = function () {

};


/**
 * Super template for editor controller
 *
 **/
ServiceListControlHelper.defControlMinxin = {
    mixins: [ServiceBasicControlHelper.defControlMixin],
    data: function () {
        "use strict";
        return {
            meta: {
                messageResponse: {
                    messageLevelCode: '',
                    messageLevelCodeValue: '',
                    messageTitle: ''
                }
            },
            searchContent: {},
            preLockURL: undefined,
            searchModuleURL: undefined
        };
    },

    created: function () {
        var vm = this;
        vm.initSubComponents();
        vm.initAuthorResourceCheck();
        vm.initDefaultExecutionURL();
        vm.getPageMeta();
    },

    mounted: function () {
        this.$nextTick(function () {
            var vm = this;
            vm.setI18nProperties(vm.setI18nCallback);
            if (vm.initSelectConfigure) {
                vm.initSelectConfigure();
            }
            vm.initHelpDocumentList();
            vm.getPageRef().postUpdate();
        });
    },

    methods: {
        /**
         * Initial register sub component
         */
        initSubComponents: function () {
            "use strict";
            var vm = this;
            vm.initSubComponentBasic();
            vm.initSubComponentService();
        },

        initHelpDocumentList: function () {
            var vm = this;
            vm.getPageRef().initHelpDocumentWithAction();
        },

        initSubComponentService: function () {
            "use strict";
            Vue.component("async-list-page", AsyncListPage);
            if (typeof DocumentItemMultiSelectFactory !== 'undefined') {
                Vue.component("document-item-multi-select-factory", DocumentItemMultiSelectFactory);
            }
        },

        getExtraAuthorResourceFromPage: function() {
            var vm = this;
            var resultList = [];
            if (!ServiceCollectionsHelper.checkNullList(vm.meta.pageMeta.processButtonMeta)) {
                ServiceUtilityHelper.traverseObjProperties(vm.meta.pageMeta.processButtonMeta, function (obj) {
                    var processButton = obj.value;
                    if (processButton && processButton.authorResourceId) {
                        resultList.push(processButton.authorResourceId);
                    }
                });
            }
            return resultList;
        },

        /**
         * Init logic to set default URL if there is no implementation in sub class
         */
        initDefaultExecutionURL: function () {
            "use strict";
            var vm = this;
            if (!vm.searchModuleURL) {
                vm.searchModuleURL = '../' + vm.getPrefixURL() + "/searchModuleService.html";
            }
        },

        clearSearch: function () {
            this.getPageRef().clearSearch();
        },

        newModule: function () {
            var paras = {};
            paras.processMode = PROCESSMODE_NEW;
            var resultURL = this.getEditPageURL() + "?" + urlEncode(paras);
            window.location.href = resultURL;
        },

        /**
         * Hook method, will be invoked by Navigation panel when system message updates
         * @param messageList
         */
        handleMessageResponseList: function (messageList) {
            this.searchModule({messageList: messageList});
        },

        searchModule: function (oSettings) {
            this.getPageRef().searchModule(undefined, oSettings);
        },

        buildSearchData: function (data) {
            var vm = this;
            data.content = vm.searchContent;
            return JSON.stringify(data);
        },

        searchModuleList: function (oSettings) {
            this.$refs.dataTableFrame.searchModuleList(oSettings);
        },

        editModule: function (uuid) {
            var vm = this;
            ServiceUtilityHelper.navigateToEditModule({
                uuid: uuid,
                $http: vm.$http,
                author: vm.author,
                editorPage: vm.getEditPageURL(),
                preLockURL: vm.preLockURL,
                errorHandle: vm.errorHandle,
                lockFailureHandle: function (oData) {
                    swal(vm.label.lockFailureMessage, oData.MSG);
                }
            });
        },
    }
};

ServiceListControlHelper.extendDocSearchFieldMeta = function (oSettings) {
    var vm = oSettings.vm;
    var helpKeyPrefix = oSettings.helpKeyPrefix;
    var headerPostMetaList = oSettings.headerPostMetaList;
    var createUpdatePreMetaList = oSettings.createUpdatePreMetaList;
    var materialPreMetaList = oSettings.materialPreMetaList;
    var _getHelpKey = function (prefix, fieldName) {
        return prefix ? prefix + '.' + fieldName : fieldName;
    };
    var headerFieldMetaList =
        [{
            fieldName: 'headerModel.id',
            labelKey: 'id'
        }, {
            fieldName: 'headerModel.name',
            labelKey: 'name'
        }, {
            fieldName: 'headerModel.status',
            labelKey: 'status',
            helpKey: _getHelpKey(helpKeyPrefix, 'status'),
            settings: {
                getMetaDataUrl: vm.getStatusURL,
                formatMeta: 'formatStatus',
                addEmptyFlag: true
            },
            iconArray: 'getStatusIconArray',
            fieldType: AbsInput.FIELDTYPE.Select2
        }, {
            fieldName: 'headerModel.priorityCode',
            labelKey: 'priorityCode',
            helpKey: _getHelpKey(helpKeyPrefix, 'priorityCode'),
            settings: {
                getMetaDataUrl: vm.getPriorityCodeURL,
                formatMeta: 'formatPriorityCode',
                addEmptyFlag: true
            },
            iconArray: 'getPriorityCodeIconArray',
            fieldType: AbsInput.FIELDTYPE.Select2,
            newRow: true
        }];
    var createUpdateMetaList = [{
        fieldName: 'createdUpdateModel.createdByName',
        labelKey: 'createdByName',
        newRow: true
    }, {
        fieldName: 'createdUpdateModel.createdById',
        labelKey: 'createdById'
    }, {
        fieldName: 'createdUpdateModel.createdTimeLow',
        labelKey: 'createdTime',
        datetime: true,
        lowFieldName: 'createdUpdateModel.createdTimeLow',
        highFieldName: 'createdUpdateModel.createdTimeHigh'
    }, {
        fieldName: 'createdUpdateModel.lastUpdateByName',
        newRow: true,
        labelKey: 'lastUpdateByName'
    }, {
        fieldName: 'createdUpdateModel.lastUpdateById',
        labelKey: 'lastUpdateById'
    }, {
        fieldName: 'createdUpdateModel.lastUpdateTime',
        labelKey: 'lastUpdateTime',
        datetime: true,
        lowFieldName: 'createdUpdateModel.lastUpdateTimeLow',
        highFieldName: 'createdUpdateModel.lastUpdateTimeHigh'
    }];
    var materialMetaList = [{
        fieldName: 'itemMaterialSKU.refMaterialSKUId',
        labelKey: 'refMaterialSKUId',
        fieldType: AbsInput.FIELDTYPE.TextArea,
        newRow: true,
        collapseAble: true
    }, {
        fieldName: 'itemMaterialSKU.refMaterialSKUName',
        labelKey: 'refMaterialSKUName',
        fieldType: AbsInput.FIELDTYPE.TextArea,
        collapseAble: true
    }, {
        fieldName: 'itemMaterialSKU.packageStandard',
        labelKey: 'packageStandard',
        fieldType: AbsInput.FIELDTYPE.TextArea,
        collapseAble: true
    }];
    var resultFieldMetaList = headerFieldMetaList;

    if (!ServiceCollectionsHelper.checkNullList(headerPostMetaList)) {
        AsyncField.mergeFieldConfigure(resultFieldMetaList, headerPostMetaList);
    }
    if (!ServiceCollectionsHelper.checkNullList(createUpdatePreMetaList)) {
        AsyncField.mergeFieldConfigure(resultFieldMetaList, createUpdatePreMetaList);
    }
    AsyncField.mergeFieldConfigure(resultFieldMetaList, createUpdateMetaList);
    if (!ServiceCollectionsHelper.checkNullList(materialPreMetaList)) {
        AsyncField.mergeFieldConfigure(resultFieldMetaList, materialPreMetaList);
    }
    AsyncField.mergeFieldConfigure(resultFieldMetaList, materialMetaList);
    return resultFieldMetaList;
};
/**
 * [Internal] calculate the helpKey for search area field meta
 */
ServiceListControlHelper._getHelpKey = function(oSettings) {
    var prefix = oSettings.prefix;
    var fieldName = oSettings.fieldName;
    return prefix ? prefix + '.' + fieldName : fieldName;
};

/**
 * [Internal] get template model for: header tab meta
 */
ServiceListControlHelper._getTemplateHeaderTabMeta = function(oSettings) {
    var vm = oSettings.vm;
    var hideStatus = oSettings.hidden ? oSettings.hidden.status: undefined;
    var hidePriority = oSettings.hidden ? oSettings.hidden.priority: undefined;
    var hideName = oSettings.hidden ? oSettings.hidden.name: undefined;
    var parentPath = oSettings.headerParentPath ? oSettings.headerParentPath: 'headerModel';
    var headerTabMeta = {
        tabId: 'basicSection',

        titleLabelKey: 'basicSection',
        titleIcon: 'md md-home content-green',
        fieldMetaList:[{
            fieldName: parentPath + '.id',
            labelKey: 'id'
        }, {
            fieldName: parentPath + '.name',
            labelKey: 'name',
            hidden: hideName,
        }, {
            fieldName: parentPath + '.status',
            labelKey: 'status',
            hidden: hideStatus,
            helpKey: ServiceListControlHelper._getHelpKey({
                prefix:oSettings.helpKeyPrefix,
                fieldName:'status'
            }),
            settings: {
                getMetaDataUrl: vm.getStatusURL,
                formatMeta: 'formatStatus',
                addEmptyFlag: true
            },
            iconArray: 'getStatusIconArray',
            fieldType: AbsInput.FIELDTYPE.Select2
        }, {
            fieldName: parentPath + '.priorityCode',
            labelKey: 'priorityCode',
            hidden: hidePriority,
            helpKey: ServiceListControlHelper._getHelpKey({
                prefix:oSettings.helpKeyPrefix,
                fieldName:'priorityCode'
            }),
            settings: {
                getMetaDataUrl: vm.getPriorityCodeURL,
                formatMeta: 'formatPriorityCode',
                addEmptyFlag: true
            },
            iconArray: 'getPriorityCodeIconArray',
            fieldType: AbsInput.FIELDTYPE.Select2,
            newRow: true
        }]
    };
    return headerTabMeta;
};


/**
 * [Internal] get template search model for: parent header tab meta
 */
ServiceListControlHelper._getTemplateParentHeaderTabMeta = function(oSettings) {
    var vm = oSettings.vm;
    var hideStatus = oSettings.hidden ? oSettings.hidden.status: undefined;
    var hidePriority = oSettings.hidden ? oSettings.hidden.priority: undefined;
    var hideName = oSettings.hidden ? oSettings.hidden.name: undefined;
    var parentPath = oSettings.headerParentPath ? oSettings.headerParentPath: 'parentDocHeaderModel';
    var headerTabMeta = {
        tabId: 'basicSection',

        titleLabelKey: 'basicSection',
        titleIcon: 'md md-home content-green',
        fieldMetaList:[{
            fieldName: parentPath + '.id',
            labelKey: 'parentDocId'
        }, {
            fieldName: parentPath + '.name',
            labelKey: 'parentDocName',
            hidden: hideName,
        }, {
            fieldName: parentPath + '.status',
            labelKey: 'parentDocStatus',
            hidden: hideStatus,
            helpKey: ServiceListControlHelper._getHelpKey({
                prefix:oSettings.helpKeyPrefix,
                fieldName:'status'
            }),
            settings: {
                getMetaDataUrl: vm.getStatusURL,
                formatMeta: 'formatStatus',
                addEmptyFlag: true
            },
            iconArray: 'getStatusIconArray',
            fieldType: AbsInput.FIELDTYPE.Select2
        }, {
            fieldName: parentPath + '.priorityCode',
            labelKey: 'priorityCode',
            hidden: hidePriority,
            helpKey: ServiceListControlHelper._getHelpKey({
                prefix:oSettings.helpKeyPrefix,
                fieldName:'priorityCode'
            }),
            settings: {
                getMetaDataUrl: vm.getPriorityCodeURL,
                formatMeta: 'formatPriorityCode',
                addEmptyFlag: true
            },
            iconArray: 'getPriorityCodeIconArray',
            fieldType: AbsInput.FIELDTYPE.Select2,
            newRow: true
        }]
    };
    return headerTabMeta;
};

/**
 * [Internal] get template model for: header tab meta
 */
ServiceListControlHelper._getTemplateAccountContactTabMeta = function(oSettings) {
    var vm = oSettings.vm;
    var hideStatus = oSettings.hidden ? oSettings.hidden.status: undefined;
    var hidePriority = oSettings.hidden ? oSettings.hidden.priority: undefined;
    var hideName = oSettings.hidden ? oSettings.hidden.name: undefined;
    var headerTabMeta = {
        tabId: 'accountContactSection',

        titleLabelKey: 'accountContactSection',
        titleIcon: 'md md-contacts content-green',
        fieldMetaList:[{
            fieldName: 'headerModel.telephone'
        }, {
            fieldName: 'headerModel.mobile'
        }, {
            fieldName: 'headerModel.address'
        }, {
            fieldName: 'headerModel.cityName'
        }, {
            fieldName: 'headerModel.stateName'
        }, {
            fieldName: 'headerModel.countryName'
        }, {
            fieldName: 'headerModel.townZone'
        }, {
            fieldName: 'headerModel.streetName'
        }, {
            fieldName: 'headerModel.houseNumber'
        }]
    };
    return headerTabMeta;
};
/**
 * [Internal] get template model for: create Update Tab Meta
 */
ServiceListControlHelper._getTemplateCreateUpdateTabMeta = function() {
    var createUpdateTabMeta = {
        tabId: 'createUpdateSection',

        titleLabelKey: 'createUpdateSection',
        titleIcon: 'md md-restore content-green',
        fieldMetaList: [
            {
                fieldName: 'createdUpdateModel.createdByName',
                labelKey: 'createdByName',
                newRow: true
            }, {
                fieldName: 'createdUpdateModel.createdById',
                labelKey: 'createdById'
            }, {
                fieldName: 'createdUpdateModel.createdTimeLow',
                labelKey: 'createdTime',
                datetime: true,
                lowFieldName: 'createdUpdateModel.createdTimeLow',
                highFieldName: 'createdUpdateModel.createdTimeHigh'
            }, {
                fieldName: 'createdUpdateModel.lastUpdateByName',
                newRow: true,
                labelKey: 'lastUpdateByName'
            }, {
                fieldName: 'createdUpdateModel.lastUpdateById',
                labelKey: 'lastUpdateById'
            }, {
                fieldName: 'createdUpdateModel.lastUpdateTime',
                labelKey: 'lastUpdateTime',
                datetime: true,
                lowFieldName: 'createdUpdateModel.lastUpdateTimeLow',
                highFieldName: 'createdUpdateModel.lastUpdateTimeHigh'
            }]
    };
    return createUpdateTabMeta;
};


/**
 * [Internal] get template model for: create Update Tab Meta
 */
ServiceListControlHelper._getTemplateMaterialTabMeta = function() {
    var materialTabMeta = {
        tabId: 'itemMaterialSection',

        titleLabelKey: 'itemMaterialSection',
        titleIcon: 'md md-texture content-darkblue',
        fieldMetaList: [
            {
                fieldName: 'itemMaterialSKU.refMaterialSKUId',
                labelKey: 'refMaterialSKUId',
                fieldType: AbsInput.FIELDTYPE.TextArea,
                newRow: true,
                collapseAble: true
            }, {
                fieldName: 'itemMaterialSKU.refMaterialSKUName',
                labelKey: 'refMaterialSKUName',
                fieldType: AbsInput.FIELDTYPE.TextArea,
                collapseAble: true
            }, {
                fieldName: 'itemMaterialSKU.serialId',
                labelKey: 'serialId',
                fieldType: AbsInput.FIELDTYPE.TextArea,
                collapseAble: true
            }, {
                fieldName: 'itemMaterialSKU.packageStandard',
                labelKey: 'packageStandard',
                fieldType: AbsInput.FIELDTYPE.TextArea,
                collapseAble: true
            }]
    };
    return materialTabMeta;
};


/**
 * [Internal] get template model for: Doc involve party tab meta
 */
ServiceListControlHelper._getTemplateDocPartyTabMeta = function(oSettings) {
    var docPartyIdList = oSettings.docPartyIdList;
    if (ServiceCollectionsHelper.checkNullList(docPartyIdList)) {
        return;
    }
    var fieldMetaList = [];
    ServiceCollectionsHelper.traverseListInterrupt(oSettings.docPartyIdList, function (docPartyId) {
        fieldMetaList = fieldMetaList.concat([
            {
                fieldName: docPartyId + '.id',
                labelKey: 'docInvolveParty.' + docPartyId + 'PartyId',
                newRow: true
            }, {
                fieldName: docPartyId + '.name',
                labelKey: 'docInvolveParty.' + docPartyId + 'PartyName'
            }, {
                fieldName: docPartyId + '.telephone',
                labelKey: 'docInvolveParty.' + docPartyId + 'Telephone'
            }]);
    });
    var docInvolvePartyTabMeta = {
        tabId: 'docInvolvePartySection',
        titleLabelKey: 'docInvolvePartySection',
        titleIcon: 'nmd nmd-folder-shared content-green',
        fieldMetaList: fieldMetaList
    };
    return docInvolvePartyTabMeta;
};

/**
 * [Internal] get template model for: Doc involve party tab meta
 */
ServiceListControlHelper._getTemplateDocFlowTabMeta = function(oSettings) {
    var docFlowIdList = oSettings.docFlowIdList;
    if (ServiceCollectionsHelper.checkNullList(docFlowIdList)) {
        return;
    }
    var fieldMetaList = [];
    ServiceCollectionsHelper.traverseListInterrupt(oSettings.docFlowIdList, function (docFlowId) {
        var docFlowDirection = 0;
        var docFlowDirectionIdMap = SystemStandrdMetadataProxy.getDocFlowDirectionIdMap();
        var docFlowElement = ServiceCollectionsHelper.filterArray(docFlowId, 'nodeInstId', docFlowDirectionIdMap);
        if (docFlowElement) {
            docFlowDirection = docFlowElement.id;
        }
        fieldMetaList = fieldMetaList.concat([
            {
                leftIcon: SystemStandrdMetadataProxy.formatDocFlowDirectionIconClass(docFlowDirection),
                fieldName: docFlowId + '.targetDocType',
                labelKey: 'docFlowNode.' + docFlowId + 'Type',
                fieldType: AbsInput.FIELDTYPE.Select2,
                settings: {
                    addEmptyFlag: true,
                    getMetaDataUrl: '../serviceDocumentSetting/getStandardDocumentTypeMap.html',
                    formatMeta: DocumentManagerFactory.formatDocumentType
                },
                newRow: true
            }, {
                fieldName: docFlowId + '.targetDocId',
                labelKey: 'docFlowNode.' + docFlowId + 'Id'
            }, {
                fieldName: docFlowId + '.targetDocName',
                labelKey: 'docFlowNode.' + docFlowId + 'Name',
            }
        ]);
    });
    var docInvolvePartyTabMeta = {
        tabId: 'docFlowSection',
        titleLabelKey: 'docFlowSection',
        titleIcon: 'ion-merge content-lightblue',
        fieldMetaList: fieldMetaList
    };
    return docInvolvePartyTabMeta;
};

/**
 * [Internal] get template model for: doc action log meta
 */
ServiceListControlHelper._getTemplateDocActionLogTabMeta = function(oSettings) {
    var docActionLogIdList = oSettings.docActionLogIdList;
    if (ServiceCollectionsHelper.checkNullList(docActionLogIdList)) {
        return;
    }
    var fieldMetaList = [];
    ServiceCollectionsHelper.traverseListInterrupt(oSettings.docActionLogIdList, function (docActionLogId) {
        fieldMetaList = fieldMetaList.concat([
            {
                leftIcon: ServiceUtilityHelper.getActionCodeIcon(ServiceListControlHelper._getActionCodeKey(docActionLogId)),
                fieldName: docActionLogId + '.executedByUserName',
                labelKey: 'actionNode.' + docActionLogId + 'Name',
                newRow: true
            }, {
                fieldName: docActionLogId + '.executedByUserId',
                labelKey: 'actionNode.' + docActionLogId + 'Id'
            }, {
                fieldName: docActionLogId + '.executionTime',
                labelKey: 'actionNode.' + docActionLogId + 'Time',
                datetime: true,
                lowFieldName: docActionLogId + '.executionTimeLow',
                highFieldName: docActionLogId + '.executionTimeHigh'
            }]);
    });
    var docActionLogTabMeta = {
        tabId: 'docActionSection',

        titleLabelKey: 'docActionSection',
        titleIcon: 'nmd nmd-play-circle-outline content-peach-red',
        fieldMetaList: fieldMetaList
    };
    return docActionLogTabMeta;
};

// TODO to improve this method, and checking possible to merge with ServiceUtilityHelper.getActionCodeIcon
ServiceListControlHelper._getActionCodeKey = function(docActionLogId) {
    if (ServiceStringHelper.containsSubStr(docActionLogId, 'submittedBy')) {
        return DocumentConstants.StandardProperty.SystemDefDocActionCodeProxy.ACTION_SUBMIT;
    }
    if (ServiceStringHelper.containsSubStr(docActionLogId, 'approvedBy')) {
        return DocumentConstants.StandardProperty.SystemDefDocActionCodeProxy.ACTION_APPROVE;
    }
    if (ServiceStringHelper.containsSubStr(docActionLogId, 'inProcessBy')) {
        return DocumentConstants.StandardProperty.SystemDefDocActionCodeProxy.ACTION_INPROCESS;
    }
    if (ServiceStringHelper.containsSubStr(docActionLogId, 'deliveryDoneBy')) {
        return DocumentConstants.StandardProperty.SystemDefDocActionCodeProxy.ACTION_DELIVERY_DONE;
    }
    if (ServiceStringHelper.containsSubStr(docActionLogId, 'processDoneBy')) {
        return DocumentConstants.StandardProperty.SystemDefDocActionCodeProxy.ACTION_PROCESS_DONE;
    }
};


ServiceListControlHelper.extendEntitySearchTabFieldMeta = function (oSettings) {
    // System predefined search tab meta
    var headerTabMeta = ServiceListControlHelper._getTemplateHeaderTabMeta(oSettings);
    var createUpdateTabMeta = ServiceListControlHelper._getTemplateCreateUpdateTabMeta();

    var headerPostTabMeta = oSettings.headerPostTabMeta;
    var createUpdatePostTabMeta = oSettings.createUpdatePostTabMeta;
    var headerPostMetaList = oSettings.headerPostMetaList;
    var createUpdatePreMetaList = oSettings.createUpdatePreMetaList;

    var resultTabMetaList = [headerTabMeta];
    if (!ServiceCollectionsHelper.checkNullList(headerPostMetaList)) {
        headerTabMeta.fieldMetaList = AsyncField.mergeFieldConfigure(headerTabMeta.fieldMetaList, headerPostMetaList);
    }
    if (headerPostTabMeta) {
        resultTabMetaList = resultTabMetaList.concat(headerPostTabMeta) ;
    }
    if (!ServiceCollectionsHelper.checkNullList(createUpdatePreMetaList)) {
        createUpdateTabMeta.fieldMetaList = AsyncField.mergeFieldConfigure(createUpdatePreMetaList, createUpdateTabMeta.fieldMetaList);
    }
    resultTabMetaList = resultTabMetaList.concat(createUpdateTabMeta) ;
    if (createUpdatePostTabMeta) {
        resultTabMetaList = resultTabMetaList.concat(createUpdatePostTabMeta) ;
    }
    var docInvolvePartyTabMeta = ServiceListControlHelper._getTemplateDocPartyTabMeta(oSettings);
    if (docInvolvePartyTabMeta) {
        resultTabMetaList = resultTabMetaList.concat(docInvolvePartyTabMeta) ;
    }
    var docFlowNodeTabMeta = ServiceListControlHelper._getTemplateDocFlowTabMeta(oSettings);
    if (docFlowNodeTabMeta) {
        resultTabMetaList = resultTabMetaList.concat(docFlowNodeTabMeta) ;
    }
    var docActionLogTabMeta = ServiceListControlHelper._getTemplateDocActionLogTabMeta(oSettings);
    if (docActionLogTabMeta) {
        resultTabMetaList = resultTabMetaList.concat(docActionLogTabMeta) ;
    }
    return resultTabMetaList;
};

ServiceListControlHelper.extendDocSearchTabFieldMeta = function (oSettings) {
    // System predefined search tab meta
    var nodeCategory = oSettings.nodeCategory ? oSettings.nodeCategory: DocumentConstants.StandardProperty.NodeCategory.DOC;
    var headerTabMeta ;
    if (nodeCategory === DocumentConstants.StandardProperty.NodeCategory.MATITEM) {
        headerTabMeta = ServiceListControlHelper._getTemplateParentHeaderTabMeta(oSettings);
    } else {
        headerTabMeta = ServiceListControlHelper._getTemplateHeaderTabMeta(oSettings);
    }
    var createUpdateTabMeta = ServiceListControlHelper._getTemplateCreateUpdateTabMeta();
    var materialTabMeta = ServiceListControlHelper._getTemplateMaterialTabMeta();

    var headerPostTabMeta = oSettings.headerPostTabMeta;
    var createUpdatePostTabMeta = oSettings.createUpdatePostTabMeta;
    var materialPostTabMeta = oSettings.materialPostTabMeta;
    var headerPostMetaList = oSettings.headerPostMetaList;
    var createUpdatePreMetaList = oSettings.createUpdatePreMetaList;
    var materialPreMetaList = oSettings.materialPreMetaList;

    var resultTabMetaList = [headerTabMeta];
    if (!ServiceCollectionsHelper.checkNullList(headerPostMetaList)) {
        headerTabMeta.fieldMetaList = AsyncField.mergeFieldConfigure(headerTabMeta.fieldMetaList, headerPostMetaList);
    }
    if (headerPostTabMeta) {
        resultTabMetaList = resultTabMetaList.concat(headerPostTabMeta) ;
    }
    if (!ServiceCollectionsHelper.checkNullList(createUpdatePreMetaList)) {
        createUpdateTabMeta.fieldMetaList = AsyncField.mergeFieldConfigure(createUpdatePreMetaList, createUpdateTabMeta.fieldMetaList);
    }
    resultTabMetaList = resultTabMetaList.concat(createUpdateTabMeta) ;
    if (createUpdatePostTabMeta) {
        resultTabMetaList = resultTabMetaList.concat(createUpdatePostTabMeta) ;
    }
    var docInvolvePartyTabMeta = ServiceListControlHelper._getTemplateDocPartyTabMeta(oSettings);
    if (docInvolvePartyTabMeta) {
        resultTabMetaList = resultTabMetaList.concat(docInvolvePartyTabMeta) ;
    }
    var docFlowNodeTabMeta = ServiceListControlHelper._getTemplateDocFlowTabMeta(oSettings);
    if (docFlowNodeTabMeta) {
        resultTabMetaList = resultTabMetaList.concat(docFlowNodeTabMeta) ;
    }
    var docActionLogTabMeta = ServiceListControlHelper._getTemplateDocActionLogTabMeta(oSettings);
    if (docActionLogTabMeta) {
        resultTabMetaList = resultTabMetaList.concat(docActionLogTabMeta) ;
    }
    resultTabMetaList = resultTabMetaList.concat(materialTabMeta) ;
    if (!ServiceCollectionsHelper.checkNullList(materialPreMetaList)) {
        materialTabMeta.fieldMetaList = AsyncField.mergeFieldConfigure(materialPreMetaList, materialTabMeta.fieldMetaList);
    }
    if (materialPostTabMeta) {
        resultTabMetaList = resultTabMetaList.concat(materialPostTabMeta) ;
    }
    return resultTabMetaList;
};

ServiceListControlHelper.extendAccountSearchTabFieldMeta = function (oSettings) {
    // System predefined search tab meta
    var headerTabMeta = ServiceListControlHelper._getTemplateHeaderTabMeta(oSettings);
    var contactTabMeta = ServiceListControlHelper._getTemplateAccountContactTabMeta(oSettings);
    var createUpdateTabMeta = ServiceListControlHelper._getTemplateCreateUpdateTabMeta();

    var headerPostTabMeta = oSettings.headerPostTabMeta;
    var createUpdatePostTabMeta = oSettings.createUpdatePostTabMeta;
    var headerPostMetaList = oSettings.headerPostMetaList;
    var createUpdatePreMetaList = oSettings.createUpdatePreMetaList;

    var resultTabMetaList = [headerTabMeta];
    if (!ServiceCollectionsHelper.checkNullList(headerPostMetaList)) {
        headerTabMeta.fieldMetaList = AsyncField.mergeFieldConfigure(headerTabMeta.fieldMetaList, headerPostMetaList);
    }

    resultTabMetaList = resultTabMetaList.concat(contactTabMeta) ;
    if (headerPostTabMeta) {
        resultTabMetaList = resultTabMetaList.concat(headerPostTabMeta) ;
    }
    if (!ServiceCollectionsHelper.checkNullList(createUpdatePreMetaList)) {
        createUpdateTabMeta.fieldMetaList = AsyncField.mergeFieldConfigure(createUpdatePreMetaList, createUpdateTabMeta.fieldMetaList);
    }
    resultTabMetaList = resultTabMetaList.concat(createUpdateTabMeta) ;
    if (createUpdatePostTabMeta) {
        resultTabMetaList = resultTabMetaList.concat(createUpdatePostTabMeta) ;
    }
    var docActionLogTabMeta = ServiceListControlHelper._getTemplateDocActionLogTabMeta(oSettings);
    if (docActionLogTabMeta) {
        resultTabMetaList = resultTabMetaList.concat(docActionLogTabMeta) ;
    }
    return resultTabMetaList;
};



var ServiceEditorControlHelper = function () {

};

ServiceEditorControlHelper.METHOD_NAME = {
    refreshEditView: 'refreshEditView',
    refreshContent: 'refreshContent'
};


/**
 * Super template for editor controller
 *
 *
 **/
ServiceEditorControlHelper.defControlMinxin = {
    mixins: [ServiceBasicControlHelper.defControlMixin],
    data: function () {
        "use strict";
        return {
            content: {},
            meta: {
                messageResponse: {
                    messageLevelCode: '',
                    messageLevelCodeValue: '',
                    messageTitle: ''
                }
            },
            attachmentMeta: {
                loadAttachmentURL: undefined,
                deleteAttachmentURL: undefined,
                uploadAttachmentURL: undefined,
                uploadAttachmentTextURL: undefined
            },
            involveTaskStatus: DocumentConstants.StandardProperty.ServiceFlowInvolveTask.STATUS_NONE,
            loadModuleEditURL: '',
            loadModuleViewURL: '',
            processMode: undefined,
            postLoadData: undefined,
            postRefresh: undefined,
            postRefreshContent: undefined
        };
    },

    created: function () {
        var vm = this;
        vm.initCoreUUID();
        vm.initSubComponents();
        vm.initAuthorResourceCheck();
        vm.initDefaultExecutionURL();
        vm.getPageMeta();
    },

    mounted: function () {
        this.$nextTick(function () {
            var vm = this;
            vm.setI18nProperties(vm.setI18nCallback);
            if (vm.initSelectConfigure) {
                vm.initSelectConfigure();
            }
            vm.loadModuleEdit();
        });
    },

    methods: {
        /**
         * Initial register sub component
         */
        initSubComponents: function () {
            "use strict";
            var vm = this;
            vm.initSubComponentService();
            vm.initSubComponentBasic();
        },

        initSubComponentService: function () {
            "use strict";
            Vue.component("async-editor-page", AsyncEditorPage);
            Vue.component("async-item-editor", AsyncItemEditor);
        },

        getPageCategory: function () {
            return AsyncPage.pageCategory.EDIT;
        },

        /**
         * Init logic to set default URL if there is no implementation in sub class
         */
        initDefaultExecutionURL: function () {
            "use strict";
            var vm = this;
            if (!vm.loadModuleEditURL) {
                vm.loadModuleEditURL = '../' + vm.getPrefixURL() + "/loadModuleEditService.html";
            }
            if (!vm.loadModuleViewURL) {
                vm.loadModuleViewURL = '../' + vm.getPrefixURL() + "/loadModuleViewService.html";
            }
            if (!vm.newModuleServiceURL) {
                vm.newModuleServiceURL = '../' + vm.getPrefixURL() + "/newModuleService.html";
            }
            if (!vm.saveModuleURL) {
                vm.saveModuleURL = '../' + vm.getPrefixURL() + "/saveModuleService.html";
            }
            if (!vm.attachmentMeta.loadAttachmentURL) {
                vm.attachmentMeta.loadAttachmentURL = '../' + vm.getPrefixURL() + "/loadAttachment.html";
            }
            if (!vm.attachmentMeta.deleteAttachmentURL) {
                vm.attachmentMeta.deleteAttachmentURL = '../' + vm.getPrefixURL() + "/deleteAttachment.html";
            }
            if (!vm.attachmentMeta.uploadAttachmentURL) {
                vm.attachmentMeta.uploadAttachmentURL = '../' + vm.getPrefixURL() + "/uploadAttachment.html";
            }
            if (!vm.attachmentMeta.uploadAttachmentTextURL) {
                vm.attachmentMeta.uploadAttachmentTextURL = '../' + vm.getPrefixURL() + "/uploadAttachmentText.html";
            }
        },

        /**
         * Hook method, will be invoked by Navigation panel when system message updates
         * @param messageList
         */
        handleMessageResponseList: function (messageList) {
            var vm = this;
            ServiceMessageHandlerHelper.genDefEditorMessageMeta({
                messageList: messageList,
                uuid: vm.getBaseUUID(),
                vm: vm,
                parentComponent: vm.meta
            });
        },

        /**
         * ToBe implemented in sub class: Get Base UUID value from controller data content
         */
        getBaseUUID: function () {

        },


        /**
         * [API] ToBe implemented in sub class: Logic to set module to UI
         */
        setModuleToUI: function () {

        },

        /**
         * Default update logic after UIModel is loaded, should be invoked after <code>setModuleToUI</code>
         */
        postUpdateUIModel: function () {
            var vm = this;
            vm.$nextTick(function () {
                vm.postUpdateUIModelBasic();
            });
        },

        postUpdateUIModelBasic: function () {
            var vm = this;
            vm.hideBusyLoading();
            vm.getPageRef().postUpdate();
            ServiceUtilityHelper.switchToTab();
            if (vm.checkPageHeader()) {
                vm.getPageHeaderModelList();
            }
            vm.initHelpDocumentList();
            vm.initStepTutorial();
        },

        /**
         * Initialize and load help document for editor controller
         */
        initHelpDocumentList: function () {
            var vm = this;
            var baseUUID = vm.getBaseUUID();
            if (baseUUID) {
                vm.getPageRef().initHelpDocumentWithAction(vm.getBaseUUID());
            }
        },

        /**
         * Initialize and load step tutorial for editor controller
         */
        initStepTutorial: function () {
            var vm = this;
            var stepTutorialConfig = vm.getPageMeta().stepTutorialConfig;
            ServiceStepTutorialHelper.initStepTutorial({
                stepTutorialConfig: stepTutorialConfig,
                labelObj: vm.label,
                getStatus: vm.getStatus,
                defaultMessageContainer: $(vm.getDefMessageContainer())
            });
        },

        /**
         * ToBe implemented in sub class: Logic to validate before save
         */
        validateSave: function () {
            this.$emit('changeUI');
            return this.defValidateSave();
        },

        /**
         * ToBe implemented in sub class: Logic to validate before submit any document action
         */
        validateSubmit: function () {
            this.$emit('changeUI');
            return this.defValidateSubmit();
        },

        /**
         * ToBe implemented in each editor controller: get document status from content
         */
        getStatus: function () {

        },
        /**
         * [Optional] ToBe implemented in each editor controller:
         * In case custom logic is needed before load module
         */
        preLoadModule: function () {

        },

        getDocActionModel: function () {
            var vm = this;
            return vm.getPageRef().getRefDocActionModel();
        },

        /**
         * Check if current status is [initial] or equivalent status, as well as hold Edit permission, return true/false
         */
        checkEditInInit: function () {
            return this.checkDisplayForCore({
                status: [DocumentContentProp.status.INITIAL,
                    DocumentContentProp.status.REJECT_APPROVAL],
                accessActionCode: this.author.actionCode.Edit
            });
        },

        disableNotInInit: function () {
            return this.disableForCore({
                excludeStatus: [DocumentContentProp.status.INITIAL,
                    DocumentContentProp.status.REJECT_APPROVAL],
                accessActionCode: this.author.actionCode.Edit,
            });
        },

        disableForCore: function (oSettings) {
            return ServiceUtilityHelper.disableForCore({
                currentStatus: this.getStatus() * 1,
                status: oSettings.status,
                excludeStatus: oSettings.excludeStatus,
                accessActionCode: oSettings.accessActionCode,
                renderModel: oSettings.renderModel,
                involveTaskStatus: oSettings.involveTaskStatus,
            });
        },

        disableNotInEdit: function () {
            return this.disableForCore({
                status: [],
                accessActionCode: this.author.actionCode.Edit,
            });
        },

        checkDisplayForCore: function (oSettings) {
            return ServiceUtilityHelper.checkDisplayCore({
                currentStatus: this.getStatus() * 1,
                status: oSettings.status,
                excludeStatus: oSettings.excludeStatus,
                accessActionCode: oSettings.accessActionCode,
                renderModel: oSettings.renderModel,
                involveTaskStatus: oSettings.involveTaskStatus,
            });
        },

        displayForCore: function (oSettings) {
            return ServiceUtilityHelper.displayForCore({
                currentStatus: this.getStatus() * 1,
                status: oSettings.status,
                excludeStatus: oSettings.excludeStatus,
                accessActionCode: oSettings.accessActionCode,
                renderModel: oSettings.renderModel,
                involveTaskStatus: oSettings.involveTaskStatus,
            });
        },

        checkEditAccess: function () {
            "use strict";
            var vm = this;
            return vm.author && vm.author.actionCode && vm.author.actionCode.Edit === true;
        },

        /**
         * default check validate method for save
         * @param oSettings
         * @return {boolean}
         */
        defValidateSave: function (oSettings) {
            "use strict";
            var vm = this;
            var rawCheckResultList = vm.getPageRef().checkValidateSave(oSettings);
            return vm.postHandleValidateCheckResult(rawCheckResultList);
        },

        postHandleValidateCheckResult: function (rawCheckResultList) {
            "use strict";
            var vm = this;
            if (ServiceCollectionsHelper.checkNullList(rawCheckResultList)) {
                return;
            }
            var checkResultList = rawCheckResultList;
            // need to process or merge this check result
            return ServiceValidatorHelper.defaultValidateCheckArray({
                messageContainer: $(vm.getDefMessageContainer()),
                configList: checkResultList
            });
        },

        /**
         * default check validate method for save
         * @param oSettings
         * @return {boolean}
         */
        defValidateSubmit: function (oSettings) {
            "use strict";
            var vm = this;
            var rawCheckResultList = vm.getPageRef().checkValidateSubmit(oSettings);
            return vm.postHandleValidateCheckResult(rawCheckResultList);
        },

        saveModule: function () {
            var vm = this;
            ServiceMessageBarHelper.removeMessageBar({
                container: $(vm.getDefMessageContainer())
            });
            if (vm.validateSave() === false) {
                return;
            }
            ServiceUtilityHelper.defSaveModuleWrapper({
                vm: vm,
                editorPage: vm.getEditPageURL(),
                fnGetBaseUUID: function () {
                    return vm.getBaseUUID();
                }
            });
        },

        checkInvolveTaskStatus: function (uuid) {
            var vm = this;
            var documentType = vm.getDocumentType();
            if (!documentType) {
                return;
            }
            ServiceUtilityHelper.checkInvolveTaskStatus({
                $http: vm.$http,
                errorHandle: vm.errorHandle,
                requestData: {
                    documentType: documentType,
                    uuid: uuid,
                },
                postHandle: function (oData) {
                    vm.$set(vm, 'involveTaskStatus', oData.content.value);
                },
            });
        },

        loadModuleEdit: function () {
            var vm = this;
            var baseUUID = getUrlVar("uuid");
            var processMode = getUrlVar(LABEL_PROCESSMODE) * 1;
            vm.$set(vm.meta.pageMeta, "processMode", processMode);
            vm.$set(vm, "processMode", processMode);
            vm.showBusyLoading();
            var preLoadResult = vm.preLoadModule({
                uuid: baseUUID,
                processMode: processMode
            });
            var requestData = preLoadResult ? preLoadResult.requestData : undefined;
            if (processMode === PROCESSMODE_NEW) {
                if ($('.editBlock')) {
                    $('.editBlock').hide();
                }
                ServiceMessageBarHelper.removeMessageBar({
                    container: $(vm.getDefMessageContainer())
                });
                ServiceUtilityHelper.newModuleDefault({
                    newModuleServiceURL: vm.newModuleServiceURL,
                    vm: vm,
                    baseUUID: baseUUID,
                    requestData: requestData,
                    errorHandle: vm.errorHandle,
                    postSet: vm.setModuleToUI
                });
            }
            if (processMode === PROCESSMODE_EDIT) {
                vm.checkInvolveTaskStatus(baseUUID);
                ServiceUtilityHelper.loadEditModuleDefault({
                    editUrl: vm.loadModuleEditURL,
                    viewUrl: vm.loadModuleViewURL,
                    messageContainer: $(vm.getDefMessageContainer()),
                    uuid: baseUUID,
                    author: vm.author,
                    loadingComponent: vm.$refs.refBusyLoader,
                    $http: vm.$http,
                    errorHandle: vm.errorHandle,
                    postSet: vm.setModuleToUI
                });
            }
        },

        exitModule: function () {
            var baseUUID = this.getBaseUUID();
            defaultExitEditor(baseUUID, this.exitModuleURL, this.exitURL, UIFLAG_STANDARD);
        },

        refreshEditView: function (tabKey) {
            var baseUUID = this.getBaseUUID();
            window.location.href = genCommonEditURL(this.getEditPageURL(), baseUUID, tabKey);
        },

        /**
         * [API] In case need to upload item excel, need to overwrite this method
         */
        getUploadItemExcelBaseUrl: function () {

        },

        uploadItemExcel: function ($event) {
            var vm = this;
            var uploadItemExcelBaseUrl = vm.getUploadItemExcelBaseUrl();
            if (!uploadItemExcelBaseUrl) {
                //TODO  Should raise exception
                return;
            }
            var paras = {
                baseUUID: vm.getBaseUUID(),
                uuid: vm.getBaseUUID()
            };
            var configMetaUploadExcel = {
                'uploadAttachmentURL': uploadItemExcelBaseUrl + '?' + urlEncode(paras),
                'successCallback': vm.refreshEditView
            };
            vm.$refs.corePage.popExcelUpload(configMetaUploadExcel);
        },

        /**
         * [API] In case need to batch download item excel, need to overwrite this method
         */
        getDownloadItemExcelBaseUrl: function () {

        },

        downloadItemExcel: function ($event) {
            var vm = this;
            var downloadItemExcelBaseUrl = vm.getDownloadItemExcelBaseUrl();
            if (!downloadItemExcelBaseUrl) {
                return;
            }
            var excelType = ServiceUIMetaProxy.filterKeyValue(vm.content.serviceUIMeta, 'excelType');
            ServiceExcelHelper.downloadExcel({
                url: downloadItemExcelBaseUrl,
                $http: vm.$http,
                excelType: excelType,
                requestData: {
                    parentDocHeaderModel: {
                        uuid: vm.getBaseUUID()
                    }
                },
                reportTitle: vm.getModelTitleLabel(),
                errorHandle: vm.errorHandle
            });
        },

        refreshContent: function () {
            var vm = this;
            var baseUUID = this.getBaseUUID();
            ServiceUtilityHelper.loadEditModuleDefault({
                editUrl: vm.loadModuleEditURL,
                viewUrl: vm.loadModuleViewURL,
                messageContainer: $(vm.getDefMessageContainer()),
                uuid: baseUUID,
                author: vm.author,
                $http: vm.$http,
                errorHandle: vm.errorHandle,
                postSet: vm.setModuleToUI
            });
        },

        getRefPageHeader: function () {
            var vm = this;
            var refPage = vm.getPageRef();
            if (refPage && refPage.getRefPageHeader) {
                return refPage.getRefPageHeader();
            }
        },

        getPageHeaderModelList: function () {
            var vm = this;
            var refPageHeader = vm.getRefPageHeader();
            if (refPageHeader) {
                refPageHeader.initPageHeader({
                    uuid: vm.getBaseUUID(),
                    baseUUID: vm.getParentUUID(),
                    pageHeaderListUrl: vm.getPageHeaderModelListURL,
                    fnPageHeaderModel: vm.fnPageHeaderModel
                });
            }
        },

        /**
         * Check If it is needed to render pageHeader Control
         * @return {*}
         */
        checkPageHeader: function () {
            var vm = this;
            return vm.getPageMeta().pageHeaderConfig;
        },

        fnPageHeaderModel: function (pageHeaderModel) {
            var vm = this;
            var pageHeaderConfigList = vm.getPageMeta().pageHeaderConfig;
            if (ServiceCollectionsHelper.checkNullList(pageHeaderConfigList)) {
                return;
            }
            ServiceCollectionsHelper.traverseListInterrupt(pageHeaderConfigList, function (pageHeaderConfig) {
                if (ServiceStringHelper.isEqualIgnoreCase(pageHeaderModel.nodeInstId, pageHeaderConfig.nodeInstId)) {
                    var baseDocURL = genCommonEditURL(pageHeaderConfig.baseEditUrl, pageHeaderModel.uuid, pageHeaderConfig.targetTab);
                    pageHeaderModel.pageLink = baseDocURL;
                    var pageTitle = ServiceUtilityHelper.fetchObjValueByPath(vm.label, pageHeaderConfig.pageTitlePath);
                    if (!pageTitle) {
                        // in case no page title retrieved from custom path, then get default header name from backend
                        pageTitle = ServiceUtilityHelper.fetchObjValueByPath(vm.label, pageHeaderConfig.pageTitlePath);
                    }
                    var pageTitleVar = ServiceUtilityHelper.fetchObjValueByPath(vm.content, pageHeaderConfig.pageTitleVarPath);
                    if (!pageTitleVar) {
                        // in case no var retrieved from custom path, then get default header name from backend
                        pageTitleVar = pageHeaderModel.headerName;
                    }
                    pageHeaderModel.pageTitle = pageTitleVar ? pageTitle + ':' + pageTitleVar : pageTitle;
                    if (ServiceUtilityHelper.checkEqualsTrue({value: pageHeaderConfig.active})) {
                        pageHeaderModel.liClass = 'active';
                    }
                    return false;
                } else {
                    return true;
                }
            });
            return pageHeaderModel;
        }

    }
};


var SerDocumentControlHelper = function () {

};

/**
 * Super template for document type editor controller
 *
 *
 **/
SerDocumentControlHelper.defControlMinxin = {
    mixins: [ServiceEditorControlHelper.defControlMinxin],
    data: function () {
        "use strict";
        return {
            docActionConfigureList: [],
            getDocActionConfigureListURL: '',
            getActionCodeMapURL: ''
        };
    },

    computed: {},

    created: function () {
        var vm = this;
        vm.initSubComponents();
        vm.initDefaultDocExecutionURL();
        vm.initDocActionConfigureList();
    },

    mounted: function () {
        this.$nextTick(function () {
            var vm = this;
            if (vm.initSelectConfigure) {
                vm.initSelectConfigure();
            }
        });
    },

    methods: {
        /**
         * Initial register sub component
         */
        initSubComponents: function () {
            "use strict";
            var vm = this;
            vm.initSubComponentService();
        },

        initDocumentStepTutorial: function() {
            var vm = this;
            var actionCodeMatrix = vm.getActionCodeMatrix();
            var keys = Object.keys(actionCodeMatrix), length = keys.length, i = 0;
            var stepTutorialConfig = {configs:[]};
            for (i = 0; i < length; i++) {
                var actionCodeUnion = actionCodeMatrix[keys[i]];
                var defActionCodeUnit = vm.getDefActionCodeMatrix()[keys[i]];
                var notifyLabelKeyInGuide = actionCodeUnion.notifyLabelKeyInGuide ? actionCodeUnion.notifyLabelKeyInGuide :
                    (defActionCodeUnit ? defActionCodeUnit.notifyLabelKeyInGuide : undefined);
                var focusButtonInGuide = actionCodeUnion.focusButtonInGuide ? actionCodeUnion.focusButtonInGuide :
                    (defActionCodeUnit ? defActionCodeUnit.focusButtonInGuide : undefined);
                if (!notifyLabelKeyInGuide && !focusButtonInGuide) {
                    continue;
                }
                var configureUnit = {};
                configureUnit.actionCodeHeader = keys[i];
                configureUnit.activeCallback = function() {
                    var checkResult = vm.displayForActionCodeCore(this.actionCodeHeader,
                        {});
                    return checkResult === DocumentManagerFactory.DISPLAY_CLASS.DISPLAY;
                };
                if (notifyLabelKeyInGuide) {
                    configureUnit.notificationMessages = [];
                    configureUnit.notificationMessages.push({
                        labelKey: notifyLabelKeyInGuide,
                        context: notifyLabelKeyInGuide
                    });
                }
                if (focusButtonInGuide) {
                    configureUnit.focusButtonArray = [];
                    configureUnit.focusButtonArray.push(keys[i]);
                }
                stepTutorialConfig.configs.push(configureUnit);
            }
            ServiceStepTutorialHelper.initStepTutorial({
                stepTutorialConfig: stepTutorialConfig,
                labelObj: vm.label.actionNode,
                getStatus: vm.getStatus,
                defaultMessageContainer: $(vm.getDefMessageContainer())
            });
        },

        /**
         * Default update logic after UIModel is loaded, should be invoked after <code>setModuleToUI</code>
         */
        postUpdateUIModel: function () {
            var vm = this;
            vm.$nextTick(function () {
                vm.postUpdateUIModelBasic();
                vm.initDocumentStepTutorial();
            });
        },

        /**
         * ToBe implemented in sub class: Set i18n logic
         */
        setI18nProperties: function (fnCallback) {
            "use strict";
            var vm = this;
            vm.setDefI18nProperties(fnCallback);
        },

        /**
         * Default standard action code execution: submit
         */
        submitService: function () {
            var vm = this;
            vm.executeDocActionCore(DocumentConstants.StandardProperty.DefDocActionCodeHeader.ACTION_SUBMIT);
        },

        /**
         * Default standard action code execution: revokeSubmit
         */
        revokeSubmitService: function () {
            var vm = this;
            vm.executeDocActionCore(DocumentConstants.StandardProperty.DefDocActionCodeHeader.ACTION_REVOKE_SUBMIT);
        },

        /**
         * Default standard action code execution: rejectApprove
         */
        rejectApproveService: function () {
            var vm = this;
            vm.executeDocActionCore(DocumentConstants.StandardProperty.DefDocActionCodeHeader.ACTION_REJECT_APPROVE);
        },

        /**
         * Default standard action code execution: approve
         */
        approveService: function () {
            var vm = this;
            vm.executeDocActionCore(DocumentConstants.StandardProperty.DefDocActionCodeHeader.ACTION_APPROVE);
        },

        /**
         * Default standard action code execution: countApprove
         */
        countApproveService: function () {
            var vm = this;
            vm.executeDocActionCore(DocumentConstants.StandardProperty.DefDocActionCodeHeader.ACTION_COUNTAPPROVE);
        },

        displayForApprove: function () {
            var vm = this;
            var oSettings = {
                renderModel: {approve: {}},
                involveTaskStatus: vm.involveTaskStatus
            };
            return vm.displayForActionCodeCore(DocumentConstants.StandardProperty.DefDocActionCodeHeader.ACTION_APPROVE,
                oSettings);
        },

        displayForSubmit: function () {
            return this.displayForActionCodeCore(DocumentConstants.StandardProperty.DefDocActionCodeHeader.ACTION_SUBMIT);
        },

        displayForDeliveryComplete: function () {
            var vm = this;
            var oSettings = {
                renderModel: {deliveryDoneBy: {}},
                involveTaskStatus: vm.involveTaskStatus
            };
            return vm.displayForActionCodeCore(DocumentConstants.StandardProperty.DefDocActionCodeHeader.ACTION_DELIVERY_DONE,
                oSettings);
        },

        displayForComplete: function () {
            var vm = this;
            var oSettings = {
                renderModel: {processDone: {}}
            };
            return vm.displayForActionCodeCore(DocumentConstants.StandardProperty.DefDocActionCodeHeader.ACTION_PROCESS_DONE,
                oSettings);
        },

        displayForRevokeSubmit: function () {
            return this.displayForActionCodeCore(DocumentConstants.StandardProperty.DefDocActionCodeHeader.ACTION_REVOKE_SUBMIT);
        },

        displayForRejectApprove: function () {
            var vm = this;
            var oSettings = {
                renderModel: {approve: {}}
            };
            return vm.displayForActionCodeCore(DocumentConstants.StandardProperty.DefDocActionCodeHeader.ACTION_REJECT_APPROVE,
                oSettings);
        },

        displayForCountApprove: function () {
            return this.displayForActionCodeCore(DocumentConstants.StandardProperty.DefDocActionCodeHeader.ACTION_COUNTAPPROVE);
        },

        initDefaultDocExecutionURL: function () {
            "use strict";
            var vm = this;
            if (!vm.getDocActionConfigureListURL) {
                vm.getDocActionConfigureListURL = '../' + vm.getPrefixURL() + "/getDocActionConfigureList.html";
            }
            if (!vm.executeDocActionURL) {
                vm.executeDocActionURL = '../' + vm.getPrefixURL() + "/executeDocAction.html";
            }
        }
    }
};

/**
 * Super template for item type editor controller
 *
 **/

var ServiceItemEditorHelper = function () {

};

ServiceItemEditorHelper.defControlMinxin = {
    mixins: [ServiceEditorControlHelper.defControlMinxin],

    created: function () {
        this.initSubComponentsItem();
    },

    methods: {

        initSubComponentsItem: function () {
            var vm = this;
            vm.initSubComponentService();
            vm.initSubComponentBasic();
        },

        /**
         * [API] ToBe implemented in sub class: Get execution API URL prefix
         */
        getPrefixURL: function () {
            var serviceManager = this.getServiceManager();
            if (serviceManager && serviceManager.getItemNodeInstId) {
                return serviceManager.getItemNodeInstId();
            }
        },

        /**
         * [API] ToBe implemented in sub class: Get Current Edit page URL
         */
        getEditPageURL: function () {
            var serviceManager = this.getServiceManager();
            if (serviceManager && serviceManager.getDefaultDocumentItemEditorPage) {
                return serviceManager.getDefaultDocumentItemEditorPage();
            }
        },

        /**
         * [API][Optional] ToBe implemented in each editor controller:
         * get i18n configure, if this configure is set, then i18n setting will be executed in automatic way
         */
        getI18nConfig: function () {
            var serviceManager = this.getServiceManager();
            if (serviceManager && serviceManager.getI18nItemConfig) {
                var i18nItemConfig = serviceManager.getI18nItemConfig();
                // Add default doc mat item node config
                i18nItemConfig.configList = ServiceCollectionsHelper.directMergeArray(i18nItemConfig.configList, [{
                    path: 'foundation/',
                    name: 'DocMatItemNode'
                }]);
                return i18nItemConfig;
            }
        },

        /**
         * API: Logic to initial load help document from editor controller
         */
        initHelpDocumentList: function () {
            var vm = this;
            var baseUUID = vm.getBaseUUID();
            if (baseUUID) {
                vm.getPageRef().initHelpDocumentWithDocFlow(vm.getBaseUUID());
            }
        }

    }
};

var ServiceItemListControlHelper = function () {

};

ServiceItemListControlHelper.defControlMinxin = {
    mixins: [ServiceListControlHelper.defControlMixin],

    methods: {
        /**
         * [API][Optional] ToBe implemented in each editor controller:
         * get i18n configure, if this configure is set, then i18n setting will be executed in automatic way
         */
        getI18nConfig: function () {
            var serviceManager = this.getServiceManager();
            if (serviceManager && serviceManager.getI18nItemConfig) {
                var i18nItemConfig = serviceManager.getI18nItemConfig();
                // Add default doc mat item node config
                i18nItemConfig.configList = ServiceCollectionsHelper.directMergeArray(i18nItemConfig.configList, [{
                    path: 'foundation/',
                    name: 'DocMatItemNode'
                }]);
                return i18nItemConfig;
            }
        }
    }
};


var ServiceItemControlHelper = function () {

};

ServiceItemControlHelper.buildDefProcessLabel = function (label) {
    $('button.save').tooltip({title: label.saveTitle, container:'body'});
    $('button.edit').tooltip({title: label.editTitle, container:'body'});
    $('button.quickEdit').tooltip({title: label.quickEditTitle, container:'body'});
    $('button.nav-to-edit').tooltip({title: label.navToEditTitle, container:'body'});
};

ServiceItemControlHelper.defControlMinxin = {
    mixins: [ServiceItemEditorHelper.defControlMinxin],
    props: {
        /* using 'value-content' in dom */
        valueContent: Object
    },
    data: function () {
        "use strict";
        return {
            metaConfig: {
                pageCategory: DocumentConstants.StandardProperty.PageCategory.PAGE
            },
            itemEvent: undefined,
            postLoadData: undefined,
            postRefresh: undefined,
            postRefreshContent: undefined,
            customErrorHandle: undefined
        };
    },

    computed: {

        coreControlId: function () {
            return 'coreControl' + this.coreUUID;
        },

        eleBgSectionId: function () {
            return 'bgSection' + this.coreUUID;
        }
    },

    created: function () {
        this.initSubComponents();
        this.initData();
    },

    mounted: function () {
        this.$nextTick(function () {
            var vm = this;
            vm.setI18nProperties(vm.setI18nCallback);
            if (vm.initSelectConfigure) {
                vm.initSelectConfigure();
            }
        });
    },

    methods: {

        checkEditAccess: function () {
            "use strict";
            var vm = this;
            return vm.author && vm.author.actionCode && vm.author.actionCode.Edit === true;
        },

        initData: function () {
            "use strict";
            if (this.valueContent) {
                // in case input value content is not null
                this.$set(this, 'content', this.valueContent);
            }
        },

        /**
         * [API] ToBe implemented in sub class: Get execution API URL prefix
         */
        getPrefixURL: function () {
            var serviceManager = this.getServiceManager();
            if (serviceManager && serviceManager.getItemNodeInstId) {
                return serviceManager.getItemNodeInstId();
            }
        },

        /**
         * Initial register sub component
         */
        initSubComponents: function () {
            "use strict";
            var vm = this;
            vm.initSubComponentService();
            Vue.component("popup-label", PopupLabel);
            Vue.component("label-help-icon", LabelHelpIcon);
            Vue.component("port-title-help-icon", PortTitleHelpIcon);
            if (ServiceClassCheck.checkDocAdminDataUnion()) {
                Vue.component("doc-admin-data-union", DocAdminDataUnion);
            }
            if (ServiceClassCheck.checkItemQuickAction()) {
                Vue.component("item-quick-action", ItemQuickAction);
            }
            if (ServiceClassCheck.checkMaterialRegisteredUnit()) {
                Vue.component("material-registered-unit", MaterialRegisteredUnit);
            }
            Vue.component("async-editor-control", AsyncEditorControl);
        },

        saveModuleSync: function () {
            "use strict";
            var vm = this;
            var newPromise = new Promise(function (resolve) {
                if (vm.checkEditAccess()) {
                    vm.saveModule({
                        blockRefreshContent: true,
                        blockPostRefresh: true
                    }).then(function () {
                        resolve(true);
                    }).catch(function () {
                        resolve(false);
                    });
                } else {
                    // In case don't have access to execute
                    resolve(true);
                }
            });
            return newPromise;
        },

        /**
         * Provide default message container for Item Editor controller
         * @returns {*|string}
         */
        getDefaultMessageContainerItemController: function () {
            var vm = this;
            var corePage = vm.getPageRef();
            if (corePage && corePage.getFirstSectionMessageContainer) {
                return corePage.getFirstSectionMessageContainer();
            } else {
                return "message-container";
            }
        },

        newModuleSync: function (baseUUID) {
            "use strict";
            var vm = this;
            var newPromise = new Promise(function (resolve) {
                if (vm.checkEditAccess()) {
                    vm.newModuleService({
                        baseUUID: baseUUID
                    }).then(function () {
                        resolve(true);
                    }).catch(function () {
                        resolve(false);
                    });
                } else {
                    // In case don't have access to execute
                    resolve(true);
                }
            });
            return newPromise;
        },

        initItemQuickHandler: function (baseUUID) {
            "use strict";
            var vm = this;
            var itemQuickAction = vm.getItemQuickAction();
            if (itemQuickAction && itemQuickAction.initConfig) {
                itemQuickAction.initConfig({
                    processMode: vm.processMode,
                    seperatorFlag: true,
                    baseUUID: baseUUID,
                    updateHandler: vm.saveModuleSync,
                    newModuleHandler: vm.newModuleSync,
                    itemEvent: vm.itemEvent
                });
            }
        },

        /**
         * ToBe implemented in sub class: Get Base UUID value from controller data content
         */
        getParentUUID: function () {

        },

        checkForPage: function () {
            var pageCategory = this.getPageCategory();
            var ConstPage = DocumentConstants.StandardProperty.PageCategory;
            return pageCategory === ConstPage.PAGE;
        },

        checkForPanel: function () {
            var pageCategory = this.getPageCategory();
            var ConstPage = DocumentConstants.StandardProperty.PageCategory;
            return pageCategory === ConstPage.PANEL_DOWN || pageCategory === ConstPage.PANEL_RIGHT;
        },

        displayForNavToPage: function () {
            var vm = this;
            if (vm.processMode === PROCESSMODE_EDIT) {
                return DocumentManagerFactory.formatDisplayClass(this.checkForPanel());
            }
            return DocumentManagerFactory.formatDisplayClass(this.checkForPanel());
        },

        displayForPanel: function () {
            return DocumentManagerFactory.formatDisplayClass(this.checkForPanel());
        },

        displayForPage: function () {
            return DocumentManagerFactory.formatDisplayClass(this.checkForPage());
        },

        displayForEditInPanel: function () {
            var vm = this;
            return ServiceUtilityHelper.displayForCore({
                accessActionCode: this.author.actionCode.Edit,
                checkCallback: function () {
                    return vm.checkForPanel();
                }
            });
        },

        newModuleService: function (oSettings) {
            "use strict";
            var vm = this;
            var requestData = generateServiceSimpleContentUnion("baseUUID", oSettings.baseUUID);
            return ServiceUtilityHelper.httpRequest({
                url: vm.newModuleServiceURL,
                $http: vm.$http,
                method: 'post',
                requestData: requestData,
                errorHandle: vm.customErrorHandle ? vm.customErrorHandle : vm.errorHandle,
                postHandle: function (oData) {
                    if (vm.startTabKey) {
                        // in case need to switch to tab
                        ServiceUtilityHelper.clickTab({
                            containerId: vm.coreControlId,
                            tabKey: vm.startTabKey
                        });
                    }
                    vm.setModuleToUI(oData.content);
                    if (oSettings && oSettings.blockPostRefresh === true) {
                        // in case block post refresh
                    } else {
                        if (vm.postLoadData) {
                            vm.postLoadData(oData.content);
                        }
                    }
                }.bind(this)
            });
        },

        getItemQuickAction: function () {
            var vm = this;
            var corePage = vm.getPageRef();
            if (corePage && corePage.getItemQuickAction) {
                return corePage.getItemQuickAction();
            }
        },

        loadModuleEdit: function () {
            // overwrite to block this standard methods
        },

        /**
         * Main entrance to init and load data
         * @param oSettings
         *   --{function} postRefresh
         *   --{function} errorHandle
         *   --{function} validateUpdate
         *   --{Dom event} $event
         *   --{String} tabKey: startTabKey
         *   --{number} pageCategory
         */
        loadModule: function (oSettings) {
            var vm = this;
            var baseUUID = oSettings.baseUUID;
            var processMode = oSettings.processMode * 1;
            var postLoadData = oSettings.postLoadData;
            if (processMode > 0) {
                vm.$set(vm, 'processMode', processMode);
            }
            if (oSettings.postRefresh) {
                vm.$set(vm, "postRefresh", oSettings.postRefresh);
            }
            if (oSettings.postRefreshContent) {
                vm.$set(vm, "postRefreshContent", oSettings.postRefreshContent);
            }
            if (oSettings.$event) {
                vm.$set(vm, "itemEvent", oSettings.$event);
            }
            if (oSettings.validateUpdate) {
                vm.$set(vm, "validateUpdate", oSettings.validateUpdate);
            }
            if (oSettings.errorHandle) {
                vm.$set(vm, "errorHandle", oSettings.errorHandle);
            }
            if (oSettings.customErrorHandle) {
                vm.$set(vm, "customErrorHandle", oSettings.customErrorHandle);
            }
            if (oSettings.postLoadData) {
                vm.$set(vm, "postLoadData", oSettings.postLoadData);
            }
            vm.$set(vm.metaConfig, 'pageCategory', oSettings.pageCategory);
            vm.getPageMeta();
            if (vm.getItemQuickAction()) {
                vm.initItemQuickHandler(baseUUID);
            }
            if (vm.processMode === PROCESSMODE_NEW) {
                vm.newModuleService({baseUUID: baseUUID});
            }
            if (vm.processMode === PROCESSMODE_EDIT) {
                ServiceUtilityHelper.loadEditModuleDefault({
                    editUrl: vm.loadModuleEditURL,
                    viewUrl: vm.loadModuleViewURL,
                    messageContainer: $(vm.getDefMessageContainer()),
                    uuid: baseUUID,
                    author: vm.author,
                    $http: vm.$http,
                    errorHandle: vm.customErrorHandle ? vm.customErrorHandle : vm.errorHandle,
                    postSet: function (content) {
                        if (vm.startTabKey) {
                            // in case need to switch to tab
                            ServiceUtilityHelper.clickTab({
                                containerId: vm.coreControlId,
                                tabKey: vm.startTabKey
                            });
                        }
                        var promiseAllList = vm.setModuleToUI(content);
                        // setModuleToUI can return promise list
                        if (promiseAllList && oSettings.promiseAllCallback) {
                            Promise.all(promiseAllList).then(function (value) {
                                oSettings.promiseAllCallback(value);
                            }).catch(function (error) {
                                vm.errorHandle(error);
                            });
                        }
                        if (postLoadData) {
                            postLoadData(content);
                        }
                        // vm._postRefresh();
                    }.bind(this)
                });
            }
        },

        /**
         * Default hideBusyLoading for Item Control Controller, find reference page by `getPageRef()` in page or
         * find reference panel in panel and call showBusyLoading
         */
        showBusyLoading: function() {
            var vm = this;
            if (vm.checkForPanel()) {
                vm.$refs.popBottomPanel.showBusyLoading();
            }
            if (vm.checkForPage()) {
                vm.getPageRef().showBusyLoading();
            }
        },
        /**
         * Default hideBusyLoading for Item Control Controller, find reference page by `getPageRef()` in page or
         * find reference panel in panel and call hideBusyLoading
         */
        hideBusyLoading: function() {
            var vm = this;
            if (vm.checkForPanel()) {
                vm.$refs.popBottomPanel.hideBusyLoading();
            }
            if (vm.checkForPage()) {
                vm.getPageRef().hideBusyLoading();
            }
        },

        saveModule: function (oSettings) {
            var vm = this;
            ServiceMessageBarHelper.removeMessageBar({
                container: $(vm.getDefMessageContainer())
            });
            if (vm.validateUpdate) {
                if (vm.validateUpdate() === false) {
                    return;
                }
            }
            var checkResult = vm.validateSave();
            if (checkResult === false) {
                return;
            }
            return ServiceUtilityHelper.httpRequest({
                url: vm.saveModuleURL,
                $http: vm.$http,
                method: 'post',
                requestData: vm.content,
                postHandle: function (oData) {
                    $.Notification.notify('success', 'top center', vm.label.msgSaveOK, vm.label.msgSaveOKComment);
                    if (oSettings && oSettings.blockRefreshContent === true) {

                    } else {
                        vm.setModuleToUI(oData.content);
                    }
                    if (oSettings && oSettings.blockPostRefresh === true) {
                        // In case need to refresh whole parent content
                        if (vm.postRefreshContent) {
                            vm.postRefreshContent(oData.content);
                        }
                    } else {
                        // In case need to refresh whole parent page page
                        if (vm.postRefresh) {
                            vm.postRefresh(oData.content);
                        }
                    }
                }.bind(this),
                errorHandle: function(e) {
                    if (vm.errorHandle) {
                        vm.errorHandle(e);
                    } else {

                    }
                }
            });
        },

        displayForEdit: function () {
            this.$emit('changeUI');
            return DocumentManagerFactory.formatDisplayClass(this.author.actionCode.Edit === true ? true : undefined);
        },

        displayForPrice: function () {
            this.$emit('changeUI');
            return DocumentManagerFactory.formatDisplayClass(this.author.actionCode.PriceInfo === true ? true : undefined);
        },

        openRightSideBar: function (key) {
            NavigationPanelIns.openRightSideBar(RightBarTemplate.TABS.tab2, key);
        },

        navToEditAPI: function (oSettings) {
            var vm = this;
            if (vm.processMode === PROCESSMODE_NEW) {
                ServiceUtilityHelper.navigateToNewModule({
                    uuid: oSettings.parentNodeUUID,
                    $http: vm.$http,
                    author: vm.author,
                    editorPage: vm.getEditPageURL(),
                });
            }
            if (vm.processMode === PROCESSMODE_EDIT) {
                ServiceUtilityHelper.navigateToEditModule({
                    uuid: oSettings.uuid,
                    $http: vm.$http,
                    author: vm.author,
                    editorPage: vm.getEditPageURL(),
                    preLockURL: vm.preLockURL,
                    errorHandle: vm.errorHandle,
                    lockFailureHandle: function (oData) {
                        swal(vm.label.lockFailureMessage, oData.MSG);
                    }
                });
            }
        }
    },

    template:
        '<div :id="coreControlId">' +
        '    <async-editor-control ref="corePage" :page-meta="meta.pageMeta" @save="saveModule" @navToEdit="navToEdit">\n' +
        '    </async-editor-control>' +
        '</div>'
};

ServiceItemControlHelper.defEditorPanelMinxin = {
    mixins: [ServicePopBottomPanelHelper.defPopButtomPanelMinxin,
        ServiceItemControlHelper.defControlMinxin],
    data: function () {
        "use strict";
        return {
            postPanel: {}
        };
    },

    created: function () {
        this.initSubComponentsItemPanel();
    },

    mounted: function () {

    },

    methods: {

        initSubComponentsItemPanel: function () {
            if (ServiceClassCheck.checkPopBottomPanel()) {
                Vue.component("pop-bottom-panel", PopBottomPanel);
            }
        },

        initPanelLayoutEvents: function () {
            var vm = this;
            if ('.content .nav.nav-tabs li.tab') {
                $('.content .nav-tab-row.content-page-nav .nav.nav-tabs li.tab').on('click', function (e) {
                    // close panel when switch tabs
                    vm.$refs.popBottomPanel.hidePanel();
                });
            }
            $('.serviceItemPanel .nav.nav-pills li.tab').on('click', function (e) {
                vm.$refs.popBottomPanel.refreshPanel();
            });
        },

        getPageCategory: function () {
            return AsyncPage.pageCategory.EDITPANEL;
        },

        /**
         * Override this method in Basic Controller
         *
         * */
        getPageMeta: function () {
            "use strict";
            var vm = this;
            var defaultPageMeta = vm.getDefaultPageMeta();
            if (defaultPageMeta) {
                vm.$set(vm.meta, "pageMeta", vm.convertToPanelPageMeta({
                    pageMeta: defaultPageMeta
                }));
            }
            vm.setCustomPageMetaWrapper({
                pageMeta: defaultPageMeta,
                renderCallback: vm.convertToPanelPageMeta
            });
            return vm.meta.pageMeta;
        },

        getFirstSectionMeta: function(pageMeta) {
            var sectionMetaList = AsyncPage.getOverallSectionList({
                pageMeta: pageMeta,
                panelFilter: true
            });
            return sectionMetaList ? sectionMetaList[0]: null;
        },

        exitModule: function () {
            // exitModule for panel is close panel
            var vm = this;
            vm.hidePanel();
        },

        /**
         * Conversion the standard page meta to panel type meta
         * @param pageMeta
         */
        convertToPanelPageMeta: function(oSettings) {
            // Get all the section meta list
            var vm = this;
            var pageMeta = oSettings.pageMeta;
            var rawSectionMetaList = AsyncPage.getOverallSectionList({
                pageMeta: pageMeta,
                panelFilter: true
            });
            // Get the 1st section as basic
            var baseSectionMeta = ServiceUtilityHelper.cloneObj(vm.getFirstSectionMeta(pageMeta));
            // In case only one section is needed in panel.
            if (rawSectionMetaList.length === 1) {
                pageMeta.tabMetaList = undefined;
                pageMeta.sectionMetaList = [baseSectionMeta];
                return pageMeta;
            }
            baseSectionMeta.embeddedTabMetaList = rawSectionMetaList;
            // Need to process each embeddedTabMetaList
            ServiceCollectionsHelper.traverseListInterrupt(baseSectionMeta.embeddedTabMetaList, function(embeddedTab) {
                // Generate the tab id for each section
                embeddedTab.tabId = embeddedTab.tabId ? embeddedTab.tabId: 'tab' + embeddedTab.sectionId;
                // Generate and fill the missing property for special section
                AsyncSectionFactory.fillSectionProperty(embeddedTab);
            });
            baseSectionMeta.fieldMetaList = undefined;
            pageMeta.tabMetaList = undefined;
            pageMeta.sectionMetaList = [baseSectionMeta];
            return pageMeta;
        },

        /**
         * @Overwrite: Get Current Edit page URL
         */
        getEditPageURL: function () {

        },

        /**
         * @Overwrite: Get Base UUID value from controller data content
         */
        getBaseUUID: function () {

        },

        /**
         * @Overwrite: Get Base UUID value from controller data content
         */
        getParentUUID: function () {

        },
        /**
         * @Overwrite: Process UIModel meta, will be invoked by postUpdateUIModel
         */
        processUIMeta: function () {

        },

        /**
         * Default update logic after UIModel is loaded, should be invoked after <code>setModuleToUI</code>
         */
        postUpdateUIModel: function () {
            var vm = this;
            vm.$nextTick(function () {
                if (vm.getPageCategory() == AsyncPage.pageCategory.EDIT) {
                    // Switch to the specific tab only when the current page category is an standard EDIT page.
                    ServiceUtilityHelper.switchToTab();
                }
                vm.$refs.popBottomPanel.hideBusyLoading();
                vm.getPageRef().postUpdate();
                vm.processUIMeta();
                vm.getPageHeaderModelList();
                vm.initHelpDocumentList();
                vm.initStepTutorial();
                vm.initPanelLayoutEvents();
            });
        },

        navToEdit: function () {
            var vm = this;
            vm.navToEditAPI({
                uuid: vm.getBaseUUID(),
                parentNodeUUID: vm.getParentUUID(),
            });
        },
    },

    template:
        '<div class="serviceItemPanel">' +
        '    <pop-bottom-panel ref="popBottomPanel">' +
        '        <template v-slot:content>' +
        '               <div :id="coreControlId">' +
        '                       <async-editor-control ref="corePage" :page-meta="meta.pageMeta" @changeUI="changeUIHandler" @save="saveModule" @navToEdit="navToEdit">\n' +
        '                       </async-editor-control>' +
        '               </div>' +
        '         </template>' +
        '    </pop-bottom-panel>' +
        '</div>'
};
/**
 * Constant method: provide default extended material item fields
 **/
//TODO to check this method usage and error: purchaseRequestMaterialItem.unitPriceDisplay
ServiceItemControlHelper.extendMatItemFieldMeta = function () {
    return [{
        fieldName: 'unitPrice',
        newRow: true,
        priceConfig: {
            role: ServicePriceUtility.PriceConfigRole.internal
        },
        display: 'displayForPrice',
        updatePrice: {
            fieldName: AsyncField.updatePriceField.unitPrice
        }
    }, {
        fieldName: 'itemPrice',
        priceConfig: {
            role: ServicePriceUtility.PriceConfigRole.internal
        },
        display: 'displayForPrice',
        updatePrice: {
            fieldName: AsyncField.updatePriceField.itemPrice
        }
    }, {
        fieldName: 'unitPriceDisplay',
        helpKey: 'purchaseRequestMaterialItem.unitPriceDisplay',
        newRow: true,
        priceConfig: {
            role: ServicePriceUtility.PriceConfigRole.display
        },
        updatePrice: {
            fieldName: AsyncField.updatePriceField.unitPriceDisplay
        }
    }, {
        fieldName: 'itemPriceDisplay',
        priceConfig: {
            role: ServicePriceUtility.PriceConfigRole.display
        },
        updatePrice: {
            fieldName: AsyncField.updatePriceField.itemPriceDisplay
        }
    }, {
        fieldName: 'note',
        newRow: true,
        inputClass: 'col-md-8',
        rowNumber: 5,
        disabled: false,
        fieldType: AbsInput.FIELDTYPE.TextArea
    }];
};

var ServiceDialogHelper = function() {

};

ServiceDialogHelper.defDialogMixin = {
    data: function () {
        "use strict";
        return {
            label: ServiceUtilityHelper.getComLabelObject(),
            content: {},
            author: {},
            metaConfig: {
                pageCategory: DocumentConstants.StandardProperty.PageCategory.PAGE
            },
            itemEvent: undefined,
            processMode: undefined,
            postLoadData: undefined,
            coreUUID: undefined,
            postRefresh: undefined,
            postRefreshContent: undefined,
            customErrorHandle: undefined
        };
    },

    computed: {

        comModalId: function() {
            "use strict";
            return 'core-modal' + this.getCoreUUID();
        },

    },

    methods: {

        /**
         * [API Method] confirm to trigger target execution
         */
        confirmToGenerate: function() {
            var vm = this;
            vm.requestData = {};
            vm.retrieveBasicRequestData(vm.requestData);
            vm.genTargetDocFromMultipleSelection({
                srcUUID: vm.srcUUID,
                targetUrl: vm.genTargetURLLogic(),
                fnExecutionDone: vm.fnExecutionDone,
                $http:vm.$http,
                requestData: vm.requestData
            });
        },

        genTargetDocFromMultipleSelection:function (oSettings) {
            var vm = this;
            var checkResult = vm.validateGenTarget();
            if (checkResult === false) {
                return;
            }
            var rawResult = $("#" + vm.getModalId() + " .ms-selection .ms-selected");
            var i = 0, uuidUnion, result = [], requestData = oSettings.requestData;
            if (rawResult != null && rawResult.length > 0) {
                for (i = 0; i < rawResult.length; i++) {
                    uuidUnion = rawResult[i].attributes["uuid"];
                    if (uuidUnion && uuidUnion.value) {
                        result.push(uuidUnion.value);
                    }
                }
            }
            if (i === 0) {
                return;
            }
            requestData.baseUUID = oSettings.srcUUID;
            requestData.actionCode = vm.meta.actionCode;
            requestData.uuidList = result;
            requestData.targetDocType = vm.meta.targetDocType;
            // optional value
            requestData.prevProfDocType = vm.meta.prevProfDocType;
            vm.cleanErrorMessage();
            ServiceUtilityHelper.httpRequest({
                url: oSettings.targetUrl,
                $http: oSettings.$http,
                method: 'post',
                requestData: requestData,
                errorHandle: vm.errorHandle,
                postHandle: function (oData) {
                    ServiceUtilityHelper.checkResponseError({
                        oData:oData,
                        postHandle:function(oData) {
                            $('#' + vm.getModalId()).modal('hide');
                            var content = oData.content;
                            if (oSettings.fnExecutionDone) {
                                oSettings.fnExecutionDone(content);
                            }
                        },
                        errorHandle:vm.errorHandle
                    });
                }.bind(this)
            });

        }

    },

    template:

        ' <div :id="comModalId" class="modal fade"  role="dialog"  aria-labelledby="custom-width-modalLabel" aria-hidden="true" style="display: none;">\n' +
        '     <div class="modal-dialog" style="width:75%;">\n' +
        '         <busy-loader :parent-element="getBusyLoaderParentElement()"  model="3" ref="selectBusyLoader"></busy-loader>' +
        '         <div class="modal-content portlet  p-0 ">'+
        '             <div class=" portlet-heading bg-lightgrey">\n' +
        '                 <h3 class="portlet-title "><i :class="getDefTitleIcon()"></i> {{labelSelectorTitle}}</h3>\n' +
        '                    <div class="portlet-widgets">\n' +
        '                        <button type="button" data-toggle="remove" data-dismiss="modal" aria-hidden="true">\n' +
        '                              <i class="ion-close-round"></i>\n' +
        '                       </button>\n' +
        '                    </div>\n' +
        '                    <div class="clearfix"></div>\n' +
        '             </div>'+
        '             <div class="modal-body">\n' +
        '                <div class="message-container "></div>\n' +
        '                <slot name="content" ></slot>'+
        '             </div>'+
        '              <div class="modal-footer">\n' +
        '                      <button type="button" class="btn btn-nonAction btn-rounded-embedded" data-dismiss="modal">\n' +
        '                               <i class="md md-close"></i> {{label.close}}</button>\n' +
        '                      <button type="button" @click="confirmToGenerate" class="btn btn-action btn-rounded-embedded">\n' +
        '                               <i class="md md-check"></i> {{label.confirmToGenerate}}</button>\n' +
        '             </div>'+
        '      </div>'+
        '   </div>'+
        '</div>'
};

/**
 *
 * @constructor
 */
var ServicePageMetaProxy = function () {

};

/**
 * Merge the configured Page meta with default page meta.
 * @param oSettings
 *   --{JSON} pageMeta: the configured page meta
 *   --{JSON} defaultPageMeta: the system default page meta
 */
ServicePageMetaProxy.mergePageMeta = function (oSettings) {
    var mergeTabFunction = function (oSettings) {
        var configTab = oSettings.configItem;
        var defaultTab = oSettings.defaultItem;
        ServicePageMetaProxy.mergeMetaTemplate({
            configParentObject: configTab,
            defaultParentObject: defaultTab,
            itemName: 'sectionMetaList',
            keyName: 'sectionId',
            mergeItemCallback: ServicePageMetaProxy.mergeSectionMeta
        });
    };
    var pageMeta = oSettings.pageMeta;
    var defaultPageMeta = oSettings.defaultPageMeta;
    var tabMetaList = pageMeta.tabMetaList;
    var sectionMetaList = pageMeta.sectionMetaList;
    if (tabMetaList) {
        ServicePageMetaProxy.mergeMetaTemplate({
            configParentObject: pageMeta,
            defaultParentObject: defaultPageMeta,
            itemName: 'tabMetaList',
            keyName: 'tabId',
            mergeItemCallback: mergeTabFunction
        });
    }
    if (sectionMetaList) {
        ServicePageMetaProxy.mergeMetaTemplate({
            configParentObject: pageMeta,
            defaultParentObject: defaultPageMeta,
            itemName: 'sectionMetaList',
            keyName: 'sectionId',
            mergeItemCallback: ServicePageMetaProxy.mergeSectionMeta
        });
    }
};

ServicePageMetaProxy.mergeSectionMeta = function (oSettings) {
    var mergeFieldFunction = function (oSettings) {
        var configField = oSettings.configItem;
        var defaultField = oSettings.defaultItem;
        if (configField && defaultField) {
            ServiceUtilityHelper.extendObject(configField, defaultField);
        }
    };
    var configSection = oSettings.configItem;
    var defaultSection = oSettings.defaultItem;
    ServicePageMetaProxy.mergeMetaTemplate({
        configParentObject: configSection,
        defaultParentObject: defaultSection,
        itemName: 'fieldMetaList',
        keyName: 'fieldName',
        mergeItemCallback: mergeFieldFunction
    });
};


ServicePageMetaProxy.mergeMetaTemplate = function (oSettings) {
    var configParentObject = oSettings['configParentObject'];
    var defaultParentObject = oSettings['defaultParentObject'];
    var itemName = oSettings['itemName'];
    if (itemName) {
        // In case need to merge items
        var configItemList = ServiceUtilityHelper.fetchObjValueByPath(configParentObject, itemName);
        var defaultItemList = ServiceUtilityHelper.fetchObjValueByPath(defaultParentObject, itemName);
        var compareResult = ServiceCollectionsHelper.compareList({
            oldList: defaultItemList,
            newList: configItemList,
            keyName: oSettings.keyName
        });
        // In case there is NOT-changed item from default list, then add to the result directly
        if (!ServiceCollectionsHelper.checkNullList(compareResult.removedList)) {
            configParentObject[itemName] = configParentObject[itemName] ? configParentObject[itemName] : [];
            configParentObject[itemName] = configParentObject[itemName].concat(compareResult.removedList);
        }
        // In case there is updated item from default list, then need to merge the default item with configured item
        if (!ServiceCollectionsHelper.checkNullList(compareResult.updatedList)) {
            ServiceCollectionsHelper.traverseListInterrupt(compareResult.updatedList, function (configItem) {
                var keyValue = ServiceUtilityHelper.fetchObjValueByPath(configItem, oSettings.keyName);
                var defaultItem = ServiceCollectionsHelper.filterArray(keyValue, oSettings.keyName, defaultItemList);
                if (oSettings.mergeItemCallback) {
                    oSettings.mergeItemCallback({
                        configItem: configItem,
                        defaultItem: defaultItem
                    });
                }
            });
        }
    }
    ServiceUtilityHelper.extendObjectRecursive(configParentObject, defaultParentObject, {
        extendPropertyCallback: function (propSettings) {
            var baseObject = propSettings.baseObject;
            var extendProperty = propSettings.extendProperty;
            if (extendProperty.key === itemName) {
                return;
            }
            baseObject[extendProperty.key] = extendProperty.value;
        }
    });

};