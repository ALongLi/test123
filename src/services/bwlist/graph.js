import { requestNSE as request, } from '@/config/request'
import {urlTypeEnum} from '@/utils'
//  获取表格列表
export function queryGraph(param) {
  return request({
    url: `rsk-bwlist/bw/queryGraph`,
    param,
    method: 'POST',
  })
}
//  获取表格列表
export function removeGraph(param) {
    return request({
      url: `rsk-bwlist/bw/removeGraph`,
      param,
      method: 'GET',
    })
}
//  获取表格列表
export function disableGraph(param) {
    return request({
      url: `rsk-bwlist/bw/disableGraph`,
      param,
      method: 'POST',
    })
}
  
