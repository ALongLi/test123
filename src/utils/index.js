export {
  uniqueArr,
  formatArrToObj,
  randomNum,
  getSSOKey,
  getAuthDomainKey,
  getThousandNum,
  getEnumMap,
  getNewEnumMap,
  getEnumList,
  riskPublishTypeKey,
  filterMenuRoutes,
  checkQualifiedCp,
  deepClone,
  generateUUID,
  generateNoPrefix,
  getFatEnv,
  convertOfflineKeyToMap,
  isGoogleTrans,
} from './common'
export { getEnv, getEnvMap } from './env'
export { getPublicAssetUrl } from './asset'

export const platformEnum = {
  SC: 'sc',
  JD: 'jd',
  NSE: 'nse',
  TENANT: 'tenant',
}
export const urlTypeEnum = {
  OLD: 'old',
  NSE: 'nse',
}
export const platform = getPlatform()
export const isTeant = platform == platformEnum.TENANT

function getPlatform() {
  const hostname = location.host
  if (hostname.indexOf('sc') > -1 || hostname.indexOf('sccfc') > -1) {
    //尚诚测试：http://test.sccfc.info/，
    //尚诚生产：http://dms-mgt.sccfc.cc
    //尚诚测试C侧：http://sc.fat1305.qa.nt.ctripcorp.com/
    return platformEnum.SC
  }
  if (
    hostname.indexOf('jd') > -1 ||
    hostname.indexOf('rsk.front.fws') > -1 ||
    hostname.indexOf('cfjd') > -1
  ) {
    //围栏测试：http://rsk.front.fws.qa.nt.ctripcorp.com，
    //围栏生产：http://nse.risk.cfjd.com
    //围栏测试C侧：http://jd.fat78.qa.nt.ctripcorp.com/
    return platformEnum.JD
  }
  if (hostname.indexOf('tenant') > -1) {
    //租户测试：http://rsk.front.fws.qa.nt.ctripcorp.com，
    //租户生产：http://nse.risk.cfjd.com
    return platformEnum.TENANT
  }
  if (hostname.indexOf('nse') > -1) {
    //nse测试：http://nse.fat1305.qa.nt.ctripcorp.com/
    //nse生产：http://nse.risk.ctripcorp.com/
    return platformEnum.NSE
  }
  return platformEnum.TENANT
}
export function excelDownload(data, filename) {
  const blob = new Blob([data], { type: 'application/octet-stream' })
  if (typeof window.navigator.msSaveBlob !== 'undefined') {
    // hack old IE
    window.navigator.msSaveBlob(blob, filename)
  } else {
    const eleLink = document.createElement('a')
    const blobURL = window.URL.createObjectURL(blob)
    eleLink.style.display = 'none'
    eleLink.href = blobURL
    eleLink.setAttribute('download', filename)

    // hack HTML5 download attribute
    if (typeof eleLink.download === 'undefined') {
      eleLink.setAttribute('target', '_blank')
    }
    document.body.appendChild(eleLink)
    eleLink.click()
    document.body.removeChild(eleLink)
    window.URL.revokeObjectURL(blobURL)
  }
}
/**
 *
 * @param {*} func 需要防抖的函数
 * @param {*} delayTime 延时时长，单位ms
 * @returns
 */
export function debounce(func, delayTime) {
  //用闭包路缓存延时器id
  let timer
  return function (...args) {
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => {
      func.apply(this, args)
    }, delayTime)
  }
}

export function isFullScreen() {
  return document.fullscreenElement !== null
}

/**
 * 获取用户信息。
 * @deprecated 请使用 {@link fetchUser} 替代。
 * @returns {Object} 用户信息对象。
 */
export function getUser() {
  // 旧实现
}

/**
 * 获取用户信息。
 * @returns {Object} 用户信息对象。
 */
function fetchUser() {
  // 新实现
}
