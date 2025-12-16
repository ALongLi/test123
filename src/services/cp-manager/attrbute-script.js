/**
 * CP管理 标准属性管理相关数据接口
 */
import { requestNSE as request } from '@/config/request'
// 列表查询
export async function queryPageListNew(param) {
  let res = await request({
    url: 'standardAttribute/page',
    method: 'POST',
    param,
    showMsg: 'notification',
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

export async function queryPageList(param) {
  let res = await request({
    url: 'standardAttribute/page',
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
// 保存
export async function save(param) {
  return request({
    url: 'standardAttribute/save',
    method: 'POST',
    param,
  })
}
// 批量申请上下线
export async function applyEnable(param) {
  return request({
    url: 'standardAttribute/enable',
    method: 'POST',
    param,
    showMsg: 'notification',
  })
}
// 详情
export async function getDetail(param) {
  return request({
    url: 'standardAttribute/detail',
    method: 'POST',
    param,
    showMsg: true,
  })
}
// 删除
export async function deleteById(param) {
  return request({
    url: 'standardAttribute/delete',
    method: 'POST',
    param,
    showMsg: 'notification',
  })
}
// 编辑器所有数据 - 特征、函数、数据视图
export async function getEditorData(param) {
  return request({
    url: 'feature/editorData',
    method: 'POST',
    showMsg: true,
    param,
  })
}

//确认下线前的血缘检查
export async function confirmDisable(param) {
  return request({
    url: 'standardAttribute/confirmDisable',
    method: 'POST',
    param,
    showMsg: true,
  })
}

// 导出全部数据
export async function exportExcel(param) {
  return request({
    url: 'standardAttribute/exportExcel',
    method: 'POST',
    param,
    responseType: 'blob',
    showMsg: 'notification',
  })
}
// 批量导入场景
export async function batchImportScene(param) {
  return request({
    url: 'standardAttribute/batchImportScene',
    method: 'POST',
    param,
    showMsg: 'notification',
  })
}
// 场景一键移除
export async function batchRemoveScene(param) {
  return request({
    url: 'standardAttribute/batchRemoveScene',
    method: 'POST',
    param,
    showMsg: 'notification',
  })
}
// 获取Cp点下的场景  不包括被禁用的场景
export async function getAllScenesInCp(param) {
  return request({
    url: 'common/getAllScenesInCp',
    method: 'GET',
    param,
    showMsg: true,
  })
}