/**
 * 图配置服务相关接口
 */
import { get, post } from '@/config/request'

// 图配置服务列表
export function getList(param) {
  return post({
    url: 'graphConfig/list',
    param,
  })
}

// 图配置服务详情
export function detail(param) {
  return get({
    url: 'graphConfig/detail',
    param,
    showMsg: true,
  })
}

// 图配置服务保存
export function save(param) {
  return post({
    url: 'graphConfig/save',
    param,
    showMsg: false,
    loading: true,
  })
}

// 图配置服务删除
export function del(param) {
  return post({
    url: 'graphConfig/delete',
    param,
  })
}

// 图配置服务启用/禁用
export function enable(param) {
  return post({
    url: 'graphConfig/enable',
    param,
  })
}
