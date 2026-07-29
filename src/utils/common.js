import { message } from 'antd'
import cloneDeep from 'lodash/cloneDeep'
import { getCookie } from '@ctrip/nfes-util'

import { getEnv } from './env'
import { FlowNodeType } from '@/config/ruleTypeEnum'

//获取fat环境 fat78,fat78等
export function getFatEnv() {
  let fatEnv = ''
  const href = window.location.href
  //const href='window'
  const fat = href.match(/\w+.(\w+)\.qa\.nt\.ctripcorp\.com/)
  if (fat && fat.length > 1) {
    fatEnv = fat[1]
  }
  return fatEnv
}

//数组去重
export function uniqueArr(arr) {
  if (!Array.isArray(arr)) {
    console.log('type error!')
    return []
  }
  return Array.from(new Set(arr))
}

//数组转化成对象
export function formatArrToObj(arr) {
  let obj = {}
  if (!Array.isArray(arr)) {
    console.log('type error!')
    return {}
  }
  for (let item of arr) {
    obj[item] = item
  }
  return obj
}

//判断数组是否有重复元素
export function existRepeatingElement(arr) {
  let sortedArr = arr.sort()
  for (let i = 0; i < sortedArr.length; i++) {
    if (sortedArr[i] == sortedArr[i + 1]) {
      return true
    }
  }
  return false
}

/*
   生成一个区间的随机数，调用示例
   randomNum(10) 取0-9的随机数
   randomNum(1,10) 取1-9的随机数
*/
export function randomNum(minNum, maxNum) {
  switch (arguments.length) {
    case 1:
      return parseInt(Math.random() * minNum)
    case 2:
      return parseInt(Math.random() * (maxNum - minNum + 1))
    default:
      return 0
  }
}

export function getSSOKey(req = {}) {
  const env = getEnv(req)
  let ssoKey = 'rsk-sso-token'
  if (env != 'pro') {
    ssoKey = 'rsk-sso-token-test'
  }
  return ssoKey
}
export function getAuthDomainKey(req = {}) {
  const env = getEnv(req)
  let authDomainKey = 'auth-Domain-pro'
  if (env !== 'pro') {
    authDomainKey = 'auth-Domain-test'
  }
  return authDomainKey
}

export function getWorkDomain() {
  const authDomainKey = getAuthDomainKey() //取风险域的key名
  const workDomain = JSON.parse(decodeURIComponent(getCookie(authDomainKey) || '{}')).code
  return workDomain
}
export const riskPublishTypeKey = 'risk-publishType'

export function getThousandNum(num) {
  if (num === 0) {
    return '0'
  }
  let str = ''
  while (num > 0) {
    let numStr = num.toString()
    str = ',' + numStr.slice(numStr.length - 3) + str
    num = Math.floor(num / 1000)
  }
  return str.slice(1)
}

// 校验括号是否匹配
export function bracketsIsMatch(str) {
  if (!str) {
    return true
  }
  let n = 0

  for (let i = 0, len = str.length; i < len; i++) {
    let s = str.charAt(i)
    if (s === ')') {
      if (n === 0) {
        return false
      }
      n--
    } else if (s === '(') {
      n++
    }
  }
  return n === 0
}

// /**
//  * 删除URL中指定search参数,会将参数值一起删除
//  * @param {string} url 地址字符串
//  * @param {array} aParam 要删除的参数key数组，如['name','age']
//  * @return {string} 返回新URL字符串
//  * //删除url中ticket参数
//  */
// export function ridUrlParam(url, aParam) {
//   aParam.forEach((item) => {
//     const fromindex = url.indexOf(`${item}=`) //必须加=号，避免参数值中包含item字符串
//     if (fromindex !== -1) {
//       // 通过url特殊符号，计算出=号后面的的字符数，用于生成replace正则
//       const startIndex = url.indexOf('=', fromindex)
//       const endIndex = url.indexOf('&', fromindex)
//       const hashIndex = url.indexOf('#', fromindex)

