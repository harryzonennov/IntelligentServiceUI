/**
 * DocumentOrderMatPopInfo — utility for generating Document Material Item pop-up HTML
 * and doc-flow widget elements using the browser DOM API (XMLDocument / XMLSerializer).
 *
 * Converted from var DocumentOrderMatPopInfo = {} in DocumentOrderMatPopInfo.js.
 *
 * Dependencies:
 *  - ServiceUtilityHelper (migrated)
 *  - ServiceCollectionsHelper (migrated)
 *  - DocumentManagerFactory (migrated)
 *  - ServiceDOMUtilityHelper (migrated)
 *  - ServiceStringHelper (migrated)
 *  - ServiceExceptionHelper → stubbed with TODO
 *  - PROCESSMODE_EDIT → stubbed with TODO (legacy global)
 *  - urlEncode → stubbed with TODO (legacy global)
 *  - jQuery $popCoreElement → stubbed with TODO
 */

import { ServiceUtilityHelper } from '@/utils/ServiceUtilityHelper'
import { ServiceCollectionsHelper } from '@/utils/ServiceCollectionsHelper'
import { DocumentManagerFactory } from '@/utils/DocumentManagerFactory'
import { ServiceDOMUtilityHelper } from '@/utils/ServiceDOMUtilityHelper'
import { ServiceStringHelper } from '@/utils/ServiceStringHelper'
import { ServiceExceptionHelper } from '@/utils/ServiceExceptionHelper'

// ── TODO stubs ────────────────────────────────────────────────────────────────

// TODO: replace with PROCESSMODE_EDIT global when app constants are ported
const PROCESSMODE_EDIT = 'edit'

// TODO: replace with urlEncode global when ported
function urlEncode(params: Record<string, unknown>): string {
  return Object.entries(params)
    .map(([k, v]) => encodeURIComponent(k) + '=' + encodeURIComponent(String(v)))
    .join('&')
}

// ── Types ─────────────────────────────────────────────────────────────────────

export interface PageHeaderModel {
  index: number
  pageTitle: string
  headerName: string
  pageLink?: string
}

export interface FieldMeta {
  fieldName: string
  labelKey?: string
  fieldKey?: string
  fieldLabel?: string
  iconArray?: Array<{ id: unknown; iconClass: string }>
  listSubPath?: string
  listValueStragety?: number
  listFirstNum?: number
}

export interface DocumentPopoverSettings {
  uuid?: string
  url: string
  label?: Record<string, string>
  i18nConfig?: { labelObject?: Record<string, string> }
  $http: { get?: (url: string) => Promise<unknown> }
  errorHandle?: (ex: unknown) => void
  docType?: unknown
  docIcon?: string
  targetPage: string
  subPath?: string
  fieldMetaList: FieldMeta[]
  referenceDate?: { fieldNameList: string[] }
  responsibleByField?: string
  $popCoreElement?: { empty: () => void; prepend: (html: string) => void }
  fnCallBack?: () => void
}

interface DocMatInfoSettings {
  editUrl: string
  iconClass: string
  labelTitle: string
  title: string
  labelMaterial: string
  materialStockKeepUnitId?: string
  materialStockKeepUnitName?: string
  textInfoList?: Array<{ subTitle: string; textInfo: string; smallTextClass?: string }>
}

// ── Strategy constants ────────────────────────────────────────────────────────

/** Strategy codes for fetching values from sub-list models. */
export const ListItemStragegy = {
  FIRST_ITEM: 1,
  FIRST_MULTI_ITEM: 2,
  ALL_ITEM: 3,
} as const

// ── Header helpers ────────────────────────────────────────────────────────────

/**
 * Creates an anchor (or div) element linking to the root document.
 */
export function createPageHeaderLinkToRootDoc(
  xmlDoc: Document,
  rootDocText: string,
  rootDocUrl?: string,
): Element {
  const alinkElement = xmlDoc.createElement('a')
  const labeIdText = xmlDoc.createTextNode(rootDocText)
  if (rootDocUrl) {
    alinkElement.setAttribute('class', 'linkToBaseDocument')
    alinkElement.setAttribute('href', rootDocUrl)
    alinkElement.append(labeIdText)
    return alinkElement
  } else {
    const divWrapperElement = xmlDoc.createElement('div')
    divWrapperElement.append(labeIdText)
    return divWrapperElement
  }
}

/**
 * Sorts page header models by index and builds a list of `<li>` elements.
 */
export function getPageHeaderArray(
  xmlDoc: Document,
  pageHeaderModelList: PageHeaderModel[],
): Element[] | undefined {
  if (pageHeaderModelList && pageHeaderModelList.length > 0) {
    pageHeaderModelList.sort((headerA, headerB) => {
      if (headerA.index < headerB.index) return -1
      if (headerA.index > headerB.index) return 1
      return 0
    })
    const resultList: Element[] = []
    for (let i = 0, len = pageHeaderModelList.length; i < len; i++) {
      const liElement = xmlDoc.createElement('li')
      const pageHeaderModel = pageHeaderModelList[i]
      const aLinkElement = createPageHeaderLinkToRootDoc(
        xmlDoc,
        pageHeaderModel.pageTitle + ':' + pageHeaderModel.headerName,
        pageHeaderModel.pageLink,
      )
      liElement.append(aLinkElement)
      resultList.push(liElement)
    }
    return resultList
  }
  return undefined
}

// ── Multi-select pop-up ───────────────────────────────────────────────────────

/**
 * Generates a Material Item multi-selector pop-up (header + body).
 */
export function genMaterialItemMultSelectPop(
  xmlDoc: Document,
  parentElement: Element,
  labelObject: Record<string, string>,
  valueObject: Record<string, unknown>,
  selectOptionCoreElement: Element,
  title: string,
  selectTitle: string,
  selectComment: string,
  nonSelectComment: string,
  propSettings?: Record<string, unknown>,
): void {
  _genPopupPortletHead(xmlDoc, parentElement, title)
  _genModalBodyMultiSelect(
    xmlDoc, parentElement, labelObject, valueObject,
    selectOptionCoreElement, selectTitle, selectComment, nonSelectComment, propSettings,
  )
}

