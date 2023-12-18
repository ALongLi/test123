import { get, post } from './request'
import { requestNSE as request } from '@/config/request'

// 获取重命名详情
// export function getDetail(data) {
//   return post({
//     url: 'rename/field/detail',
//     data,
//   })
// }
export async function getDetail(param) {
  return request({
    url: 'rename/field/detail',
    method: 'POST',
    param,
    showMsg: true,
  })
}


//更新重命名任务状态
export function asyncUpdate(data) {
  return post({
    url: 'rename/field/asyncUpdate',
    data,
  })
}

//更新重命名任务状态
export function save(data) {
    return post({
      url: 'rename/field/save',
      data,
    })
}
//任务状态下拉框
export function getFieldStatus() {
  return get({
    url: 'rename/field/renameFieldStatus',
  })
}
//任务事件下拉框
export function getFieldEvents() {
  return get({
    url: 'rename/field/renameFieldStatus',
  })
}    
//重命名任务列表
export function fieldList(data) {
  return post({
    url: 'rename/field/list',
    data
  })
}    
//更新重命名任务状态
export function ruleCompare(data) {
  return post({
    url: 'configs/diff/ruleVersionCompare',
    data,
  })
}
export function batchCancel(data) {
  return post({
    url: 'rename/field/batchCancel',
    data
  })
}
