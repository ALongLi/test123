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

//获取熔断域下接口域名（临时处理 后面需用映射表处理）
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
  console.log("env---",env,url)
 url = url.replace("circuit-breaker/",'')
  return `${nseDomain[env]}/${url}`
}
//获取业务监控域名 （临时处理 后面需用映射表处理）
export const getMonitorFetchUrl = (env, url) => {
  const href = window.location.href
  const fatMatch = href.match(/[a-z]+\.(\w+)\.qa\.nt\.ctripcorp\.com/)
  let fatEnv = fatMatch?.[1] || 'fat78'
  let nseDomain = {
    dev: `http://rsk.monitor.${fatEnv}.qa.nt.ctripcorp.com`,
    fat: `http://rsk.monitor.${fatEnv || 'fat78'}.qa.nt.ctripcorp.com`,
    uat: 'http://rsk.monitor.uat.qa.nt.ctripcorp.com',
    pro: 'http://rsk.monitor.risk.ctripcorp.com',
  }
  console.log("env---",env,url)
  return `${nseDomain[env]}/${url}`
}