/*
 * 表单值 <-> 计费配置接口报文 的转换。
 *
 */
import { convertExpressionToStr, convertStrToExpression } from '@/utils/expression'

import { PRICING_FIXED, PRICING_NONE, PRICING_TIERED } from './check'

/** 早期新结构的 operator -> 表单谓词，仅用于兼容读取 */
const OPERATOR_TO_PREDICATE = {
  eq: 'EQUAL',
  ne: 'NOT_EQUAL',
  gt: 'GREATER_THAN',
  gte: 'GREATER_THAN_OR_EQUAL',
  lt: 'LESS_THAN',
  lte: 'LESS_THAN_OR_EQUAL',
  contains: 'CONTAINS',
  in: 'IN',
  isnull: 'IS_NULL',
  isnotnull: 'IS_NOT_NULL',
}

const parseJson = (text) => {
  if (!text) return null
  if (typeof text === 'object') return text
  try {
    return JSON.parse(text)
  } catch (error) {
    return null
  }
}

/**
 * 表单条件 -> 接口要的条件 JSON 字符串（与业务监控同款嵌套结构）。
 * 没有条件时返回 undefined：计费条件选填，不传表示全量参与计费。
 */
export const toConditionJson = (scope) => {
  if (!scope?.conditions?.length) return undefined
  return convertExpressionToStr(scope)
}

/** 接口条件 JSON 字符串 -> 表单条件；同时兼容早期的扁平结构 */
export const fromConditionJson = (text) => {
  const parsed = parseJson(text)
  if (!parsed) return { expr: '', conditions: [] }

  if ((parsed.conditions || []).some((item) => item?.condition)) {
    return convertStrToExpression(typeof text === 'string' ? text : JSON.stringify(text))
  }

  return {
    expr: parsed.expression ?? parsed.expr ?? '',
    conditions: (parsed.conditions || []).map((item) => {
      const operator = String(item?.operator ?? '')
      return {
        id: item?.id ?? '',
        // 早期结构没有字段类型，用默认值补齐表单
        field_type: 'STRING',
        field_value: item?.leftValue ?? '',
        predicate: OPERATOR_TO_PREDICATE[operator.toLowerCase()] || operator,
        values_type: 'FIXED',
        values_value: item?.rightValue ?? '',
      }
    }),
  }
}

/** 金额转数字：接口要 number，表单里是字符串 */
const toAmount = (value) => {
  const text = String(value ?? '').trim()
  if (!text) return null
  const num = Number(text)
  return Number.isFinite(num) ? num : null
}

/** 次数转数字；结束次数留空表示不封顶，传 null */
const toCount = (value) => {
  const text = String(value ?? '').trim()
  if (!text) return null
  const num = Number(text)
  return Number.isInteger(num) ? num : null
}

const toDateText = (value) => {
  if (!value) return undefined
  if (typeof value === 'string') return value.slice(0, 10)
  if (typeof value?.format === 'function') return value.format('YYYY-MM-DD')
  return undefined
}

/**
 * 表单值 -> /billing/config/save 报文。
 * 规则没有 ID，每次保存按提交的列表整体覆盖；countPeriod 与原型一致，所有模式都提交。
 * @param {object} values 表单值
 * @param {string} serviceId 服务 ID
 */
export const toBillingConfigPayload = (values, serviceId) => {
  const rules = values?.pricingRules || []
  // 币种在服务级：取第一条配了金额的规则的币种
  const currency = rules.find((rule) => rule?.pricing !== PRICING_NONE && rule?.currency)?.currency

  return {
    serviceId,
    currency: currency || undefined,
    billingCondition: toConditionJson(values?.billingScope),
    rules: rules.map((rule) => {
      const payload = {
        pricingType: rule.pricing,
        countPeriod: rule.countPeriod,
        effectiveStart: toDateText(rule.effectiveStart),
        effectiveEnd: toDateText(rule.effectiveEnd),
      }

      if (rule.pricing === PRICING_FIXED) {
        payload.unitPrice = toAmount(rule.fixedPrice)
      }
      if (rule.pricing === PRICING_TIERED) {
        payload.tiers = (rule.tiers || []).map((tier, index) => ({
          tierNo: index + 1,
          startCount: toCount(tier.start),
          endCount: toCount(tier.end),
          unitPrice: toAmount(tier.price),
        }))
      }
      return payload
    }),
    statItems: (values?.statisticsItems || []).map((item) => {
      const payload = {
        statItemName: String(item.name ?? '').trim(),
        condition: toConditionJson(item.scope),
      }
      if (item.billingItemId) payload.billingItemId = item.billingItemId
      return payload
    }),
    auditNote: values?.auditNote || undefined,
  }
}

/**
 * 接口响应体 -> 表单值。
 * 币种在服务级，回填时下发到每条收费规则上，便于表单按规则展示。
 */
export const fromBillingConfigBody = (body) => {
  const currency = body?.currency || undefined

  return {
    billingScope: fromConditionJson(body?.billingCondition),
    pricingRules: (body?.rules || []).map((rule) => ({
      pricing: rule.pricingType,
      currency,
      countPeriod: rule.countPeriod || 'TOTAL',
      fixedPrice:
        rule.pricingType === PRICING_FIXED && rule.unitPrice != null
          ? String(rule.unitPrice)
          : undefined,
      tiers: (rule.tiers || []).map((tier) => ({
        start: tier.startCount != null ? String(tier.startCount) : '',
        end: tier.endCount != null ? String(tier.endCount) : '',
        price: tier.unitPrice != null ? String(tier.unitPrice) : '',
      })),
      effectiveStart: rule.effectiveStart,
      effectiveEnd: rule.effectiveEnd,
    })),
    statisticsItems: (body?.statItems || []).map((item) => ({
      billingItemId: item.billingItemId,
      name: item.statItemName,
      scope: fromConditionJson(item.condition),
    })),
  }
}
