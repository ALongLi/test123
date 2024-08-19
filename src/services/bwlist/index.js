/**
 * 名单库相关接口
 */
import { getRequest, get, requestNSE as request, requestNSEBlob } from '@/config/request'

//获取名单库枚举接口 JD /SC
export async function getBWEnum() {
  const body = await getRequest('bw/getBWEnum')
  let businsee = [],
    riskLabel = [],
    riskScene = []
  //枚举类型（0业务线，1风险场景，2风险标签）
  for (let key in body['0']) {
    businsee.push({
      key: `business_${key}`,
      value: parseInt(key),
      desc: body['0'][key],
      label: body['0'][key],
    })
  }
  for (let key in body['1']) {
    riskScene.push({
      key: `riskscene_${key}`,
      value: parseInt(key),
      desc: body['1'][key],
      label: body['1'][key],
    })
  }
  for (let key in body['2']) {
    riskLabel.push({
      key: `risklabel_${key}`,
      value: parseInt(key),
      desc: body['2'][key],
      label: body['2'][key],
    })
  }
  return {
    body: body || {},
    businsee,
    bizLine: businsee,
    riskScene,
    riskLabel,
  }
}
//获取NSE名单库枚举接口 需要用config
export async function getBWNSEEnum(result) {
  const body = result?.body
  // const body = await getEmun()
  let businsee = [],
    riskLabel = [],
    riskScene = []
  //枚举类型（0业务线，1风险场景，2风险标签）
  for (let key in body['0']) {
    businsee.push({
      key: `business_${key}`,
      value: parseInt(key),
      desc: body['0'][key],
      label: body['0'][key],
    })
  }
  for (let key in body['1']) {
    riskScene.push({
      key: `riskscene_${key}`,
      value: parseInt(key),
      desc: body['1'][key],
      label: body['1'][key],
    })
  }
  for (let key in body['2']) {
    riskLabel.push({
      key: `risklabel_${key}`,
      value: parseInt(key),
      desc: body['2'][key],
      label: body['2'][key],
    })
  }
  return {
    body: body || {},
    businsee,
    bizLine: businsee,
    riskScene,
    riskLabel,
  }
}
export async function getHisById(param) {
  return get({
    url: 'bw/his',
    param,
  })
}

//获取名单库维度映射接口
export function getQuery2Local(param) {
  let opts = {
    url: 'bw/getDimMap/q2l',
    showMsg: true,
    urlType: 'old',
    param,
  }
  return request(opts)
}

export function queryList(param) {
  let opts = {
    url: 'bw/queryBWListDefine',
    showMsg: true,
    urlType: 'old',

    param,
  }
  return request(opts)
}

export function delList(param) {
  let opts = {
    url: 'bw/deleteBWList',
    showMsg: true,
    urlType: 'old',
    method: 'GET',
    param,
  }
  return request(opts)
}

export function operate(param) {
  let opts = {
    url: 'bw/changeBWListStatus',
    showMsg: false,
    urlType: 'old',

    param,
  }
  return request(opts)
}

// 名单库定义  编辑
export function getOriginNameList(sourceNo) {
  if (!sourceNo) return
  let opts = {
    url: 'bw/getOriginNameList?source=' + sourceNo,
    showMsg: false,
    urlType: 'old',

    param: {},
  }
  return request(opts)
}
export function getQueryDimension(sourceNo, createOriginListNo = '') {
  if (!sourceNo) return
  let url = 'bw/getSourceFiled?source=' + sourceNo
  let queryDimension = []
  //6:count黑名单,8:offline业务名单库
  if (['6', '8'].includes('' + sourceNo)) {
    if (!createOriginListNo || createOriginListNo.replace(/\s/g, '').length === 0) {
      return { queryDimension, sourceFileds: {} }
    } else {
      url += '&id=' + createOriginListNo
    }
  }
  let opts = {
    url,
    // showMsg: true,
    urlType: 'old',

    param: {},
  }
  return request(opts)
}

// bw/getBWList

export function queryBwList(param) {
  let opts = {
    url: 'bw/getBWList',
    showMsg: true,
    urlType: 'old',

    param,
  }
  return request(opts)
}

export function addBWList(param) {
  let opts = {
    url: 'bw/addBWList',
    urlType: 'old',

    showMsg: true,
    param,
  }
  return request(opts)
}

