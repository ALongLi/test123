import { get, post } from '@/services/request'

//  获取列表数据
export function getPageList(data) {
  return post({
    url: 'tenant/function/module/list',
    data,
  })
}

// 新增保存
export function saveFx(data) {
  return post({
    url: 'tenant/function/module/save',
    data,
    showMsg: true,
  })
}

// 详情
export function fxDetail(code) {
  return get({
    url: `tenant/function/module/detail`,
    params: {
      code,
    },
    data: {},
  })
}
