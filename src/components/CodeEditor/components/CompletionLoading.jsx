import React, { useState, useEffect, useRef } from 'react'
import './CompletionLoading.scss'

// 文案列表配置
const LOADING_TEXTS = [
    { text: 'AI正在思考中', delay: () => 750 + Math.random() * 1250 }, // 随机(0.75,2)秒
    { text: '意图识别', delay: () => 750 + Math.random() * 1250 }, // 随机(0.75,2)秒
    { text: '配置检索', delay: () => 750 + Math.random() * 1250 }, // 随机(0.75,2)秒
    { text: '代码生成中', delay: () => 750 + Math.random() * 1250, isLast: true }, // 随机(0.75,2)秒，最后一个
]

/**
 * 代码补全加载指示器
 */
export default function CompletionLoading({ visible }) {
    const [currentText, setCurrentText] = useState('AI正在思考中')
    const timerRef = useRef(null)
    const textIndexRef = useRef(0)

    useEffect(() => {
        if (!visible) {
            // 隐藏时清理定时器并重置
            if (timerRef.current) {
                clearTimeout(timerRef.current)
                timerRef.current = null
            }
            textIndexRef.current = 0
            setCurrentText('AI正在思考中')
            return
        }

        // 显示时开始循环
        const showNextText = () => {
            const currentIndex = textIndexRef.current
            const currentConfig = LOADING_TEXTS[currentIndex]
            
            // 设置当前文案
            setCurrentText(currentConfig.text)

            // 如果是最后一个文案，不再继续循环
            if (currentConfig.isLast) {
                return
            }

            // 计算下一个文案的索引
            textIndexRef.current = currentIndex + 1

            // 如果已经到最后一个，不再继续
            if (textIndexRef.current >= LOADING_TEXTS.length) {
                return
            }

            // 计算延迟时间
            const delay = currentConfig.delay()

            // 设置定时器显示下一个文案
            timerRef.current = setTimeout(() => {
                showNextText()
            }, delay)
        }

        // 立即显示第一个文案
        showNextText()

        // 清理函数
        return () => {
            if (timerRef.current) {
                clearTimeout(timerRef.current)
                timerRef.current = null
            }
        }
    }, [visible])

    if (!visible) return null

    return (
        <div className="completion-loading">
            <div className="completion-loading-content">
                <div className="completion-loading-emoji">✨</div>
                <div className="completion-loading-text">{currentText}</div>
            </div>
        </div>
    )
}

