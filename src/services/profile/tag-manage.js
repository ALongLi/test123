import { get, post } from '@/services/request'

/**
 * Tag管理接口
 */

export function getTagList(param) {
  return post({
    url: 'tag/list',
    param,
    urlType: 'profile'
  })
}

export function saveTagConfig(param) {
  return post({
    url: 'tag/save',
    param,
    urlType: 'profile'
  })
}

//批量启用，禁用
export function batchEnableOrDisable(param) {
  console.log('param', param)
  return post({
    url: 'tag/enable',
    param,
    urlType: 'profile'
  })
}

//批量发布
export function batchPublish(param) {
  return post({
    url: 'tag/publish',
    param,
    urlType: 'profile'
  })
}

//获取Tag详情
export function getTagDetail(param) {
  return get({
    url: 'tag/detail',
    param,
    urlType: 'profile'
  })
}

//获取Tag版本
export function getTagVersions(param) {
  return post({
    url: 'tag/versions?name=' + param.name,
    urlType: 'profile'
  })
}

//批量删除
export function batchDeleteTag(param) {
  return post({
    url: 'tag/delete',
    param,
    urlType: 'profile'
  })
}


