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
    url: 'tenant/save',
    data,
  })
}

// 删除
export function del(code) {
  return get({
    url: `tenant/delete`,
    params: {
      code,
    },
    data: {},
  })
}

// 详情
export function detail(code) {
  return get({
    url: `tenant/detail`,
    params: {
      code,
    },
    data: {},
  })
}

// 启用
export function enableTenant(data) {
  return post({
    url: `tenant/enable`,
    data,
  })
}
