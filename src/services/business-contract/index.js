import { get, post } from '@/services/request'
export async function getDetail(param) {
  return post({
    url: 'bizContract/detail',
    param,
    showMsg: 'notification',
  })
}
export async function queryFieldList(param) {
  return post({
    url: 'bizContract/queryFieldList',
    param,
    showMsg: 'notification',
  })
}
export async function queryList(param) {
  return post({
    url: 'bizContract/queryList',
    param,
    showMsg: 'notification',
  })
}
export async function save(param,type) {
  return post({
    url: `bizContract/${type=='add'?'create':'save'}`,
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
  return post({
    url: 'bizContract/offline',
    param,
    showMsg: 'notification',
    loading: true,
  })
}
export async function online(param){
  return post({
    url: 'bizContract/online',
    param,
    showMsg: 'notification',
    loading: true,
  })
}


