import { get, post } from '@/services/request'
export async function save(param) {
  return post({
    url: 'bizSceneContract/save',
    param,
    showMsg: 'notification',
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
