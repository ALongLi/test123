import { getCategory } from './cp-manager/risk-label'
import { get, post } from './request'

//  获取表格列表
export function getPageList(data) {
  return post({
    url: 'assistant/chat',
    data,
    showMsg: true,
  })
}

//分类列表
export function getCategoryList(data){
return post({
    url: 'category/search',
    data,
    showMsg: true,
    urlType: 'assistant',
  })
}

export function getAiEnum(params) {
  return get({
    url: 'common/enums',
    params,
    showMsg: true,
    urlType: 'assistant',
  })
}

export function getAiCategory(params) {
  return get({
    url: 'assistant/chat/category',
    params,
    urlType: 'assistant',
    showMsg: true,
  })
}

export function getAiChatSession(params) {
  return get({
    url: 'assistant/chat/session',
    params,
    urlType: 'assistant',
    showMsg: true,
  })
}

// 分类新增
export function saveCategory(data) {
  return post({
    url: 'category/create',
    data,
    showMsg: 'notification',
    urlType: 'assistant',
  })
}

// 更新分类
export function updateCategory(data) {
  return post({
    url: 'category/update',
    data,
    showMsg: 'notification',
    urlType: 'assistant',
  })
}

// 删除
export function del(userGroupNo) {
  return get({
    url: `assistant/delete/${userGroupNo}`,
    data: {},
    showMsg: true,
  })
}

/**
 * 新权限系统接口
 */

//权限组管理
export function getAccessGroupList(params) {
  return get({
    url: 'access-manage/access-group/list',
    params,
    showMsg: true,
  })
}

// 获取下拉框枚举值  查询所有权限组
export function getAllAccessGroup(params) {
  return get({
    url: 'access-manage/access-group/all',
    params,
    showMsg: true,
  })
}

// 获取租户的accessID 权限列表id 通过这个id 去过滤tree下的权限列表
export function getTenantAccess(params) {
  return get({
    url: 'access-manage/tenant-access/view',
    params,
  })
}

// 租户权限保存
export function saveTenantAccess(data) {
  return post({
    url: 'access-manage/tenant-access/save',
    data,
    showMsg: true,
  })
}
// 获取数结构的所有权限列表 tree
export function getAccessTree(data) {
  return post({
    url: 'access-manage/access-detail/tree',
    data,
  })
}

// 新增,更新
export function saveAccess(data) {
  return post({
    url: 'access-detail/save',
    data,
    urlType: 'tacWeb',
    showMsg: true,
  })
}

export function saveAsyncAccess(data, syncFatNo) {
  return post({
    url: 'access-detail/save',
    data,
    urlType: 'tacWeb',
    syncFatNo: syncFatNo,
    showMsg: false,
  })
}
// 新增,更新 ,同步到fws环境  废弃
// export function saveSyncAccess(data) {
//   return post({
//     url: 'access-sync-detail/save',
//     data,
//     urlType: 'tacFwsWeb',
//     showMsg: true,
//   })
// }

// 新增,更新 ,同步到fws环境
export function saveSyncAccess(data) {
  return post({
    url: 'access-detail/save',
    data,
    urlType: 'tacFwsWeb',
    showMsg: true,
  })
}
// 删除权限
export function delAccess(params) {
  return get({
    url: 'access-detail/delete',
    params,
    urlType: 'tacWeb',
    showMsg: true,
  })
}

// 保存权限组数据
export function saveAccessGroup(data) {
  return post({
    url: 'access-manage/access-group/save',
    data,
    showMsg: 'notification',
  })
}
// 删除权限组
export function delAccessGroup(params) {
  return post({
    url: 'access-manage/access-group/del',
    params,
    showMsg: true,
  })
}

// 角色管理 列表

export function getRoleList(data) {
  return post({
    url: 'access-manage/role/list',
    data,
    showMsg: true,
  })
}
// 获取下拉框枚举值  查询所有角色 列表
export function getAllRoleGroup(params) {
  return get({
    url: 'access-manage/role/all',
    params,
  })
}
// 获取所有风险域
export function getAllDomains(params) {
  return get({
    url: 'common/getAllDomains',
    params,
  })
}

// 角色编辑
export function saveRoleEdit(data) {
  return post({
    url: 'access-manage/role/edit',
    data,
    showMsg: 'notification',
  })
}
// 角色新增
export function saveRoleAdd(data) {
  return post({
    url: 'access-manage/role/add',
    data,
    showMsg: 'notification',
  })
}
// 角色删除
export function deleteRole(params) {
  return get({
    url: 'access-manage/role/del',
    params,
  })
}
// 获取用户信息
export function getEmpInfo(params) {
  return get({
    url: 'access-manage/role/query-emp-info',
    params,
  })
}

// 角色详情
export function getRoleDetail(params) {
  return get({
    url: 'access-manage/role/detail',
    params,
  })
}

//用户管理

export function getUserList(data) {
  return post({
    url: 'access-manage/user-access/list',
    data,
    showMsg: true,
  })
}

// 用户编辑
export function saveUserEdit(data) {
  return post({
    url: 'access-manage/user-access/edit',
    data,
    showMsg: 'notification',
  })
}
// 用户新增
export function saveUserAdd(data) {
  return post({
    url: 'access-manage/user-access/add',
    data,
    showMsg: false,
  })
}
// 用户删除
export function deleteUser(params) {
  return get({
    url: 'access-manage/user-access/del',
    params,
  })
}

// 角色详情
export function getUserDetail(params) {
  return get({
    url: 'access-manage/user-access/detail',
    params,
  })
}

export function getNewUseInfo(params) {
  return get({
    url: 'auth/user-info',
    params,
  })
}

// 获取日志

export function getAccessLog(params) {
  return get({
    url: 'access-manage/tenant-access-oplog/list',
    params,
  })
}
export function getUserByAccount(account) {
  return get({
    url: 'auth/query-emp-info',
    params: {
      account,
    },
  })
}

//审批中心  获取角色列表list 表格

export function getApproveRoleList(data) {
  return post({
    url: 'access-manage/approve-apply/role/list',
    data,
    showMsg: true,
  })
}

// 获取审批中心接口

export function getApproveEnums(params) {
  return get({
    url: 'access-manage/common/enums',
    params,
  })
}

// 申请权限
export function applyPermission(data) {
  return post({
    url: 'access-manage/approve-apply/apply',
    data,
    showMsg: 'notification',
  })
}

// 审批权限
export function approveApplication(data) {
  return post({
    url: 'access-manage/approve-apply/approval',
    data,
    showMsg: 'notification',
  })
}

//审批中心  获取我的申请列表

export function getApplyList(data) {
  return post({
    url: 'access-manage/approve-apply/my/apply/list',
    data,
    showMsg: true,
  })
}
//审批中心  获取我的审批列表

export function getApproveList(data) {
  return post({
    url: 'access-manage/approve-apply/my/approval/list',
    data,
    showMsg: true,
  })
}
