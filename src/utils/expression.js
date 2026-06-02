import { message } from 'antd'
import * as clogging from '@/utils/clogging'

/**
 * 转换表达式为字符串
 * @param {Object} value { expr: ..., conditions: ... }
 * @returns {string} 转换后的字符串
 */
export function convertExpressionToStr(value) {
  if (!value) {
    return `{"expr":"","conditions":[]}`
  }
  let obj = {
    expr: value.expr,
    conditions: [],
  }
  if (value.conditions) {
    value.conditions.map((condition) => {
      if (condition) {
        obj.conditions.push(convertConditionToExprObj(condition))
      }
    })
  }
  return JSON.stringify(obj)
}
export function convertExpressionToStrEmpty(value) {
  if (!value || !value?.expr || value?.conditions?.length == 0) {
    return '{}'
  }
  let obj = {
    expr: value.expr,
    conditions: [],
  }
  if (value.conditions) {
    value.conditions.map((condition) => {
      if (condition) {
        obj.conditions.push(convertConditionToExprObj(condition))
      }
    })
  }
  return JSON.stringify(obj)
}

export function convertConditionToExprObj(value) {
  // {"id":"A","condition":{"field":{"type":"STRING","value":"1"},"predicate":"EQUAL","values":[{"type":"FIXED","value":"2"}]}}
  if (!value) {
    return ''
  }
  let obj = {
    id: value.id,
    condition: {
      field: {
        type: value.field_type,
        value: value.field_value,
      },
      predicate: value.predicate,
      values: [],
    },
  }
  if (value.predicate != 'IS_NULL' && value.predicate != 'IS_NOT_NULL') {
    obj.condition.values.push({
      type: value.values_type,
      value: value.values_value,
    })
  }
  return obj
}

export function convertStrToExpression(str) {
  if (!str) {
    return { expr: '', conditions: [] }
  }
  let obj = {}
  try {
    obj = JSON.parse(str)
  } catch (error) {
    clogging.custom({
      type: 'error',
      title: '工具expression.convertStrToExpression出错',
      message: error.message,
    })
    console.log(`error:'${str}!!!${error}`)
    obj = { expr: '', conditions: [] }
  }

  let expression = {
    expr: obj.expr,
    conditions: [],
  }
  if (obj.conditions) {
    obj.conditions.map((condition) => {
      let model = {
        id: condition.id,
        field_type:
          condition.condition && condition.condition.field ? condition.condition.field.type : '',
        field_value:
          condition.condition && condition.condition.field ? condition.condition.field.value : '',
        predicate: condition.condition ? condition.condition.predicate : '',
        values_type:
          condition.condition && condition.condition.values && condition.condition.values[0]
            ? condition.condition.values[0].type
            : '',
        values_value:
          condition.condition && condition.condition.values && condition.condition.values[0]
            ? condition.condition.values[0].value
            : '',
      }
      expression.conditions.push(model)
    })
  }

  return expression
}

export const getEventPoints = (eventPoints) => {
  return eventPoints.map((ep) => {
    return {
      key: ep.key,
      value: ep.key,
      desc: ep.desc,
    }
  })
}

//将数据处理成andor组件里左值格式
export const formatAndOrLeft = (data = []) => {
  if (data.length < 1) {
    return []
  }
  let list = [],
    map = {}
  const children = data.map((item) => {
    let { value, label, dataType } = item
    dataType = item?.dataType?.toLowerCase()
    const elem = {
      children: [],
      dataType,
      desc: null,
      ruleType: 'ATTRIBUTE',
      shared: false,
      title: `${label}(${dataType})`,
      value: `attr-${value}`,
      type: 'node',
    }
    map[`attr-${value}`] = {
      dataType,
      desc: null,
      name: label,
      ruleType: 'ATTRIBUTE',
      shared: false,
      title: `${label}(${dataType})`,
      type: 'node',
    }
    return elem
  })
  list.push({
    code: 'prop',
    dataType: null,
    desc: '属性',
    key: 'prop',
    name: 'prop',
    riskDomain: null,
    ruleType: null,
    shared: false,
    title: '属性',
    type: 'root',
    value: 'prop',
    children,
  })
  return {
    list,
    map,
  }
}
// 复制方法
export const handleCopyInfo = (text, permission) => {
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard
      .writeText(text) //https下才能用
      .then(() => {
        message.destroy()
        if (permission == 'permission') {
          message.success('权限申请链接复制成功，请粘贴给申请人员使用')
        } else {
          message.success('复制成功')
        }
      })
      .catch((error) => {
        clogging.custom({
          type: 'error',
          title: '工具expression.handleCopyInfo出错',
          message: error.message,
        })
        message.error('复制失败', error)
      })
  } else {
    const textarea = document.createElement('textarea')
    textarea.value = text
    document.body.appendChild(textarea)
    textarea.select()
    document.execCommand('copy')
    document.body.removeChild(textarea)
    message.destroy()
    if (permission == 'permission') {
      message.success('权限申请链接复制成功，请粘贴给申请人员使用')
    } else {
      message.success('复制成功')
    }
  }
}