// ── Internal icon helper ──────────────────────────────────────────────────────

function _filterIconClass(
  iconArray: Array<{ id: unknown; iconClass: string }>,
  keyValue: unknown,
): string | undefined {
  const $element = ServiceCollectionsHelper.filterArray(keyValue, 'id', iconArray)
  if ($element) return ($element as { iconClass: string }).iconClass
  return undefined
}

// ── Document popover content ──────────────────────────────────────────────────

/**
 * Entry point: fetches document data via HTTP then renders it into oSettings.$popCoreElement.
 * TODO: replace oSettings.$http with fetch/axios when jQuery is removed.
 */
export function getDocumentPopoverContentWrapper(oSettings: DocumentPopoverSettings): void {
  let url = oSettings.url
  if (oSettings.uuid) url = url + '?uuid=' + oSettings.uuid

  let funcGetI18n: ((cb: () => void) => void) | undefined
  if (oSettings.i18nConfig) {
    if (!oSettings.i18nConfig.labelObject) {
      oSettings.i18nConfig.labelObject = oSettings.label
    }
    funcGetI18n = (fnCallback: () => void) => {
      ServiceUtilityHelper.setNodeI18nPropertiesByConfig({
        i18nConfig: oSettings.i18nConfig,
        fnCallback,
      })
    }
  }

  if (!funcGetI18n) {
    funcGetI18n = (cb) => cb()
  }

  funcGetI18n(() => {
    ServiceUtilityHelper.httpRequest({
      url,
      $http: oSettings.$http,
      errorHandle: (ex: unknown) => {
        ServiceExceptionHelper.handleException({
          handleCategory: ServiceExceptionHelper.HANDLE_CATEGORY.CONSOLE,
          exception: ex,
        })
        if (oSettings.errorHandle) oSettings.errorHandle(ex)
      },
      postHandle: (oData: unknown) => {
        _parseToDocumentWrapper(oData, oSettings)
      },
    })
  })
}

function _preGenColumnMetaData(oSettings: DocumentPopoverSettings): Promise<unknown>[] {
  return ServiceUtilityHelper.batchConvertFieldIconArrayRequest(
    { $http: oSettings.$http },
    oSettings.fieldMetaList,
  ) as Promise<unknown>[]
}

function _parseToDocumentWrapper(oData: unknown, oSettings: DocumentPopoverSettings): void {
  const promiseList = _preGenColumnMetaData(oSettings)
  if (promiseList && promiseList.length > 0) {
    Promise.all(promiseList).then(() => {
      _parseToDocumentPost(oData, oSettings)
    })
  } else {
    _parseToDocumentPost(oData, oSettings)
  }
}

function _parseToDocumentPost(oData: unknown, oSettings: DocumentPopoverSettings): void {
  const label = oSettings.label
  const targetPage = oSettings.targetPage
  const $popCoreElement = oSettings.$popCoreElement
  const fnCallBack = oSettings.fnCallBack
  const subPath = oSettings.subPath
  let serviceUIModel = (oData as Record<string, unknown>).content as Record<string, unknown>
  if (subPath) {
    serviceUIModel = serviceUIModel[subPath] as Record<string, unknown>
  }
  const labelObject: Record<string, unknown> = {}
  const targetModel: Record<string, unknown> = {}

  if (!oSettings.docIcon) {
    oSettings.docIcon = DocumentManagerFactory.formatDocTypeIconClass(oSettings.docType)
  }

  const paras: Record<string, unknown> = {}
  paras.processMode = PROCESSMODE_EDIT
  paras.uuid = serviceUIModel.uuid
  // TODO: replace urlEncode with proper URL construction
  const resultURL = targetPage + '?' + urlEncode(paras)
  const serializer = new XMLSerializer()
  const xmlDoc = document.implementation.createDocument('', '', null)
  if ($popCoreElement) $popCoreElement.empty()

  const oSetting = ServiceUtilityHelper.extendObject(oSettings, {})
  ;(oSetting as Record<string, unknown>).editUrl = resultURL

  const fieldMetaList = oSettings.fieldMetaList

  if (oSettings.referenceDate) {
    ServiceCollectionsHelper.traverseList(oSettings.referenceDate.fieldNameList, (fieldName: string) => {
      let value: unknown
      if (subPath) {
        value = ServiceUtilityHelper.fetchObjValueByPath(serviceUIModel, fieldName)
      } else {
        value = ServiceUtilityHelper.fetchObjValueByPath((oData as Record<string, unknown>).content, fieldName)
      }
      if (value) targetModel.referenceDate = value
    })
  }

  if (oSettings.responsibleByField) {
    let value: unknown
    if (subPath) {
      value = ServiceUtilityHelper.fetchObjValueByPath(serviceUIModel, oSettings.responsibleByField)
    } else {
      value = ServiceUtilityHelper.fetchObjValueByPath((oData as Record<string, unknown>).content, oSettings.responsibleByField)
    }
    if (value) targetModel.responsibleBy = value
  }

  ServiceCollectionsHelper.traverseList(fieldMetaList, (fieldMeta: FieldMeta) => {
    let value: unknown
    if (fieldMeta.listSubPath) {
      const listModel = (oData as Record<string, unknown>).content as Record<string, unknown>
      if (listModel[fieldMeta.listSubPath] && (listModel[fieldMeta.listSubPath] as unknown[]).length > 0) {
        value = fetchListSubModelValue((oData as Record<string, unknown>).content, fieldMeta)
      }
    } else {
      if (subPath) {
        value = ServiceUtilityHelper.fetchObjValueByPath(serviceUIModel, fieldMeta.fieldName)
      } else {
        value = ServiceUtilityHelper.fetchObjValueByPath((oData as Record<string, unknown>).content, fieldMeta.fieldName)
      }
    }
    value = (ServiceUtilityHelper.processValueIfTooLong({ value }) as { value: unknown }).value
    targetModel[fieldMeta.fieldName] = value
    fieldMeta.fieldKey = fieldMeta.fieldKey ?? fieldMeta.fieldName

    if (fieldMeta.iconArray) {
      let keyValue: unknown
      if (fieldMeta.listSubPath) {
        const listModel = (oData as Record<string, unknown>).content as Record<string, unknown>
        if (listModel[fieldMeta.listSubPath] && (listModel[fieldMeta.listSubPath] as unknown[]).length > 0) {
          keyValue = fetchListSubModelKey((oData as Record<string, unknown>).content, fieldMeta)
        }
      } else {
        if (subPath) {
          keyValue = ServiceUtilityHelper.fetchObjValueByPath(serviceUIModel, fieldMeta.fieldKey!)
        } else {
          keyValue = ServiceUtilityHelper.fetchObjValueByPath((oData as Record<string, unknown>).content, fieldMeta.fieldKey!)
        }
      }
      const iconClass = _filterIconClass(fieldMeta.iconArray, keyValue)
      if (iconClass) {
        targetModel[fieldMeta.fieldKey!] = {
          value: targetModel[fieldMeta.fieldName],
          iconClass,
        }
      }
    }

    fieldMeta.labelKey = fieldMeta.labelKey ?? fieldMeta.fieldName
    if (!fieldMeta.fieldLabel) {
      if (label) {
        fieldMeta.fieldLabel = ServiceUtilityHelper.fetchObjValueByPath(label, fieldMeta.labelKey) as string
      } else {
        fieldMeta.fieldLabel = fieldMeta.fieldName
      }
    }
    labelObject[fieldMeta.labelKey!] = fieldMeta.fieldLabel

    if (!targetModel[fieldMeta.labelKey!] && targetModel[fieldMeta.fieldKey!]) {
      targetModel[fieldMeta.labelKey!] = targetModel[fieldMeta.fieldKey!]
    }
    if (!targetModel[fieldMeta.labelKey!] && targetModel[fieldMeta.fieldName]) {
      targetModel[fieldMeta.labelKey!] = targetModel[fieldMeta.fieldName]
    }

    _assignKeyValue(targetModel, fieldMeta.labelKey!, 'id', 'parentDocId')
    _assignKeyValue(targetModel, fieldMeta.labelKey!, 'name', 'name')
    _assignKeyValue(targetModel, fieldMeta.labelKey!, 'referenceDate')
    _assignKeyValue(labelObject, fieldMeta.labelKey!, 'id', 'parentDocId')
  })

  const topElement = genSimpleDocPopCore(xmlDoc, labelObject, targetModel, oSetting as Record<string, unknown>)
  const htmlContent = serializer.serializeToString(topElement)
  if ($popCoreElement) $popCoreElement.prepend(htmlContent)
  if (fnCallBack) fnCallBack()
}

