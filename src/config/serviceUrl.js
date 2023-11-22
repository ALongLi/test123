import * as nse from './serviceUrl-nse'
import * as vl from './serviceUrl-vl'
import { platform, platformEnum } from '@/utils'
import { getEnvMap } from '@/utils/env'
let getFetchUrl, isOldEngine

const appNames = ['monitor', 'circuit'] //已拆分的应用url调用时添加的前缀
/**
 * @description 根据url生成完整路接口请求地址
 * @param {*} url
 * @returns
 */
export const genFullURL = (url) => {
  const { env, fatEnv } = getEnvMap()
  // http开头完整路径直接返回
  if (url.startsWith('http')) return url
  return url.replace(/[a-z_]+/, (appName) => {
    if (appNames.includes(appName)) {
      // 已经拆分的
      const fullURL = `http://rsk.nse.${appName}.backend.${
        env == 'pro' ? 'risk' : fatEnv + '.qa.nt'
      }.ctripcorp.com`
      return fullURL
    }
    // 未拆分的
    const fullURL = `http://nseconfig.backend.${
      env == 'pro' ? 'risk' : fatEnv + '.qa.nt'
    }.ctripcorp.com/${appName}`
    return fullURL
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