//       let reg
//       if (endIndex !== -1) {
//         // 后面还有search参数的情况
//         const num = endIndex - startIndex
//         reg = new RegExp(`${item}=.{${num}}`)
//         url = url.replace(reg, '')
//       } else if (hashIndex !== -1) {
//         // 有hash参数的情况
//         const num = hashIndex - startIndex - 1
//         reg = new RegExp(`&?${item}=.{${num}}`)
//         url = url.replace(reg, '')
//       } else {
//         // search参数在最后或只有一个参数的情况
//         reg = new RegExp(`&?${item}=.+`)
//         url = url.replace(reg, '')
//       }
//     }
//   })
//   const noSearchParam = url.indexOf('=')
//   if (noSearchParam === -1) {
//     url = url.replace(/\?/, '') // 如果已经没有参数，删除？号
//   }
//   return url
// }
/**
 * enumMap 后端返回枚举值
 */
export const getEnumMap = (enumMap = [], text = 'value') => {
  let newEnumMap = {}
  enumMap.forEach((item) => {
    if (item?.key) {
      newEnumMap[item?.key] = {
        text: item?.[text],
      }
    }
  })
  return newEnumMap
}

// 处理eventPoint数组
export const getNewEnumMap = (enumMap = []) => {
  let newEnumMap = {}
  enumMap.forEach((item) => {
    if (item?.key) {
      newEnumMap[item?.key] = {
        text: item?.desc,
      }
    }
  })
  return newEnumMap
}
export const convertListToMap = (keyName, valueName, list = []) => {
  let map = {}
  list.forEach((item) => {
    const key = item[keyName]
    const val = item[valueName]
    map[key] = val
  })
  return map
}
/**
 * enumMap 后端返回枚举值
 */
export const getEnumList = (enumMap = [], labelName = 'value') => {
  let newEnumList = []
  enumMap.forEach((item) => {
    newEnumList.push({
      value: item.key,
      label: item[labelName],
    })
  })
  return newEnumList
}

// 校验字符串是否由小写字母、数字、下划线组成
export function isQualified(str) {
  if (!str) {
    return false
  }
  let regu = /^[a-z][a-z0-9_]{2,63}$/
  return regu.test(str)
}
// 校验字符串是否由小写字母、数字、下划线组成(以字母开头,最少3位)
export function isQualifiedCp(str) {
  if (!str) {
    return false
  }
  let regu = /^[a-z]+[a-z0-9_]+$/
  return regu.test(str)
}
export const checkQualified = async (
  _,
  val,
  callback,
  msg = '请输入小写字母、数字、下划线(以字母开头,最少3位)'
) => {
  console.log(isQualified(val), val)
  if (val && val.length > 64) {
    return Promise.reject(new Error('长度不能超过64位'))
  }
  if (isQualified(val)) {
    return Promise.resolve()
  } else {
    return Promise.reject(new Error(msg))
  }
}
export const checkQualifiedCp = async (
  _,
  val,
  callback,
  msg = '请输入小写字母、数字、下划线(以字母开头,最少3位)'
) => {
  if (isQualifiedCp(val)) {
    return Promise.resolve()
  } else {
    return Promise.reject(new Error(msg))
  }
}

