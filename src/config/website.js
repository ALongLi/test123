/*
 * @Author: binbinyu
 * @Date: 2023-10-17 15:39:47
 * @LastEditors: binbinyu
 * @LastEditTime: 2025-02-26 20:03:49
 * @FilePath: \cloudweb\src\config\website.js
 * @Description:
 * Copyright (c) 2025 by ${git_name_email}, All Rights Reserved.
 */

const href = window.location.href
const fatMatch = href.match(/[a-z]+\.(\w+)\.qa\.nt\.ctripcorp\.com/)
let fatEnv = fatMatch?.[1] || 'fat4058'
export const getConfigInfosec = (env) => {
  let site = {
    dev: `http://configs.infosec.fat78.qa.nt.ctripcorp.com`,
    // fat: `http://configs.infosec.fat78.qa.nt.ctripcorp.com`,
    fat: `http://configs.infosec.${fatEnv || 'fat78'}.qa.nt.ctripcorp.com`,
    uat: `http://configs.infosec.fat78.qa.nt.ctripcorp.com`,
    pro: 'http://configs.infosec.ctripcorp.com',
  }
  return `${site[env]}`
}

//NSE站点
export const getNSESite = (env) => {
  let site = {
    dev: `http://nse.${fatEnv || 'fat78'}.qa.nt.ctripcorp.com/`,
    fat: `http://nse.${fatEnv || 'fat78'}.qa.nt.ctripcorp.com/`,
    uat: `http://nse.${fatEnv || 'fat78'}.qa.nt.ctripcorp.com/`,
    pro: 'http://nse.risk.ctripcorp.com/',
  }
  return `${site[env]}`
}

//主动优化平台
export const getOptimizeSite = (env) => {
  let site = {
    dev: `http://strategy-optimize.${fatEnv || 'fat78'}.qa.nt.ctripcorp.com/`,
    fat: `http://strategy-optimize.${fatEnv || 'fat78'}.qa.nt.ctripcorp.com/`,
    uat: `http://strategy-optimize.${fatEnv || 'fat78'}.qa.nt.ctripcorp.com/`,
    pro: 'http://strategy-optimize.risk.ctripcorp.com/',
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
//qatools
export const qaToolsSite = (env) => {
  let site = {
    dev: `http://qatools.${fatEnv || 'fat78'}.qa.nt.ctripcorp.com/`,
    fat: `http://qatools.${fatEnv || 'fat78'}.qa.nt.ctripcorp.com/`,
    uat: `http://qatools.${fatEnv || 'fat78'}.qa.nt.ctripcorp.com/`,
    pro: 'http://risk.tools.ctripcorp.com/',
  }
  return `${site[env]}`
}
//权限管理相关
export const permissionsSite = (env) => {
  let site = {
    dev: `http://permissions.${fatEnv || 'fat78'}.qa.nt.ctripcorp.com/`,
    fat: `http://permissions.${fatEnv || 'fat78'}.qa.nt.ctripcorp.com/`,
    uat: `http://permissions.${fatEnv || 'fat78'}.qa.nt.ctripcorp.com/`,
    pro: 'http://permissions.risk.ctripcorp.com/',
  }
  return `${site[env]}`
}
//租户管理相关
export const tencentSite = (env) => {
  let site = {
    dev: `http://tenant.${fatEnv || 'fat78'}.qa.nt.ctripcorp.com/`,
    fat: `http://tenant.${fatEnv || 'fat78'}.qa.nt.ctripcorp.com/`,
    uat: `http://tenant.${fatEnv || 'fat78'}.qa.nt.ctripcorp.com/`,
    pro: 'http://tenant.risk.ctripcorp.com/',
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
  } else if (type == 'optimize') {
    url = getOptimizeSite(env)
  }else if(type=='qatools'){
    url=qaToolsSite(env)
  }else if(type=='permission'){
    url=permissionsSite(env)
  }else if (type=='tenant'){
    url=tencentSite(env)
  }
  return url
}
