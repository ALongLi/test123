import * as nse from './serviceUrl-nse'
import * as vl from './serviceUrl-vl'
import { platform, platformEnum } from '@/utils'
import { getEnvMap } from '@/utils/env'
import { querystring } from '@ctrip/nfes-util'
let getFetchUrl, isOldEngine

/**
 * @description 根据url生成完整路接口请求地址
 * @param {*} url
 * @returns
 */
export const genFullURL = (url, prefixURL, syncFatNo) => {
  const signal = querystring('signal', location.href)
  let appNameMaps
  if(signal=='lilytest123'){
     appNameMaps = window.PRO_DOMAIN_MAP// 生产接口
  }else{
     appNameMaps = window.DOMAIN_MAP
  }

  // console.log("url--",url,appNameMaps)
  // http开头完整路径直接返回
  if (url.startsWith('http')) return url
  if (prefixURL) {
    if (syncFatNo && syncFatNo.indexOf('fat') != -1) {
      const urlFetch = appNameMaps[prefixURL]
      console.log('urlFetch--', urlFetch)

      // 使用正则表达式匹配所有fat后跟数字的字段并替换
      const newUrl = urlFetch?.replace(/fat\d+/g, syncFatNo)
      return newUrl + '/' + url
    } else {
      return appNameMaps[prefixURL] + '/' + url
    }
  }
  return url.replace(
    /\/{0,1}[a-zA-Z_-]+/,
    (appName) => appNameMaps[appName] || appNameMaps['default'] + '/' + appName
  )
}
if ([platformEnum.JD].includes(platform)) {
  //jd
  isOldEngine = vl.isOldEngine
  getFetchUrl = genFullURL
} else if ([platformEnum.SC].includes(platform)) {
  //sc
  isOldEngine = vl.isOldEngine
  getFetchUrl = vl.getFetchUrl
} else {
  // nse 环境
  getFetchUrl = genFullURL
  isOldEngine = nse.isOldEngine
}

export { getFetchUrl, isOldEngine }
//获取接口请求地址：用于老的configs上的接口
export const getFetchUrlOld = (_env, url) => {
  const { env, fatEnv } = getEnvMap()
  let domain = {
    dev: `http://configs.background.${fatEnv || 'fat254'}.qa.nt.ctripcorp.com`,
    // dev: `http://configs.background.fat1305.qa.nt.ctripcorp.com`, //sso
    fat: `http://configs.background.${fatEnv || 'fat78'}.qa.nt.ctripcorp.com`,
    [env]: `http://configs.background.${fatEnv || 'fat78'}.qa.nt.ctripcorp.com`,
    // fat: `http://configs.background.fat1305.qa.nt.ctripcorp.com`, //sso
    uat: 'http://configs.background.uat.qa.nt.ctripcorp.com',
    pro: 'http://configs.background.risk.ctripcorp.com',
  }
  if (url) {
    return `${domain[env]}/${url}`
  } else {
    return `${domain[env]}`
  }
}
