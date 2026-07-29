/** 性能优化(1d)：稽核 Tab 展示前，将决策结果对象转为 jsonCode 所需的字符串 */
const AUDIT_RESULT_KEYS = [
  'finalResult',
  'finalResultGroupByScene',
  'finalResult4Async',
  'finalResultGroupByScene4Async',
]

export function serializeRiskFactAuditFields(riskFact) {
  if (!riskFact) return false
  let changed = false
  AUDIT_RESULT_KEYS.forEach((key) => {
    const value = riskFact[key]
    if (value != null && typeof value !== 'string') {
      riskFact[key] = JSON.stringify(value)
      changed = true
    }
  })
  return changed
}
