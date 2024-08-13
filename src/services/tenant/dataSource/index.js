import { get, post } from '@/services/request'

//  获取列表数据
export function getPageList(data) {
  return post({
    url: 'tenant/list',
    data,
  })
}

// 新增保存
export function save(data) {
  return post({
    url: 'tenant/dataSource/save',
    data,
  })
}

// 详情
export function detail(tenantCode) {
  return get({
    url: `tenant/dataSource/detail`,
    params: {
      tenantCode,
    },
    data: {},
  })
}
