/**
 * 条件行「右值」与「左值」的类型一致性校验。
 *
 * 右值是自由文本输入，左值的数据类型取自字段树节点的 dataType（小写，如 string/long/double/boolean）。
 * 这里只在能明确判定左值为数值或布尔类型时才判为不符，字符串、日期、Map、List<Map> 及
 * 任何无法识别的类型一律放过 —— 类型枚举由后端下发，宁可漏拦也不要误拦合法配置导致存不下去。
 */

/** 为空、不为空没有右值，不参与类型校验 */
export const NO_RIGHT_VALUE_OPERATORS = ['empty', 'notEmpty']

const INTEGER_TYPES = ['long', 'int', 'integer', 'short', 'byte', 'bigint', 'biginteger']
const DECIMAL_TYPES = ['double', 'float', 'number', 'decimal', 'bigdecimal']
const BOOLEAN_TYPES = ['boolean', 'bool']

const INTEGER_RE = /^[+-]?\d+$/
const DECIMAL_RE = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/

const CHECKERS = {
  integer: { label: '整数', test: (v) => INTEGER_RE.test(v) },
  decimal: { label: '数值', test: (v) => DECIMAL_RE.test(v) },
  // 布尔右值放宽到 1/0，后端两种写法都收
  boolean: {
    label: '布尔值（true/false）',
    test: (v) => ['true', 'false', '1', '0'].includes(v.toLowerCase()),
  },
}

/** 归一化数据类型：统一小写，并剥掉 List<xxx>、xxx[] 等容器，取其元素类型逐项校验 */
export const normalizeDataType = (dataType) => {
  let type = String(dataType ?? '')
    .trim()
    .toLowerCase()
  const container = type.match(/^(?:list|array|set|collection)\s*[<([]\s*([^>)\]]+)\s*[>)\]]$/)
  if (container) {
    type = container[1].trim()
  }
  const suffixArray = type.match(/^([a-z]+)\[\]$/)
  if (suffixArray) {
    type = suffixArray[1]
  }
  return type
}

const getChecker = (dataType) => {
  const type = normalizeDataType(dataType)
  if (INTEGER_TYPES.includes(type)) return CHECKERS.integer
  if (DECIMAL_TYPES.includes(type)) return CHECKERS.decimal
  if (BOOLEAN_TYPES.includes(type)) return CHECKERS.boolean
  return null
}

/**
 * 校验右值是否匹配左值的数据类型
 * @param {object} param
 * @param {string} param.dataType 左值的数据类型
 * @param {string} param.operator 运算符 code
 * @param {string} param.rightValue 右值
 * @returns {string} 不匹配时返回提示文案；匹配、右值为空或类型无法判定时返回空串
 */
export function getRightValueTypeError({ dataType, operator, rightValue } = {}) {
  if (NO_RIGHT_VALUE_OPERATORS.includes(operator)) return ''
  const checker = getChecker(dataType)
  if (!checker) return ''

  const raw = rightValue === undefined || rightValue === null ? '' : String(rightValue)
  // 右值为空交给必填规则，不在这里重复报错
  if (raw.trim() === '') return ''

  // in/notIn 等集合运算符的右值是逗号分隔的多个值，逐项校验
  const hasInvalid = raw
    .split(',')
    .map((item) => item.trim())
    .some((item) => item === '' || !checker.test(item))
  if (!hasInvalid) return ''

  return `右值与左值类型（${normalizeDataType(dataType)}）不符，应填${checker.label}`
}
