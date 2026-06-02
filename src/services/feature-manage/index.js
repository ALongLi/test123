/**
 * 特征平台相关接口
 */
import { requestNSE as request, requestNSEBlob as requestBlob } from '@/config/request'
// 特征-删除
export async function deleteFeature(param) {
  return request({
    url: 'feature/delete',
    method: 'POST',
    param,
    showMsg: true,
  })
}
// 特征-申请上下线
export async function applyEnable(param) {
  return request({
    url: 'feature/enable',
    method: 'POST',
    param,
    showMsg: true,
  })
}
// 特征-共享
export async function share(param) {
  return request({
    url: 'feature/share',
    method: 'POST',
    param,
    showMsg: false,
  })
}
// 特征-保存
export async function saveFeature(param) {
  return request({
    url: 'feature/save',
    method: 'POST',
    param,
  })
}
// 特征-更新
export async function updateFeature(param) {
  return request({
    url: 'feature/update',
    method: 'POST',
    param,
  })
}
// 特征-详情
export async function getDetail(param) {
  return request({
    url: 'feature/detail',
    method: 'GET',
    param,
    showMsg: true,
  })
}
//  特征-列表
export async function getFeatureList(param) {
  let res = await request({
    url: 'feature/list',
    method: 'POST',
    param,
    showMsg: true,
  })
  if (res.code === '0') {
    return {
      data: res.body?.data || [],
      success: true,
      total: res.body?.totalCount || 0,
    }
  }
  return {
    data: [],
    success: true,
    total: 0,
  }
}
// 特征-编辑器所有数据 - 特征、函数、数据视图
export async function getEditorData(param) {
  return request({
    url: 'feature/editorData',
    method: 'POST',
    showMsg: true,
    param
  })
}
// 特征-批量导入下载导入明细
export async function importDetails(param) {
  return requestBlob({
    url: `feature/importDetails/${param?.fileId}`,
    method: 'get',
    showMsg: true,
  })
}
//  特征分类-列表
export async function getList(param) {
  let res = await request({
    url: 'feature-category/list',
    method: 'POST',
    param,
    showMsg: true,
  })
  if (res.code === '0') {
    return {
      data: res.body?.data || [],
      success: true,
      total: res.body?.totalCount || 0,
    }
  }
  return {
    data: [],
    success: true,
    total: 0,
  }
}
// 特征分类-保存
export async function save(param) {
  return request({
    url: 'feature-category/save',
    method: 'POST',
    param,
    showMsg: true,
  })
}
// 特征分类-更新
export async function update(param) {
  return request({
    url: 'feature-category/update',
    method: 'POST',
    param,
    showMsg: true,
  })
}
// 特征分类-删除
export async function deleteById(param) {
  return request({
    url: `feature-category/delete/${param.fcNo}`,
    method: 'GET',
    param,
    showMsg: true,
  })
}
// 特征分类-特征分类树形下拉框
export async function getTreeData(param, ctx) {
  return request(
    {
      url: `feature-category/featureTreeData`,
      method: 'GET',
      showMsg: true,
      param,
    },
    ctx
  )
}
//待发布清单
export async function addRelease(param) {
  return request({
    url: 'configs/rule/shopping-cart/add',
    method: 'POST',
    param,
    showMsg: true,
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
//待发布清单-批量更新风险域
export async function batchUpdatDomain(param) {
  return request({
    url: 'feature/batchUpdateDomain',
    method: 'POST',
    param,
    showMsg: false,
  })
}

// 历史版本发布单-保存前检查
export async function checkBeforeSave(param) {
  return request({
    url: 'release/rollback/checkBeforeSave',
    method: 'GET',
    param,
    showMsg: true,
  })
}
// 历史版本发布单-复制历史版本并发布
export async function copyReleaseAndAddCart(param) {
  return request({
    url: 'release/rollback/copyReleaseAndAddCart',
    method: 'GET',
    param,
    showMsg: true,
  })
}

// 重新创建发布单-保存前检查
export async function checkBeforeReCreate(param) {
  return request({
    url: 'release/rollback/checkBeforeReCreate',
    method: 'GET',
    param,
    showMsg: false,
  })
}

// 重新创建发布单-回滚历史版本并发布
export async function reCreateAndAddCart(param) {
  return request({
    url: 'release/rollback/releaseOrder/copyReleaseAndAddCart',
    method: 'GET',
    param,
    showMsg: true,
  })
}

//批量回滚发布单
export async function quickRollBackFrom(param) {
  return request({
    url: 'release/rollback/releaseOrder/quickRollBackFrom',
    method: 'GET',
    param,
    showMsg: false,
  })
}

//获取预计回滚的发布单
export async function getRequiredRollbackNos(param) {
  return request({
    url: 'release/rollback/releaseOrder/getRequiredRollbackNos',
    method: 'GET',
    param,
    showMsg: false,
  })
}
