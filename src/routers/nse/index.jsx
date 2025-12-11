import { querystring } from '@ctrip/nfes-util'

import { matchRoutes } from 'react-router'
import strategyRouter from './nse-strategy'
import systemRouter from './nse-system'

/*

    { icon: <DeploymentUnitOutlined />,
        path:'',
        key:'base-config',
        label: '基础配置',
        role: [
          'M00000062',
          'M00000084',
          'M00000063',
          'M00000110',
          'B00000316',
          'M00000002',
          'M00000003',
        ],
        children: []
      }
  权限中配置项说明
  1.path是它的路径，如果有值，则会在地址栏中拼上
    比如父菜单叫user, 子菜单叫id, 则拼出来是  user/id
  2.如果父菜单path是空，则不体现在url上
  3.path是必须的，可以为空， 空的情况下key要有值
  4. key是唯一标识，用于打开页面时，展开菜单栏， 可以不填(此时会用path中值兜底)， 所以key不写时path务必有值

*/

let nseRouteList = []
const pathname = location.pathname
let isStrategyRouter = false //检查打开的页面链接是否在策略平台里，默认false
const routes = matchRoutes(strategyRouter, pathname) // 返回匹配到的路由数组对象，每一个对象都是一个路由对象

const lastRoute = routes[routes.length - 1]

if (lastRoute) {
  const lastRoutePath = lastRoute.route.path

  if (lastRoutePath !== '*') {
    // 匹配到了某个具体的路由
    isStrategyRouter = true
    if (lastRoute.params.system && lastRoute.params.system != 'nse') {
      isStrategyRouter = false
    }
  }
}
const engine = querystring('engineType', location.href) || ''
if (pathname == '/') {
  //首页的判断
  if (engine == 'strategy' || engine == '') {
    nseRouteList = strategyRouter
  }
  if (engine == 'ops') {
    nseRouteList = systemRouter
  }
} else if (isStrategyRouter) {
  //是策略平台的链接，就用策略的路由表
  nseRouteList = strategyRouter
} else {
  nseRouteList = systemRouter
}
// nseRouteList = systemRouter
export { isStrategyRouter, nseRouteList }
