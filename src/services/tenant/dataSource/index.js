import { get, post } from '@/services/request'

//  获取列表数据
export function getPageList(data) {
  return post({
    url: 'tenant/list',
    data,
  })
}

// 新增保存
export function saveDataSource(data) {
  return post({
    url: 'tenant/datasource/save',
    data,
  })
}

// 详情
export function detailDataSource(tenantCode) {
  return get({
    url: `tenant/datasource/detail`,
    params: {
      tenantCode,
    },
    data: {},
  })
}
