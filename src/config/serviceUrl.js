import { getEnv } from '@/utils'

//获取接口请求地址-EMP
const getOldPortUrl = (env, url) => {
  let fatEnv = ''
  try {
    const href = window.location.href
    const fat = href.match(/front\.risk\.(\w+)\.qa\.nt\.ctripcorp\.com/)
    if (fat && fat.length > 1) {
      fatEnv = fat[1]
    }
  } catch (e) {
    console.warn(e)
  }

  let domain = {
    //dev: `http://test.local.qa.nt.ctripcorp.com:8080`, //本机 host 10.130.45.169
     dev: `http://configs.background.${fatEnv || 'fat78'}.qa.nt.ctripcorp.com`,
    fat: `http://configs.background.${fatEnv || 'fat78'}.qa.nt.ctripcorp.com`,
    pro: 'http://configs.background.risk.ctripcorp.com',
  }

  return `${domain[env]}/${url}`
}

//获取新版决策引擎的接口地址-NSE
const getNseUrl = (env, url) => {
  let fatEnv = 'fat78'
  const href = window.location.href
  const fat = href.match(/front\.risk\.(\w+)\.qa\.nt\.ctripcorp\.com/)
  if (fat && fat.length > 1) {
    fatEnv = fat[1]
  }
  let domain = {
     dev: `http://nse-config-vi-back.fat254.qa.nt.ctripcorp.com:8080`,
    // dev: `http://10.32.83.12:8088`, // 韩庆安
    //dev: `http://nseconfig.backend.${fatEnv || 'fat254'}.qa.nt.ctripcorp.com`,
    fat: `http://nseconfig.backend.${fatEnv || 'fat254'}.qa.nt.ctripcorp.com`,
    uat: 'http://nseconfig.backend.uat.qa.nt.ctripcorp.com',
    pro: 'http://nseconfig.backend.risk.ctripcorp.com',
  }
  return `${domain[env]}/${url}`
}

export const getConfigInfosec = (env) => {
  let site = {
    dev: `http://nse-config-vi-back.fat254.qa.nt.ctripcorp.com:8080`,
    fat: `http://configs.infosec.fat254.qa.nt.ctripcorp.com`,
    // fat: `http://configs.infosec.${fatEnv || 'fat254'}.qa.nt.ctripcorp.com`,
    uat: `http://configs.infosec.fat1305.qa.nt.ctripcorp.com`,
    pro: 'http://configs.infosec.ctripcorp.com',
  }
  return `${site[env]}`
}
// 判断是否是emp接口
export const isOldEngine = (url) => {
  // const oldUrlList = [/common\/getEventPoints/, /configs\/bypass/, /^(ep|biz)/]
  const oldUrlList = [/common\/getEventPoints/, /configs\/bypass/]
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

  //return getNseUrl(env, url)

  if (isOldEngine(url)) {
    return getOldPortUrl(env, url)
  } else {
    return getNseUrl(env, url)
  }
}
