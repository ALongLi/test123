//判断pathname是否在路由表里
export const checkStrategyRouter = (router) => {
  let isStrategyRouter = false

  //item.path = '/' + node.path + '/' + item.path

  const pathname = location.pathname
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
