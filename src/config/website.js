
const href = window.location.href  
const fatMatch = href.match(/[a-z]+\.(\w+)\.qa\.nt\.ctripcorp\.com/)
let fatEnv = fatMatch?.[1] || 'fat4058'
export const getConfigInfosec = (env) => {
    let site = {
      dev: `http://configs.infosec.fat254.qa.nt.ctripcorp.com`,
      // fat: `http://configs.infosec.fat254.qa.nt.ctripcorp.com`,
      fat: `http://configs.infosec.${fatEnv || 'fat254'}.qa.nt.ctripcorp.com`,
      uat: `http://configs.infosec.fat1305.qa.nt.ctripcorp.com`,
      pro: 'http://configs.infosec.ctripcorp.com',
    }
    return `${site[env]}`
  }
  
  //NSE站点
  export const getNSESite = (env) => {
    let site = {
      dev: `http://nse.${fatEnv || 'fat254'}.qa.nt.ctripcorp.com/`,
      fat: `http://nse.${fatEnv || 'fat78'}.qa.nt.ctripcorp.com/`,
      uat: `http://nse.${fatEnv || 'fat78'}.qa.nt.ctripcorp.com/`,
      pro: 'http://nse.risk.ctripcorp.com/',
    }
    return `${site[env]}`
  }
  
  //反欺诈基础配置
  export const getFraudBaseSite = (env) => {
    let site = {
      dev: `http://emp.${fatEnv || 'fat78'}.qa.nt.ctripcorp.com/`,
      fat: `http://emp.${fatEnv || 'fat78'}.qa.nt.ctripcorp.com/`,
      uat: `http://emp.${fatEnv || 'fat78'}.qa.nt.ctripcorp.com/`,
      pro: 'http://emp.risk.ctripcorp.com/',
    }
    return `${site[env]}`
  }
  //获取新站点链接
  export const getOpenSite = (type, env) => {
    let url = ''
    if (type == 'base') {
      url = getFraudBaseSite(env)
    } else if (type == 'nse') {
      url = getNSESite(env)
    } else if (type == 'infosec') {
      url = getConfigInfosec(env)
    }
    return url
  }