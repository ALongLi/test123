/**
 * 一个极简事件总线：用于“编译失败 -> AI分析”触发打开 AI 对话框。
 *
 * 目的：不使用 window 事件监听，避免跨环境/SSR/语法等问题。
 */

const listeners = new Set()

/**
 * 订阅 AI 分析打开事件
 * @param {(prompt: string) => void} cb
 * @returns {() => void} unsubscribe
 */
export function onAIAnalyzeOpen(cb) {
  if (typeof cb !== 'function') return () => {}
  listeners.add(cb)
  return () => listeners.delete(cb)
}

/**
 * 触发 AI 分析打开事件
 * @param {string} prompt
 */
export function emitAIAnalyzeOpen(prompt) {
  for (const cb of listeners) {
    try {
      cb(prompt || '')
    } catch (e) {
      // ignore
    }
  }
}

