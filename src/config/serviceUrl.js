import * as nse from './serviceUrl-nse'
import * as vl from './serviceUrl-vl'
import { platform, platformEnum } from '@/utils'

let getFetchUrl, isOldEngine
if ([platformEnum.JD, platformEnum.SC].includes(platform)) {
  isOldEngine = vl.isOldEngine
  getFetchUrl = vl.getFetchUrl
} else { 
  getFetchUrl = nse.getFetchUrl
  isOldEngine = nse.isOldEngine
}

export { getFetchUrl, isOldEngine }

//获取接口请求地址：用于老的configs上的接口
export const getFetchUrlOld = (env, url) => {
  const href = window.location.href
  const fatMatch = href.match(/[a-z]+\.(\w+)\.qa\.nt\.ctripcorp\.com/)
  let fatEnv = fatMatch?.[1] || 'fat1305'
  let domain = {
    dev: `http://configs.background.${fatEnv || 'fat78'}.qa.nt.ctripcorp.com`,
    // dev: `http://configs.background.fat1305.qa.nt.ctripcorp.com`, //sso
    fat: `http://configs.background.${fatEnv || 'fat254'}.qa.nt.ctripcorp.com`,
    // fat: `http://configs.background.fat1305.qa.nt.ctripcorp.com`, //sso
    uat: 'http://configs.background.uat.qa.nt.ctripcorp.com',
    pro: 'http://configs.background.risk.ctripcorp.com',
  }
  if (url) {
    return `${domain[env]}/${url}`
  } else {
    return  `${domain[env]}`
  }
  
}
//获取熔断域下接口域名
export const getCircuitFetchUrl = (env, url) => {
  const href = window.location.href
  const fatMatch = href.match(/[a-z]+\.(\w+)\.qa\.nt\.ctripcorp\.com/)
  let fatEnv = fatMatch?.[1] || 'fat78'
  let nseDomain = {
    dev: `http://circuit.break.${fatEnv}.qa.nt.ctripcorp.com`,
    fat: `http://circuit.break.${fatEnv || 'fat78'}.qa.nt.ctripcorp.com`,
    uat: 'http://circuit.break.uat.qa.nt.ctripcorp.com',
    pro: 'http://circuit.break.risk.ctripcorp.com',
  }

  return `${nseDomain[env]}/${url}`
}