/**
 * CP管理相关数据接口
 */
import { requestNSE as request } from '@/config/request'
// 属性字典-列表查询
export async function queryAttributeDictPageListNew(param) {
  let res = await request({
    url: 'attribute/queryAttributeDictPageList',
    method: 'POST',
    param,
  })
  if (res.code === '0') {
    const convertCategoryToPath = (categoryObj) => {
      if (!categoryObj) return ''
      return [
        categoryObj.firstLevel,
        categoryObj.secondLevel,
        categoryObj.thirdLevel
      ]
        .filter(Boolean)
        .join('/')
    }

    const convertedData = (res.body?.data || []).map(item => ({
      ...item,
      multiLevelCategory: convertCategoryToPath(item.multiLevelCategory),
      source: convertCategoryToPath(item.source),
    }))
    return {
      data: convertedData || [],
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
// 属性字典-全量查询
export function queryAllAttributes(param) {
  return request({
    url: 'common/allAttributes',
    method: 'GET',
    param,
  })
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

// 属性字典-获取分类树
export async function getAttributeCategoryEnumTree(ctx) {
  return request(
    {
      url: 'attributeCategory/getEnumTree',
      method: 'GET',
    },
    ctx
  )
}
// 属性字典-获取枚举
export async function getEnum(ctx) {
  return request(
    {
      url: 'attribute/enum',
      method: 'GET',
    },
    ctx
  )
}

// 属性字典-获取全量属性枚举
export async function getAllCategories(ctx) {
  return request(
    {
      url: 'attributeCategory/getAllCategories',
      method: 'GET',
    },
    ctx
  )
}
// 属性字典-获取历史推荐
export async function getHistoryAttributeRecommend(param) {
  return request({
    url: 'attributeCategory/getHistoryAttributeRecommend',
    method: 'POST',
    param,
    signal: param.signal
  })
}

// 属性字典-获取推荐分类
export async function getDifyClassify(param) {
  return request({
    url: 'attributeCategory/getDifyClassify',
    method: 'POST',
    param,
    signal: param.signal
  })
}

export async function getAttributeByCode(param) {
  return request({
    url: 'attribute/detailByCode',
    method: 'GET',
    param,
  })
}

export async function saveDiffLog(param) {
  return request({
    url: 'attributeCategory/saveDiffLog',
    method: 'POST',
    param,
  })
}

export async function remarkEnhance(param) {
  return request({
    url: 'attributeCategory/remarkEnhance',
    method: 'POST',
    param,
  })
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
    loading: true,
  })
}

// 场景管理-测试
export async function testSceneContract(param) {
  return request({
    url: 'eventRouteConfig/debugMatch',
    method: 'POST',
    param,
    showMsg: true,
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
// 场景锲约-批量删除
export async function deleteBySceneIds(param) {
  return request({
    url: 'sceneContract/batchDelete',
    method: 'POST',
    param,
  })
}
//待发布清单-批量添加到待验证清单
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
// 契约管理-数据类型枚举值
export async function getContractDataType(ctx) {
  return request(
    {
      url: 'common/contractDataType',
      method: 'GET',
    },
    ctx
  )
}

/**
 * CP管理-新版场景管理相关数据接口
 */

// 场景配置（不走发布）详情
export async function sceneSettingDetail(param) {
  return request({
    url: 'sceneContract/sceneSettingDetail',
    method: 'GET',
    param,
    showMsg: 'notification',
  })
}
// 保存场景配置（不走发布）
export async function saveSceneSetting(param) {
  return request({
    url: 'sceneContract/saveSceneSetting',
    method: 'POST',
    param,
    showMsg: 'notification',
    loading: true,
  })
}
// 保存基本信息
export async function saveBasicInfo(param) {
  return request({
    url: 'sceneContract/saveBasicInfo',
    method: 'POST',
    param,
    showMsg: 'notification',
    loading: true,
  })
}
// 基本信息详情
export async function basicInfoDetail(param) {
  return request({
    url: 'sceneContract/basicInfoDetail',
    method: 'GET',
    param,
    showMsg: 'notification',
  })
}
// 批量申请上下线
export async function enableBasicInfo(param) {
  return request({
    url: '/sceneContract/enableBasicInfo',
    method: 'POST',
    param,
    showMsg: true,
  })
}
// 查询场景配置（不走发布）历史
export async function getSceneSettingHistory(param) {
  let res = await request({
    url: `sceneContract/sceneSettingHistory/${param?.sceneCode}`,
    method: 'GET',
    param,
  })
  if (res.code === '0') {
    return {
      data: res?.body || [],
      success: true,
      total: res?.body?.length || 0,
    }
  }
  return {
    data: [],
    success: true,
    total: 0,
  }
}
