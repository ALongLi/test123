import { useEffect, useRef } from 'react'
import { registerCompletion } from 'monacopilot'
import * as monaco from 'monaco-editor'
import { getCodeCompletion, aiLog } from '@/services/auto-completion/index'
import * as clogging from '@/utils/clogging'

/**
 * 代码自动补全 Hook
 * @param {Object} options 配置选项
 * @param {monaco.editor.IStandaloneCodeEditor} options.editorInstance - Monaco 编辑器实例
 * @param {boolean} options.enabled - 是否启用自动补全
 * @param {string} options.language - 语言类型，默认为 'java'
 * @param {Function} options.onError - 错误回调函数
 * @param {number} options.timeout - 请求超时时间（毫秒），默认为 120000
 * @param {Function} options.onLoadingChange - 加载状态变化回调 (loading: boolean) => void
 * @param {string} options.configName - 配置名
 * @param {string} options.configDesc - 配置描述
 * @param {string} options.configRemark - 配置备注
 * @param {string} options.eventPoint - CP点
 * @param {string} options.userSceneConfigType - 当前脚本编写配置类型
 * @param {string} options.configDataType - 配置数据类型
 * @returns {Function} 清理函数
 */
export default function useCodeCompletion({
    editorInstance,
    enabled = false,
    language = 'java',
    codeType = 'java',
    onError = null,
    timeout = 120000, // 默认2分钟超时
    onLoadingChange = null,
    configName = '',
    configDesc = '',
    configRemark = '',
    eventPoint = '',
    userSceneConfigType = '',
    userId = '',
    configDataType = '',
}) {
    const cleanupRef = useRef(null)
    const inflightAbortControllerRef = useRef(null)
    const latestRequestIdRef = useRef(0)
    const registeredRef = useRef(false) // 标记是否已注册
    const debounceTimerRef = useRef(null) // 防抖定时器
    const completionRef = useRef(null) // 保存 completion 对象引用
    const isApplyingCompletionRef = useRef(false) // 标记是否正在应用补全
    const canTriggerRef = useRef(false) // 标记是否允许触发补全（防抖定时器到期后才允许）
    const lastLogIdRef = useRef(null) // 保存最近一次的 logId

    // 使用 useRef 保存配置参数，避免因为配置变化导致重复注册
    const configRef = useRef({
        configName,
        configDesc,
        configRemark,
        eventPoint,
        userSceneConfigType,
        codeType,
        userId,
        configDataType,
    })

    // 更新配置值的引用，但不触发重新注册
    useEffect(() => {
        configRef.current = {
            configName,
            configDesc,
            configRemark,
            eventPoint,
            userSceneConfigType,
            codeType,
            userId,
            configDataType,
        }
    }, [configName, configDesc, configRemark, eventPoint, userSceneConfigType, codeType, userId, configDataType])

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

            // 注册补全服务，使用 onDemand 模式手动控制触发时机
            const completion = registerCompletion(monaco, editorInstance, {
                language,
                trigger: 'onDemand', // 手动触发模式，由我们控制触发时机
                allowFollowUpCompletions: false, // 禁止在接受补全后自动触发补全，由防抖机制控制
                enableCaching: false, // 禁用缓存，每次都发送新的请求
                onCompletionAccepted: () => {
                    console.log('Completion accepted')
                    if (lastLogIdRef.current) {
                        aiLog({
                            logId: lastLogIdRef.current,
                            status: 'accept',
                        }).catch((e) => console.error('AI log accept failed:', e))
                    }
                },
                onCompletionRejected: () => {
                    console.log('Completion rejected')
                    if (lastLogIdRef.current) {
                        aiLog({
                            logId: lastLogIdRef.current,
                            status: 'reject',
                        }).catch((e) => console.error('AI log reject failed:', e))
                    }
                },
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
                    // 检查是否允许触发补全（只有防抖定时器到期后才允许）
                    if (!canTriggerRef.current) {
                        console.log('补全被阻止：防抖定时器未到期')
                        return { completion: '' }
                    }

                    // 立即将标志设为 false，防止重复触发
                    canTriggerRef.current = false

                    // 前置拦截：获取光标与当前行，不满足条件则不调用补全
                    const currentPosition = editorInstance.getPosition()
                    const model = editorInstance.getModel()
                    const currentLine = model.getLineContent(currentPosition.lineNumber)
                    const beforeCursor = currentLine.substring(0, currentPosition.column - 1)
                    const afterCursor = currentLine.substring(currentPosition.column - 1)

                    // 1. 前面是 ; 或 { 或 } 时不触发
                    const charBefore = beforeCursor.trimEnd().slice(-1)
                    if (charBefore === ';' || charBefore === '{' || charBefore === '}') {
                        return { completion: '' }
                    }

                    // 2. 两侧都有字符（光标在行中间）时不触发
                    if (beforeCursor.trim() !== '' && afterCursor.trim() !== '') {
                        return { completion: '' }
                    }

                    // 3. 位于 return 代码行之后时不触发（同一块内；else/else if/catch/finally 分支内不算）
                    // 若 return 在注释中则不视为 return 行
                    const isReturnInComment = (line) => {
                        const t = line.trim()
                        if (t.startsWith('//') || t.startsWith('/*')) return true // 整行为注释
                        const idxReturn = line.indexOf('return')
                        const idxLineComment = line.indexOf('//')
                        if (idxLineComment >= 0 && idxLineComment < idxReturn) return true // return 在 // 之后
                        return false
                    }
                    let returnLineNumber = null
                    for (let i = currentPosition.lineNumber - 1; i >= 1; i--) {
                        const line = model.getLineContent(i)
                        const trimmed = line.trim()
                        if (trimmed.includes('return') && trimmed.endsWith(';') && !isReturnInComment(line)) {
                            returnLineNumber = i
                            break
                        }
                    }
                    if (returnLineNumber != null) {
                        // 检查 return 行与当前行之间是否出现 }else / } else / } catch / } finally（中间可有可无空格）
                        // 有则说明当前在另一分支内，不算「return 之后」，允许补全
                        const hasSiblingBranch = () => {
                            for (let i = returnLineNumber + 1; i < currentPosition.lineNumber; i++) {
                                const line = model.getLineContent(i)
                                if (/\}\s*else\b/.test(line) || /\}\s*catch\s*\(/.test(line) || /\}\s*finally\b/.test(line)) {
                                    return true
                                }
                            }
                            return false
                        }
                        // 检查是否已离开 return 所在块：中间有「仅 } 或 } 后跟空白/行注释」的行，说明光标在 if/块外，应允许补全
                        const hasExitedReturnBlock = () => {
                            for (let i = returnLineNumber + 1; i < currentPosition.lineNumber; i++) {
                                const line = model.getLineContent(i).trim()
                                // 匹配 }、} 空白、} // 注释 等，排除 } else / } catch / } finally（由 hasSiblingBranch 处理）
                                if (/^\}\s*(\/\/.*)?$/.test(line)) {
                                    return true
                                }
                            }
                            return false
                        }
                        if (!hasSiblingBranch() && !hasExitedReturnBlock()) {
                            return { completion: '' }
                        }
                    }

                    const currentScript = model.getValue()
                    const lineWithMarker = beforeCursor + '!start!' + afterCursor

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
                        if (canceledEarly) {
                            // 隐藏加载状态
                            if (typeof onLoadingChange === 'function') {
                                try {
                                    onLoadingChange(false)
                                } catch (e) {
                                    console.error('调用 onLoadingChange 失败:', e)
                                }
                            }
                            return { completion: '' }
                        }

                        // 构建包含 !start! 标记的完整代码
                        const lines = currentScript.split('\n')
                        lines[currentPosition.lineNumber - 1] = lineWithMarker
                        const codeWithMarker = lines.join('\n')

                        // 构建请求参数 - 发送包含 !start! 标记的代码
                        const requestParams = {
                            codeSegment: codeWithMarker, // 当前代码片段（包含 !start! 标记）
                            codeType: configRef.current.codeType || 'java',
                        }

                        // 可选参数，如果存在则添加（从 ref 中读取最新值）
                        const currentConfig = configRef.current
                        if (currentConfig.configDesc) {
                            requestParams.configDesc = currentConfig.configDesc
                        }
                        if (currentConfig.configName) {
                            requestParams.configName = currentConfig.configName
                        }
                        if (currentConfig.configRemark) {
                            requestParams.configRemark = currentConfig.configRemark
                        }
                        if (currentConfig.eventPoint) {
                            requestParams.eventPoint = currentConfig.eventPoint
                        }
                        if (currentConfig.userSceneConfigType) {
                            requestParams.userSceneConfigType = currentConfig.userSceneConfigType
                        }
                        if (currentConfig.userId) {
                            requestParams.userId = currentConfig.userId
                        }
                        if (currentConfig.configDataType) {
                            requestParams.configDataType = currentConfig.configDataType
                        }

                        // 检查是否在请求前被取消
                        const canceledBeforeRequest = ifCanceledReturn(state, combinedSignal)
                        if (canceledBeforeRequest) {
                            // 隐藏加载状态
                            if (typeof onLoadingChange === 'function') {
                                try {
                                    onLoadingChange(false)
                                } catch (e) {
                                    console.error('调用 onLoadingChange 失败:', e)
                                }
                            }
                            return { completion: '' }
                        }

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
                            // 发送补全请求，传递 signal 用于取消请求
                            result = await getCodeCompletion(requestParams, combinedSignal)
                        } catch (error) {
                            if (!state.active || combinedSignal.aborted) {
                                // 隐藏加载状态
                                if (typeof onLoadingChange === 'function') {
                                    try {
                                        onLoadingChange(false)
                                    } catch (e) {
                                        console.error('调用 onLoadingChange 失败:', e)
                                    }
                                }
                                return { completion: '' }
                            }
                            // 如果是取消请求的错误，直接返回空补全
                            if (error?.isCanceled) {
                                // 隐藏加载状态
                                if (typeof onLoadingChange === 'function') {
                                    try {
                                        onLoadingChange(false)
                                    } catch (e) {
                                        console.error('调用 onLoadingChange 失败:', e)
                                    }
                                }
                                return { completion: '' }
                            }
                            throw error
                        } finally {
                            clearTimeout(timeoutId)
                        }

                        // 检查请求后是否被取消
                        const canceledAfterRequest = ifCanceledReturn(state, combinedSignal)
                        if (canceledAfterRequest) {
                            // 隐藏加载状态
                            if (typeof onLoadingChange === 'function') {
                                try {
                                    onLoadingChange(false)
                                } catch (e) {
                                    console.error('调用 onLoadingChange 失败:', e)
                                }
                            }
                            return { completion: '' }
                        }

                        // 竞态保护：仅当当前结果是最新请求时才返回
                        if (requestId !== latestRequestIdRef.current) {
                            // 隐藏加载状态
                            if (typeof onLoadingChange === 'function') {
                                try {
                                    onLoadingChange(false)
                                } catch (e) {
                                    console.error('调用 onLoadingChange 失败:', e)
                                }
                            }
                            return { completion: '' }
                        }

                        // 处理响应
                        // 兼容 code 为数字 0 或字符串 "0" 的情况
                        const isSuccess = result && (result.code === '0' || result.code === 0)
                        const completionText = result?.body?.content // 从 body.content 中获取补全内容

                        // 保存 logId
                        lastLogIdRef.current = result?.body?.logId || null

                        // 隐藏加载状态
                        if (typeof onLoadingChange === 'function') {
                            try {
                                onLoadingChange(false)
                            } catch (e) {
                                console.error('调用 onLoadingChange 失败:', e)
                            }
                        }

                        if (isSuccess && completionText) {
                            // 标记正在应用补全，防止补全插入时触发防抖
                            isApplyingCompletionRef.current = true
                            // 100ms 后重置标志（给补全插入留出足够时间）
                            setTimeout(() => {
                                isApplyingCompletionRef.current = false
                            }, 100)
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

            // 保存 completion 对象引用
            completionRef.current = completion

            // 监听编辑器内容变化，实现5秒防抖
            const contentChangeDisposable = editorInstance.onDidChangeModelContent(() => {
                // 0. 如果是补全插入导致的内容变化，忽略此次事件
                if (isApplyingCompletionRef.current) {
                    return
                }

                // 1. 禁止触发补全（直到防抖定时器到期）
                canTriggerRef.current = false

                // 2. 立即取消当前正在进行的请求，并重置加载状态
                if (inflightAbortControllerRef.current) {
                    try {
                        inflightAbortControllerRef.current.abort()
                        inflightAbortControllerRef.current = null
                        // 取消请求时，隐藏加载状态
                        if (typeof onLoadingChange === 'function') {
                            try {
                                onLoadingChange(false)
                            } catch (e) {
                                console.error('调用 onLoadingChange 失败:', e)
                            }
                        }
                    } catch (e) {
                        // 忽略取消错误
                    }
                }

                // 3. 清除之前的防抖定时器
                if (debounceTimerRef.current) {
                    clearTimeout(debounceTimerRef.current)
                }

                // 4. 设置新的防抖定时器：5秒后触发补全
                debounceTimerRef.current = setTimeout(() => {
                    if (completionRef.current && completionRef.current.trigger) {
                        try {
                            // 设置允许触发标志
                            canTriggerRef.current = true
                            // 手动触发补全
                            completionRef.current.trigger()
                        } catch (error) {
                            console.error('手动触发补全失败:', error)
                            // 发生错误时重置标志
                            canTriggerRef.current = false
                        }
                    }
                }, 1000) // 1秒防抖
            })

            // 返回清理函数
            cleanupRef.current = () => {
                try {
                    // 清除防抖定时器
                    if (debounceTimerRef.current) {
                        clearTimeout(debounceTimerRef.current)
                        debounceTimerRef.current = null
                    }

                    // 清除编辑器内容变化监听
                    if (contentChangeDisposable) {
                        contentChangeDisposable.dispose()
                    }

                    // 取消注册补全服务
                    if (completion && typeof completion.deregister === 'function') {
                        try {
                            completion.deregister()
                        } catch (e) {
                            console.error('取消注册失败:', e)
                        }
                    }

                    // 清理在飞请求并重置加载状态
                    if (inflightAbortControllerRef.current) {
                        try {
                            inflightAbortControllerRef.current.abort()
                            // 重置加载状态
                            if (typeof onLoadingChange === 'function') {
                                try {
                                    onLoadingChange(false)
                                } catch (e) {
                                    console.error('调用 onLoadingChange 失败:', e)
                                }
                            }
                        } catch (e) {
                            // 忽略取消错误
                        }
                        inflightAbortControllerRef.current = null
                    }

                    // 清理引用和标志
                    completionRef.current = null
                    registeredRef.current = false
                    canTriggerRef.current = false
                    isApplyingCompletionRef.current = false
                    lastLogIdRef.current = null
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
    }, [enabled, editorInstance, language]) // 只依赖必要的参数，配置参数通过 ref 读取，避免重复注册

    // 返回清理函数引用
    return cleanupRef.current
}
