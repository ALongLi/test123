import { Modal } from 'antd'
import { createElement } from 'react'
import { emitAIAnalyzeOpen } from './aiAnalyzeBus'

/**
 * 统一的“编译失败 -> AI分析”能力（方案A）
 *
 * - 业务页只负责调用 showCompileFailWithAI(...)，少改动（替换原来的 Modal.error）
 * - 真正打开 AI 对话框由 CodeEditor 监听全局事件完成（避免业务页直接操作 CodeEditor 状态）
 */

function normalizeText(text) {
    if (text == null) return ''
    let s = String(text)
    // 兼容后端把换行转义成字面量 "\\n" 的情况
    if (!s.includes('\n') && s.includes('\\n')) {
        s = s.replace(/\\n/g, '\n')
    }
    // 统一换行符
    s = s.replace(/\r\n/g, '\n')
    return s
}

export function buildCompileFailPrompt({ req, errMsg }) {
    const safeReq = { ...(req || {}) }
    // 避免把超长脚本塞进 prompt
    if (typeof safeReq.scriptBody === 'string' && safeReq.scriptBody.length > 2000) {
        safeReq.scriptBody = safeReq.scriptBody.slice(0, 2000) + '\n...（内容过长已截断）'
    }

    let reqText = ''
    try {
        reqText = JSON.stringify(safeReq, null, 2)
    } catch (e) {
        reqText = String(safeReq)
    }

    const err = normalizeText(errMsg) || '（无）'
    return `编译脚本失败，请帮我分析原因并给出修复建议。\n\n### 编译入参\n\`\`\`json\n${reqText}\n\`\`\`\n\n### 报错信息\n${err}\n`
}

/**
 * 编译失败统一弹窗：
 * - 没权限：保持原来的 Modal.error
 * - 有权限：Modal.confirm，提供 “AI分析”
 */
export function showCompileFailWithAI({ errMsg, req, canUseAIChat }) {
    const displayErr = normalizeText(errMsg)
    if (!canUseAIChat) {
        Modal.error({
            width: '50%',
            title: '编译失败',
            content: createElement('pre', { className: 'code' }, displayErr),
            okText: '知道了',
            zIndex: 1100,
        })
        return
    }

    const prompt = buildCompileFailPrompt({ req, errMsg: displayErr })
    Modal.confirm({
        width: '50%',
        title: '编译失败',
        content: createElement('pre', { className: 'code' }, displayErr),
        okText: '知道了',
        cancelText: 'AI分析',
        zIndex: 1100,
        onCancel: () => {
            emitAIAnalyzeOpen(prompt)
        },
    })
}

