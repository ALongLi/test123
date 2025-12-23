import { requestNSE as request } from '@/config/request'

export async function getCodeCompletion(param, signal) {
  return request({
    url: 'nseHelper/codeComplete',
    method: 'POST',
    param,
    showMsg: false,
    signal, // 传递 AbortController 的 signal 用于取消请求
  })
}

export async function chatHelper(param, signal) {
  return request({
    url: 'nseHelper/chatHelper',
    method: 'POST',
    param,
    showMsg: false,
    signal, // 传递 AbortController 的 signal 用于取消请求
  })
}

export async function aiLog(param) {
  return request({
    url: 'nseHelper/aiLog',
    method: 'GET',
    param,
    showMsg: false,
  })
}
