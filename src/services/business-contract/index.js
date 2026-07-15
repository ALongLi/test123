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

export  function queryFieldListAgg(param) {
  return post({
    url: 'bizContract/queryFieldListAgg',
    param,
    showMsg: 'notification',
  })
}
export async function queryFieldListBySameLevel(param) {
  return post({
    url: 'bizSceneContract/queryFieldListBySameLevel',
    param,
    showMsg: 'notification',
  })
}

export async function queryFieldListByName(param) {
  return post({
    url: 'bizSceneContract/queryFieldListByName',
    param,
    showMsg: 'notification',
  })
}
export async function suggestReuseField(param) {
  return post({
    url: 'bizSceneContract/suggestReuseFields',
    param,
    showMsg: 'notification',
  })
}
export async function queryFieldListAll(epNo) {
  return get({
    url: `bizContract/queryAllFieldList/${epNo}`,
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
export async function save(param, type) {
  return post({
    url: `bizContract/${(type === 'add' || type === 'copy') ? 'create' : 'save'}`,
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
export async function offline(param) {
  return post({
    url: 'bizContract/offline',
    param,
    showMsg: 'notification',
    loading: true,
  })
}
export async function online(param) {
  return post({
    url: 'bizContract/online',
    param,
    showMsg: 'notification',
    loading: true,
  })
}

export async function exportContract(param) {
  return post({
    url: `bizContract/exportJson?epNo=${param.epNo}`,
    param,
    responseType: 'blob',
    showMsg: 'notification',
  })
}

export async function jsonParse(param) {
  return post({
    url: `bizContract/jsonParse`,
    param,
    showMsg: 'notification',
    loading: true,
  })
}

export async function getFieldTypeEnum(param) {
  return get({
    url: `bizContract/fieldTypeEnum`,
    param,
    showMsg: 'notification',
  })
}
