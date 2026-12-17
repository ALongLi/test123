/*
 * 计费配置校验：金额格式、阶梯连续性、规则生效区间、币种一致性、统计项。
 * 组织方式参考 @/components/Expression/check.js —— 校验逻辑与页面渲染分离。
 */

/** 金额模式，取值对齐接口的 pricingType */
export const PRICING_NONE = 'NONE'
export const PRICING_FIXED = 'FIXED'
export const PRICING_TIERED = 'TIERED'

export const PRICING_OPTIONS = [
  { label: '暂不配置金额', value: PRICING_NONE },
  { label: '固定单笔金额', value: PRICING_FIXED },
  { label: '阶梯单笔金额', value: PRICING_TIERED },
]

/** 计费币种，与接口可选值一致 */
export const CURRENCY_OPTIONS = [
  { label: 'CNY 人民币', value: 'CNY' },
  { label: 'USD 美元', value: 'USD' },
  { label: 'EUR 欧元', value: 'EUR' },
  { label: 'HKD 港币', value: 'HKD' },
  { label: 'SGD 新加坡元', value: 'SGD' },
  { label: 'GBP 英镑', value: 'GBP' },
  { label: 'JPY 日元', value: 'JPY' },
]

/** 计费周期，取值对齐接口的 countPeriod；服务累计在规则内不重置，其余按自然周期重置 */
export const COUNT_PERIOD_OPTIONS = [
  { label: '服务累计（规则内不重置）', value: 'TOTAL' },
  { label: '自然日', value: 'DAY' },
  { label: '自然月', value: 'MONTH' },
  { label: '自然年', value: 'YEAR' },
]

/** 规则数、阶梯数、统计项数、统计项名称长度上限 */
export const MAX_PRICING_RULES = 20
export const MAX_TIERS = 20
export const MAX_STATISTICS_ITEMS = 20
export const MAX_STATISTICS_NAME_LENGTH = 100

/** 系统默认统计项，由系统提供，不允许自定义同名 */
export const RESERVED_STATISTICS_NAME = '全部'

/** 金额上限等普通金额：大于 0，最多两位小数 */
export const isValidAmount = (value) => {
  if (value === null || value === undefined) return false
  const text = String(value).trim()
  if (!/^\d+(\.\d{1,2})?$/.test(text)) return false
  const num = Number(text)
  return Number.isFinite(num) && num > 0
}

/** 单价小数位上限：三方按量计费的单价可能很小，如 0.00133 */
export const MAX_UNIT_PRICE_DECIMALS = 6

/** 单价（固定单笔、阶梯单价）：大于 0，最多 6 位小数 */
export const isValidUnitPrice = (value) => {
  if (value === null || value === undefined) return false
  const text = String(value).trim()
  if (!new RegExp(`^\\d+(\\.\\d{1,${MAX_UNIT_PRICE_DECIMALS}})?$`).test(text)) return false
  const num = Number(text)
  return Number.isFinite(num) && num > 0
}

/** 次数：非负整数 */
export const isNonNegativeInteger = (value) => {
  if (value === null || value === undefined) return false
  const text = String(value).trim()
  if (!/^\d+$/.test(text)) return false
  return Number.isSafeInteger(Number(text))
}

/** 结束次数留空表示无上限 */
const isBlank = (value) => value === null || value === undefined || String(value).trim() === ''

/** 日期统一取 YYYY-MM-DD 比较，dayjs 对象与字符串都能进来 */
const toDateText = (value) => {
  if (!value) return ''
  if (typeof value === 'string') return value.slice(0, 10)
  if (typeof value?.format === 'function') return value.format('YYYY-MM-DD')
  return ''
}

/**
 * 阶梯连续性：首档从 0 开始，后档起始 = 前档结束 + 1，仅末档允许无上限。
 * @returns {string} 错误信息，空串表示通过
 */
export const checkTiers = (tiers) => {
  if (!Array.isArray(tiers) || tiers.length === 0) {
    return `请配置 1 至 ${MAX_TIERS} 个阶梯`
  }
  if (tiers.length > MAX_TIERS) {
    return `最多配置 ${MAX_TIERS} 个阶梯`
  }

  let prevEnd = null
  for (let i = 0; i < tiers.length; i++) {
    const tier = tiers[i] || {}
    const prefix = `阶梯 ${i + 1}：`
    const isLast = i === tiers.length - 1
    const noUpperLimit = isBlank(tier.end)

    if (!isNonNegativeInteger(tier.start)) {
      return `${prefix}起始次数须为非负整数`
    }
    if (!noUpperLimit && !isNonNegativeInteger(tier.end)) {
      return `${prefix}结束次数须为非负整数或留空`
    }
    if (!isValidUnitPrice(tier.price)) {
      return `${prefix}单价须大于 0，最多 ${MAX_UNIT_PRICE_DECIMALS} 位小数`
    }

    const start = Number(tier.start)
    const end = noUpperLimit ? Infinity : Number(tier.end)

    if (end < start) {
      return `${prefix}结束次数不能小于起始次数`
    }
    if (i === 0 && start !== 0) {
      return `${prefix}首个阶梯必须从 0 开始`
    }
    if (i > 0 && start !== prevEnd + 1) {
      return `${prefix}区间须与上一阶梯连续，起始次数应为 ${prevEnd + 1}`
    }
    if (!isLast && noUpperLimit) {
      return `${prefix}仅最后一档允许无上限`
    }
    if (isLast && !noUpperLimit) {
      return `${prefix}最后一档结束次数须留空，覆盖后续所有调用`
    }

    prevEnd = end
  }
  return ''
}

