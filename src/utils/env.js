const hostname = window.location.origin
const href = window.location.href
const fatMatch = href.match(/[a-z]+\.(\w+)\.qa\.nt\.ctripcorp\.com/)
let fatEnv = fatMatch?.[1] || 'fat254'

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
