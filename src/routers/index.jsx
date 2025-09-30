import { platform, platformEnum } from '@/utils'
import { isMobile } from '@/utils/hooks/useMediaQuery'
import {nseRouteList,isStrategyRouter} from './nse'
import mobileRouteList from './mobile'
import scRouteList from './sc'
import tenantRouteList from './tenant'
import vlRouteList from './vl'

let routeList = []

// 检查是否为移动端设备
if (platformEnum.SC == platform) {
  routeList = scRouteList
} else if (platformEnum.JD == platform) {
  routeList = vlRouteList
} else if (platformEnum.TENANT == platform) {
  routeList = tenantRouteList
} else {
  if (typeof window !== 'undefined' && isMobile()) {
    routeList = mobileRouteList
  } else {
    routeList = nseRouteList
  }
}

export { routeList,isStrategyRouter }
