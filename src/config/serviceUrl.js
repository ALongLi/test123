import * as nse from './serviceUrl-nse'
import * as vl from './serviceUrl-vl'
import { platform, platformEnum } from '@/utils'
import { getEnvMap } from '@/utils/env'
let getFetchUrl, isOldEngine

/**
 * @description 根据url生成完整路接口请求地址
 * @param {*} url
 * @returns
 */
//已拆分的应用url调用时添加的前缀
const appNameMaps = {
  monitor: 'http://rsk.monitor.fat78.qa.nt.ctripcorp.com',
  circuit: 'http://circuit.break.fat78.qa.nt.ctripcorp.com',
  slef: 'http://nse.fat78.qa.nt.ctripcorp.com',
  default: 'http://nseconfig.backend.fat78.qa.nt.ctripcorp.com',
}
export const genFullURL = (url) => {
  const { env, fatEnv } = getEnvMap()
  // http开头完整路径直接返回
  console.log('window.domainMap', window.domainMap)
  if (url.startsWith('http')) return url
  const appNames = Object.keys(appNameMaps)
  return url.replace(/[a-z_]+/, (appName) => {
    if (appNames.includes(appName)) {
      // 已经拆分的
      const fullURL = `http://rsk.nse.${appName}.backend.${
        env == 'pro' ? 'risk' : fatEnv + '.qa.nt'
      }.ctripcorp.com`
      return appNameMaps[appName]
    }
    // 未拆分的
    const fullURL = `http://nseconfig.backend.${
      env == 'pro' ? 'risk' : fatEnv + '.qa.nt'
    }.ctripcorp.com/${appName}`
    return appNameMaps['default'] + '/' + appName
  })
}

if ([platformEnum.JD, platformEnum.SC].includes(platform)) {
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
    dev: `http://configs.background.${fatEnv || 'fat78'}.qa.nt.ctripcorp.com`,
    // dev: `http://configs.background.fat1305.qa.nt.ctripcorp.com`, //sso
    fat: `http://configs.background.${fatEnv || 'fat254'}.qa.nt.ctripcorp.com`,
    [env]: `http://configs.background.${fatEnv || 'fat254'}.qa.nt.ctripcorp.com`,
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
