/**
 * 场景缓存相关接口
 */
import { post } from './request'

//  获取表格列表
export function getPageList(data) {
  return post({
    url: 'scene/cache/list',
    data,
    showMsg: 'notification',
  })
}
//  更新/创建
export function save(param) {
  return post({
    url: 'scene/cache/save',
    param,
    showMsg: 'notification',
  })
}
//删除
export function deleteBySceneCode(sceneCode) {
  return post({
    url: `scene/cache/delete/${sceneCode}`,
    showMsg: 'notification',
  })
}
//  批量启用/禁用
export function handleEnable(param) {
  return post({
    url: 'scene/cache/enable',
    param,
    showMsg: 'notification',
  })
}
// 详情
export function getDetail(sceneCode) {
  return post({
    url: `scene/cache/detail/${sceneCode}`,
    showMsg: 'notification',
  })
}
