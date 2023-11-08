import { getEnv, platform, platformEnum } from '@/utils'
import {prefixDomain,firstPathConfig} from '@/config/prefixDomainEnum'

//获取新版决策引擎的接口地址-NSE

// const CTRIP_SC_DEV = 'http://nseconfig.backend.fat1305.qa.nt.ctripcorp.com' //sc 环境没数据，用nse数据测试下
const getNseUrl = (env, url) => {
  const href = window.location.href
  const fatMatch = href.match(/[a-z]+\.(\w+)\.qa\.nt\.ctripcorp\.com/)
  let fatEnv = fatMatch?.[1] || 'fat78'
  fatEnv='fat254'
  let domain = {
    //dev:'http://vl.nseconfig.backend.risk.ctripcorp.com',
    dev: `http://vl.nseconfig.risk.${fatEnv}.qa.nt.ctripcorp.com`,
    // dev: `http://nseconfig.backend.fat1022.qa.nt.ctripcorp.com`,
    fat: `http://vl.nseconfig.risk.${fatEnv}.qa.nt.ctripcorp.com`,
    uat: `http://vl.nseconfig.risk.${fatEnv}.qa.nt.ctripcorp.com`,
    pro: 'http://vl.nseconfig.backend.risk.ctripcorp.com',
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
  if (platform === platformEnum.SC) {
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
      if (vdir) {
        rootUrl = `${scDomain['fat_ctrip']}/${vdir}`
      } else {
        rootUrl = `${scDomain['fat_ctrip']}`
      }
    }
    return `${rootUrl}/${url}`
  } else if (platform === platformEnum.JD) {
    const tmpDomain= vdir!=''?`${domain[env]}/${vdir}/${url}`:`${domain[env]}/${url}`
    return tmpDomain
  }

  
}

// 判断是否是emp接口
export const isOldEngine = (url) => {
  // const oldUrlList = [/common\/getEventPoints/, /configs\/bypass/, /^(ep|biz)/]
  const oldUrlList = [/configs\/bypass/, /bw\//]
  let isCheck = oldUrlList.some((item) => {
    return item.test(url)
  })
  return isCheck
}

export const getFetchUrl = (env = getEnv(), url) => {
  return getNseUrl(env, url)
}
const getPrefixDomain = (queryUrl) => {
  const hostname = location.hostname
  const firstPath = queryUrl.split('/')[0]
  if (firstPathConfig.includes(firstPath)) {
    //不加前缀的
    return ''
  } else if (prefixDomain[firstPath]) {
    //需要加前缀的
    return prefixDomain[firstPath]
  }
  if (['dms-mgt.sccfc.cc', 'dms-test.sccfc.info'].includes(hostname)) {
    //其它尚诚的环境需要补上前缀:ws
    return prefixDomain['other']
  }
  return ''
  
}
