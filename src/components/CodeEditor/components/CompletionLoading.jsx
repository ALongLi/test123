import React from 'react'
import './CompletionLoading.scss'

/**
 * 代码补全加载指示器
 */
export default function CompletionLoading({ visible }) {
    if (!visible) return null

    return (
        <div className="completion-loading">
            <div className="completion-loading-content">
                <div className="completion-loading-emoji">✨</div>
                <div className="completion-loading-text">AI 正在思考中</div>
            </div>
        </div>
    )
}

