import { get, post } from './request'

//  获取表格列表
export function getPageList(data) {
  return post({
    url: 'usergroup/list',
    data,
    showMsg: true,
  })
}

export function getCheckInfo(userGroupNo) {
  return get({
    url: 'usergroup/checkBox',
    params: { userGroupNo },
    showMsg: true,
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
  return get({
    url: `usergroup/delete/${userGroupNo}`,
    data: {},
    showMsg: true,
  })
}
export function getAccessGroupList(params) {
  return get({
    url: 'access-manage/access-group/list',
    params,
  })
}

// 获取下拉框枚举值  查询所有权限组 
export function getAllAccessGroup(params) {
  return get({
    url: 'access-manage/access-group/all',
    params,
  })
}


// 获取租户可勾选的权限  权限管理列表
export function getTenantAccess(params) {
  return get({
    url: 'access-manage/tenant-access/view',
    params,
  })
}