/**
 * 接入点数据标准化规则相关接口
 */
import { get, post } from '@/config/request'

//  后处理保存
export function save(param) {
  return post({
    url: 'postProcessingRule/save',
    param,
    showMsg: 'notification',
  })
}
//后处理详情
export function getDetail(param) {
  return get({
    url: 'postProcessingRule/detail',
    param,
    showMsg: 'notification',
  })
}
//  标准化规则保存
export function saveNormalizeRule(param) {
  return post({
    url: 'normalizeRule/save',
    param,
    showMsg: 'notification',
  })
}
//标准化规则详情
export function getDetailNormalizeRule(param) {
  return get({
    url: 'normalizeRule/detail',
    param,
    showMsg: 'notification',
  })
}
