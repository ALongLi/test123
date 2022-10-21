import { getEnv } from '@/utils'


//获取新版决策引擎的接口地址-NSE
const getNseUrl = (env, url) => {
  let domain = {
    dev: `http://nse-config-vi-jdcloud.fat254.qa.nt.ctripcorp.com:8080`,
    fat: `http://nse-config-jdcloud.fat254.qa.nt.ctripcorp.com`,
    uat: 'http://nse-config-jdcloud.fat254.qa.nt.ctripcorp.com',
    pro: 'http://nse-config-jdcloud.fat254.qa.nt.ctripcorp.com',
  }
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
  return getNseUrl(env, url)
}
