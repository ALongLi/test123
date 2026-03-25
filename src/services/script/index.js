/**
 * 脚本提取,测试
 */
import { post, requestNSE } from '@/config/request'

//  脚本提取
export function parse(param) {
  // return post({
  //   url: '/script/parse',
  //   param,
  // })
  return requestNSE({
    url: 'script/parse',
    method: 'POST',
    showMsg: false,
    param,
  })
}

// 测试
export function test(param) {
  return requestNSE({
    url: 'script/test',
    method: 'POST',
    showMsg: false,
    param,
  })
}
// 测试
export function testWithLog(param) {
  return requestNSE({
    url: 'script/testWithDebug',
    method: 'POST',
    showMsg: false,
    param,
    loading: true
  })
}

/** 事件查询日志回溯（与 testWithDebug 的 localVariables 结构一致） */
export function logLogBacktrace(param) {
  return requestNSE({
    url: 'script/logBacktrace',
    method: 'POST',
    showMsg: false,
    param,
    loading: true,
  })
}
// 编译
export function compile(param) {
  return requestNSE({
    url: 'script/compile',
    method: 'POST',
    showMsg: false,
    param,
  })
}

//测试历史
export function testHis(param) {
  return requestNSE({
    url: '/script/testHistory',
    method: 'POST',
    showMsg: false,
    param,
  })
}

// 获取需要展示DSL勾选框的场景列表
export function allSceneNeedDSLConvert() {
  return requestNSE({
    url: 'script/allSceneNeedDSLConvert',
    method: 'POST',
    showMsg: false,
    param: {},
  })
}

// DSL反向转换
export function dslReverseConvert(param) {
  return requestNSE({
    url: 'script/dslReverseConvert',
    method: 'POST',
    showMsg: false,
    param,
  })
}

// DSL转换（一键转Java）
export function dslParseConvert(param) {
  return requestNSE({
    url: 'script/dslParseConvert',
    method: 'POST',
    showMsg: false,
    param,
  })
}

// 用例生成
export function testMockData(param) {
  return requestNSE({
    url: 'script/testMockData',
    method: 'POST',
    showMsg: false,
    param,
    loading: true,
  })
}
