import { get, post } from './request'

//  获取表格列表
export function getPageList(data) {
  return post({
    url: 'usergroup/list',
    data,
  })
}

// 新增
export function create(data) {
  return post({
    url: 'api/hn/bpsa/user/info/add',
    data,
  })
}

export function getCheckInfo(userId) {
  return get({
    url: 'user/checkBox',
    params: { userId },
  })
}

// 编辑
export function save(data) {
  return post({
    url: 'user/save',
    data,
    showMsg: 'notification',
  })
}

// 更新数据
export function update(data) {
  return post({
    url: 'user/update',
    data,
    showMsg: 'notification',
  })
}

// 删除
export function del(userId) {
  return post({
    url: 'user/delete',
    data: { userId },
  })
}

// 查看
export function view(uid) {
  return post({
    url: 'api/hn/bpsa/user/info/query',
    data: { uid },
  })
}
