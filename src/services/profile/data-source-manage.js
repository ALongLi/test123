import { get, post } from '@/services/request'

/**
 * profile数据源管理接口
 */

export function getDataSourceList(param) {
  console.log('param',param)
  return get({
    url: 'datasource/list',
    param,
    urlType: 'profile'
  })
}

// 保存数据源配置
export function saveDataSourceConfig(param) {
  return post({
    url: 'datasource/save',
    param,
    urlType: 'profile'
  })
}

//查询数据源详情
export function getDataSourceDetail(param) {
  return get({
    url: 'datasource/detail',
    param,
    urlType: 'profile'
  })
}