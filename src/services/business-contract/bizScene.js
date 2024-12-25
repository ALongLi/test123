import { get, post } from '@/services/request'
export async function save(param) {
  return post({
    url: 'bizSceneContract/save',
    param,
    loading: true,
  })
}
export async function queryList(param) {
  return post({
    url: 'bizSceneContract/queryList',
    param,
    showMsg: 'notification',
    loading: true,
  })
}
export async function getDetail(param) {
  return get({
    url: 'bizSceneContract/detail',
    param,
    showMsg: 'notification',
    loading: true,
  })
}
export async function batchDel(param) {
  return post({
    url: 'bizSceneContract/batchDelete',
    param,
    showMsg: 'notification',
    loading: true,
  })
}
export async function enable(param) {
  return post({
    url: 'bizSceneContract/enable',
    param,
    showMsg: 'notification',
    loading: true,
  })
}
export async function validateEnum(param) {
  return get({
    url: 'bizSceneContract/validateEnum',
    param,
    showMsg: 'notification',
    loading: true,
  })
}

