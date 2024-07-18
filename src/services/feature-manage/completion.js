/**
 * 特征平台相关接口
 */
import { post, requestNSE as request, requestNSEBlob as requestBlob } from '@/config/request'
// 特征-删除
export async function deleteFeatureMakeup(param) {
  return request({
    url: 'featureMakeup/delete',
    method: 'POST',
    param,
    showMsg: true,
  })
}
// 特征-申请上下线
export async function applyFeatureMakeupEnable(param) {
  return request({
    url: 'featureMakeup/enable',
    method: 'POST',
    param,
    showMsg: true,
  })
}

// 特征-保存
export async function saveFeatureMakeup(param) {
  return request({
    url: 'featureMakeup/edit',
    method: 'POST',
    param,
    showMsg: true,
  })
}

// 特征-batchMakeUp
export async function batchMakeUp(param) {
  return request({
    url: 'featureMakeup/batchMakeUp',
    method: 'POST',
    param,
    showMsg: false,
  })
}

// 特征-详情
export async function getFeatureMakeupDetail(data) {
  return post({
    url: 'featureMakeup/detail',
    data,
    showMsg: true,
  })
}
//  特征-列表
export function getFeatureMakeupList(param) {
  return request({
    url: 'featureMakeup/page',
    method: 'POST',
    param,
    showMsg: true,
  })
}
