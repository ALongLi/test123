import * as nse from './serviceUrl-nse'
import * as vl from './serviceUrl-vl'
import { platform, platformEnum } from '@/utils'

let getFetchUrl, isOldEngine,getCircuitFetchUrl,getMonitorFetchUrl
if ([platformEnum.JD, platformEnum.SC].includes(platform)) {
  isOldEngine = vl.isOldEngine
  getFetchUrl = vl.getFetchUrl
  getCircuitFetchUrl = vl.getFetchUrl //sc环境下 调用的域名不变
  getMonitorFetchUrl = vl.getFetchUrl
} else { 
  getFetchUrl = nse.getFetchUrl
  isOldEngine = nse.isOldEngine
  getCircuitFetchUrl = nse.getCircuitFetchUrl // 携程应用中 域名要单独配置
  getMonitorFetchUrl = nse.getMonitorFetchUrl
}

export { getFetchUrl, isOldEngine,getCircuitFetchUrl,getMonitorFetchUrl }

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
