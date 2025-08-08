import { requestNSE as request } from '@/config/request'

// 获取平台枚举
export const getTokenPlatforms = () => {
  return request({
    url: '/nseOfflineToken/platforms',
    method: 'GET',
    showMsg: false
  })
}

// 获取Token列表

// export const getTokenList = (params) => {
//     return request({
//       url: '/nseOfflineToken/list',
//       method: 'POST',
//       params, 
//       showMsg: false
//     })
//   }


export const getTokenList = (data) => {
    return request({
      url: '/nseOfflineToken/list',
      method: 'POST',
      data, 
      showMsg: false
    })
  }

  
// 获取Token详情
export const getTokenDetail = (params) => {
  return request({
    url: '/nseOfflineToken/detail',
    method: 'GET',
    params,
    showMsg: false
  })
}

// 保存Token（草稿状态）
export const saveToken = (data) => {
  return request({
    url: '/nseOfflineToken/save',
    method: 'POST',
    data,
    showMsg: true
  })
}

// 提交Token（待审核状态）
export const submitToken = (data) => {
  return request({
    url: '/nseOfflineToken/submit',
    method: 'POST',
    data,
    showMsg: true
  })
}

// 发布Token（上线状态）
export const publishToken = (params) => {
    return request({
      url: '/nseOfflineToken/publish',
      method: 'POST',
      params, 
      showMsg: true
    })
  }

// 下线Token
export const offlineToken = (params) => {
    return request({
      url: '/nseOfflineToken/offline',
      method: 'POST',
      params, 
      showMsg: true
    })
  }

// 批量上下线Token
export const batchEnable = (data) => {
    return request({
      url: '/nseOfflineToken/batchEnable',
      method: 'POST',
      data,
      showMsg: true
    })
  }
// // Token审核回调
// export const auditCallback = (data) => {
//   return request({
//     url: '/nseOfflineToken/auditCallback',
//     method: 'POST',
//     data,
//     showMsg: false
//   })
// }