// Attribute("attribute", "属性"), //属性
// Scene("scene","场景"),
// Feature("feature", "特征"),  //特征
// Model("model", "模型"),  //模型
// View("view", "视图"),  //视图
// Function("function", "函数"),  //函数
// FastRule("fastRule", "快速规则"),  //快速规则
// DeepRule("deepRule", "深度规则"),  //深度规则
// RuleSet("ruleSet", "规则集"),  //规则集
// DecisionFlow("decisionFlow", "决策流"),  //决策流
// CUSTOM_DECISION("custom_decision", "自定义决策结果"), //自定义决策结果
// COUNTER_FLOW_DATA("counter_flow_data", "counter流量配置"),
// MasterDecisionFlow("masterDecisionFlow", "主决策流"),//主决策流
// FlowSelector("flowSelector", "选择器"),
// IdentificationTree("identificationTree", "识别子流"),
// DecisionIndicator("decisionIndicator", "决策指标"),
// DecisionTree("decisionTree", "决策子流"),
// Action("action", "决策动作"),
// DECISION_TABLE("decision_table", "决策表"),
// RiskContract("risk_contract", "业务契约"),
// NseMergeData("nseMergeData","数据合并"),
// StandardAttribute("standardAttribute","标准属性"),
// ContractAttributes("contractAttributes","契约属性概览"),
// ComplexAttribute("complexAttribute","拼接属性"),
// SystemAttribute("systemAttribute","系统属性")
export const ruleTypeEnum = {
  attribute: { text: '属性', link: '/cp-manager/attribute' },
  scene: { text: '场景', link: '/cp-manager/scene-manage' },
  feature: { text: '特征', link: '/feature-manage/feature' },
  model: { text: '模型', link: '/model-platform/model' },

  view: { text: '视图', link: '/feature-manage/data-view' },
  function: { text: '函数', link: '/feature-manage/func' },
  fastRule: { text: '快速规则', link: '/strategy-manage/rule-speed' },
  deepRule: { text: '深度规则', link: '/strategy-manage/rule-depth' },
  ruleSet: { text: '规则集', link: '/strategy-manage/rule-depths' },
  decisionFlow: { text: '决策流', link: '/strategy-manage/decision-flow' },
  expression: { text: '表达式', link: '' },
  custom_decision: { text: '自定义决策结果', link: '/strategy-manage/custom-decision' },
  template: { text: '模板', link: '' },
  counter_flow_data: { text: 'counter流量配置', link: '/counter' },
  masterDecisionFlow: { text: '决策主流', link: '/flow/deciFlow' },
  flowSelector: { text: '决策流选择器', link: '/flow/selector' },
  identificationTree: { text: '识别树', link: '/flow/recognition' },
  decisionIndicator: { text: '决策指标', link: '/flow/indicator/detailsView' },
  decisionTree: { text: '决策树', link: '/flow/deciTree' },
  action: { text: '决策动作', link: '' },
  decision_table: { text: '决策表', link: '/decision-table' },
  wide_table: { text: '实时宽表', link: '/wide-table' },
  risk_contract: { text: '业务契约', link: '/cp-manager/contract-business' },
  nseMergeData: { text: '数据合并', link: '/cp-manager/data-merge' },
  standardAttribute: { text: '标准属性', link: '/cp-manager/attrbute-script' },
  contractAttributes: { text: '契约属性概览', link: '/cp-manager/contract-manage' },
  complexAttribute: { text: '拼接属性', link: '/cp-manager/attrbute-complex' },
  systemAttribute: { text: '系统属性', link: '/cp-manager/attrbute-system' },
  counter: { text: 'counter流量统计', link: '/counter' },
  completionRule: { text: '补齐规则', link: '/strategy-manage/completion/rule' },
  pushAction: { text: 'Action推送规则', link: '/strategy-manage/push-action' },
  commonPushAction: { text: '统一Action推送配置', link: '/strategy-manage/push-config' },
  experimentConfig: { text: '实验配置', link: '/experiment' },
  eventRouteConfig: { text: '事件路由配置', link: '/cp-manager/engine-switch' },
}

export function deepClone(data) {
  const map = new WeakMap()

  const isObjType = (obj, type) => {
    if (typeof obj !== 'object') return false
    return Object.prototype.toString.call(obj) === `[object ${type}]`
  }

  const _clone = (target) => {
    if (target === null) return null
    if (target !== target) return NaN
    if (typeof target !== 'object') return target

    let base

    // 对正则对象做特殊处理
    if (isObjType(target, 'RegExp')) return new RegExp(target.source, target.flags)
    // 对Date对象做特殊处理
    if (isObjType(target, 'Date')) return new Date(target.getTime())

    base = isObjType(target, 'Array') ? [] : {}

    // 处理循环引用
    if (map.get(target)) return map.get(target)
    map.set(target, base)

    for (let i in target) {
      base[i] = _clone(target[i])
    }

    return base
  }

  return _clone(data)
}