/**
 * 单条规则自身校验：金额、周期、生效起止时间。
 * @returns {string} 错误信息，空串表示通过
 */
export const checkOneRule = (rule, index) => {
  const prefix = `规则 ${index + 1}：`
  if (!rule) return `${prefix}配置无效`

  const { pricing, countPeriod, fixedPrice, tiers, effectiveStart, effectiveEnd } = rule

  if (![PRICING_NONE, PRICING_FIXED, PRICING_TIERED].includes(pricing)) {
    return `${prefix}请选择金额配置`
  }
  if (!COUNT_PERIOD_OPTIONS.some((o) => o.value === countPeriod)) {
    return `${prefix}请选择计费周期`
  }

  if (pricing === PRICING_FIXED && !isValidUnitPrice(fixedPrice)) {
    return `${prefix}单笔金额必填，须大于 0，最多 ${MAX_UNIT_PRICE_DECIMALS} 位小数`
  }
  if (pricing === PRICING_TIERED) {
    const tierError = checkTiers(tiers)
    if (tierError) return `${prefix}${tierError}`
  }

  const start = toDateText(effectiveStart)
  const end = toDateText(effectiveEnd)
  if (!start || !end) {
    return `${prefix}生效起止时间必填`
  }
  if (start > end) {
    return `${prefix}生效开始日期不能晚于结束日期（${start} ～ ${end}）`
  }
  return ''
}

/**
 * 多条规则生效区间不得重叠（包含起止日），相邻日期合法。
 * @returns {string} 错误信息，空串表示通过
 */
export const checkRuleDateOverlap = (rules) => {
  const ranges = rules.map((rule, index) => ({
    index,
    start: toDateText(rule?.effectiveStart),
    end: toDateText(rule?.effectiveEnd),
  }))

  for (let i = 0; i < ranges.length; i++) {
    for (let j = i + 1; j < ranges.length; j++) {
      const a = ranges[i]
      const b = ranges[j]
      if (!a.start || !a.end || !b.start || !b.end) continue
      if (a.start <= b.end && b.start <= a.end) {
        return `规则 ${a.index + 1}（${a.start} ～ ${a.end}）与规则 ${b.index + 1}（${b.start} ～ ${b.end}）生效时间重叠，多条规则的生效区间不得重叠`
      }
    }
  }
  return ''
}

/**
 * 服务级币种：只要有一条规则配了金额就必填；全部「暂不配置金额」时不要求。
 * 币种是服务级字段，各规则共用，不存在规则间不一致的情况。
 * @returns {string} 错误信息，空串表示通过
 */
export const checkCurrency = (currency, rules) => {
  const hasAmount = (rules || []).some((rule) => rule && rule.pricing !== PRICING_NONE)
  if (!hasAmount) return ''
  if (!CURRENCY_OPTIONS.some((o) => o.value === currency)) {
    return '请选择计费币种'
  }
  return ''
}

/**
 * 计费规则整体校验。
 * @param {Array} rules 规则列表
 * @param {string} [currency] 服务级币种
 * @returns {string} 错误信息，空串表示通过
 */
export const checkPricingRules = (rules, currency) => {
  if (!Array.isArray(rules) || rules.length === 0) {
    return '请至少配置 1 条计费规则'
  }
  if (rules.length > MAX_PRICING_RULES) {
    return `最多配置 ${MAX_PRICING_RULES} 条计费规则`
  }
  for (let i = 0; i < rules.length; i++) {
    const error = checkOneRule(rules[i], i)
    if (error) return error
  }
  return checkCurrency(currency, rules) || checkRuleDateOverlap(rules)
}

/**
 * 统计项校验：名称必填、唯一、不可占用系统保留名；每项至少 1 条条件。
 * @returns {string} 错误信息，空串表示通过
 */
export const checkStatisticsItems = (items) => {
  if (!items || items.length === 0) return ''
  if (items.length > MAX_STATISTICS_ITEMS) {
    return `最多配置 ${MAX_STATISTICS_ITEMS} 个统计项`
  }

  const names = new Set()
  for (let i = 0; i < items.length; i++) {
    const item = items[i] || {}
    const prefix = `统计项 ${i + 1}：`
    const name = String(item.name ?? '').trim()

    if (!name) return `${prefix}名称不能为空`
    if (name.length > MAX_STATISTICS_NAME_LENGTH) {
      return `${prefix}名称最多 ${MAX_STATISTICS_NAME_LENGTH} 个字符`
    }
    if (name === RESERVED_STATISTICS_NAME) {
      return `${prefix}「${RESERVED_STATISTICS_NAME}」为系统保留名称，请换一个`
    }
    if (names.has(name)) return `${prefix}名称「${name}」重复，统计项名称须唯一`
    names.add(name)

    const conditions = item?.scope?.conditions
    if (!Array.isArray(conditions) || conditions.length === 0) {
      return `${prefix}请至少配置 1 条条件`
    }
  }
  return ''
}
