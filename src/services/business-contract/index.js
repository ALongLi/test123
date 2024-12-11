import { get, post } from '@/services/request'
export async function getDetail(param) {
  return post({
    url: 'bizContract/detail',
    param,
  })
}
export async function queryList(param) {
  return post({
    url: 'bizContract/queryList',
    param,
  })
}
export async function save(param) {
  return post({
    url: 'bizContract/save',
    param,
    showMsg: 'notification',
    loading: true,
  })
}
export async function queryVersionList(param) {
  return get({
    url: 'bizContract/queryVersionList',
    param,
    showMsg: 'notification',
    loading: true,
  })
}
export async function queryDiff(param) {
  return get({
    url: 'bizContract/queryVersionDiff',
    param,
    showMsg: 'notification',
    loading: true,
  })
}
export async function revert(param) {
  return get({
    url: 'bizContract/revert',
    param,
    showMsg: 'notification',
    loading: true,
  })
}
export async function offline(param){
  return get({
    url: 'bizContract/offline',
    param,
    showMsg: 'notification',
    loading: true,
  })
}
export async function online(param){
  return get({
    url: 'bizContract/online',
    param,
    showMsg: 'notification',
    loading: true,
  })
}


