/**
 * CP管理 子契约路由相关数据接口
 */
import { get, post } from '@/services/request'

// 选择器列表查询
export function queryPageList(data) {
  return post({
    url: 'contractSelector/list',
    data,
    showMsg: 'notification',
  })
}

// 选择器详情查询
export function getDetail(params) {
  return post({
    url: 'contractSelector/detail',
    params,
    showMsg: true,
  })
}

// 添加/编辑选择器
export function save(data) {
  return post({
    url: 'contractSelector/edit',
    data,
    showMsg: 'notification',
    loading: true,
  })
}

// 删除选择器
export function deleteById(data) {
  return post({
    url: 'contractSelector/del',
    data,
    showMsg: 'notification',
  })
}

// 选择器申请上下线
export function applyEnable(data) {
  return post({
    url: 'contractSelector/enable',
    data,
    showMsg: 'notification',
  })
}

// 查询可选子契约列表（仅草稿启用状态）
export function querySubContractOptions(params) {
  return get({
    url: 'subContractCondition/querySubContractOptions',
    params,
    showMsg: true,
  })
}

// 测试路由条件（输入报文，返回命中路径）
export function testCondition(data) {
  return post({
    url: 'subContractCondition/test',
    data,
    showMsg: 'notification',
    loading: true,
  })
}
