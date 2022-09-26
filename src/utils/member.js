

import md5 from 'js-md5';

export function logOut() {
  // const logoutUrl = getFetchUrl(getEnv(), 'logout') + `?service=${location.href}`
  // location.href = logoutUrl
}




export function getUserImg(accountId) {
  let val = md5('CTRIP888_' + accountId.toUpperCase())
  return `https://download2.ctrip.com/ChengguanjiaRes/avatar/${val}`
}

export function getDefaultImg(event) {
  var img = event.currentTarget
  img.src = 'https://images3.c-ctrip.com/creditcard/risk/default-user.jpg'
  img.onerror = null
}

