import { get, post } from '@/services/request'

//获取发布单状态
export function getReleaseStatus() {
    return get({
      url: 'common/ruleReleaseTarStatus',
    })
  }
  