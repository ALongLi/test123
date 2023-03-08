//  异步风控相关 
import { get, post } from './request'
export function getLogQuery(data) {
    return post({
      url: 'log/query',
      data,
    })
  }