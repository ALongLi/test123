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

export function getCheckInfo(userGroupNo) {
  return get({
    url: 'usergroup/checkBox',
    params: { userGroupNo },
  })
}

// 编辑
export function save(data) {
  return post({
    url: 'usergroup/save',
    data,
    showMsg: 'notification',
  })
}

// 更新数据
export function update(data) {
  return post({
    url: 'usergroup/update',
    data,
    showMsg: 'notification',
  })
}

// 删除
export function del(userGroupNo) {
  return post({
    url: `usergroup/delete/${userGroupNo}`,
    data: {},
  })
}

// 查看
export function view(uid) {
  return post({
    url: 'api/hn/bpsa/user/info/query',
    data: { uid },
  })
}