// ── List sub-model value helpers ──────────────────────────────────────────────

/**
 * Returns the display value from a list sub-path field on the model.
 */
export function fetchListSubModelValue(basicModel: unknown, fieldMeta: FieldMeta): unknown {
  return fetchListSubModelValueCore(basicModel, fieldMeta, 'fieldName')
}

/**
 * Returns the key value from a list sub-path field on the model.
 */
export function fetchListSubModelKey(basicModel: unknown, fieldMeta: FieldMeta): unknown {
  return fetchListSubModelValueCore(basicModel, fieldMeta, 'fieldKey')
}

/**
 * Core implementation for fetching a value from a list sub-path.
 */
export function fetchListSubModelValueCore(
  basicModel: unknown,
  fieldMeta: FieldMeta,
  fieldPrefix: 'fieldName' | 'fieldKey',
): unknown {
  let value: unknown
  const listModel = (basicModel as Record<string, unknown>)[fieldMeta.listSubPath!] as unknown[]
  if (listModel && listModel.length > 0) {
    if (fieldMeta.listValueStragety === ListItemStragegy.FIRST_ITEM) {
      value = ServiceUtilityHelper.fetchObjValueByPath(listModel[0], fieldMeta[fieldPrefix]!)
    }
    if (fieldMeta.listValueStragety === ListItemStragegy.FIRST_MULTI_ITEM) {
      const len = listModel.length < (fieldMeta.listFirstNum ?? 0) ? listModel.length : (fieldMeta.listFirstNum ?? 0)
      for (let i = 0; i < len; i++) {
        const tmpValue = ServiceUtilityHelper.fetchObjValueByPath(listModel[i], fieldMeta[fieldPrefix]!) as string
        value = value ? value + ' ' + tmpValue : tmpValue
      }
    }
    if (fieldMeta.listValueStragety === ListItemStragegy.ALL_ITEM) {
      for (let j = 0; j < listModel.length; j++) {
        const tmpValue2 = ServiceUtilityHelper.fetchObjValueByPath(listModel[j], fieldMeta[fieldPrefix]!) as string
        value = value ? value + ' ' + tmpValue2 : tmpValue2
      }
    }
  }
  return value
}

// ── Key-value assignment helpers ──────────────────────────────────────────────

function _assignKeyValue(
  targetModel: Record<string, unknown>,
  fieldKey: string,
  targetKey: string,
  key2?: string,
  key3?: string,
): void {
  const hitFlag = _assignKeyValueCore(targetModel, fieldKey, targetKey, targetKey)
  if (hitFlag || !key2) return
  const hitFlag2 = _assignKeyValueCore(targetModel, fieldKey, key2, targetKey)
  if (hitFlag2 || !key3) return
  _assignKeyValueCore(targetModel, fieldKey, key3, targetKey)
}

function _assignKeyValueCore(
  targetModel: Record<string, unknown>,
  fieldKey: string,
  key: string,
  targetKey: string,
): boolean {
  if (ServiceUtilityHelper.checkPathContainsKey(fieldKey, key) === true) {
    if (!targetModel[targetKey]) {
      targetModel[targetKey] = targetModel[fieldKey]
      return true
    }
  }
  return false
}

