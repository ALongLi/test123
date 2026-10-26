const FEISHU_DOC_HOST_SUFFIXES = ['feishu.cn', 'larksuite.com', 'feishu.net', 'larkenterprise.com']

/** 目前接受知识库文档、普通文档两类链接；后续放开其他类型只需加到这里 */
const SUPPORTED_KIND_KEYS = ['wiki', 'docx']

/** 路径首段 -> 文档类型名称 */
const FEISHU_DOC_KIND = {
  docx: '飞书文档',
  docs: '飞书文档',
  sheets: '飞书表格',
  base: '多维表格',
  wiki: '知识库文档',
  mindnotes: '思维笔记',
  slides: '飞书幻灯片',
  file: '云文件',
  minutes: '飞书妙记',
}

const ZERO_WIDTH_CHARS = /[\u200b-\u200d\ufeff]/g
const TRAILING_PUNCTUATION = /[。，,；;、！!？?…）)】」]+$/
// 链接后面常常直接跟中文（如「…citation点击链接查看」），遇到中文即截断
const URL_IN_TEXT = /https?:\/\/[^\s"'<>）)】」\u4e00-\u9fa5]+/i
const FEISHU_HOST_IN_TEXT = /(?:[a-z0-9-]+\.)*(?:feishu\.cn|larksuite\.com|feishu\.net|larkenterprise\.com)\/[^\s"'<>）)】」\u4e00-\u9fa5]+/i

export const FEISHU_LINK_ERROR_TEXT = {
  EMPTY: '请粘贴飞书文档链接。',
  INVALID_URL: '这看起来不是一个网址。请从飞书文档右上角「分享」里复制链接。',
  NOT_FEISHU: '这不是飞书文档的链接。请确认是否复制错了地址。',
  NOT_DOC: '这个地址不是飞书文档。请打开文档后从「分享」里复制链接，不要复制搜索结果页或文件夹地址。',
  UNSUPPORTED: '仅支持飞书文档、知识库文档链接（…/docx/、…/wiki/），请从文档「分享」里复制链接。',
}

/**
 * 飞书「复制链接」通常会带上分享文案、零宽字符和结尾标点，这里统一提取成干净链接
 */
export function extractFeishuUrl(raw) {
  if (!raw) {
    return ''
  }
  const text = String(raw).replace(ZERO_WIDTH_CHARS, '').trim()
  const withScheme = text.match(URL_IN_TEXT)
  if (withScheme) {
    return withScheme[0].replace(TRAILING_PUNCTUATION, '')
  }
  const withoutScheme = text.match(FEISHU_HOST_IN_TEXT)
  if (withoutScheme) {
    return `https://${withoutScheme[0].replace(TRAILING_PUNCTUATION, '')}`
  }
  return text
}

/**
 * 解析飞书文档链接，errorType 与 FEISHU_LINK_ERROR_TEXT 对应
 */
export function parseFeishuLink(value) {
  const raw = String(value || '').trim()
  if (!raw) {
    return { valid: false, errorType: 'EMPTY' }
  }
  let parsed
  try {
    parsed = new URL(raw)
  } catch (error) {
    return { valid: false, errorType: 'INVALID_URL' }
  }
  if (!['http:', 'https:'].includes(parsed.protocol)) {
    return { valid: false, errorType: 'INVALID_URL' }
  }
  const host = parsed.hostname.toLowerCase()
  const hostMatched = FEISHU_DOC_HOST_SUFFIXES.some(
    (suffix) => host === suffix || host.endsWith(`.${suffix}`)
  )
  if (!hostMatched) {
    return { valid: false, errorType: 'NOT_FEISHU', host }
  }
  const segments = parsed.pathname.split('/').filter(Boolean)
  const kindKey = (segments[0] || '').toLowerCase()
  const kind = FEISHU_DOC_KIND[kindKey]
  // 只有 /wiki/ 这类目录、没有文档 token 的地址不算文档链接
  if (!kind || segments.length < 2) {
    return { valid: false, errorType: 'NOT_DOC', host, kindKey }
  }
  if (!SUPPORTED_KIND_KEYS.includes(kindKey)) {
    return { valid: false, errorType: 'UNSUPPORTED', host, kind, kindKey }
  }
  return { valid: true, host, kind, kindKey }
}

export function isFeishuDocUrl(value) {
  return parseFeishuLink(value).valid
}
