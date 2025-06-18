/**
 * 自定义决策相关接口
 */
import { get, post } from '@/config/request'

//  获取表格列表
export function getPageList(param) {
  return post({
    url: 'eventquery/getEventList ',
    param,
  })
}

//  保存基本信息
export function saveEventSplit(data) {
  return post({
    url: 'eventSplit/saveInfo ',
    data,
  })
}
