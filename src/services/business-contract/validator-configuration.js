import { get, post } from '@/services/request'
export async function save(param) {
  return post({
    url: 'validator/save',
    param,
    loading: true,
  })
}
export async function queryList(param) {
  return post({
    url: 'validator/queryPageList',
    param,
    showMsg: 'notification',
    loading: true,
  })
}
export async function getDetail(param) {
  return get({
    url: 'validator/detail',
    param,
    showMsg: 'notification',
    loading: true,
  })
}
export async function batchDel(param) {
  return post({
    url: 'validator/batchDelete',
    param,
    showMsg: 'notification',
    loading: true,
  })
}
export async function enable(param) {
  return post({
    url: 'validator/enable',
    param,
    showMsg: 'notification',
    loading: true,
  })
}
export async function getTypeCheckBox(param) {
  return get({
    url: 'validator/typeCheckBox',
    param,
    showMsg: 'notification',
    loading: true,
  })
}