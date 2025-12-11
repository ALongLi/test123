import { querystring } from '@ctrip/nfes-util'
//判断pathname是否在路由表里
export const checkStrategyRouter = (router) => {
  let isStrategyRouter = false
  const pathname = location.pathname
  if (pathname == '/') {
    //首页的判断
    const engine = querystring('engineType', location.href) || ''
    if (engine == 'strategy' || engine == '') {
      isStrategyRouter=true
    }
    if (engine == 'ops') {
      isStrategyRouter=false
    }
    return isStrategyRouter
  }

  var reg=new RegExp(`${pathname}`,'gi')
  const root = router[0].children
  for (let item of root) {
    if (item.path == '/') {
      //首页忽略，会被误判
      continue
    }
    if (item.path &&  reg.test(`/${item.path}`)) {
      isStrategyRouter = true
      return isStrategyRouter
    }
    if (item.children) {
      for (var childItem of item.children) {
        if (childItem.path &&  reg.test(`/${item.path}/${childItem.path}`)) {
          isStrategyRouter = true
          return isStrategyRouter
        }
        if (childItem.children) {
          for (var threeItem of childItem.children) {
            if (threeItem.path &&  reg.test(`/${item.path}/${childItem.path}/${threeItem.path}`)) {
              isStrategyRouter = true
              return isStrategyRouter
            }
          }
        }
      }
    }
  }
  return isStrategyRouter
}
