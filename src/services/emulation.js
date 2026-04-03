//仿真相关接口
import { post, get } from './request'

import { platform, platformEnum } from '@/utils'

//  获取表格列表
export function getSimReport(data) {
  let url = `sim/sim-report/event/detail?simId=${data.simId}&eventId=${data.eventId}`
  return get({
    url,
  })
}

//仿真深度规则
export function getSimEventDetail(data) {
  let url = `sim/getAuditPath?eventId=${data.eventId}`
  return get({
    url,
    //走 nse 主域名 default
    urlType: 'default',
  })
}
