/**
 * CP管理相关数据接口
 */
import { requestNSE as request } from '@/config/request'
// 属性字典-列表查询
export async function queryAttributeDictPageList(param) {
  let res = await request({
    url: 'attribute/queryAttributeDictPageList',
    method: 'POST',
    param,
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
// 属性字典-保存
export async function saveAttributeDict(param) {
  return request({
    url: 'attribute/save',
    method: 'POST',
    param,
  })
}
// 属性字典-详情
export async function findById(param) {
  return request({
    url: 'attribute/detail',
    method: 'GET',
    param,
  })
}
// 属性字典-删除
export async function deleteById(param) {
  return request({
    url: 'attribute/delete',
    method: 'GET',
    param,
  })
}
// 属性字典-新增属性类别
export async function addCategory(param) {
  return request({
    url: 'attribute/addCategory',
    method: 'POST',
    param,
  })
}
// 属性字典-枚举值
export async function getViConfigSelectList(ctx) {
  return request(
    {
      url: 'common/getSceneContractSelectList',
      method: 'GET',
    },
    ctx
  )
}

// 场景锲约-列表查询
export async function querySceneContractPageList(param) {
  let res = await request({
    url: 'sceneContract/querySceneContractPageList',
    method: 'POST',
    param,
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
// 场景锲约-详情
export async function getDetail(param) {
  return request({
    url: 'sceneContract/detail',
    method: 'GET',
    param,
  })
}
// 场景锲约-保存
export async function saveSceneContract(param) {
  return request({
    url: 'sceneContract/save',
    method: 'POST',
    param,
    loading:true
  })
}

// 场景锲约-模糊查询属性字典
export async function fuzzyQueryAttribute(param) {
  return request({
    url: 'attribute/fuzzyQueryAttribute',
    method: 'POST',
    param,
  })
}
// 场景契约历史查询-列表查询
export async function queryHistoryPageList(param) {
  let res = await request({
    url: 'sceneContract/queryHistoryPageList',
    method: 'POST',
    param,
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
// 场景锲约-删除
export async function deleteBySceneId(param) {
  return request({
    url: 'sceneContract/delete',
    method: 'GET',
    param,
  })
}
//待发布清单-批量添加到待发布清单
export async function batchAddRelease(param) {
  return request({
    url: 'configs/rule/shopping-cart/batchAdd',
    method: 'POST',
    param,
    showMsg: true,
  })
}

// 批量申请上下线
export async function applyEnable(param) {
  return request({
    url: 'sceneContract/enable',
    method: 'POST',
    param,
    showMsg: true,
  })
}

// 获取复制到测试环境需要的数据
export async function prepareCopyData(param) {
  return request({
    url: 'sceneContract/prepareCopyData',
    method: 'GET',
    param,
  })
}
// 场景契约复制到测试环境
export async function copyToTestEnv(param) {
  return request({
    url: 'sceneContract/copyToTestEnv',
    method: 'POST',
    param,
  })
}
