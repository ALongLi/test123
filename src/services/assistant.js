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
export function getCategoryList(params) {
  // 目前后端这个接口的content-type时application/x-www-form-urlencoded
  // 意味着所有参数都会被编码成key=value的形式，放在url中
  // 所以不能直接用data传参，需要用params传参
  return post({
    url: 'category/search',
    params,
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

// 批量快捷/取消快捷
export function batchShortcut(data, type) {
  return post({
    url: type ? 'category/batch/set-shortcut' : 'category/batch/unset-shortcut',
    data,
    showMsg: true,
    urlType: 'assistant',
  })
}

// 批量启用/禁用
export function batchEnable(data, type) {
  return post({
    url: type ? 'category/batch/enable' : 'category/batch/disable',
    data,
    showMsg: true,
    urlType: 'assistant',
  })
}

//批量删除
export function batchDelete(data) {
  return post({
    url: 'category/batch/delete',
    data,
    showMsg: true,
    urlType: 'assistant',
  })
}

//获取分类详情
export function getCategoryDetail(categoryId) {
  return get({
    url: `category/${categoryId}`,
    urlType: 'assistant',
    showMsg: true,
  })
}

//获取分类模板列表
export function getCategoryTemplateList(params) {
  return post({
    url: 'category-template/search',
    params,
    urlType: 'assistant',
    showMsg: true,
  })
}

//获取模板详情
export function getCategoryTemplateDetail(templateId) {
  return get({
    url: `category-template/${templateId}`,
    urlType: 'assistant',
    showMsg: true,
  })
}

//模板-批量启用禁用
export function batchTemplateEnable(data, type) {
  return post({
    url: type ? 'category-template/batch/enable' : 'category-template/batch/disable',
    data,
    urlType: 'assistant',
    showMsg: true,
  })
}

//模板-批量删除
export function batchTemplateDelete(data) {
  return post({
    url: 'category-template/batch/delete',
    data,
    urlType: 'assistant',
    showMsg: true,
  })
}

//模板--新增
export function saveCategoryTemplate(data) {
  return post({
    url: 'category-template/create',
    data,
    urlType: 'assistant',
    showMsg: true,
  })
}

//模板--更新
export function updateCategoryTemplate(data) {
  return post({
    url: 'category-template/update',
    data,
    urlType: 'assistant',
    showMsg: true,
  })
}

//获取模板使用数量
export function getTemplateUsageCount(data) {
  return post({
    url: 'category-template/count-usage',
    data,
    urlType: 'assistant',
    showMsg: true,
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


export function getChatHistoryDetail(sessionId) {
  return get({
    url: 'assistant/chat/session/message',
    params: {
      sessionId,
    },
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
