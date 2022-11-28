import { getEnv } from '@/utils'

//获取新版决策引擎的接口地址-NSE
const platform = import.meta.env.VITE_APP_PLATFORM
const getNseUrl = (env, url) => {
  console.log(platform)
  debugger
  let domain = {
    dev: `http://rsk.vl.fws.qa.nt.ctripcorp.com:8080`,
    fat: `http://rsk.vl.fws.qa.nt.ctripcorp.com:8080`,
    uat: 'http://rsk.vl.fws.qa.nt.ctripcorp.com:8080',
    pro: 'http://rsk.vl.ctripcorp.com:8080',
  }
  if (platform == 'sc') {
    domain = {
      ...domain,
      dev: `http://sc.nseconfig.risk.fat78.qa.nt.ctripcorp.com`,
      fat: `http://sc.nseconfig.risk.fat78.qa.nt.ctripcorp.com`,
    }
  }
  // if (hostname.indexOf('rsk.front')>-1) {
  //   return  `${jdCloudDomain[env]}/${url}`
  // }
  return `${domain[env]}/${url}`
}

export const getConfigInfosec = (env) => {
  let site = {
    dev: `http://nse-config-jdcloud.fat254.qa.nt.ctripcorp.com`,
    fat: `http://configs.infosec.fat254.qa.nt.ctripcorp.com`,
    uat: `http://configs.infosec.fat1305.qa.nt.ctripcorp.com`,
    pro: 'http://configs.infosec.ctripcorp.com',
  }
  return `${site[env]}`
}
// 判断是否是emp接口
export const isOldEngine = (url) => {
  // const oldUrlList = [/common\/getEventPoints/, /configs\/bypass/, /^(ep|biz)/]
  const oldUrlList = [/common\/getEventPoints/, /configs\/bypass/, /bw\//]
  let isCheck = oldUrlList.some((item) => {
    return item.test(url)
  })
  return isCheck
}

export const getFetchUrl = (env = getEnv(), url) => {
  // 先写全路径测试 sso
  if (url.startsWith('http')) {
    return url
  }
  // if (url.indexOf('bw') > -1) {
  //   return `http://configs.background.fat78.qa.nt.ctripcorp.com/${url}`
  // }
  return getNseUrl(env, url)
}
