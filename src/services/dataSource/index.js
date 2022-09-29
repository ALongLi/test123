/**
 * 数据源管理相关接口
 */
import { request } from '@/config/request'

export function query(param) {
  let opts = {
    url: 'source/cp/query',
    param,
  }
  return request(opts)
}

export function add(param) {
  let opts = {
    url: 'source/cp/add',
    param,
  }
  return request(opts)
}

export function edit(param) {
  let opts = {
    url: 'configs/expression/mock',
    param,
    showMsg: true,

  }
  return request(opts)
}

export async function getDetail(param) {
  let opts = {
    url: 'source/cp/detail',
    method: 'GET',
    param,
    showMsg: true,

  }
  return request(opts)
}

/**
 * @desc 数据源操作 上线，下线
 * @param {*} param
 */
export function operate(param) {
  let opts = {
    url: 'source/cp/op',
    param,
  }
  return request(opts)
}

export function sqlParse(param) {
  let opts = {
    url: 'source/cp/parse',
    param,
    showMsg: true,

  }
  return request(opts)
}
export async function getCpList(param={}) {
  let opts = {
    url: 'source/cp/getCPInfo',
    method: 'GET',
    param,
    showMsg: true,

  }
  return request(opts)
}
export async function getSampleJSON(param={}) {
  let opts = {
    url: 'source/cp/getSampleJSON',
    method: 'POST',
    param,
    showMsg: true,
  }
  return request(opts)
}
