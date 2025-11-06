import { requestNSE as request } from '@/config/request'

// 应用状态枚举
export const getAppPlatforms = () => {
  return request({
    url: '/appClient/statusEnum',
    method: 'GET',
    showMsg: false,
  })
}

// 获取应用列表
export const getAppList = (requestBody) => {
    return request({
      url: '/appClient/query',
      method: 'POST',
      data:requestBody, 
      showMsg: false,
    })
  }

  // 更新配置
export const updateApp = (appId, requestBody) => {
  return request({
    url: `/appClient/update/${appId}`,
    method: 'POST',
    data: requestBody,
    showMsg: false,
  });
};

// 根据appId获取配置详情
export const getAppDetail = (appId) => {
  return request({
    url: `/appClient/query`,
    method: 'GET',
    params: { appId }, 
    showMsg: false,
  })
}
//上线应用
export const onlineApp = (appId) => {
  return request({
    url: `/appClient/online/${appId}`,
    method: 'POST',
      showMsg: false,
  })
}
//下线应用
export const offlineApp = (appId) => {
  return request({
    url: `/appClient/offline/${appId}`,
    method: 'POST',
    showMsg: false,
    skipUrlProcess: true,
  })
}
//批量上线
export const batchOnline = (requestBody) => {
  return request({
    url: `/appClient/batch/online`,
    method: 'POST',
    data:requestBody,
      showMsg: false,
    skipUrlProcess: true,
  })
}
//批量下线
export const batchOffline = (requestBody) => {
  return request({
    url: `/appClient/batch/offline`,
    method: 'POST',
    data:requestBody,
      showMsg: false,
  })
}
//创建应用客户端配置
export const createApp = (requestBody) => {
  return request({
    url: `/appClient/create`,
    method: 'POST',
    data:requestBody,
      showMsg: false,
  })
}
