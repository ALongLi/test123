import { get, post } from '@/services/request'
export async function save(param) {
  return post({
    url: 'manage/platform/validator/save',
    param,
    loading: true,
  })
}
export async function queryList(param) {
  return post({
    url: 'manage/platform/validator/queryPageList',
    param,
    showMsg: 'notification',
    loading: true,
  })
}
export async function getDetail(param) {
  return get({
    url: 'manage/platform/validator/detail',
    param,
    showMsg: 'notification',
    loading: true,
  })
}
export async function batchDel(param) {
  return post({
    url: 'manage/platform/validator/batchDelete',
    param,
    showMsg: 'notification',
    loading: true,
  })
}
export async function enable(param) {
  return post({
    url: 'manage/platform/validator/enable',
    param,
    showMsg: 'notification',
    loading: true,
  })
}
export async function getTypeCheckBox(param) {
  return get({
    url: 'manage/platform/validator/typeCheckBox',
    param,
    showMsg: 'notification',
    loading: true,
  })
}