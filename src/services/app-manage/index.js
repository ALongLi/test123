import { requestNSE as request } from '@/config/request'

// 应用状态枚举
export const getAppPlatforms = () => {
  return request({
    url: 'http://nse.lark.platform.fat78.qa.nt.ctripcorp.com/appClient/statusEnum',
    method: 'GET',
    showMsg: false,
    skipUrlProcess: true // 新增标记，跳过URL处理
  })
}

// 获取应用列表
export const getAppList = (requestBody) => {
    return request({
      url: 'http://nse.lark.platform.fat78.qa.nt.ctripcorp.com/appClient/query',
      method: 'POST',
      data:requestBody, 
      showMsg: false,
    skipUrlProcess: true
    })
  }

  // 更新配置
export const updateApp = (appId, requestBody) => {
  return request({
    url: `http://nse.lark.platform.fat78.qa.nt.ctripcorp.com/appClient/update/${appId}`,
    method: 'POST',
    data: requestBody,
    headers: {  
      'Content-Type': 'application/json',
      'accept': '*/*'
    },
    showMsg: false,
    skipUrlProcess: true
  });
};

// 根据appId获取配置详情
export const getAppDetail = (appId) => {
  return request({
    url: `http://nse.lark.platform.fat78.qa.nt.ctripcorp.com/appClient/query`,
    method: 'GET',
    params: { appId }, 
    showMsg: false,
    skipUrlProcess: true
  })
}
//上线应用
export const onlineApp = (appId) => {
  return request({
    url: `http://nse.lark.platform.fat78.qa.nt.ctripcorp.com/appClient/online/${appId}`,
    method: 'POST',
      showMsg: false,
    skipUrlProcess: true
  })
}
//下线应用
export const offlineApp = (appId) => {
  return request({
    url: `http://nse.lark.platform.fat78.qa.nt.ctripcorp.com/appClient/offline/${appId}`,
    method: 'POST',
    showMsg: false,
    skipUrlProcess: true
  })
}
//批量上线
export const batchOnline = (requestBody) => {
  return request({
    url: `http://nse.lark.platform.fat78.qa.nt.ctripcorp.com/appClient/batch/online`,
    method: 'POST',
    data:requestBody,
      showMsg: false,
    skipUrlProcess: true
  })
}
//批量下线
export const batchOffline = (requestBody) => {
  return request({
    url: `http://nse.lark.platform.fat78.qa.nt.ctripcorp.com/appClient/batch/offline`,
    method: 'POST',
    data:requestBody,
      showMsg: false,
    skipUrlProcess: true
  })
}
//创建应用客户端配置
export const createApp = (requestBody) => {
  return request({
    url: `http://nse.lark.platform.fat78.qa.nt.ctripcorp.com/appClient/create`,
    method: 'POST',
    data:requestBody,
      showMsg: false,
    skipUrlProcess: true
  })
}