export const getDetailLink = (ruleType, ruleNo = '') => {
  let link = ruleTypeEnum[ruleType]?.link
  let noDetailArr = ['attribute']
  if (noDetailArr.includes(ruleType)) {
    return link
  }
  // if (ruleType === 'scene') {
  //   return `${link}/detailsView?sceneCode=${ruleNo}&type=view`
  // }
  if (!link) return ''
  return `${link}/detailsView?ruleNo=${ruleNo}`
}

const filterBy = (item, roles = []) => {
  if (!item.role && !item?.children) {
    return true
  } else {
    if (typeof item.role === 'string') {
      return roles?.includes(item.role) || false
    }
    return [...roles].some((role) => item.role?.includes(role))
  }
}

export function filterMenuRoutes(roles, data, predicate = filterBy) {
  const nodes = cloneDeep(data)
  // 如果已经没有节点了，结束递归
  if (!(nodes && nodes.length)) {
    return
  }
  const newChildren = []
  for (const node of nodes) {
    if (!node?.hidden) {
      if (predicate(node, roles)) {
        // 如果自己（节点）符合条件，直接加入到新的节点集
        // newChildren.push(node)
        // 根据递归调用 filterRoutes() 的返回值来判断
        const subs = filterMenuRoutes(roles, node.children, predicate)
        // 以下两个条件任何一个成立，当前节点都应该加入到新子节点集中
        // 1. 子孙节点中存在符合条件的，即 subs 数组中有值
        // 2. 自己本身符合条件
        if ((subs && subs.length) || predicate(node, roles)) {
          subs?.forEach((item) => {
            if (node.path && node.path[0] !== '/') {
              item.path = '/' + node.path + '/' + item.path
              item.key = item.key || item.path

              if (item.children) {
                item?.children?.forEach((child) => {
                  child.path = '/' + node.path + child.path
                  child.key = child.key || child.path
                })
              }
            } else {
              item.path = node.path + '/' + item.path
              item.key = item.key || item.path
            }
          })
          node.children = subs
          newChildren.push(node)
        }
        // 并接着处理其 children,（因为父节点符合，子节点一定要在，所以这一步就不递归了）
        //   node.children = filterRoutes(node.children, predicate)
      } else {
        // 如果自己不符合条件，需要根据子集来判断它是否将其加入新节点集

        // 根据递归调用 filterRoutes() 的返回值来判断
        const subs = filterMenuRoutes(roles, node.children, predicate)
        // 以下两个条件任何一个成立，当前节点都应该加入到新子节点集中
        // 1. 子孙节点中存在符合条件的，即 subs 数组中有值
        // 2. 自己本身符合条件
        if ((subs && subs.length) || predicate(node, roles)) {
          subs?.forEach((item) => {
            if (!node.path) node.path = ''
            if (node.path && node.path[0] !== '/') {
              item.path = '/' + node.path + '/' + item.path
              item.key = item.key || item.path
              if (item.children) {
                item.children?.forEach((child) => {
                  child.path = '/' + node.path + child.path
                  child.key = child.key || child.path
                })
              }
            } else {
              item.path = node.path + '/' + item.path
              item.key = item.key || item.path
            }
          })
          node.children = subs
          newChildren.push(node)
        }
      }
    }
  }
  return newChildren
}

//生成uuid
export function generateUUID() {
  var d = new Date().getTime()
  if (window.performance && typeof window.performance.now === 'function') {
    d += performance.now() //use high-precision timer if available
  }
  var uuid = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    var r = (d + Math.random() * 16) % 16 | 0
    d = Math.floor(d / 16)
    return (c == 'x' ? r : (r & 0x3) | 0x8).toString(16)
  })
  return uuid
}

export function msgTip(status = 0, msg) {
  if (status != 0) {
    message.error(msg)
  } else {
    message.success(msg)
  }
}