// ── Simple doc pop ────────────────────────────────────────────────────────────

/**
 * Generates the core `<p>` element for a simple document pop-over.
 */
export function genSimpleDocPopCore(
  xmlDoc: Document,
  labelObject: Record<string, unknown>,
  infoObject: Record<string, unknown>,
  oSetting: Record<string, unknown>,
): Element {
  const pWrapperElement = xmlDoc.createElement('p')

  const labelIdElement = xmlDoc.createElement('label')
  labelIdElement.setAttribute('class', 'popItem-label')
  if (oSetting?.docIcon) {
    const docIconElement = xmlDoc.createElement('i')
    docIconElement.setAttribute('class', oSetting.docIcon as string)
    labelIdElement.append(docIconElement)
    labelIdElement.append(xmlDoc.createTextNode(' '))
  }
  labelIdElement.append(xmlDoc.createTextNode(labelObject.id as string))
  pWrapperElement.appendChild(labelIdElement)

  if (infoObject.referenceDate) {
    let tempReferenceDate = infoObject.referenceDate as string
    if (tempReferenceDate.length > 10) tempReferenceDate = tempReferenceDate.slice(0, 10)
    const dateLabel = ServiceDOMUtilityHelper.createDefElement({
      element: 'label',
      class: 'popItem-label pull-right',
      iconClass: 'md md-restore content-orange',
      textContent: tempReferenceDate,
    })
    pWrapperElement.appendChild(dateLabel)
  }
  pWrapperElement.appendChild(xmlDoc.createElement('br'))

  const ahrefWrapperElement = xmlDoc.createElement('a')
  ahrefWrapperElement.setAttribute('class', '')
  ahrefWrapperElement.setAttribute('target', '_blank')
  ahrefWrapperElement.setAttribute('href', oSetting.editUrl as string)

  let subjectText: Text
  if (infoObject.id && infoObject.name) {
    const fullTitle = (ServiceUtilityHelper.processValueIfTooLong({
      value: (infoObject.id as string) + '-' + (infoObject.name as string),
    }) as { value: string }).value
    subjectText = xmlDoc.createTextNode(fullTitle)
  } else if (infoObject.id) {
    subjectText = xmlDoc.createTextNode(infoObject.id as string)
  } else {
    subjectText = xmlDoc.createTextNode((infoObject.name as string) ?? '')
  }
  ahrefWrapperElement.append(subjectText)
  pWrapperElement.appendChild(ahrefWrapperElement)
  pWrapperElement.appendChild(xmlDoc.createElement('br'))

  if (infoObject.responsibleBy) {
    ServiceDOMUtilityHelper.createDefElement({
      parentElement: pWrapperElement,
      element: 'label',
      class: 'popItem-label m-t-5',
      iconClass: 'md md-perm-contact-cal content-lightBlue',
      textContent: infoObject.responsibleBy as string,
    })
    pWrapperElement.appendChild(xmlDoc.createElement('br'))
  }

  pWrapperElement.appendChild(xmlDoc.createElement('hr'))

  const keys = Object.keys(labelObject)
  for (let i = 0; i < keys.length; i++) {
    if (keys[i] === 'id' || keys[i] === 'name') continue
    if (ServiceUtilityHelper.checkPathContainsKey(keys[i], 'id') === true) continue
    createLabelValuePair(xmlDoc, pWrapperElement, labelObject[keys[i]] as string, infoObject[keys[i]])
  }
  return pWrapperElement
}

/**
 * Appends a label+value pair (with optional icon) to parentElement.
 */
export function createLabelValuePair(
  xmlDoc: Document,
  parentElement: Element,
  label: string,
  object: unknown,
): void {
  if (!label) return
  let value: string
  let objIcon: string | undefined
  if (object && typeof object === 'object') {
    objIcon = (object as { iconClass?: string }).iconClass
    value = (object as { value?: string }).value ?? ''
  } else {
    value = object ? String(object) : ''
  }

  const pWrapper = xmlDoc.createElement('p')
  parentElement.append(pWrapper)
  const labelIdElement = xmlDoc.createElement('label')
  labelIdElement.setAttribute('class', 'popItem-label')
  labelIdElement.append(xmlDoc.createTextNode(label))
  pWrapper.appendChild(labelIdElement)
  pWrapper.appendChild(xmlDoc.createElement('br'))

  if (label) {
    const valueElement = xmlDoc.createElement('span')
    valueElement.setAttribute('class', 'value-content')
    if (objIcon) {
      ServiceDOMUtilityHelper.createDefElement({ class: objIcon, element: 'i', parentElement: valueElement })
      ServiceDOMUtilityHelper.createSpaceNode(valueElement)
    }
    ServiceDOMUtilityHelper.createTextNode(valueElement, value)
    pWrapper.appendChild(valueElement)
    pWrapper.appendChild(xmlDoc.createElement('br'))
    pWrapper.appendChild(xmlDoc.createElement('hr'))
  }
}

// ── Doc mat info union ────────────────────────────────────────────────────────

/**
 * Generates a list-group-item anchor with media body for a document material.
 */
