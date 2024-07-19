/**
 * 特征平台相关接口
 */
import { post, requestNSE as request, requestNSEBlob as requestBlob } from '@/config/request'
// 属性-删除
export async function deleteAttrMakeup(param) {
  return request({
    url: 'attributeMakeup/delete',
    method: 'POST',
    param,
    showMsg: true,
  })
}
// 属性-申请上下线
export async function applyAttrMakeupEnable(param) {
  return request({
    url: 'attributeMakeup/enable',
    method: 'POST',
    param,
    showMsg: true,
  })
}

// 属性-保存
export async function saveAttrMakeup(param) {
  return request({
    url: 'attributeMakeup/edit',
    method: 'POST',
    param,
    showMsg: false,
  })
}

// /attributeMakeup/edit
// 属性-详情
export async function getAttrMakeupDetail(data) {
  return post({
    url: 'attributeMakeup/detail',
    data,
    showMsg: true,
  })
}
//  属性-列表
export function getAttrMakeupList(param) {
  return request({
    url: 'attributeMakeup/page',
    method: 'POST',
    param,
    showMsg: true,
  })
}
