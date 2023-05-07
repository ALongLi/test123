// routers/index.js
import { platform, platformEnum } from '@/utils'
import * as nseList from './nse'
import * as vlList from './vl'


let routeList = []
if (platformEnum.NSE == platform) {
  routeList = nseList.routeListNSE
} else {
  routeList = vlList.routeListVL
}
    
export { routeList }