export function genDocMatInfoUnion(xmlDoc: Document, oSetting: DocMatInfoSettings): Element {
  const ahrefWrapperElement = xmlDoc.createElement('a')
  ahrefWrapperElement.setAttribute('class', 'list-group-item bg_belize')
  ahrefWrapperElement.setAttribute('target', '_blank')
  ahrefWrapperElement.setAttribute('href', oSetting.editUrl)

  const divMedia1 = xmlDoc.createElement('div')
  divMedia1.setAttribute('class', 'media')
  ahrefWrapperElement.appendChild(divMedia1)

  const icon1Element = xmlDoc.createElement('div')
  icon1Element.setAttribute('class', 'pull-left p-r-10')
  const em1Element = xmlDoc.createElement('em')
  em1Element.setAttribute('class', oSetting.iconClass)
  icon1Element.appendChild(em1Element)
  divMedia1.appendChild(icon1Element)

  const orderTitle = oSetting.labelTitle + ': ' + oSetting.title
  let orderIntoInfo = oSetting.labelMaterial + ': '
  if (oSetting.materialStockKeepUnitId) {
    orderIntoInfo += oSetting.materialStockKeepUnitId
    if (oSetting.materialStockKeepUnitName) orderIntoInfo += '--' + oSetting.materialStockKeepUnitName
  } else if (oSetting.materialStockKeepUnitName) {
    orderIntoInfo += oSetting.materialStockKeepUnitName
  }
  _genMediaBodyBlock(xmlDoc, divMedia1, orderTitle, orderIntoInfo)

  if (oSetting.textInfoList && oSetting.textInfoList.length > 0) {
    for (let i = 0; i < oSetting.textInfoList.length; i++) {
      const _textInfo = oSetting.textInfoList[i]
      _genMediaBodyBlock(xmlDoc, divMedia1, _textInfo.subTitle, _textInfo.textInfo, _textInfo.smallTextClass)
    }
  }
  return ahrefWrapperElement
}

// ── Timeline helpers ──────────────────────────────────────────────────────────

/**
 * Generates a card-box widget header for the doc-mat timeline.
 */
export function genDocMatTimelineHeaderUnion(
  xmlDoc: Document,
  oHeaderLabelObj: {
    headerTitle: string
    materialSKUId: string
    materialSKUName: string
    headerSmallComment?: string
  },
  iconClass: string,
): Element {
  const cardboxWrapperElement = xmlDoc.createElement('div')
  cardboxWrapperElement.setAttribute('class', 'card-box widget-icon')
  const divWrapperElement = xmlDoc.createElement('div')
  cardboxWrapperElement.appendChild(divWrapperElement)

  const iconElement = xmlDoc.createElement('i')
  iconElement.setAttribute('class', iconClass)
  divWrapperElement.appendChild(iconElement)

  const widWrapperElement = xmlDoc.createElement('div')
  widWrapperElement.setAttribute('class', 'wid-icon-info')
  divWrapperElement.appendChild(widWrapperElement)

  const headerTitleElement = xmlDoc.createElement('p')
  headerTitleElement.setAttribute('class', 'text-muted m-b-5 font-13 text-uppercase')
  headerTitleElement.appendChild(xmlDoc.createTextNode(oHeaderLabelObj.headerTitle))
  widWrapperElement.appendChild(headerTitleElement)

  const materialIdElement = xmlDoc.createElement('div')
  materialIdElement.setAttribute('class', 'text-muted m-b-5 font-13 text-uppercase')
  materialIdElement.appendChild(xmlDoc.createTextNode('物料编码：'))
  const smallTextIdWrapper = xmlDoc.createElement('div')
  smallTextIdWrapper.setAttribute('class', 'text-link')
  smallTextIdWrapper.appendChild(xmlDoc.createTextNode(oHeaderLabelObj.materialSKUId))
  materialIdElement.appendChild(smallTextIdWrapper)
  widWrapperElement.appendChild(materialIdElement)

  const materialNameElement = xmlDoc.createElement('div')
  materialNameElement.setAttribute('class', 'text-muted m-b-5 font-13 text-uppercase')
  materialNameElement.appendChild(xmlDoc.createTextNode('物料名称：'))
  const smallTextNameWrapper = xmlDoc.createElement('div')
  smallTextNameWrapper.setAttribute('class', 'text-link')
  smallTextNameWrapper.appendChild(xmlDoc.createTextNode(oHeaderLabelObj.materialSKUName))
  materialNameElement.appendChild(smallTextNameWrapper)
  widWrapperElement.appendChild(materialNameElement)

  const h4Element = xmlDoc.createElement('h4')
  h4Element.setAttribute('class', 'm-t-0 m-b-5 counter')
  widWrapperElement.appendChild(h4Element)

  if (oHeaderLabelObj.headerSmallComment) {
    const smallTextWrapperElement = xmlDoc.createElement('small')
    smallTextWrapperElement.setAttribute('class', 'text-dark')
    smallTextWrapperElement.appendChild(xmlDoc.createTextNode(oHeaderLabelObj.headerSmallComment))
    widWrapperElement.appendChild(smallTextWrapperElement)
  }

  return cardboxWrapperElement
}

/**
 * Generates a timeline item element for a document material.
 */
export function genDocMatTimelineInfoUnion(xmlDoc: Document, oSetting: DocMatInfoSettings): Element {
  const timeItemWrapperElement = xmlDoc.createElement('div')
  timeItemWrapperElement.setAttribute('class', 'time-item')
  const timeItemInfoElement = xmlDoc.createElement('div')
  timeItemInfoElement.setAttribute('class', 'item-info')
  timeItemWrapperElement.appendChild(timeItemInfoElement)

  const orderTitle = oSetting.labelTitle + ': ' + oSetting.title
  const ahrefWrapperElement = xmlDoc.createElement('a')
  ahrefWrapperElement.setAttribute('target', '_blank')
  ahrefWrapperElement.setAttribute('href', oSetting.editUrl)
  timeItemInfoElement.appendChild(ahrefWrapperElement)

  const smallTextWrapper = xmlDoc.createElement('small')
  smallTextWrapper.setAttribute('class', 'text-muted')
  smallTextWrapper.append(xmlDoc.createTextNode(orderTitle))
  ahrefWrapperElement.append(smallTextWrapper)

  if (oSetting.textInfoList && oSetting.textInfoList.length > 0) {
    const pInfoElement = xmlDoc.createElement('p')
    for (let i = 0; i < oSetting.textInfoList.length; i++) {
      const _textInfo = oSetting.textInfoList[i]
      const subSmallTextWrapper = xmlDoc.createElement('small')
      subSmallTextWrapper.setAttribute('class', 'text-inverse')
      subSmallTextWrapper.appendChild(xmlDoc.createTextNode(_textInfo.textInfo))
      pInfoElement.appendChild(subSmallTextWrapper)
      pInfoElement.appendChild(xmlDoc.createElement('br'))
    }
    timeItemInfoElement.appendChild(pInfoElement)
  }
  return timeItemWrapperElement
}

