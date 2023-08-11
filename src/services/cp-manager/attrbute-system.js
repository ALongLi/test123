import { requestNSE as request,get,post } from '@/config/request'
export async function queryPageList(param) {
    const res=await  post({
      url: 'systemAttribute/page',
      method: 'POST',
      param,
      showMsg: 'notification',
    })
    if (res.code === '0') {
        return {
          data: res.body?.data || [],
          success: true,
          total: res.body?.totalCount,
        }
      }
      return {
        data: [],
        success: true,
        total: 0,
      }
}
// 批量申请上下线
export async function applyEnable(param) {
    return post({
      url: 'systemAttribute/enable',
      param,
      showMsg: 'notification',
    })
}
  // 详情
export async function getDetail(param) {
    return post({
      url: 'systemAttribute/detail',
      param,
      showMsg: true,
    })
}
  // 删除
export async function deleteById(param) {
    return post({
      url: 'systemAttribute/delete',
      param,
      showMsg: 'notification',
    })
}
  // 保存
export async function save(param) {
    return post({
      url: 'systemAttribute/save',
      param,
      showMsg: 'notification',
    })
  }

/**
 * 血缘检查
 */
export async function confirmDisable(param) {
  return request({
    url: 'systemAttribute/confirmDisable',
    method: 'POST',
    param,
    showMsg: true,
  })
}