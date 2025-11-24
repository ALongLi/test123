import { useEffect, useRef } from 'react'
import { registerCompletion } from 'monacopilot'
import * as monaco from 'monaco-editor'
import { getCodeCompletion } from '@/services/auto-completion/index'
import * as clogging from '@/utils/clogging'

/**
 * 代码自动补全 Hook
 * @param {Object} options 配置选项
 * @param {monaco.editor.IStandaloneCodeEditor} options.editorInstance - Monaco 编辑器实例
 * @param {boolean} options.enabled - 是否启用自动补全
 * @param {string} options.language - 语言类型，默认为 'java'
 * @param {Function} options.onError - 错误回调函数
 * @param {number} options.timeout - 请求超时时间（毫秒），默认为 20000
 * @param {Function} options.onLoadingChange - 加载状态变化回调 (loading: boolean) => void
 * @returns {Function} 清理函数
 */
export default function useCodeCompletion({
    editorInstance,
    enabled = false,
    language = 'java',
    onError = null,
    timeout = 20000,
    onLoadingChange = null,
}) {
    const cleanupRef = useRef(null)
    const inflightAbortControllerRef = useRef(null)
    const latestRequestIdRef = useRef(0)
    const registeredRef = useRef(false) // 标记是否已注册

    useEffect(() => {
        // 如果已经注册过，先清理
        if (registeredRef.current && cleanupRef.current) {
            try {
                cleanupRef.current()
            } catch (e) {
                console.error('清理失败:', e)
            }
            registeredRef.current = false
        }

        // 如果未启用或编辑器实例不存在，直接返回
        if (!enabled || !editorInstance || language !== 'java') {
            return () => {
                // 空清理函数
            }
        }

        try {
            // 取消检查工具函数
            const ifCanceledReturn = (state, signal) => {
                if (!state.active || signal?.aborted) {
                    return true // 返回 true 表示已取消
                }
                return false
            }

            // 注册补全服务，返回清理函数
            const unregister = registerCompletion(monaco, editorInstance, {
                language,
                trigger: 'onIdle', // 在空闲时触发
                allowFollowUpCompletions: true, // 允许在接受补全后继续触发补全
                enableCaching: false, // 禁用缓存，每次都发送新的请求
                onError: (error) => {
                    console.error('MonacoPilot 自动补全错误:', error)
                    if (typeof onError === 'function') {
                        try {
                            onError(error)
                        } catch (callbackError) {
                            console.error('调用错误回调失败:', callbackError)
                        }
                    }
                },
                requestHandler: async (params) => {

                    // 显示加载状态
                    if (typeof onLoadingChange === 'function') {
                        try {
                            onLoadingChange(true)
                        } catch (e) {
                            console.error('调用 onLoadingChange 失败:', e)
                        }
                    }

                    // 从 params 中获取 signal（如果存在）
                    // 根据 monacopilot 的类型定义，params 应该是 { body: CompletionRequestBody }
                    // 但参考代码中使用的是 { signal }，可能是版本差异
                    const signal = params?.signal || params?.body?.signal
                    const state = { active: true }
                    const requestId = ++latestRequestIdRef.current

                    // 取消上一次在飞请求
                    if (inflightAbortControllerRef.current) {
                        try {
                            inflightAbortControllerRef.current.abort()
                        } catch (e) {
                            // 忽略取消错误
                        }
                    }

                    const abortController = new AbortController()
                    inflightAbortControllerRef.current = abortController

                    // 当上层 signal 触发时，同步取消当前 in-flight
                    if (signal) {
                        signal.addEventListener(
                            'abort',
                            () => {
                                state.active = false
                                try {
                                    abortController.abort()
                                } catch (e) {
                                    // 忽略取消错误
                                }
                            },
                            { once: true }
                        )
                    }

                    const combinedSignal = abortController.signal

                    try {
                        // 检查是否已取消
                        const canceledEarly = ifCanceledReturn(state, combinedSignal)
                        if (canceledEarly) return { completion: '' }

                        // 构建请求参数
                        // 获取当前代码内容和光标位置
                        const currentPosition = editorInstance.getPosition()
                        const model = editorInstance.getModel()
                        const currentScript = model.getValue()

                        // 获取光标所在行的内容
                        const currentLine = model.getLineContent(currentPosition.lineNumber)

                        // 将光标位置用 !start! 标记替换
                        // 光标前的文本 + !start! + 光标后的文本
                        const beforeCursor = currentLine.substring(0, currentPosition.column - 1)
                        const afterCursor = currentLine.substring(currentPosition.column - 1)
                        const lineWithMarker = beforeCursor + '!start!' + afterCursor

                        // 构建包含 !start! 标记的完整代码
                        const lines = currentScript.split('\n')
                        lines[currentPosition.lineNumber - 1] = lineWithMarker
                        const codeWithMarker = lines.join('\n')

                        // 构建请求参数 - 只发送包含 !start! 标记的代码
                        const requestParams = {
                            code: codeWithMarker,
                        }

                        // 检查是否在请求前被取消
                        const canceledBeforeRequest = ifCanceledReturn(state, combinedSignal)
                        if (canceledBeforeRequest) return { completion: '' }

                        let result

                        // 设置超时
                        const timeoutId = setTimeout(() => {
                            if (state.active) {
                                state.active = false
                                try {
                                    abortController.abort()
                                } catch (e) {
                                    // 忽略取消错误
                                }
                            }
                        }, timeout)

                        try {
                            // 发送补全请求
                            result = await getCodeCompletion(requestParams)
                        } catch (error) {
                            if (!state.active || combinedSignal.aborted) {
                                return { completion: '' }
                            }
                            throw error
                        } finally {
                            clearTimeout(timeoutId)
                        }

                        // 检查请求后是否被取消
                        const canceledAfterRequest = ifCanceledReturn(state, combinedSignal)
                        if (canceledAfterRequest) return { completion: '' }

                        // 竞态保护：仅当当前结果是最新请求时才返回
                        if (requestId !== latestRequestIdRef.current) {
                            return { completion: '' }
                        }

                        // 处理响应
                        // 兼容 code 为数字 0 或字符串 "0" 的情况
                        const isSuccess = result && (result.code === '0' || result.code === 0)
                        const completionText = result?.body?.text

                        // 隐藏加载状态
                        if (typeof onLoadingChange === 'function') {
                            try {
                                onLoadingChange(false)
                            } catch (e) {
                                console.error('调用 onLoadingChange 失败:', e)
                            }
                        }

                        if (isSuccess && completionText) {
                            return { completion: completionText }
                        }

                        return { completion: '' }
                    } catch (error) {
                        // 隐藏加载状态
                        if (typeof onLoadingChange === 'function') {
                            try {
                                onLoadingChange(false)
                            } catch (e) {
                                console.error('调用 onLoadingChange 失败:', e)
                            }
                        }

                        console.error('自动补全请求失败:', error)
                        if (typeof onError === 'function') {
                            try {
                                onError(error)
                            } catch (callbackError) {
                                console.error('调用错误回调失败:', callbackError)
                            }
                        }
                        return { completion: '' }
                    }
                },
            })

            // 返回清理函数
            cleanupRef.current = () => {
                try {
                    // 取消注册补全服务
                    if (unregister && typeof unregister === 'function') {
                        try {
                            unregister()
                        } catch (e) {
                            console.error('取消注册失败:', e)
                        }
                    }
                    // 清理在飞请求
                    if (inflightAbortControllerRef.current) {
                        try {
                            inflightAbortControllerRef.current.abort()
                        } catch (e) {
                            // 忽略取消错误
                        }
                        inflightAbortControllerRef.current = null
                    }
                    registeredRef.current = false
                } catch (error) {
                    console.error('清理自动补全时出错:', error)
                }
            }

            registeredRef.current = true
            return cleanupRef.current
        } catch (error) {
            console.error('MonacoPilot 自动补全初始化失败:', error)
            console.error('错误详情:', error.stack)
            clogging.custom({
                type: 'error',
                title: 'MonacoPilot 自动补全初始化出错',
                message: error.message,
            })
            return () => {
                // 空清理函数
            }
        }
    }, [enabled, editorInstance, language]) // 移除 onError, maxConcurrent, timeout 避免重复注册

    // 返回清理函数引用
    return cleanupRef.current
}