//特征批量替换需要用到的详情地址
export function getLinkForRename(type, ruleNo, ruleVersion) {
  let url = ''
  switch (type) {
    case FlowNodeType.FEATURE:
      url = `/feature-manage/feature/detailsView?ruleNo=${ruleNo}&ruleVersion=${ruleVersion}`
      break
    case FlowNodeType.FAST_RULE:
      url = `/strategy-manage/rule-speed/detailsView?ruleNo=${ruleNo}&ruleVersion=${ruleVersion}`
      break
    case FlowNodeType.FLOW_SELECTOR:
      url = `/flow/selector/detailsView?ruleNo=${ruleNo}&ruleVersion=${ruleVersion}`
      break
    case FlowNodeType.IDENTIFICATION_TREE:
      url = `/flow/recognition/detailsView?ruleNo=${ruleNo}&ruleVersion=${ruleVersion}`
      break
    case FlowNodeType.DEEP_RULE:
      url = `/strategy-manage/rule-depth/detailsView?ruleNo=${ruleNo}&ruleVersion=${ruleVersion}`
      break
    case FlowNodeType.DECISION_TREE:
      url = `/flow/deciTree/detailsView?ruleNo=${ruleNo}&ruleVersion=${ruleVersion}`
      break
    case FlowNodeType.CUSTOM_DECISION:
      url = `/strategy-manage/custom-decision/detailsView?ruleNo=${ruleNo}&ruleVersion=${ruleVersion}`
      break
    case FlowNodeType.MODEL:
      url = `/model-platform/model/detailsView?ruleNo=${ruleNo}&ruleVersion=${ruleVersion}`
      break
    case 'FEATURE_MAKEUP':
      url = `/feature-manage/feature/completion/detailsView?ruleNo=${ruleNo}&ruleVersion=${ruleVersion}`
      break
    case 'POST_ROUTE':
      url = `/post-routing/detailsView?ruleNo=${ruleNo}&ruleVersion=${ruleVersion}`
      break
    case 'BACKSTOP_RULE':
      url = `/bottom-online-rule/detailsView?ruleNo=${ruleNo}&ruleVersion=${ruleVersion}`
      break
    case FlowNodeType.PUSH_ACTION:
      url = `/strategy-manage/push-action/detailsView?ruleNo=${ruleNo}&ruleVersion=${ruleVersion}`
      break
    case FlowNodeType.COMMON_PUSH_ACTION:
      url = `/strategy-manage/push-config/detailsView?ruleNo=${ruleNo}&ruleVersion=${ruleVersion}`
      break

    case FlowNodeType.COMPLETION_RULE:
      url = `/strategy-manage/completion/rule/detailsView?ruleNo=${ruleNo}&ruleVersion=${ruleVersion}`
      break
  }
  return url
}

export function convertObjToQuery(obj) {
  let str = ''
  for (var item in obj) {
    if (obj[item] != undefined) {
      str += `${item}=${obj[item]}&`
    }
  }
  return str
}

export function generateid(len = 8, radix = 16) {
  const uuid = generateNoPrefix(len, radix)
  return `node_${uuid}`
}
export function generateNoPrefix(len = 8, radix = 16) {
  const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'.split('')
  const uuid = []
  radix = radix || chars.length

  if (len) {
    for (let i = 0; i < len; i++) uuid[i] = chars[0 | (Math.random() * radix)]
  } else {
    let r
    uuid[8] = uuid[13] = uuid[18] = uuid[23] = '-'
    uuid[14] = '4'
    for (let i = 0; i < 36; i++) {
      if (!uuid[i]) {
        r = 0 | (Math.random() * 16)
        uuid[i] = chars[i === 19 ? (r & 0x3) | 0x8 : r]
      }
    }
  }
  return uuid.join('')
}
export function convertOfflineKeyToMap(offlineKeyRules) {
  let offlineKeyRuleMap = {}
  offlineKeyRules.forEach((keyItem) => {
    offlineKeyRuleMap[
      `${keyItem['ruleNo']}-${keyItem.ruleType}`
    ] = `${keyItem['ruleNo']}-${keyItem.ruleType}`
  })
  return offlineKeyRuleMap
}

//页面是事经谷歌翻译
export function isGoogleTrans() {
  var doc = document.getElementById('current_tenant')
  var font = doc.querySelector('font')
  if (font) {
    //带了font节点，说明是谷歌翻译过的
    return true
  }
  return false
}

export const waitTime = (time) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(true)
    }, time)
  })
}