// ── Media body ────────────────────────────────────────────────────────────────

function _genMediaBodyBlock(
  xmlDoc: Document,
  parentElement: Element,
  h5Title: string,
  textInfo: string,
  smallClass?: string,
): void {
  const pWrapperElement = xmlDoc.createElement('p')
  pWrapperElement.setAttribute('class', 'm-0')
  const mediaBodyElement = xmlDoc.createElement('div')
  mediaBodyElement.setAttribute('class', 'media-body')

  if (h5Title) {
    const requestAmountElement = xmlDoc.createElement('h5')
    requestAmountElement.setAttribute('class', 'media-heading')
    requestAmountElement.appendChild(xmlDoc.createTextNode(h5Title))
    mediaBodyElement.appendChild(requestAmountElement)
  }

  const pInfoElement = xmlDoc.createElement('p')
  pInfoElement.setAttribute('class', 'm-0')
  const smallMatElement = xmlDoc.createElement('small')
  if (smallClass) smallMatElement.setAttribute('class', smallClass)
  smallMatElement.appendChild(xmlDoc.createTextNode(textInfo))
  pInfoElement.appendChild(smallMatElement)
  mediaBodyElement.appendChild(pInfoElement)
  parentElement.appendChild(mediaBodyElement)
  parentElement.appendChild(pWrapperElement)
}

// ── Portlet head ──────────────────────────────────────────────────────────────

function _genPopupPortletHead(xmlDoc: Document, parentElement: Element | null, title: string): Element {
  const divPortletHead = xmlDoc.createElement('div')
  divPortletHead.setAttribute('class', 'portlet-heading bg-lightgrey')
  const titleElement = xmlDoc.createElement('h3')
  titleElement.setAttribute('class', 'portlet-title')
  titleElement.append(xmlDoc.createTextNode(title))
  divPortletHead.appendChild(titleElement)
  if (parentElement) parentElement.appendChild(divPortletHead)

  const divPortletWidgets = xmlDoc.createElement('div')
  divPortletWidgets.setAttribute('class', 'portlet-widgets')
  const removeButton = xmlDoc.createElement('button')
  removeButton.setAttribute('type', 'button')
  removeButton.setAttribute('data-toggle', 'remove')
  removeButton.setAttribute('data-dismis', 'modal')
  removeButton.setAttribute('aria-hidden', 'true')
  const removeIcon = xmlDoc.createElement('i')
  removeIcon.setAttribute('class', 'icon-close-round')
  removeButton.appendChild(removeIcon)
  divPortletWidgets.appendChild(removeButton)
  divPortletHead.appendChild(divPortletWidgets)

  const divClear = xmlDoc.createElement('div')
  divClear.setAttribute('class', 'clearfix')
  divClear.append(xmlDoc.createTextNode(''))
  divPortletHead.appendChild(divClear)
  return divPortletHead
}

// ── Modal body helpers ────────────────────────────────────────────────────────

function _genModalBodyMultiSelect(
  xmlDoc: Document,
  parentElement: Element,
  labelObject: Record<string, string>,
  valueObject: Record<string, unknown>,
  selectOptionCoreElement: Element,
  selectTitle: string,
  selectComment: string,
  nonSelectComment: string,
  propSettings?: Record<string, unknown>,
): Element {
  // TODO: replace jQuery $.extend with ServiceUtilityHelper.extendObject when ported
  const _propSettings = Object.assign({}, propSettings, { mdValue: 6 })
  const divModalBody = _genModalBody(xmlDoc, parentElement, labelObject, valueObject, _propSettings)
  if (!divModalBody) return xmlDoc.createElement('div')

  divModalBody.appendChild(xmlDoc.createElement('hr'))

  const selectTitleLabel = xmlDoc.createElement('label')
  selectTitleLabel.setAttribute('class', 'portlet-title')
  selectTitleLabel.appendChild(xmlDoc.createTextNode(selectTitle))
  divModalBody.appendChild(selectTitleLabel)

  const divRowSelect = xmlDoc.createElement('div')
  divRowSelect.setAttribute('class', 'row')
  const divNonSelectWrapper = xmlDoc.createElement('div')
  divNonSelectWrapper.setAttribute('class', 'col-md-6')
  divRowSelect.appendChild(divNonSelectWrapper)
  divModalBody.appendChild(divRowSelect)

  const divNonSelectLabel = xmlDoc.createElement('label')
  divNonSelectLabel.setAttribute('class', 'select-label')
  divNonSelectLabel.appendChild(xmlDoc.createTextNode(nonSelectComment))
  divNonSelectWrapper.appendChild(divNonSelectLabel)

  const divSelectWrapper = xmlDoc.createElement('div')
  divSelectWrapper.setAttribute('class', 'col-md-6')
  const divSelectLabel = xmlDoc.createElement('label')
  divSelectLabel.setAttribute('class', 'select-label')
  divSelectLabel.appendChild(xmlDoc.createTextNode(selectComment))
  divSelectWrapper.appendChild(divSelectLabel)
  divRowSelect.appendChild(divSelectWrapper)

  const divMultiSelectCore = xmlDoc.createElement('div')
  divMultiSelectCore.setAttribute('id', 'x_multiSelectWrapper')
  divMultiSelectCore.appendChild(selectOptionCoreElement)
  divModalBody.appendChild(divMultiSelectCore)
  return divModalBody
}

function _genSimpleDivRow(xmlDoc: Document): Element {
  const divRow = xmlDoc.createElement('div')
  divRow.setAttribute('class', 'row')
  return divRow
}

