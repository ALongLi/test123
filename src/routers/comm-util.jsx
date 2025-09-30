//判断pathname是否在路由表里
export const checkStrategyRouter = (router) => {
    let  isStrategyRouter=false
    const pathname=location.pathname
    const root=router[0].children
    for (let item of root) {
      if (item.path && pathname.indexOf(item.path) > -1) {
        isStrategyRouter = true
        return isStrategyRouter
      }
      if (item.children) {
        for (var childItem of item.children) {
           if(childItem.path=='/'){
            //首页忽略，会被误判
                continue
            }
          if (childItem.path && pathname.indexOf(childItem.path) > -1) {
            isStrategyRouter = true
            return isStrategyRouter
          }
          if (childItem.children) {
            for (var threeItem of childItem.children) {
              if (threeItem.path && pathname.indexOf(threeItem.path) > -1) {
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