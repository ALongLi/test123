//获取接口请求地址
export const getFetchUrl = (env, url) => {
  let fatEnv = ''
  try {
    const href = window.location.href
    //const href='window'
    const fat = href.match(/front\.risk\.(\w+)\.qa\.nt\.ctripcorp\.com/)
    if (fat && fat.length > 1) {
      fatEnv = fat[1]
    }
  } catch (e) {
    console.warn(e)
  }

  let domain = {
    dev: `http://configs.background.${fatEnv || 'fat1305'}.qa.nt.ctripcorp.com`,
    // dev: `http://nseconfig.backend.fat78.qa.nt.ctripcorp.com/'`, //sso
    fat: `http://configs.background.${fatEnv || 'fat1305'}.qa.nt.ctripcorp.com`,
    pro: 'http://configs.background.risk.ctripcorp.com',
  }

  return `${domain[env]}/${url}`
}

//获取新版决策引擎的接口地址
export const getNSEFetchUrl = (env, url) => {
  let fatEnv = 'fat78'
  const href = window.location.href
  //const href='window'
  const fat = href.match(/front\.risk\.(\w+)\.qa\.nt\.ctripcorp\.com/)
  if (fat && fat.length > 1) {
    fatEnv = fat[1]
  }

  // env="pro"
  let domain = {
    // dev: `http://10.32.83.159:8080`,
    dev: `http://nseconfig.backend.${fatEnv || 'fat254'}.qa.nt.ctripcorp.com`,
    fat: `http://nseconfig.backend.${fatEnv || 'fat254'}.qa.nt.ctripcorp.com`,
    uat: 'http://nseconfig.backend.uat.qa.nt.ctripcorp.com',
    pro: 'http://nseconfig.backend.risk.ctripcorp.com',
  }
  return `${domain[env]}/${url}`
}
