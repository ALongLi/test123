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