export function editBWList(param) {
  let opts = {
    url: 'bw/editBWList',
    showMsg: true,
    urlType: 'old',

    param,
  }
  return request(opts)
}

export function disableBwList({ bwNo, keyType, value }) {
  let opts = {
    url: `bw/bwDisable`,
    // showMsg: true,
    urlType: 'old',

    param: {
      listNo: bwNo,
      keyType,
      keyValue: value,
    },
  }
  return request(opts)
}
export function getInputListNo(corp = '0') {
  let opts = {
    url: 'bw/getInputListNo',
    showMsg: true,
    urlType: 'old',

    param: { corp },
  }
  return request(opts)
}

export function getLocalField() {
  let opts = {
    url: 'bw/getLocalField',
    urlType: 'old',

    param: {},
  }
  return request(opts)
}

export function getAlreadyConfigScenesNo() {
  let opts = {
    url: 'bw/getAlreadyConfigScenesNo',
    showMsg: true,
    urlType: 'old',

    param: {},
  }
  return request(opts)
}

export function getListLibraryInfo(listNo) {
  let opts = {
    url: `bw/getListLibraryInfo?listNo=${listNo}`,
    showMsg: true,
    urlType: 'old',

    param: {},
  }
  return request(opts)
}

/**
 * 人工录入-根据名单库编号获取拓展纬度
 * @param {*} listNo
 * @returns
 */
export function getExtDimension(listNo) {
  let opts = {
    url: `bw/getExtDimension?listNo=${listNo}`,
    showMsg: true,
    urlType: 'old',

    param: {},
  }
  return request(opts)
}

export function inputBWList(param) {
  let opts = {
    url: `bw/inputBWList`,
    showMsg: true,
    urlType: 'old',

    param,
  }
  return request(opts)
}

export function downloadTemplate(listNo) {
  let opts = {
    url: `bw/downloadTemplate`,
    showMsg: true,
    method: 'GET',
    urlType: 'old',
    param: { listNo },
  }
  return requestNSEBlob(opts)
}

export function bwLog(id, bwNo) {
  let opts = {
    url: `bw/log`,
    showMsg: true,
    method: 'GET',
    urlType: 'old',
    param: { bwNo, id },
  }
  return request(opts)
}

export function importDetails(fileId) {
  let opts = {
    url: `bw/downloadImportResult`,
    showMsg: true,
    method: 'GET',
    urlType: 'old',

    param: {
      fileId,
    },
  }
  return requestNSEBlob(opts)
}

export function getLocalField2(param) {
  let opts = {
    url: `bw/getLocalField/v2`,
    showMsg: true,
    urlType: 'old',

    param,
  }
  return request(opts)
}

// 获取已配置的名单库名单列表-区分名单库加密方式
export function getBWListNoByEnType(param) {
  let opts = {
    url: `bw/getBWListNoByEnType`,
    showMsg: true,
    urlType: 'old',

    param,
  }
  return request(opts)
}

// 获取已配置的名单库名单列表-区分名单库加密方式,站点，性质
export function getBWListNoByParams(param) {
  let opts = {
    url: `bw/getBWListNo/v2`,
    showMsg: true,
    urlType: 'old',

    param,
  }
  return request(opts)
}

// 名单库场景配置查询
export function queryScenesConfig(param) {
  let opts = {
    url: `bw/queryScenesConfig`,
    showMsg: true,
    urlType: 'old',

    param,
  }
  return request(opts)
}

// 名单库定义页面、场景页面 批量启用/禁用
export function changeBWListStatus(param) {
  let opts = {
    url: `bw/changeBWListStatus`,
    showMsg: true,
    urlType: 'old',

    param,
  }
  return request(opts)
}

// 新增场景配置
export function addScenesConfig(param) {
  let opts = {
    url: `bw/addScenesConfig`,
    showMsg: true,
    urlType: 'old',

    param,
  }
  return request(opts)
}

// 编辑场景配置
export function editScenesConfig(param) {
  let opts = {
    url: `bw/editScenesConfig`,
    showMsg: true,
    param,
    urlType: 'old',
  }
  return request(opts)
}

export function operateScenes(param) {
  let opts = {
    url: 'bw/changeBWListStatus',
    showMsg: true,
    param,
    urlType: 'old',
  }
  return request(opts)
}
