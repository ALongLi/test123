import { getEnvMap } from '@/utils/env'

//获取接口请求地址
export const getFetchUrl = (url) => {
  const { env, fatEnv } = getEnvMap()

  //fatEnv='fat1022'
  let nseDomain = {
    //dev: 'http://nseconfig.backend.risk.ctripcorp.com',
    dev: `http://nseconfig.backend.${fatEnv}.qa.nt.ctripcorp.com`,
    fat: `http://nseconfig.backend.${fatEnv || 'fat254'}.qa.nt.ctripcorp.com`,
    [env]: `http://nseconfig.backend.${fatEnv || 'fat254'}.qa.nt.ctripcorp.com`,
    uat: 'http://nseconfig.backend.uat.qa.nt.ctripcorp.com',
    pro: 'http://nseconfig.backend.risk.ctripcorp.com',
  }

  return `${nseDomain[env]}/${url}`
}


// 判断是否是老接口，挂在configs下面的
export const isOldEngine = (url) => {
  // const oldUrlList = [/common\/getEventPoints/, /configs\/bypass/, /^(ep|biz)/]
  const oldUrlList = [/configs\/bypass/, /bw\//]
  let isCheck = oldUrlList.some((item) => {
    return item.test(url)
  })
  return isCheck
}
