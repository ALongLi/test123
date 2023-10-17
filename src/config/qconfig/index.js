import { common } from './common'
import bwList from './bwlist'
import bwListVL from './bwlist-vl'
import publish from './publish'
import basicConfig from './basicConfig'
import { platform, platformEnum } from '@/utils'
export default {
  common,
  bwList: platformEnum.NSE == platform ? bwList : bwListVL,
  publish,
  basicConfig,
}
