/**
 * 函数相关接口
 */
import { get, post,requestNSE } from '@/config/request'

//  获取表格列表
export function getFuncList(param) {
  return post({
    url: 'featureFunction/queryPageList',
    param,
  })
}
// 新增
export function create(param) {
  // return post({
  //   url: 'featureFunction/create',
  //   param,
  // })
  return requestNSE({
    url: 'featureFunction/create',
    method: 'POST',
    showMsg: false,
    param,
  })
}

// 获取场景比对配置
export function findBySceneNo(scenesNo) {
  return get({
    url: `/scenesSwitch/findConfig/${scenesNo}`,
    param:{},
  })
}
// 获取场景比对配置
export function saveConfig(param) {
  return post({
    url: `scenesSwitch/saveConfig`,
    param,
  })
}


// 获取场景列表
export function getAllScenes(param) {
  return get({
    url: `common/getAllScenes`,
    param,
  })
}
