/**
 * 自定义决策相关接口
 */
import { get, post } from '@/config/request'

//  获取表格列表
export function getEventSplitList(param) {
  return post({
    url: 'eventSplit/queryPageList',
    showMsg: true,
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

//  保存基本信息
export function getEventSplitDetail(params) {
  return get({
    url: 'eventSplit/detail',
    params,
  })
}

export function enableEventSplit(data) {
  return post({
    url: 'eventSplit/enable ',
    data,
  })
}

// 删除
export function deleteEventSplit(data) {
  return post({
    url: 'eventSplit/delete',
    data,
    showMsg: true,
  })
}
