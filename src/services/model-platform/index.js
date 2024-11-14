/**
 * 模型平台相关接口
 */
import {
  requestNSE as request,
  requestNSEBlob as requestBlob,
  requestNSEBlob,
} from '@/config/request'
import { uploadNSEFileWithUrl as uploadFileWithUrl } from '@/utils/file'

// 模型-测试
export async function testModel(param) {
  return request({
    url: 'model/test',
    method: 'POST',
    param,
  })
}
// 模型-批量添加引擎参数
export async function batchInputValues(param) {
  return request({
    url: 'model/batchInputValues',
    method: 'POST',
    param,
  })
}
// 模型-删除
export async function deleteFeature(param) {
  return request({
    url: 'model/delete',
    method: 'POST',
    param,
    showMsg: true,
  })
}
// 模型-申请上下线
export async function applyEnable(param) {
  return request({
    url: 'model/enable',
    method: 'POST',
    param,
    showMsg: true,
  })
}
// 模型-保存
export async function saveModel(param) {
  return request({
    url: 'model/save',
    method: 'POST',
    param,
  })
}
// 模型-更新
export async function updateModel(param) {
  return request({
    url: 'model/update',
    method: 'POST',
    param,
  })
}
// 模型-详情
export async function getDetail(param) {
  return request({
    url: 'model/detail',
    method: 'GET',
    param,
    showMsg: true,
  })
}
//  模型-列表
export async function getModelList(param) {
  let res = await request({
    url: 'model/list',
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
// 获取模型输入参数下拉框
export async function getModelInputValueTreeDataMap(ctx) {
  return request(
    {
      url: `model/getModelInputValueTreeData`,
      method: 'GET',
      showMsg: true,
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
// model - parse and check the pmml file
export async function parseAndCheckPmml(param) {
  return uploadFileWithUrl({
    url: 'model/parseAndCheckPmml',
    method: 'POST',
    param,
    showMsg: true,
  })
}

// 历史模型列表查询 getHistoryModelList
export async function getHistoryModelList(param) {
  let res = await request({
    url: 'oldModelFile/list',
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
// 自协迭代模型列表查询 getHistoryModelList
export async function getAutoModelList(param) {
  let res = await request({
    url: 'modelFile/list',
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

// 历史模型下载
export async function downloadFile(files) {
  files.map((file) =>
    requestNSEBlob(
      {
        url: 'oldModelFile/download?fileId=' + file?.fileId,
        showMsg: true,
      },
      file?.fileName
    )
  )
}

// 新模型下载
export async function downloadNewModel(files) {
  files.map((file) =>
    requestNSEBlob(
      {
        // url: 'modelFile/download?fileId=' + file?.fileId,
        url: `modelFile/download?fileId=${file?.fileId}&fileName=${file?.fileName}`,
        showMsg: true,
      },
      file?.fileName
    )
  )
}

// 归一化下载
export async function downloadUniformModel(files) {
  files.map((file) =>
    requestNSEBlob(
      {
        url: 'model-uniform-file/download?fileId=' + file?.fileId + '&fileName=' + file?.fileName,
        showMsg: true,
      },
      file?.fileName
    )
  )
}

//  模型归一化文件-列表
export async function getModelUniformList(param) {
  let res = await request({
    url: 'model-uniform-file/list',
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

// model - 解析归一化文件
export async function parseUniformFlie(formdata) {
  return request({
    url: 'model-uniform-file/parse',
    headers: {
      'content-type': 'multipart/form-data',
    },
    method: 'POST',
    data: formdata,
    showMsg: true,
  })
}

// 模型-归一化缓存列表查询
export async function getUniformCacheList(param) {
  return request({
    url: 'model-uniform-file/cache/list',
    method: 'POST',
    param,
  })
}

// 模型-详情
export async function getUniformParamTypes(param) {
  return request({
    url: 'common/modelUniformParamTypes',
    method: 'GET',
    param,
    showMsg: true,
  })
}