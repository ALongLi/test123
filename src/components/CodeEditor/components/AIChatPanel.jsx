import { useState, useEffect, useRef, useCallback } from 'react'
import { Button, message, Spin, Empty, Avatar, Space, Tooltip, Dropdown, Flex } from 'antd'
import { DeleteOutlined, CloseOutlined, LikeOutlined, DislikeOutlined, CopyOutlined, CodeOutlined, MessageOutlined, DownOutlined } from '@ant-design/icons'
import { useSelector } from 'react-redux'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'
import rehypeRaw from 'rehype-raw'
import copy from 'copy-to-clipboard'
import { chatHelperStreamSSE, codeCompleteStreamSSE, aiLog } from '@/services/auto-completion/index'
import { Sender } from '@ant-design/x'
import { getQConfig } from '@/services/common'
import CodeBlock from './CodeBlock'
import 'highlight.js/styles/atom-one-dark.css'
import './AIChatPanel.scss'

// 对话模式：对话 | 编程
const CHAT_MODE_CONVERSATION = 'conversation'
const CHAT_MODE_CODE = 'code'
const CHAT_MODE_ITEMS = [
    { key: CHAT_MODE_CONVERSATION, icon: <MessageOutlined />, label: '对话' },
    { key: CHAT_MODE_CODE, icon: <CodeOutlined />, label: '编程' },
]
const LEGACY_MESSAGES_STORAGE_KEY = 'ai_chat_messages'
const getMessagesStorageKey = (mode) => `ai_chat_messages_${mode}`
const LEGACY_CONVERSATION_STORAGE_KEY = 'ai_chat_conversation_id'
const getConversationStorageKey = (mode) => `ai_chat_conversation_id_${mode}`

// 默认头像处理函数
const getDefaultImg = (event) => {
    event.target.src = '/img/default-user.jpg'
}

