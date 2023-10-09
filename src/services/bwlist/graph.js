import { requestNSE as request, } from '@/config/request'
import {urlTypeEnum} from '@/utils'
//  获取表格列表
export function queryGraph(param) {
  return request({
    url: `bw/queryGraph`,
    param,
    method: 'POST',
    urlType:urlTypeEnum.OLD
  })
}
//  获取表格列表
export function removeGraph(param) {
    return request({
      url: `bw/removeGraph`,
      param,
      method: 'GET',
      urlType:urlTypeEnum.OLD
    })
}
//  获取表格列表
export function disableGraph(param) {
    return request({
      url: `bw/disableGraph`,
      param,
      method: 'POST',
      urlType:urlTypeEnum.OLD
    })
}
  
