import { useState, useEffect, useRef } from 'react'
import { Input, Button, message, Spin, Empty, Avatar, Space } from 'antd'
import { SendOutlined, DeleteOutlined, CloseOutlined, StopOutlined } from '@ant-design/icons'
import { useSelector } from 'react-redux'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'
import rehypeRaw from 'rehype-raw'
import { chatHelper } from '@/services/auto-completion/index'
import CodeBlock from './CodeBlock'
import 'highlight.js/styles/atom-one-dark.css'
import './AIChatPanel.scss'

const { TextArea } = Input

// 默认头像处理函数
const getDefaultImg = (event) => {
    event.target.src = '/img/default-user.jpg'
}

const AIChatPanel = ({ visible, onClose, editorInstance }) => {
    const [messages, setMessages] = useState([])
    const [inputValue, setInputValue] = useState('')
    const [loading, setLoading] = useState(false)
    const [conversationId, setConversationId] = useState('')
    const messagesEndRef = useRef(null)
    const abortControllerRef = useRef(null)

    // 从 Redux 获取用户信息
    const { userInfo } = useSelector(({ common }) => {
        const { userInfo = {} } = common
        return { userInfo }
    })

    // 从 sessionStorage 加载对话历史
    useEffect(() => {
        if (visible) {
            const savedMessages = sessionStorage.getItem('ai_chat_messages')
            const savedConversationId = sessionStorage.getItem('ai_chat_conversation_id')

            if (savedMessages) {
                try {
                    setMessages(JSON.parse(savedMessages))
                } catch (e) {
                    console.error('解析对话历史失败:', e)
                }
            }

            if (savedConversationId) {
                setConversationId(savedConversationId)
            }
        }
    }, [visible])

    // 保存对话历史到 sessionStorage
    useEffect(() => {
        if (messages.length > 0) {
            sessionStorage.setItem('ai_chat_messages', JSON.stringify(messages))
        }
    }, [messages])

    // 保存 conversationId 到 sessionStorage
    useEffect(() => {
        if (conversationId) {
            sessionStorage.setItem('ai_chat_conversation_id', conversationId)
        }
    }, [conversationId])

    // 自动滚动到底部
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }

    useEffect(() => {
        scrollToBottom()
    }, [messages])

    // 发送消息
    const handleSend = async () => {
        if (!inputValue.trim()) {
            message.warning('请输入消息内容')
            return
        }

        const userMessage = {
            role: 'user',
            content: inputValue.trim(),
            timestamp: Date.now(),
        }

        // 添加用户消息
        setMessages(prev => [...prev, userMessage])
        setInputValue('')
        setLoading(true)

        // 创建新的 AbortController
        abortControllerRef.current = new AbortController()

        try {
            // 构建请求参数
            const params = {
                userInput: userMessage.content,
            }

            // 第一次对话不传 conversationId，后续请求带上
            if (conversationId) {
                params.conversationId = conversationId
            }

            // 调用接口
            const response = await chatHelper(params, abortControllerRef.current.signal)

            if (response && (response.code === '0' || response.code === 0)) {
                // 添加 AI 回复
                const aiMessage = {
                    role: 'assistant',
                    content: response.body?.answer || '抱歉，没有收到回复',
                    timestamp: Date.now(),
                }

                setMessages(prev => [...prev, aiMessage])

                // 保存 conversationId
                if (response.body?.conversationId) {
                    setConversationId(response.body.conversationId)
                }
            } else {
                message.error(response?.msg || '对话失败')
            }
        } catch (error) {
            // 如果是取消请求的错误，不显示错误信息
            if (error?.name === 'AbortError' || error?.name === 'CanceledError' || !abortControllerRef.current) {
                console.log('请求已取消')
            } else {
                console.error('对话失败:', error)
                message.error('对话失败，请重试')
            }
        } finally {
            setLoading(false)
            abortControllerRef.current = null
        }
    }

    // 停止对话
    const handleStop = () => {
        if (abortControllerRef.current) {
            abortControllerRef.current.abort()
            setLoading(false)
            message.info('已停止对话')
        }
    }

    // 清空对话
    const handleClear = () => {
        setMessages([])
        setConversationId('')
        sessionStorage.removeItem('ai_chat_messages')
        sessionStorage.removeItem('ai_chat_conversation_id')
        message.success('对话已清空')
    }

    // 按下回车发送消息（Shift+Enter 换行）
    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            if (!loading) {
                handleSend()
            }
        }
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
                <span className="chat-panel-title">AI 对话助手</span>
                <Button
                    type="text"
                    size="small"
                    icon={<CloseOutlined />}
                    onClick={onClose}
                />
            </div>

            {/* 消息列表 */}
            <div className="chat-panel-messages">
                {messages.length === 0 ? (
                    <Empty
                        description="开始与 AI 对话吧"
                        image={Empty.PRESENTED_IMAGE_SIMPLE}
                        style={{ marginTop: 60 }}
                    />
                ) : (
                    messages.map((msg, index) => (
                        <div key={index} className={`message-item ${msg.role}`}>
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
                                    style={{ backgroundColor: '#52c41a' }}>
                                    AI
                                </Avatar>
                            )}
                            <div className="message-content">
                                <div className="message-text">
                                    {msg.role === 'assistant' ? (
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
                                                            onInsert={(code) => {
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
                                                            }}>
                                                            {children}
                                                        </CodeBlock>
                                                    )
                                                },
                                            }}>
                                            {msg.content}
                                        </ReactMarkdown>
                                    ) : (
                                        msg.content
                                    )}
                                </div>
                                <div className="message-time">
                                    {new Date(msg.timestamp).toLocaleTimeString()}
                                </div>
                            </div>
                        </div>
                    ))
                )}
                {loading && (
                    <div className="message-item assistant">
                        <Avatar
                            size={32}
                            className="message-avatar ai-avatar"
                            style={{ backgroundColor: '#52c41a' }}>
                            AI
                        </Avatar>
                        <div className="message-content">
                            <div className="message-loading">
                                <Spin size="small" />
                                <span style={{ marginLeft: 8 }}>AI 正在思考...</span>
                            </div>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* 输入区域 */}
            <div className="chat-panel-input">
                <div className="input-wrapper">
                    <TextArea
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="请输入消息..."
                        autoSize={{ minRows: 2, maxRows: 4 }}
                        disabled={loading}
                        className="chat-textarea"
                    />
                </div>
                <div className="input-actions">
                    <Button
                        icon={<DeleteOutlined />}
                        onClick={handleClear}
                        disabled={messages.length === 0 || loading}
                        size="small"
                        type="text"
                        className="clear-button">
                        清空对话
                    </Button>
                    <Space size={8}>
                        {loading ? (
                            <Button
                                danger
                                icon={<StopOutlined />}
                                onClick={handleStop}
                                size="small"
                                className="stop-button">
                                停止
                            </Button>
                        ) : (
                            <Button
                                type="primary"
                                icon={<SendOutlined />}
                                onClick={handleSend}
                                disabled={!inputValue.trim()}
                                size="small"
                                className="send-button">
                                发送
                            </Button>
                        )}
                    </Space>
                </div>
            </div>
        </div>
    )
}

export default AIChatPanel

