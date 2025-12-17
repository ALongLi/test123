export const getEnv = (req = {}) => {
  let hostname = ''
  if (typeof window === 'object') {
    hostname = window.location.origin
  } else {
    hostname = req.headers && req.headers.host
  }

  let env = 'pro'
  if (!hostname) return env
  if (hostname.indexOf('test') > -1 || hostname.indexOf('local') > -1) {
    env = 'dev'
  } else if (hostname.indexOf('fat') > -1 || hostname.indexOf('fws') > -1) {
    env = 'fat'
  } else if (hostname.indexOf('uat') > -1) {
    env = 'uat'
  }
  return env
}

export const getEnvMap = () => {
  const hostname = window.location.origin
  const href = window.location.href

  // 1. 优先从 window.SITE_ENV 获取 subEnv
  let subEnv = window.SITE_ENV?.subEnv

  // 2. 如果没有，则尝试正则匹配
  if (!subEnv) {
    // 兼容更广泛的子域名格式 (如带数字、连字符)
    const fatMatch = href.match(/([\w-]+)\.qa\.nt\.ctripcorp\.com/)
    subEnv = fatMatch?.[1]
  }

  // 3. 转换为小写，默认为 fat254
  const fatEnv = subEnv ? subEnv.toLowerCase() : 'fat254'

  let env = 'pro'
  if (!hostname) return env
  if (
    hostname.indexOf('test') > -1 ||
    hostname.indexOf('localhost') > -1 ||
    hostname.indexOf('local') > -1
  ) {
    env = 'dev'
  } else if (hostname.indexOf('fat') > -1 || hostname.indexOf('fws') > -1) {
    env = fatEnv
  } else if (hostname.indexOf('uat') > -1) {
    env = 'uat'
  }
  return { env, fatEnv }
}
