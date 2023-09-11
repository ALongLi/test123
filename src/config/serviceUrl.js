import { getEnv, platform, platformEnum } from '@/utils'
import {prefixDomain,firstPathConfig} from '@/config/prefixDomainEnum'

//获取新版决策引擎的接口地址-NSE

// const CTRIP_SC_DEV = 'http://nseconfig.backend.fat1305.qa.nt.ctripcorp.com' //sc 环境没数据，用nse数据测试下
const getNseUrl = (env, url) => {

  const href = window.location.href
  //const href='window'
  const fatMatch = href.match(/[a-z]+\.(\w+)\.qa\.nt\.ctripcorp\.com/)
  // let fatEnv = fatMatch?.[1] || 'fat78';
  let fatEnv = 'fat78'
  let domain = {
    dev: `http://vl.nseconfig.risk.${fatEnv}.qa.nt.ctripcorp.com`,
    // dev: `http://nseconfig.backend.fat1022.qa.nt.ctripcorp.com`,
    fat: `http://vl.nseconfig.risk.${fatEnv}.qa.nt.ctripcorp.com`,
    uat: `http://vl.nseconfig.risk.${fatEnv}.qa.nt.ctripcorp.com`,
    pro: 'http://nse.risk.cfjd.com:8080',
  }

  let CTRIP_SC_DEV = `http://sc.nseconfig.risk.${fatEnv}.qa.nt.ctripcorp.com`
  let scDomain = {
    dev: CTRIP_SC_DEV,
    fat_ctrip: CTRIP_SC_DEV,
    fat_sc: 'http://dms-test.sccfc.info',
    pro_ctrip: 'http://sc.nseconfig.risk.ctripcorp.com',
    pro_sc: 'http://dms-mgt.sccfc.cc',
  }
  const vdir=getPrefixDomain(url)
  if (platform == platformEnum.SC) {
    const hostname = location.hostname
    let rootUrl = scDomain['dev']
    if (hostname.indexOf('test.sccfc.info') > -1) {
      //尚诚测试环境
      if (vdir) {
        rootUrl = `${scDomain['fat_sc']}/${vdir}`
      } else {
        rootUrl = `${scDomain['fat_sc']}`
      }
      
    }
    if (hostname.indexOf('dms-mgt.sccfc.cc') > -1) {
      //尚诚生产环境
      if (vdir) {
        rootUrl = `${scDomain['pro_sc']}/${vdir}`
      } else {
        rootUrl = `${scDomain['pro_sc']}`
      }
      
    }
    if (hostname.indexOf('fat') > -1) {
      //携程测试环境
      rootUrl = scDomain['fat_ctrip']
      
    }
    return `${rootUrl}/${url}`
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
  const oldUrlList = [/common\/getEventPoints/, /configs\/bypass/, /bw\//]
  let isCheck = oldUrlList.some((item) => {
    return item.test(url)
  })
  return isCheck
}

export const getFetchUrl = (env = getEnv(), url) => {
  return getNseUrl(env, url)
}
const getPrefixDomain = (queryUrl) => {
  const firstPath = queryUrl.split('/')[0]
  if (firstPathConfig.includes(firstPath)) {
    return ''
  }
  return prefixDomain['other']
}
