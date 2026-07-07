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

export function buildCompileFailPrompt({ req, errMsg, intro = '编译脚本失败' }) {
    // 只提取需要的四个参数
    const params = {
        sceneType: req?.sceneType || null,
        scriptBody: req?.scriptBody || null,
        scriptType: req?.scriptType || null,
        valueType: req?.valueType || null,
    }

    let reqText = ''
    try {
        reqText = JSON.stringify(params, null, 2)
    } catch (e) {
        reqText = String(params)
    }

    const err = normalizeText(errMsg) || '（无）'
    return `${intro}，请帮我分析原因并给出修复建议。\n\n### 入参\n\`\`\`json\n${reqText}\n\`\`\`\n\n### 报错信息\n${err}\n`
}

function renderErrorContent(displayErr) {
    return createElement(
        'div',
        {
            style: {
                maxHeight: '60vh',
                overflow: 'auto',
            },
        },
        createElement(
            'pre',
            {
                className: 'code',
                style: {
                    margin: 0,
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-word',
                },
            },
            displayErr
        )
    )
}

/**
 * 编译失败统一弹窗：
 * - 没权限：保持原来的 Modal.error
 * - 有权限：Modal.confirm，提供 “AI分析”
 */
export function showCompileFailWithAI({ errMsg, req, canUseAIChat, title = '编译失败' }) {
    const displayErr = normalizeText(errMsg)
    if (!canUseAIChat) {
        Modal.error({
            width: '50%',
            title,
            content: renderErrorContent(displayErr),
            okText: '知道了',
            zIndex: 1100,
        })
        return
    }

    const prompt = buildCompileFailPrompt({ req, errMsg: displayErr, intro: title })
    Modal.confirm({
        width: '50%',
        title,
        content: renderErrorContent(displayErr),
        okText: '知道了',
        cancelText: 'AI分析',
        zIndex: 1100,
        onCancel: () => {
            emitAIAnalyzeOpen(prompt)
        },
    })
}

