//  异步风控相关
import { get, post } from './request'

//挂起任务查询
export function handUpQuery(data) {
  return get({
    url: 'async_risk/handUpQuery',
    data
  })
}
export function getLogQuery(data) {
  return post({
    url: 'async_risk/query',
    data,
  })
}
export function operateAsyncTask(param) {
  return post({
    url: param.url,
    data: param.data,
  })
}
//异步风控任务状态枚举
export function getTaskStatus() {
  return get({
    url:'async_risk/taskStatus',
  })
}
