/**
 * 自定义决策相关接口
 */
import { get, post, requestNSE } from '@/config/request'

//  获取表格列表
export function getPageList(param) {
  return post({
    url: 'customDecision/page',
    param,
  })
}
// 新增
export function create(param) {
  return post({
    url: 'customDecision/save',
    param,
    showMsg: 'notification',
  })
}

// 编辑
export function edit(param) {
  return post({
    url: 'customDecision/update',
    param,
    showMsg: 'notification',
  })
}

// cp接入点更改，校验 cp点是否可以添加场景
export function check(param) {
  return get({
    url: 'customDecision/addCheck',
    param,
  })
}

// 获取场景列表
export function getSceneSelectList(param) {
  return get({
    url: 'customDecision/sceneSelectList',
    param,
  })
}

// 查看
export function view(param) {
  return post({
    url: `customDecision/detail`,
    param,
    showMsg: true,
  })
}
// 删除
export function deleteDecision(param) {
  return post({
    url: 'customDecision/delete',
    param,
    showMsg: true,
  })
}
// 申请上下线
export function enableDecision(param) {
  return post({
    url: 'customDecision/enable',
    param,
    showMsg: true,
  })
}