function _genModalBody(
  xmlDoc: Document,
  parentElement: Element,
  labelObject: Record<string, string>,
  valueObject: Record<string, unknown>,
  propSettings: { mdValue: number; globalEditFlag?: boolean },
): Element | undefined {
  if (!labelObject || !valueObject) return undefined
  const divModalBody = xmlDoc.createElement('div')
  divModalBody.setAttribute('class', 'modal-body')
  parentElement.appendChild(divModalBody)

  const keys = Object.keys(labelObject)
  const _length = keys.length
  let divRow = _genSimpleDivRow(xmlDoc)
  divModalBody.appendChild(divRow)
  let _rowMdSum = 0

  for (let i = 0; i < _length; i++) {
    _rowMdSum += propSettings.mdValue
    if (_rowMdSum >= 12) {
      _rowMdSum = 0
      divRow = _genSimpleDivRow(xmlDoc)
      divModalBody.appendChild(divRow)
    }
    const divMd = xmlDoc.createElement('div')
    divMd.setAttribute('class', 'col-md-' + propSettings.mdValue)
    divRow.appendChild(divMd)

    const divForm = xmlDoc.createElement('div')
    divForm.setAttribute('class', 'form-group')
    divMd.appendChild(divForm)

    const divLabel = xmlDoc.createElement('label')
    divLabel.setAttribute('class', 'col-md-3 control-label')
    divLabel.append(xmlDoc.createTextNode(labelObject[keys[i]]))
    divForm.appendChild(divLabel)

    const divValueWrapper = xmlDoc.createElement('div')
    divValueWrapper.setAttribute('class', 'col-md-6')
    const inputValue = xmlDoc.createElement('input')
    inputValue.setAttribute('type', 'text')
    inputValue.setAttribute('class', 'form-control')
    if (!propSettings.globalEditFlag) inputValue.setAttribute('disabled', 'true')
    inputValue.setAttribute('value', String(valueObject[keys[i]] ?? ''))
    divValueWrapper.appendChild(inputValue)
    divForm.appendChild(divValueWrapper)
  }
  return divModalBody
}

// ── Doc flow label/property fields ───────────────────────────────────────────

/**
 * Returns label fields for the Service Document Extend UI model.
 */
export function genDocFlowLabelFields(): string[] {
  return [
    'id', 'name', 'documentType', 'status', 'priorityCode', 'refMaterialSKUId',
    'processIndex', 'refMaterialSKUName', 'referenceDate', 'refMaterialSKUId',
    'refMaterialSKUName', 'serialId',
  ]
}

/**
 * Returns value property fields for the Service Document Extend UI model.
 */
export function genDocFlowPropetyFields(): string[] {
  return [
    'id', 'uuid', 'parentNodeUUID', 'rootNodeUUID', 'status', 'name', 'statusValue',
    'priorityCode', 'priorityCodeValue', 'refMaterialSKUId', 'processIndex',
    'refMaterialSKUUUID', 'refMaterialSKUName', 'referenceDate', 'documentTypeValue',
    'documentType', 'refMaterialSKUId', 'refMaterialSKUName', 'serialId',
  ]
}

// ── Doc flow widget ───────────────────────────────────────────────────────────

/**
 * @deprecated Generates a widget-simple card-box element for a doc flow item.
 */
export function genDocFlowWidget(
  labelObject: Record<string, unknown>,
  infoObject: Record<string, unknown>,
  widgetActiveFlag?: boolean,
): Element {
  const cardboxClass = widgetActiveFlag ? 'widget-simple card-box active' : 'widget-simple card-box'
  const cardboxElement = ServiceDOMUtilityHelper.createDefElement({ class: cardboxClass, element: 'div' })
  genDocFlowWidgetHeader(cardboxElement, labelObject, infoObject, widgetActiveFlag)
  ServiceDOMUtilityHelper.createDefElement({
    class: 'lean-hr-seperate border-linkblue',
    element: 'div',
    parentElement: cardboxElement,
  })
  genDocFlowWidgetContent(cardboxElement, labelObject, infoObject)
  return cardboxElement
}

/**
 * Generates the header section of a doc flow widget card.
 */
export function genDocFlowWidgetHeader(
  parentElement: Element,
  labelObject: Record<string, unknown>,
  infoObject: Record<string, unknown>,
  widgetActiveFlag?: boolean,
): Element {
  const clearElement = ServiceDOMUtilityHelper.createDefElement({ class: 'clearfix', element: 'div', parentElement })
  const pullLeftElement = ServiceDOMUtilityHelper.createDefElement({ class: 'pull-left', element: 'div', parentElement: clearElement })
  const processNumClass = widgetActiveFlag ? 'popItem-label content-darkblue' : 'popItem-label'
  const processNumWrapper = ServiceDOMUtilityHelper.createDefElement({ class: processNumClass, element: 'h4', parentElement: pullLeftElement })
  const popItemClass = widgetActiveFlag ? 'fa fa-bookmark content-lightblue' : 'fa fa-bookmark-o content-darkblue'
  ServiceDOMUtilityHelper.createDefElement({ class: popItemClass, element: 'i', parentElement: processNumWrapper })
  ServiceDOMUtilityHelper.createSpaceNode(processNumWrapper)
  if (infoObject?.processIndex) {
    const processIndex = (infoObject.processIndex as { value?: unknown }).value ?? infoObject.processIndex
    ServiceDOMUtilityHelper.createTextNode(processNumWrapper, String(processIndex))
  }

  const pullLeftElement2 = ServiceDOMUtilityHelper.createDefElement({ class: 'pull-left m-l-15', element: 'div', parentElement: clearElement })
  if (infoObject.docType || infoObject.documentType) {
    const docType = infoObject.docType ?? infoObject.documentType
    genDocFlowPropertyUnion(pullLeftElement2, labelObject.documentType as string, docType, true)
  }
  if (infoObject.id) {
    genDocFlowPropertyUnion(pullLeftElement2, labelObject.id as string, infoObject.id, true)
  }

  const pullRightElement = ServiceDOMUtilityHelper.createDefElement({ class: 'pull-right m-r-10', element: 'div', parentElement: clearElement })
  if (infoObject.updatedByName) {
    genDocFlowPropertyUnion(pullRightElement, labelObject.documentType as string, { value: infoObject.updatedByName, iconClass: 'md md-perm-contact-cal content-darkblue' }, true, undefined, 'cs-admin-union')
  }
  if (infoObject.updatedDate) {
    genDocFlowPropertyUnion(pullRightElement, labelObject.documentType as string, { value: infoObject.updatedDate, iconClass: 'md md-history content-orange' }, true, undefined, 'cs-admin-union')
  }
  return clearElement
}

