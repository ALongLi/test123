/**
 * 单位
 */
import { get, post } from './request'

//  获取列表数据
export function riskVerify(data) {
  return post({
    url: 'event/riskVerify',
    data,
  })
}
