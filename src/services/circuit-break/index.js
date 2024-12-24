import { requestNSE as request } from '@/config/request'
// 熔断策略配置-列表查询
export async function queryConfigList(param) {
  let res = await request({
    url: 'circuit-breaker/nse/circuit-break/queryList',
    method: 'POST',
    param,
    showMsg: true,
  })

  if (res.code === '0') {
    return {
      data: res?.body || res?.data || [],
      success: true,
      total: res?.body?.length || res?.data?.length,
    }
  }
  return {
    data: [],
    success: true,
    total: 0,
  }
}

//批量启用/禁用
export async function bacthEnable(param) {
  return request({
    url: 'circuit-breaker/nse/circuit-break/batchEnableSwitch',
    method: 'POST',
    param,
    showMsg: true,
  })
}

//保存熔断配置--编辑/新增 saveCircuit
export async function saveCircuit(param) {
  return request({
    url: 'circuit-breaker/nse/circuit-break/save',
    method: 'POST',
    param,
  })
}

//通过id获取详情
export async function getDetailById(id) {
  return request({
    url: `circuit-breaker/nse/circuit-break/getById/${id}`,
    method: 'GET',
    showMsg: false,
  })
}

//获取采样列表 getSampleList
export async function getSampleList(param) {
  return request({
    url: 'circuit-breaker/nse/circuit-break/sample/queryList',
    method: 'POST',
    param,
    showMsg: false,
  })
}

//查询已熔断列表queryFusedConfigList
export async function queryFusedConfigList(param) {
  let res = await request({
    url: 'circuit-breaker/nse/circuit-break/fused-config/queryList',
    method: 'POST',
    param,
    showMsg: true,
  })

  if (res.code === '0') {
    return {
      data: res?.body || res?.data || [],
      success: true,
      total: res?.body?.length || res?.data?.length,
    }
  }
  return {
    data: [],
    success: true,
    total: 0,
  }
}

//批量解除熔断 bacthRefuse
export async function bacthRefuse(param) {
  return request({
    url: 'circuit-breaker/nse/circuit-break/batchReleaseRefuse',
    method: 'POST',
    param,
    showMsg: false,
  })
}

//熔断日志
export async function queryLogConfigList(param) {
  let res = await request({
    url: 'circuit-breaker/nse/circuit-break/log/queryList',
    method: 'POST',
    param,
    showMsg: false,
  })
  if (res.code === '0') {
    return {
      data: res?.body || res?.data || [],
      success: true,
      total: res?.body?.length || res?.data?.length,
    }
  }
  return {
    data: [],
    success: true,
    total: 0,
  }
}

// 获取Cp点下所有场景
export async function getAllScenesInCp(param) {
  return request({
    url: 'common/getAllScenesInCp',
    method: 'GET',
    param,
    showMsg: true,
  })
}

// 熔断策略配置-生成熔断配置id
export async function genConfigNo() {
  return request({
    url: 'circuit-breaker/nse/circuit-break/genConfigNo',
    method: 'GET',
    showMsg: true,
  })
}

// 熔断策略配置-获取告警TP群
export async function genTpGroup() {
  return request({
    url: 'circuit-breaker/nse/circuit-break/tp-group/query',
    method: 'GET',
    showMsg: true,
  })
}

//批量删除
export async function bacthDelete(param) {
  return request({
    url: 'circuit-breaker/nse/circuit-break/delete',
    method: 'POST',
    param,
    showMsg: true,
  })
}
