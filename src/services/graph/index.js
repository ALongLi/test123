/**
 * 流程图工具相关接口
 */
import { get, post } from '@/services/request'

//获取所有表达式
export async function getOperators(param) {
  let map = {},
    list = []
  const operator = await get({
    url: 'expression/operators',
    param,
  })
  if (operator.code == '0') {
    operator.body.forEach((item) => {
      item.key = item.code
      item.desc = item.name
      map[item.code] = item
    })
    list = operator.body
  }
  return {
    map,
    list,
  }
}

//获取所有属性和特征
export async function getAttrFeature(param) {
  let map = {},
    list = []
  const attrFeature = await get({
    url: 'common/getExpressionParameters',
    param,
  })
  if (attrFeature.code == '0') {
    list = attrFeature.body
    attrFeature.body.forEach((item) => {
      item.children.forEach((childrenItem) => {
        if (childrenItem.type == 'node') {
          map[childrenItem.code] = childrenItem
        } else if (childrenItem.type == 'root') {
          childrenItem.children.forEach((threeItem) => {
            if (threeItem.type == 'root') {
              threeItem.children.forEach((last) => {
                map[last.code] = last
              })
            } else if (threeItem.type == 'node') {
              map[threeItem.code] = threeItem
            }
          })
        }
      })
    })
  }
  return {
    map,
    list,
  }
}

//检查表达式
export function expressionCheck(param) {
  return post({
    url: 'expression/simple/check',
    param,
    showMsg: false,
  })
}

//测试表达式
export function conditionTest(param) {
  return post({
    url: 'expression/conditionTest',
    param,
    showMsg: false,
  })
}

//测试表达式
export function conditionTestHis(param) {
  return post({
    url: 'expression/conditionTestHistory',
    param,
    showMsg: false,
  })
}

//批量检查条件表达式
export function batchCheck(param) {
  return post({
    url: 'expression/simple/batchCheck',
    param,
    showMsg: false,
  })
}

//测试表达式
export function expressionTest(param) {
  return post({
    url: 'expression/simple/test',
    param,
    showMsg: false,
  })
}
