import { platform, platformEnum } from '@/utils'
import nseRouteList from './nse'
import scRouteList from './sc'
import tenantRouteList from './tenant'
import vlRouteList from './vl'

let routeList = []
if (platformEnum.SC == platform) {
  routeList = scRouteList
} else if (platformEnum.JD == platform) {
  routeList = vlRouteList
} else if (platformEnum.TENANT == platform) {
  routeList = tenantRouteList
} else {
  routeList = nseRouteList
 }

export { routeList }