/**
 * Generates a target-URL popover wrapper span with an anchor.
 */
export function genTargetUrlUnionPopoverWrapper(
  parentElement: Element,
  text: string,
  targetUrl: string,
): void {
  const divWrapper = ServiceDOMUtilityHelper.createDefElement({ class: 'popover-info', element: 'span', parentElement })
  ServiceDOMUtilityHelper.createDefElement({ class: 'md md-chat', element: 'i', parentElement: divWrapper })
  ServiceDOMUtilityHelper.createSpaceNode(divWrapper)
  genSimTargetUrlUnion(divWrapper, text, targetUrl)
}

/**
 * Generates a simple anchor element linking to targetUrl.
 */
export function genSimTargetUrlUnion(parentElement: Element, text: string, targetUrl: string): Element {
  const aWrapper = ServiceDOMUtilityHelper.createDefElement({ class: '', element: 'a', target: '_blank', href: targetUrl, parentElement })
  ServiceDOMUtilityHelper.createTextNode(aWrapper, text)
  return aWrapper
}

/**
 * Generates the content section of a doc flow widget card.
 */
export function genDocFlowWidgetContent(
  parentElement: Element,
  labelObject: Record<string, unknown>,
  infoObject: Record<string, unknown>,
): Element {
  const clearElement = ServiceDOMUtilityHelper.createDefElement({ class: 'clearfix', element: 'div', parentElement })
  const pullLeftElement = ServiceDOMUtilityHelper.createDefElement({ class: 'pull-left m-t-20', element: 'div', parentElement: clearElement })
  const pullRightElement = ServiceDOMUtilityHelper.createDefElement({ class: 'pull-right m-t-20', element: 'div', parentElement: clearElement })

  const keys = Object.keys(labelObject)
  for (let i = 0; i < keys.length; i++) {
    let parentWrapperElement: Element
    let valueClass: string | undefined
    if (['id', 'name', 'documentType', 'priorityCode', 'status'].includes(keys[i])) {
      parentWrapperElement = pullLeftElement
      if (keys[i] === 'id' || keys[i] === 'documentType') valueClass = 'value-content content-darkblue'
    } else {
      parentWrapperElement = pullRightElement
    }
    genDocFlowPropertyUnion(parentWrapperElement, labelObject[keys[i]] as string, infoObject[keys[i]], false, valueClass)
  }
  return clearElement
}

/**
 * Appends a property `<p>` element (label + value with optional icon/link) to parentElement.
 */
export function genDocFlowPropertyUnion(
  parentElement: Element,
  label: string,
  valueObject: unknown,
  skipLabelFlag?: boolean,
  valueClass?: string,
  pClass?: string,
): Element | undefined {
  if (!label && !skipLabelFlag) return undefined
  if (!valueObject) return undefined

  const pWrapperElement = ServiceDOMUtilityHelper.createDefElement({
    element: 'p',
    class: pClass,
    parentElement,
  })

  if (!skipLabelFlag) {
    const labelWrapElement = ServiceDOMUtilityHelper.createDefElement({ class: 'popItem-label', element: 'label', parentElement: pWrapperElement })
    const spanLabelElement = ServiceDOMUtilityHelper.createDefElement({ class: 'help', element: 'span', parentElement: labelWrapElement })
    const processedLabel = ServiceStringHelper.handleContentByLength(label)
    ServiceDOMUtilityHelper.createTextNode(spanLabelElement, processedLabel)
    ServiceDOMUtilityHelper.createDefElement({ element: 'br', parentElement: pWrapperElement })
  }

  let targetUrl: string | undefined
  let iconClass: string | undefined
  let value: string = String(valueObject)
  if (typeof valueObject === 'object') {
    value = String((valueObject as Record<string, unknown>).value ?? '')
    targetUrl = (valueObject as Record<string, unknown>).targetUrl as string | undefined
    iconClass = (valueObject as Record<string, unknown>).iconClass as string | undefined
  }
  if (!value) return undefined

  if (iconClass) {
    ServiceDOMUtilityHelper.createDefElement({ class: iconClass, element: 'i', parentElement: pWrapperElement })
    ServiceDOMUtilityHelper.createSpaceNode(pWrapperElement)
  }

  if (value.length > 15) value = value.slice(0, 15) + '...'

  if (targetUrl) {
    genTargetUrlUnionPopoverWrapper(pWrapperElement, value, targetUrl)
  } else {
    const targetClass = valueClass ?? 'value-content content-darkblue'
    const spanValueElement = ServiceDOMUtilityHelper.createDefElement({ class: targetClass, element: 'span', parentElement: pWrapperElement })
    if (value.length > 10) value = value.slice(0, 10) + '...'
    ServiceDOMUtilityHelper.createTextNode(spanValueElement, value)
  }
  return pWrapperElement
}

// ── Namespace object (drop-in compatibility) ──────────────────────────────────

export const DocumentOrderMatPopInfo = {
  ListItemStragegy,
  createPageHeaderLinkToRootDoc,
  getPageHeaderArray,
  genMaterialItemMultSelectPop,
  getDocumentPopoverContentWrapper,
  fetchListSubModelValue,
  fetchListSubModelKey,
  fetchListSubModelValueCore,
  genSimpleDocPopCore,
  createLabelValuePair,
  genDocMatInfoUnion,
  genDocMatTimelineHeaderUnion,
  genDocMatTimelineInfoUnion,
  genDocFlowLabelFields,
  genDocFlowPropetyFields,
  genDocFlowWidget,
  genDocFlowWidgetHeader,
  genDocFlowWidgetContent,
  genDocFlowPropertyUnion,
  genTargetUrlUnionPopoverWrapper,
  genSimTargetUrlUnion,
} as const