const AIChatPanel = ({
    visible,
    onClose,
    editorInstance,
    autoSendId = 0,
    autoSendPrompt = '',
    // 代码模式接口所需配置（由 CodeEditor 传入）
    configName = '',
    configDesc = '',
    configRemark = '',
    eventPoint = '',
    configDataType = '',
    userSceneConfigType = '',
    codeType = 'java',
}) => {
    const [messagesByMode, setMessagesByMode] = useState({
        [CHAT_MODE_CONVERSATION]: [],
        [CHAT_MODE_CODE]: [],
    })
    const [inputValue, setInputValue] = useState('')
    const [loading, setLoading] = useState(false)
    const [conversationIds, setConversationIds] = useState({
        [CHAT_MODE_CONVERSATION]: '',
        [CHAT_MODE_CODE]: '',
    })
    const [chatMode, setChatMode] = useState(CHAT_MODE_CONVERSATION) // 默认对话模式
    const messages = messagesByMode[chatMode] || []
    const conversationId = conversationIds[chatMode] || ''
    const messagesEndRef = useRef(null)
    const messagesContainerRef = useRef(null)
    const abortControllerRef = useRef(null)
    const prevMessagesLenRef = useRef({
        [CHAT_MODE_CONVERSATION]: 0,
        [CHAT_MODE_CODE]: 0,
    })
    const stopByUserRef = useRef(false)
    const pendingAutoSendRef = useRef('')

    // 从 Redux 获取用户信息
    const { userInfo } = useSelector(({ common }) => {
        const { userInfo = {} } = common
        return { userInfo }
    })

    // 从 sessionStorage 加载对话历史
    useEffect(() => {
        if (visible) {
            const savedMessagesForConversation = sessionStorage.getItem(getMessagesStorageKey(CHAT_MODE_CONVERSATION))
            const savedMessagesForCode = sessionStorage.getItem(getMessagesStorageKey(CHAT_MODE_CODE))
            const legacyMessages = sessionStorage.getItem(LEGACY_MESSAGES_STORAGE_KEY)
            const savedConversationIdForConversation = sessionStorage.getItem(getConversationStorageKey(CHAT_MODE_CONVERSATION))
            const savedConversationIdForCode = sessionStorage.getItem(getConversationStorageKey(CHAT_MODE_CODE))
            const legacyConversationId = sessionStorage.getItem(LEGACY_CONVERSATION_STORAGE_KEY)

            const parseHistory = (raw) => {
                if (!raw) return []
                try {
                    const parsed = JSON.parse(raw)
                    if (!Array.isArray(parsed)) return []
                    // 过滤掉未完成的消息（streaming: true 或 done: false），避免刷新后一直显示"AI 正在思考..."
                    return parsed.filter((msg) => {
                        if (msg.role === 'assistant') {
                            if (msg.streaming === true) return false
                            if (msg.done === false && !msg.messageId) return false
                        }
                        return true
                    })
                } catch (e) {
                    console.error('解析对话历史失败:', e)
                    return []
                }
            }

            const initChat = async () => {
                const conversationHistory = parseHistory(savedMessagesForConversation || legacyMessages)
                const codeHistory = parseHistory(savedMessagesForCode)
                const createWelcomeMessage = (content) => ({
                    role: 'assistant',
                    content,
                    timestamp: Date.now()
                })

                if (conversationHistory.length > 0 && codeHistory.length > 0) {
                    setMessagesByMode({
                        [CHAT_MODE_CONVERSATION]: conversationHistory,
                        [CHAT_MODE_CODE]: codeHistory,
                    })
                    return
                }

                let welcomeContent = ''
                try {
                    const res = await getQConfig('ai_welcome', 'json')
                    // 兼容 code 为数字 0 或字符串 '0'
                    if (res && (res.code === 0 || res.code === '0') && res.data && res.data.description) {
                        welcomeContent = res.data.description
                    }
                } catch (e) {
                    console.error('获取欢迎语失败:', e)
                }

                if (!welcomeContent) {
                    // 如果获取失败，则显示默认欢迎语
                    welcomeContent = `# 风控策略小助手使用指南\n\n您好！我是风控策略小助手，我能帮您完成以下任务：\n\n## 🔍 检索已有配置\n例如，您可以问我：\n“查找与‘同卡不同入住人’相关的特征”\n“搜索‘手机号对应国家码属性’的属性”\n\n## 📝 生成策略脚本或特征代码\n例如，您可以对我说：\n“帮我生成一个‘用户7天内登录次数’的特征脚本”\n\n## 🛠 调试与纠正脚本错误\n请粘贴您的代码片段和报错信息，例如：\n“下面代码编译报错了，请帮我修正：\n【粘贴代码】\n报错信息：\n【粘贴错误】”\n\n“这段脚本运行不对，帮我看看哪里有问题：\n【粘贴代码】”`
                }

                setMessagesByMode({
                    [CHAT_MODE_CONVERSATION]: conversationHistory.length > 0 ? conversationHistory : [createWelcomeMessage(welcomeContent)],
                    [CHAT_MODE_CODE]: codeHistory.length > 0 ? codeHistory : [createWelcomeMessage(welcomeContent)],
                })
            }

            initChat()

            setConversationIds({
                [CHAT_MODE_CONVERSATION]: savedConversationIdForConversation || legacyConversationId || '',
                [CHAT_MODE_CODE]: savedConversationIdForCode || '',
            })
        }
    }, [visible])

    // 按模式保存对话历史到 sessionStorage
    useEffect(() => {
        const conversationMessages = messagesByMode[CHAT_MODE_CONVERSATION] || []
        const codeMessages = messagesByMode[CHAT_MODE_CODE] || []
        if (conversationMessages.length > 0) {
            sessionStorage.setItem(getMessagesStorageKey(CHAT_MODE_CONVERSATION), JSON.stringify(conversationMessages))
        } else {
            sessionStorage.removeItem(getMessagesStorageKey(CHAT_MODE_CONVERSATION))
        }
        if (codeMessages.length > 0) {
            sessionStorage.setItem(getMessagesStorageKey(CHAT_MODE_CODE), JSON.stringify(codeMessages))
        } else {
            sessionStorage.removeItem(getMessagesStorageKey(CHAT_MODE_CODE))
        }
    }, [messagesByMode])

    // 按模式保存 conversationId 到 sessionStorage
    useEffect(() => {
        const conversationCid = conversationIds[CHAT_MODE_CONVERSATION] || ''
        const codeCid = conversationIds[CHAT_MODE_CODE] || ''
        if (conversationCid) {
            sessionStorage.setItem(getConversationStorageKey(CHAT_MODE_CONVERSATION), conversationCid)
        } else {
            sessionStorage.removeItem(getConversationStorageKey(CHAT_MODE_CONVERSATION))
        }
        if (codeCid) {
            sessionStorage.setItem(getConversationStorageKey(CHAT_MODE_CODE), codeCid)
        } else {
            sessionStorage.removeItem(getConversationStorageKey(CHAT_MODE_CODE))
        }
    }, [conversationIds])

    // 自动滚动到底部
    const scrollToBottom = useCallback(() => {
        // 使用 setTimeout 确保 DOM 已经更新
        setTimeout(() => {
            if (messagesContainerRef.current && messagesEndRef.current) {
                // 只滚动消息容器内部，不影响外层页面
                messagesContainerRef.current.scrollTo({
                    top: messagesContainerRef.current.scrollHeight,
                    behavior: 'smooth'
                })
            }
        }, 100)
    }, [])

    useEffect(() => {
        const prevLen = prevMessagesLenRef.current[chatMode] || 0
        if (messages.length > prevLen) {
            scrollToBottom()
        }
        prevMessagesLenRef.current = {
            ...prevMessagesLenRef.current,
            [chatMode]: messages.length,
        }
    }, [messages, chatMode, scrollToBottom])

    const updateMessagesByMode = useCallback((mode, updater) => {
        if (!mode) return
        setMessagesByMode((prev) => {
            const current = prev[mode] || []
            const next = typeof updater === 'function' ? updater(current) : updater
            if (next === current) return prev
            return {
                ...prev,
                [mode]: next,
            }
        })
    }, [])

    const updateCurrentMessages = useCallback((updater) => {
        updateMessagesByMode(chatMode, updater)
    }, [chatMode, updateMessagesByMode])

    useEffect(() => {
        if (loading) {
            scrollToBottom()
        }
    }, [loading, scrollToBottom])

    const updateConversationIdByMode = useCallback((mode, nextConversationId) => {
        if (!mode || !nextConversationId) return
        setConversationIds((prev) => {
            if (prev[mode] === nextConversationId) return prev
            return {
                ...prev,
                [mode]: nextConversationId,
            }
        })
    }, [])

    // 复制消息
    const handleCopyMessage = useCallback((msg) => {
        copy(msg.content)
        message.success('复制成功')
        if (msg.messageId) {
            aiLog({
                logId: msg.messageId,
                status: 'accept',
            }).catch((e) => console.error('AI log copy failed:', e))
        }
    }, [])

    // 喜欢
    const handleLike = useCallback((index, msg) => {
        updateCurrentMessages((prev) => {
            const next = [...prev]
            next[index] = { ...msg, liked: !msg.liked, disliked: false }
            return next
        })

        if (msg.messageId && !msg.liked) {
            aiLog({
                logId: msg.messageId,
                status: 'accept',
            }).catch((e) => console.error('AI log like failed:', e))
        }
    }, [updateCurrentMessages])

    // 不喜欢
    const handleDislike = useCallback((index, msg) => {
        updateCurrentMessages((prev) => {
            const next = [...prev]
            next[index] = { ...msg, disliked: !msg.disliked, liked: false }
            return next
        })

        if (msg.messageId && !msg.disliked) {
            aiLog({
                logId: msg.messageId,
                status: 'reject',
            }).catch((e) => console.error('AI log dislike failed:', e))
        }
    }, [updateCurrentMessages])

    // 发送消息
    const handleSend = useCallback(async (nextContent) => {
        const finalContent = (typeof nextContent === 'string' ? nextContent : inputValue).trim()
        if (!finalContent) {
            message.warning('请输入消息内容')
            return
        }
        const requestMode = chatMode
        const requestConversationId = conversationId || ''

        // 强制结束上一个问题：中止正在进行的请求
        if (abortControllerRef.current) {
            abortControllerRef.current.abort()
            abortControllerRef.current = null
        }

        // 结束上一个未完成的 assistant 消息
        updateMessagesByMode(requestMode, (prev) => {
            const next = [...prev]
            for (let i = next.length - 1; i >= 0; i -= 1) {
                if (next[i]?.role === 'assistant' && next[i]?.streaming) {
                    const tip = '\n\n（已中断）'
                    const cur = next[i]
                    const nextContent = cur.content
                        ? (cur.content.includes('（已中断）') ? cur.content : cur.content + tip)
                        : '（已中断）'
                    next[i] = { ...cur, streaming: false, done: false, aborted: true, content: nextContent }
                    break
                }
            }
            return next
        })

        // 为用户消息和 assistant 回复生成唯一 id
        const userMessageId = `${Date.now()}_${Math.random().toString(16).slice(2)}`
        const clientMessageId = `${Date.now()}_${Math.random().toString(16).slice(2)}`

        const userMessage = {
            role: 'user',
            content: finalContent,
            timestamp: Date.now(),
            clientMessageId: userMessageId,
        }
        const assistantMessage = {
            role: 'assistant',
            content: '',
            timestamp: Date.now(),
            streaming: true,
            clientMessageId,
            messageId: null,
            done: false,
            aborted: false,
        }

        // 添加用户消息 + assistant 占位消息
        updateMessagesByMode(requestMode, (prev) => [...prev, userMessage, assistantMessage])
        setInputValue('')
        setLoading(true)

        // 创建新的 AbortController
        abortControllerRef.current = new AbortController()
        stopByUserRef.current = false

        const appendToAssistant = (delta) => {
            if (!delta) return
            updateMessagesByMode(requestMode, (prev) => {
                const next = [...prev]
                const idx = next.findIndex((m) => m.clientMessageId === clientMessageId)
                if (idx < 0) return prev
                next[idx] = {
                    ...next[idx],
                    content: (next[idx].content || '') + delta,
                }
                return next
            })
        }

        const updateAssistantMeta = ({ conversationId: cid, messageId }) => {
            updateMessagesByMode(requestMode, (prev) => {
                const next = [...prev]
                const idx = next.findIndex((m) => m.clientMessageId === clientMessageId)
                if (idx < 0) return prev
                next[idx] = {
                    ...next[idx],
                    messageId: messageId ?? next[idx].messageId,
                }
                return next
            })
            if (cid && cid !== latestConversationId) {
                latestConversationId = cid
                updateConversationIdByMode(requestMode, cid)
            }
            if (messageId) {
                latestMessageId = messageId
            }
        }

        let latestConversationId = requestConversationId
        let latestMessageId = null
        const tenantId = window?.tenantAndDomain?.rsk_tenant_id || ''
        const userId = userInfo?.account || userInfo?.userName || userInfo?.employeeNo || ''

        try {
            if (requestMode === CHAT_MODE_CODE) {
                // 编程模式：调用 codeCompleteStream，codeSegment 为完整代码
                const codeSegment = editorInstance?.getModel()?.getValue() ?? ''
                const codeParams = {
                    codeSegment,
                    codeType,
                    configDataType,
                    configDesc,
                    configName,
                    configRemark,
                    conversationId: requestConversationId || undefined,
                    eventPoint,
                    tenantId,
                    userId,
                    userQueryWord: userMessage.content,
                    userSceneConfigType,
                }
                await codeCompleteStreamSSE(codeParams, {
                    signal: abortControllerRef.current.signal,
                    onEvent: (evt) => {
                        if (!evt) return
                        const cid = evt.conversation_id || evt.conversationId
                        const mid = evt.message_id || evt.messageId
                        if (cid || mid) {
                            updateAssistantMeta({ conversationId: cid, messageId: mid })
                        }
                        const delta = typeof evt.answer === 'string' ? evt.answer : (typeof evt.content === 'string' ? evt.content : '')
                        if (delta) appendToAssistant(delta)
                    },
                    onError: (e) => {
                        console.error('SSE codeComplete parse error:', e)
                    },
                })
            } else {
                // 对话模式：现有 chatHelperStream
                let params = {
                    userInput: userMessage.content,
                }
                if (requestConversationId) {
                    params.conversationId = requestConversationId
                }
                params = {
                    ...params,
                    ...(tenantId ? { tenantId } : {}),
                    ...(userId ? { userId } : {}),
                }
                await chatHelperStreamSSE(params, {
                    signal: abortControllerRef.current.signal,
                    onEvent: (evt) => {
                        if (!evt) return
                        const cid = evt.conversation_id || evt.conversationId
                        const mid = evt.message_id || evt.messageId
                        if (cid || mid) {
                            updateAssistantMeta({ conversationId: cid, messageId: mid })
                        }
                        const delta = typeof evt.answer === 'string' ? evt.answer : ''
                        if (delta) appendToAssistant(delta)
                    },
                    onError: (e) => {
                        console.error('SSE parse error:', e)
                    },
                })
            }

            // 流结束：如果没有任何内容，兜底提示
            updateMessagesByMode(requestMode, (prev) => {
                const next = [...prev]
                const idx = next.findIndex((m) => m.clientMessageId === clientMessageId)
                if (idx < 0) return prev
                const cur = next[idx]
                next[idx] = {
                    ...cur,
                    streaming: false,
                    done: true,
                    aborted: false,
                    content: cur.content || '抱歉，没有收到回复',
                    messageId: cur.messageId || latestMessageId,
                }
                return next
            })
        } catch (error) {
            // 如果是取消请求的错误，不显示错误信息
            const isAbort = error?.name === 'AbortError' || error?.name === 'CanceledError' || error?.isCanceled
            if (!isAbort && abortControllerRef.current) {
                console.error('对话失败:', error)

                // 根据错误状态码显示不同的错误信息
                const status = error?.status
                let errorMessage = '对话失败，请重试'
                if (status === 404) {
                    errorMessage = '接口不存在（404），请检查服务配置'
                } else if (status === 500) {
                    errorMessage = '服务器错误（500），请稍后重试'
                } else if (status >= 400 && status < 500) {
                    errorMessage = `请求错误（${status}），请检查参数`
                } else if (status >= 500) {
                    errorMessage = `服务器错误（${status}），请稍后重试`
                }
                message.error(errorMessage)
            }

            // 失败/中止时也要关闭 streaming 标记，避免 UI 卡住
            updateMessagesByMode(requestMode, (prev) => {
                const next = [...prev]
                const idx = next.findIndex((m) => m.clientMessageId === clientMessageId)
                if (idx < 0) return prev
                const cur = next[idx]

                // 手动中止：需要在对话中提示，并且不展示功能按钮
                if (isAbort && stopByUserRef.current) {
                    const tip = '\n\n（已手动中止）'
                    const nextContent = cur.content
                        ? (cur.content.includes('（已手动中止）') ? cur.content : cur.content + tip)
                        : '（已手动中止）'
                    next[idx] = { ...cur, streaming: false, done: false, aborted: true, content: nextContent }
                    return next
                }

                // 非手动中止的错误，显示错误信息
                if (!isAbort) {
                    const errorTip = `\n\n（请求失败：${error?.message || '未知错误'}）`
                    const nextContent = cur.content
                        ? (cur.content.includes('（请求失败') ? cur.content : cur.content + errorTip)
                        : `请求失败：${error?.message || '未知错误'}`
                    next[idx] = { ...cur, streaming: false, done: false, aborted: false, content: nextContent }
                    return next
                }

                next[idx] = { ...cur, streaming: false, done: false, aborted: false }
                return next
            })

            // 请求失败时清空待发送内容，避免无限重试
            pendingAutoSendRef.current = ''
        } finally {
            setLoading(false)
            abortControllerRef.current = null
        }
    }, [
        conversationId,
        updateMessagesByMode,
        userInfo,
        inputValue,
        chatMode,
        editorInstance,
        codeType,
        configName,
        configDesc,
        configRemark,
        eventPoint,
        configDataType,
        userSceneConfigType,
        updateConversationIdByMode,
    ])

    // 自动发送：用于"编译失败 -> AI分析"这种场景
    const processedAutoSendIdRef = useRef(0)
    // 用 ref 持有最新的 handleSend，避免将其加入 effect 依赖导致初始化时 conversationId
    // 变化重建 handleSend 后 cleanup 取消定时器、effect 因已标记而跳过的竞态问题
    const handleSendRef = useRef(handleSend)
    useEffect(() => { handleSendRef.current = handleSend }, [handleSend])

    // 处理自动发送请求：只在 autoSendId 变化时处理
    useEffect(() => {
        if (autoSendId && autoSendPrompt && visible) {
            // 如果已经处理过，跳过
            if (processedAutoSendIdRef.current === autoSendId) return

            // 标记为已处理
            processedAutoSendIdRef.current = autoSendId
            const text = String(autoSendPrompt || '')

            // 延迟发送，让组件加载完成
            const timer = setTimeout(() => {
                handleSendRef.current(text).catch((e) => {
                    console.error('自动发送失败:', e)
                })
            }, 1000)

            return () => {
                clearTimeout(timer)
            }
        }
    }, [autoSendId, autoSendPrompt, visible])

    // 停止对话
    const handleStop = () => {
        if (abortControllerRef.current) {
            stopByUserRef.current = true
            abortControllerRef.current.abort()
            setLoading(false)
            message.info('已停止对话')

            // 将最后一条正在流式的消息置为非 streaming，保留已输出内容
            updateCurrentMessages((prev) => {
                const next = [...prev]
                for (let i = next.length - 1; i >= 0; i -= 1) {
                    if (next[i]?.role === 'assistant' && next[i]?.streaming) {
                        const tip = '\n\n（已手动中止）'
                        const cur = next[i]
                        const nextContent = cur.content
                            ? (cur.content.includes('（已手动中止）') ? cur.content : cur.content + tip)
                            : '（已手动中止）'
                        next[i] = { ...cur, streaming: false, done: false, aborted: true, content: nextContent }
                        break
                    }
                }
                return next
            })
        }
    }

    // 清空对话
    const handleClear = () => {
        const clearMode = chatMode
        updateMessagesByMode(clearMode, [])
        setConversationIds((prev) => ({
            ...prev,
            [clearMode]: '',
        }))
        sessionStorage.removeItem(getMessagesStorageKey(clearMode))
        sessionStorage.removeItem(getConversationStorageKey(clearMode))
        if (clearMode === CHAT_MODE_CONVERSATION) {
            sessionStorage.removeItem(LEGACY_MESSAGES_STORAGE_KEY)
            sessionStorage.removeItem(LEGACY_CONVERSATION_STORAGE_KEY)
        }
        pendingAutoSendRef.current = ''
        message.success(clearMode === CHAT_MODE_CONVERSATION ? '对话模式历史已清空' : '编程模式历史已清空')
    }

    // 组件卸载时取消正在进行的请求
    useEffect(() => {
        return () => {
            if (abortControllerRef.current) {
                abortControllerRef.current.abort()
                abortControllerRef.current = null
            }
        }
    }, [])

    if (!visible) {
        return null
    }

    return (
        <div className="ai-chat-panel">
            {/* 头部 */}
            <div className="chat-panel-header">
                <span className="chat-panel-title">AI 助手</span>
                <Space size={8} className="chat-panel-header-actions">
                    <Button
                        type="text"
                        size="small"
                        icon={<DeleteOutlined />}
                        onClick={handleClear}
                        disabled={loading || (messages.length === 0 && !conversationId)}
                        className="clear-history-button"
                    >
                        清空历史记录
                    </Button>
                    <Button
                        type="text"
                        size="small"
                        icon={<CloseOutlined />}
                        onClick={onClose}
                    />
                </Space>
            </div>

            {/* 消息列表 */}
            <div className="chat-panel-messages" ref={messagesContainerRef}>
                {messages.length === 0 ? (
                    <Empty
                        description="开始与 AI 对话吧"
                        image={Empty.PRESENTED_IMAGE_SIMPLE}
                        style={{ marginTop: 60 }}
                    />
                ) : (
                    messages.map((msg, index) => (
                        <div key={msg.clientMessageId || `${msg.timestamp}_${index}`} className={`message-item ${msg.role}`}>
                            {msg.role === 'user' ? (
                                <Avatar
                                    size={32}
                                    src={userInfo?.userImg}
                                    onError={(event) => getDefaultImg(event)}
                                    className="message-avatar">
                                    {userInfo?.userName?.charAt(0) || '你'}
                                </Avatar>
                            ) : (
                                <Avatar
                                    size={32}
                                    className="message-avatar ai-avatar"
                                    style={{
                                        background: 'linear-gradient(135deg, #0ea5e9 0%, #06b6d4 100%)',
                                        color: '#fff',
                                    }}
                                    icon={
                                        <svg width="20" height="20" viewBox="0 0 24 24" preserveAspectRatio="xMidYMid meet" style={{ display: 'block' }}>
                                            {/* 等轴测立方体：拉宽比例，左面、右面、顶面 */}
                                            <path d="M5 9L12 13 12 21 5 17Z" style={{ fill: 'currentColor', fillOpacity: 0.5, stroke: 'currentColor', strokeWidth: 0.7, strokeLinejoin: 'round' }} />
                                            <path d="M19 9L19 17 12 21 12 13Z" style={{ fill: 'currentColor', fillOpacity: 0.72, stroke: 'currentColor', strokeWidth: 0.7, strokeLinejoin: 'round' }} />
                                            <path d="M5 9L12 5 19 9 12 13Z" style={{ fill: 'currentColor', fillOpacity: 0.95, stroke: 'currentColor', strokeWidth: 0.7, strokeLinejoin: 'round' }} />
                                        </svg>
                                    }>
                                </Avatar>
                            )}
                            <div className="message-content">
                                <div className="message-text">
                                    {msg.role === 'assistant' ? (
                                        msg.streaming && !msg.content ? (
                                            <div className="message-loading">
                                                <Spin size="small" />
                                                <span style={{ marginLeft: 8 }}>AI 正在思考...</span>
                                            </div>
                                        ) : (
                                            <ReactMarkdown
                                                remarkPlugins={[remarkGfm]}
                                                rehypePlugins={[rehypeHighlight, rehypeRaw]}
                                                components={{
                                                    code({ inline, className, children, ...props }) {
                                                        // 强制检查：如果没有 className (通常代码块会有 language-xxx) 且内容没有换行，视为行内代码
                                                        const match = /language-(\w+)/.exec(className || '')
                                                        const isInline = inline || (!match && !String(children).includes('\n'))

                                                        if (isInline) {
                                                            return (
                                                                <code className={className} {...props}>
                                                                    {children}
                                                                </code>
                                                            )
                                                        }

                                                        // 代码块
                                                        return (
                                                            <CodeBlock
                                                                className={className}
                                                                onCopy={() => {
                                                                    if (msg.messageId) {
                                                                        aiLog({
                                                                            logId: msg.messageId,
                                                                            status: 'accept',
                                                                        }).catch((e) => console.error('AI log copy failed:', e))
                                                                    }
                                                                }}
                                                                onInsert={(code) => {
                                                                    if (msg.messageId) {
                                                                        aiLog({
                                                                            logId: msg.messageId,
                                                                            status: 'accept',
                                                                        }).catch((e) => console.error('AI log insert failed:', e))
                                                                    }
                                                                    if (editorInstance) {
                                                                        const selection = editorInstance.getSelection()
                                                                        const id = { major: 1, minor: 1 }
                                                                        const op = {
                                                                            identifier: id,
                                                                            range: selection,
                                                                            text: code,
                                                                            forceMoveMarkers: true,
                                                                        }
                                                                        editorInstance.executeEdits('ai-chat', [op])
                                                                        editorInstance.focus()
                                                                    }
                                                                }}
                                                                onReplace={(code) => {
                                                                    if (msg.messageId) {
                                                                        aiLog({
                                                                            logId: msg.messageId,
                                                                            status: 'accept',
                                                                        }).catch((e) => console.error('AI log replace failed:', e))
                                                                    }
                                                                    if (editorInstance) {
                                                                        const model = editorInstance.getModel()
                                                                        if (model) {
                                                                            model.setValue(code)
                                                                            editorInstance.focus()
                                                                        }
                                                                    }
                                                                }}>
                                                                {children}
                                                            </CodeBlock>
                                                        )
                                                    },
                                                }}>
                                                {msg.content}
                                            </ReactMarkdown>
                                        )
                                    ) : (
                                        <ReactMarkdown
                                            remarkPlugins={[remarkGfm]}
                                            rehypePlugins={[rehypeHighlight, rehypeRaw]}
                                            components={{
                                                code({ inline, className, children, ...props }) {
                                                    // 强制检查：如果没有 className (通常代码块会有 language-xxx) 且内容没有换行，视为行内代码
                                                    const match = /language-(\w+)/.exec(className || '')
                                                    const isInline = inline || (!match && !String(children).includes('\n'))

                                                    if (isInline) {
                                                        return (
                                                            <code className={className} {...props}>
                                                                {children}
                                                            </code>
                                                        )
                                                    }

                                                    // 代码块（用户消息的代码块只支持复制，不支持插入）
                                                    return (
                                                        <CodeBlock
                                                            className={className}
                                                            onCopy={() => {
                                                                // 用户消息的代码块可以复制，但不记录日志
                                                            }}>
                                                            {children}
                                                        </CodeBlock>
                                                    )
                                                },
                                            }}>
                                            {msg.content}
                                        </ReactMarkdown>
                                    )}
                                </div>
                                {msg.role === 'assistant' && (
                                    // 3 个功能按钮：仅 SSE 正常结束后展示；手动中止不展示
                                    (!msg.streaming && msg.aborted !== true && msg.done !== false) && (
                                        <div className="message-actions">
                                            <Space size={8}>
                                                <Tooltip title="复制全文">
                                                    <CopyOutlined className="action-icon" onClick={() => handleCopyMessage(msg)} />
                                                </Tooltip>
                                                <Tooltip title="喜欢">
                                                    <LikeOutlined className={`action-icon ${msg.liked ? 'active' : ''}`} onClick={() => handleLike(index, msg)} />
                                                </Tooltip>
                                                <Tooltip title="不喜欢">
                                                    <DislikeOutlined className={`action-icon ${msg.disliked ? 'active' : ''}`} onClick={() => handleDislike(index, msg)} />
                                                </Tooltip>
                                            </Space>
                                        </div>
                                    )
                                )}
                                <div className="message-time">
                                    {new Date(msg.timestamp).toLocaleTimeString()}
                                </div>
                            </div>
                        </div>
                    ))
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* 输入区域 */}
            <div className="chat-panel-input">
                <Sender
                    value={inputValue}
                    loading={loading}
                    placeholder={chatMode === CHAT_MODE_CODE ? '描述你的代码需求，将结合当前编辑器内容进行补全...' : '请输入消息...'}
                    onChange={(val) => setInputValue(val)}
                    onSubmit={(val) => {
                        if (loading) return
                        handleSend(val)
                    }}
                    onCancel={() => {
                        handleStop()
                    }}
                    autoSize={{ minRows: 1, maxRows: 6 }}
                    suffix={false}
                    actions={() => null}
                    footer={({ components }) => (
                        <Flex justify="space-between" align="center" style={{ width: '100%' }}>
                            <Flex gap="small" align="center">
                                <Dropdown
                                    menu={{
                                        selectedKeys: [chatMode],
                                        onClick: ({ key }) => {
                                            if (!key || key === chatMode) return
                                            if (loading) {
                                                handleStop()
                                            }
                                            setChatMode(key)
                                        },
                                        items: CHAT_MODE_ITEMS,
                                    }}
                                    trigger={['click']}>
                                    <Button type="text" size="small" style={{ fontSize: 12, color: '#666' }}>
                                        {CHAT_MODE_ITEMS.find((i) => i.key === chatMode)?.icon}
                                        <span style={{ marginLeft: 4 }}>
                                            {chatMode === CHAT_MODE_CONVERSATION ? '对话' : '编程'}
                                        </span>
                                        <DownOutlined style={{ marginLeft: 4, fontSize: 10 }} />
                                    </Button>
                                </Dropdown>
                            </Flex>
                            <Flex align="center">
                                {loading ? <components.LoadingButton /> : <components.SendButton />}
                            </Flex>
                        </Flex>
                    )}
                />
            </div>
        </div>
    )
}

export default AIChatPanel
