export const getEnv = (req = {}) => {
  let hostname = ''
  if (typeof window === 'object') {
    hostname = window.location.origin
  } else {
    hostname = req.headers && req.headers.host
  }

  let env = 'pro'
  if (!hostname) return env
  if (hostname.indexOf('test') > -1 || hostname.indexOf('localhost') > -1) {
    env = 'dev'
  } else if (hostname.indexOf('fat') > -1 || hostname.indexOf('fws') > -1) {
    env = 'fat'
  } else if (hostname.indexOf('uat') > -1) {
    env = 'uat'
  }
  return env
}
