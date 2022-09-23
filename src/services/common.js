/**
 * 自定义决策相关接口
 */
import { get, post } from './request'

// 属性字典-枚举值
export function getViConfigSelectList(data) {
  return get({
    url: 'common/getSceneContractSelectList',
    data,
  })
}
//接入点转成对像格式，传入数据示例:[{"code":"CP0001001","name":"支付适配"}])
export function formatToEnum(dataArr = []) {
  const map = {},
    selectMap = {}
  if (dataArr.length < 1) {
    return [map, selectMap]
  }

  dataArr.forEach((item) => {
    map[item.code] = item.name
    selectMap[item.code] = item.code + '-' + item.name
  })
  return [map, selectMap]
}
// cp点
export async function getEventPoint() {
  const list = []
  const { body: eventPoints } = await get({
    url: 'configs/common/getEventPoints?a=1111',
    data: {},
  })
  const [map, selectMap] = formatToEnum(eventPoints)
  eventPoints &&
    eventPoints.forEach((item) => {
      list.push({
        key: item.code,
        code: item.code,
        name: item.code,
        desc: `${item.code}-${item.name}`,
      })
    })
  return {
    map,
    list,
    selectMap,
  }
}
// 登出
export function logout(data) {
  return post({
    url: 'api/hn/bpsa/auth/to/login/out',
    data,
  })
}

//  获取表格列表
export function getPageList(data) {
  return post({
    url: 'api/hn/bpsa/user/info/query/paging',
    data,
  })
}

//  获取用户信息
export function getUserInfo(data) {
  return get({
    url: 'user/info',
    data,
  })
}

// 新增
export function create(data) {
  return post({
    url: 'api/hn/bpsa/user/info/add',
    data,
  })
}

// 编辑
export function edit(data) {
  return post({
    url: 'api/hn/bpsa/user/info/update',
    data,
    showMsg: 'notification',
  })
}

// 删除
export function del(uid) {
  return post({
    url: 'api/hn/bpsa/user/info/del',
    data: { uid },
  })
}

// 查看
export function view(uid) {
  return post({
    url: 'api/hn/bpsa/user/info/query',
    data: { uid },
  })
}
