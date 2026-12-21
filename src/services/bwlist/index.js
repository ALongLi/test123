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
    url: 'rsk-bwlist/bw/his',
    param,
  })
}

//获取名单库维度映射接口
export function getQuery2Local(param) {
  let opts = {
    url: 'rsk-bwlist/bw/getDimMap/q2l',
    showMsg: true,
    param,
  }
  return request(opts)
}

export function queryList(param) {
  let opts = {
    url: 'rsk-bwlist/bw/queryBWListDefine',
    showMsg: true,
    param,
  }
  return request(opts)
}

export function delList(param) {
  let opts = {
    url: 'rsk-bwlist/bw/deleteBWList',
    showMsg: true,
    method: 'GET',
    param,
  }
  return request(opts)
}

export function operate(param) {
  let opts = {
    url: 'rsk-bwlist/bw/changeBWListStatus',
    showMsg: false,
    param,
  }
  return request(opts)
}

// 名单库定义  编辑
export function getOriginNameList(sourceNo) {
  if (!sourceNo) return
  let opts = {
    url: 'rsk-bwlist/bw/getOriginNameList?source=' + sourceNo,
    showMsg: false,
    param: {},
  }
  return request(opts)
}
export function getQueryDimension(sourceNo, createOriginListNo = '') {
  if (!sourceNo) return
  let url = 'rsk-bwlist/bw/getSourceFiled?source=' + sourceNo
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
    param: {},
  }
  return request(opts)
}

// bw/getBWList

export function queryBwList(param) {
  let opts = {
    url: 'rsk-bwlist/bw/getBWList',
    showMsg: true,
    param,
  }
  return request(opts)
}

export function addBWList(param) {
  let opts = {
    url: 'rsk-bwlist/bw/addBWList',
    showMsg: true,
    param,
  }
  return request(opts)
}

export function editBWList(param) {
  let opts = {
    url: 'rsk-bwlist/bw/editBWList',
    showMsg: true,
    param,
  }
  return request(opts)
}

export function disableBwList({ bwNo, keyType, value,corp,orderId }) {
  let opts = {
    url: `rsk-bwlist/bw/bwDisable?corp=${corp}`,
    // showMsg: true,
    param: {
      listNo: bwNo,
      keyType,
      keyValue: value,
      orderId
    },
  }
  return request(opts)
}
export function getInputListNo(corps = 'CTRIP') {
  let opts = {
    url: 'rsk-bwlist/bw/getInputListNo',
    showMsg: true,
    param: { corps },
  }
  return request(opts)
}

// 根据名单库编号获取名单维度，POST /bw/getBWListKeyType?listNo=名单编号
// 新版 body 直接是维度数组 [{ keyType, type, desc, multi, enType }]
export function getBWListKeyType(listNo) {
  let opts = {
    url: `rsk-bwlist/bw/getBWListKeyType?listNo=${listNo}`,
    method: 'POST',
    showMsg: true,
  }
  return request(opts)
}

export function getLocalField() {
  let opts = {
    url: 'rsk-bwlist/bw/getLocalField',
    param: {},
  }
  return request(opts)
}

export function getAlreadyConfigScenesNo() {
  let opts = {
    url: 'rsk-bwlist/bw/getAlreadyConfigScenesNo',
    showMsg: true,
    param: {},
  }
  return request(opts)
}

export function getListLibraryInfo(listNo) {
  let opts = {
    url: `rsk-bwlist/bw/getListLibraryInfo?listNo=${listNo}`,
    showMsg: true,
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
    url: `rsk-bwlist/bw/getExtDimension?listNo=${listNo}`,
    showMsg: true,
    param: {},
  }
  return request(opts)
}

export function inputBWList(param) {
  let opts = {
    url: `rsk-bwlist/bw/inputBWList`,
    param,
  }
  return request(opts)
}
export function downloadTemplate(listNo) {
  let opts = {
    url: `rsk-bwlist/bw/downloadTemplate`,
    showMsg: true,
    method: 'GET',
    param: { listNo },
  }
  return requestNSEBlob(opts)
}

export function bwLog(id, bwNo,corp) {
  let opts = {
    url: `rsk-bwlist/bw/log`,
    showMsg: true,
    method: 'POST',
    param: { bwNo, id ,corp},
  }
  return request(opts)
}

export function importDetails(fileId) {
  let opts = {
    url: `rsk-bwlist/bw/downloadImportResult`,
    showMsg: true,
    method: 'GET',
    param: {
      fileId,
    },
  }
  return requestNSEBlob(opts)
}

export function getLocalField2(param) {
  let opts = {
    url: `rsk-bwlist/bw/getLocalField/v2`,
    showMsg: true,
    param,
  }
  return request(opts)
}

// 获取已配置的名单库名单列表-区分名单库加密方式
export function getBWListNoByEnType(param) {
  let opts = {
    url: `rsk-bwlist/bw/getBWListNoByEnType`,
    showMsg: true,
    param,
  }
  return request(opts)
}

// 获取已配置的名单库名单列表-区分名单库加密方式,站点，性质
export function getBWListNoByParams(param) {
  let opts = {
    url: `rsk-bwlist/bw/getBWListNo/v2`,
    showMsg: true,
    param,
  }
  return request(opts)
}

// 名单库场景配置查询
export function queryScenesConfig(param) {
  let opts = {
    url: `rsk-bwlist/bw/queryScenesConfig`,
    showMsg: true,
    param,
  }
  return request(opts)
}

// 名单库定义页面、场景页面 批量启用/禁用
export function changeBWListStatus(param) {
  let opts = {
    url: `rsk-bwlist/bw/changeBWListStatus`,
    showMsg: true,
    param,
  }
  return request(opts)
}

// 新增场景配置
export function addScenesConfig(param) {
  let opts = {
    url: `rsk-bwlist/bw/addScenesConfig`,
    showMsg: true,
    param,
  }
  return request(opts)
}

// 编辑场景配置
export function editScenesConfig(param) {
  let opts = {
    url: `rsk-bwlist/bw/editScenesConfig`,
    showMsg: true,
    param,
  }
  return request(opts)
}

export function operateScenes(param) {
  let opts = {
    url: 'rsk-bwlist/bw/changeBWListStatus',
    showMsg: true,
    param,
  }
  return request(opts)
}
