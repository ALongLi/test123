/**
 * 决策脚本里的引用：与 CodeEditor 的 Monarch 词法保持一致
 * - **特征编码 -> 特征详情
 * - $属性编码  -> 标准属性详情，属性编码需要拼上 CP 点（std_attr_${cp}_${code}）
 */

export const SCRIPT_REFERENCE_PATTERNS = [
  { regex: /\*\*([a-z][a-z0-9_]{2,63})/g, type: 'feature' },
  { regex: /\$([a-z][a-z0-9_]{2,63})/g, type: 'attribute' },
]

/** CP 点可能是字符串，也可能是接口/状态里的对象，统一取成编码 */
export function normalizeEventPoint(eventPoint) {
  if (!eventPoint) {
    return ''
  }
  if (typeof eventPoint === 'string') {
    return eventPoint
  }
  if (Array.isArray(eventPoint)) {
    return normalizeEventPoint(eventPoint[0])
  }
  return (
    normalizeEventPoint(eventPoint.epNo) ||
    normalizeEventPoint(eventPoint.eventPoint) ||
    normalizeEventPoint(eventPoint.value) ||
    normalizeEventPoint(eventPoint.code)
  )
}

export function buildScriptReferenceUrl(type, code, eventPoint) {
  if (!code) {
    return ''
  }
  if (type === 'feature') {
    return `/feature-manage/feature/detailsView?ruleNo=${encodeURIComponent(code)}`
  }
  const eventPointCode = normalizeEventPoint(eventPoint)
  if (!eventPointCode) {
    return ''
  }
  // 属性编码里 CP 点是小写，页面上下文里拿到的是 CP0001691 这种大写
  return `/cp-manager/attrbute-script/detailsView?ruleNo=${encodeURIComponent(
    `std_attr_${eventPointCode.toLowerCase()}_${code}`
  )}`
}

/** 从脚本文本里解析出可跳转的引用，按脚本中出现的先后顺序返回，同一编码只出现一次 */
export function parseScriptReferences(script, eventPoint) {
  if (!script || typeof script !== 'string') {
    return []
  }
  const matches = []
  SCRIPT_REFERENCE_PATTERNS.forEach(({ regex, type }) => {
    regex.lastIndex = 0
    let matched = regex.exec(script)
    while (matched) {
      matches.push({ type, code: matched[1], index: matched.index })
      matched = regex.exec(script)
    }
  })
  matches.sort((a, b) => a.index - b.index)

  const references = []
  const seen = new Set()
  matches.forEach(({ type, code }) => {
    const url = buildScriptReferenceUrl(type, code, eventPoint)
    const key = `${type}:${code}`
    if (url && !seen.has(key)) {
      seen.add(key)
      references.push({ type, code, url })
    }
  })
  return references
}
