import { Bubble, Prompts, Sender, useXAgent, useXChat } from '@ant-design/x'
import { Button, Space, Tag, Tooltip } from 'antd'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import './index.scss'

import {
  ArrowLeftOutlined,
  AuditOutlined,
  BulbOutlined,
  CloseOutlined,
  DiscordOutlined,
  FullscreenExitOutlined,
  FullscreenOutlined,
  HistoryOutlined,
  MenuOutlined,
  PlusOutlined,
} from '@ant-design/icons'
import { v4 as uuidv4 } from 'uuid'

import { getAiCategory, getAiChatSession, getChatHistoryDetail } from '@/services/assistant'
import * as clogging from '@/utils/clogging'
import Icon from '@ant-design/icons/lib/components/Icon'
import { useAsyncEffect } from 'ahooks'
import 'highlight.js/styles/atom-one-dark.css'
import { throttle, unionBy } from 'lodash-es'
import MarkDown from 'react-markdown'
import { useSelector } from 'react-redux'
import { useSearchParams } from 'react-router-dom'
import rehypeHighlight from 'rehype-highlight' // 代码高亮
import rehypeRaw from 'rehype-raw' // 支持 HTML 标签
import remarkGfm from 'remark-gfm' // 支持表格、任务列表
import { genFullURL } from '@/config/serviceUrl'
const API_KEY = 'app-aBDIJe3oTPtKqOSKlgZcGLGZ'

const sleep = () => new Promise((resolve) => setTimeout(resolve, 1000))

let mockSuccess = false

const chatUITypeEnum = {
  chatting: {
    title: '决策引擎智能助手',
  },
  'chat-topic': {
    title: '全部分类',
  },
  'chat-history': {
    title: '历史对话',
  },
}

const AIHelper = () => {
  const [show, setShow] = useState(false)

  const [layout, setLayout] = useState({
    isFull: false,
    move: { x: '1%', y: '25%' },
  })
  const [chatUIType, setChatUIType] = useState('chatting')
  const [chatHistory, setChatHistory] = useState([])

  const [chat, setChat] = useState({
    userInput: '',
    messages: [],
    chunkVal: '',
    index: 0,
    isLoading: false,
    isComposing: false,
    isWelcome: true,
    welcomeCon: '',
    welQuestion: [],
  })
  const offset = useRef({ x: 0, y: 0 })
  const interval = useRef(null)
  const dragDom = useRef(null)
  const scrollContent = useRef(null)
  const conversationId = useRef('')
  const abortController = useRef(null)
  const defaultTypeListRef = useRef([])
  const allTypeObjRef = useRef({})
  const sessionIdRef = useRef('')

  const [searchParams, setSearchParams] = useSearchParams()

  const [content, setContent] = useState('')
  const [selectedTypeItem, setSelectedTypeItem] = useState({})
  const [selectedTypeValue, setSelectedTypeValue] = useState('')
  const [promptOpen, setPromptOpen] = useState(false)

  const [typeList, setTypeList] = useState([
    {
      name: '全部',
      value: 'all',
    },
    {
      name: '技术',
      value: 'tech',
    },
    {
      name: '产品',
      value: 'product',
    },
    {
      name: '设计',
      value: 'design',
    },
    {
      name: '运营',
      value: 'operation',
    },
    {
      name: '市场',
      value: 'marketing',
    },
    {
      name: '金融',
      value: 'finance',
    },
    {
      name: '人力资源',
      value: 'human',
    },
    {
      name: '行政',
      value: 'administration',
    },
    {
      name: '其他',
      value: 'other',
    },
  ])
  const [quickTypeList, setQuickTypeList] = useState([
    {
      name: '技术',
      value: 'tech',
    },
    {
      name: '产品',
      value: 'product',
    },
  ])
  const { userInfo } = useSelector(({ common }) => ({
    userInfo: common.userInfo || {},
  }))
  const userAvatar = useMemo(() => userInfo.userImg, [userInfo.userImg])
  const { userInput } = chat

  const [promptItems, setPromptItems] = useState([])

  const roles = {
    ai: {
      placement: 'start',
      avatar: { icon: <DiscordOutlined />, style: { background: '#87d068' } },
      typing: { step: 5, interval: 20 },
      style: {
        maxWidth: 600,
      },
    },
    local: {
      placement: 'end',
      avatar: {
        icon: <img className="user-area-img" src={userAvatar}></img>,
        style: { background: '#87d068' },
      },
    },
  }
  const { rsk_tenant_token, rsk_tenant_id, rsk_domain_token, rsk_domain_id } =
    window.tenantAndDomain

  // Agent for request
  const [agent] = useXAgent({
    // baseURL: 'https://tdify.ctripcorp.com/v1/chat-messages',
    // key: `Bearer ${API_KEY}`,
    // dangerouslyApiKey: `Bearer ${API_KEY}`,
    request: async ({ message }, { onSuccess, onError, onUpdate }) => {
      try {
        const res = await fetch(genFullURL('assistant/chat', 'assistant'), {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'text/event-stream',
            //业务接口请求头统一加四个参数
            rsk_tenant_token,
            rsk_tenant_id,
            rsk_domain_token,
            rsk_domain_id,
          },
          credentials: 'include',

          body: JSON.stringify(message),
        })
        const reader = res.body.getReader()
        const decoder = new TextDecoder('utf-8')
        let buffer = '',
          currentContent = '',
          messageId = '',
          sessionId = ''
        while (true) {
          const { done, value } = await reader.read()
          if (done) {
            onSuccess([
              {
                // ...body,
                role: 'ai',
                answer: currentContent,
                messageId,
                sessionId,
              },
            ])
            break
          }

          buffer = decoder.decode(value)
          const chunks = buffer.split('data:')
          console.log('chunks', chunks)
          currentContent = chunks.reduce((acc, chunk) => {
            console.log('acc', acc)
            if (chunk.startsWith('{')) {
              const { code, body, message } = JSON.parse(chunk)
              if (code == 0) {
                console.log('body', body)
                messageId = body.sessionId
                sessionId = body.sessionId
                acc = acc + body.answer
                return acc
              } else {
                onError(new Error(message))
              }
            } else {
              return acc
            }
          }, currentContent)

          sessionIdRef.current = sessionId
          onUpdate({
            // ...body,
            role: 'ai',
            answer: currentContent,
            messageId,
            sessionId,
          })
          // if (decodedStr.startsWith('data:')) {
          //   const data = decodedStr.slice(5).trim()
          //   const { code, body, message } = JSON.parse(data)
          //   debugger
          //   if (code == 0) {
          //     sessionIdRef.current = body.sessionId

          //     onUpdate({
          //       ...body,
          //       role: 'ai',
          //     })
          //   } else {
          //     onError(new Error(message))

          //     // onError(new Error(message))
          //   }
          // }
          // if (decoded.code === 0) {
          //   const { sessionId, messages } = decoded.body
          //   conversationId.current = sessionId
          //   setMessages(messages)
          //   onSuccess()
          // } else {
          //   const { message } = decoded
          //   onError(new Error(message))
          // }

          // const chunks = buffer.split('\n\n')
          // buffer = chunks.pop() || ''
          // for (const chunk of chunks) {
          //   console.log('chunk', chunk)
          //   handleData(chunk)
          // }
        }

        // if (buffer.startsWith('data:')) {
        //   const data = buffer.slice(5).trim()
        //   const { code, body, message } = JSON.parse(data)
        //   debugger
        //   if (code == 0) {
        //     sessionIdRef.current = body.sessionId
        //     onSuccess([
        //       {
        //         ...body,
        //         role: 'ai',
        //       },
        //     ])
        //   } else {
        //     onSuccess([
        //       {
        //         answer: message,
        //         role: 'ai',
        //       },
        //     ])
        //     // onError(new Error(message))
        //   }
        // }
      } catch (error) {
        debugger
        clogging.custom({
          type: 'error',
          title: 'ai chat request error',
          message: error.message,
        })
        onError(new Error('ai chat request error'))
      }
    },

    // request: async ({ url, data, signal }) => {
    //   return fetch('http://nse.ai.fat0.qa.nt.ctripcorp.com/assistant/chat', {
    //     method: 'POST',
    //     headers: {
    //       'Content-Type': 'application/json',
    //       Accept: 'text/event-stream',
    //       //业务接口请求头统一加四个参数
    //       rsk_tenant_token,
    //       rsk_tenant_id,
    //       rsk_domain_token,
    //       rsk_domain_id,
    //     },
    //     credentials: 'include',

    //     // body: JSON.stringify(data),
    //     body: JSON.stringify({
    //       sessionId: '',
    //       question: '测试问题',
    //       questionType: 'all',
    //     }),
    //     signal,
    //   })
    // },
  })
  // Chat messages
  const { onRequest, messages, setMessages } = useXChat({
    agent,
    requestFallback: (_, { error, ...rest }) => {
      debugger

      if (error.name === 'AbortError') {
        return {
          answer: 'Request is aborted',
          role: 'ai',
        }
      }
      return {
        answer: 'Request failed, please try again!',
        role: 'ai',
      }
    },
    requestPlaceholder: () => {
      return {
        answer: 'Please wait...',
        role: 'ai',
      }
    },
    // transformMessage: (info) => {
    //   debugger
    //   // const { originMessage, chunk } = info || {}
    //   // let currentContent = ''
    //   // let currentThink = ''
    //   // try {
    //   //   if (chunk?.data && !chunk?.data.includes('DONE')) {
    //   //     const message = JSON.parse(chunk?.data)
    //   //     currentThink = message?.choices?.[0]?.delta?.reasoning_content || ''
    //   //     currentContent = message?.choices?.[0]?.delta?.content || ''
    //   //   }
    //   // } catch (error) {
    //   //   console.error(error)
    //   // }

    //   // let content = ''

    //   // if (!originMessage?.content && currentThink) {
    //   //   content = `<think>${currentThink}`
    //   // } else if (
    //   //   originMessage?.content?.includes('<think>') &&
    //   //   !originMessage?.content.includes('</think>') &&
    //   //   currentContent
    //   // ) {
    //   //   content = `${originMessage?.content}</think>${currentContent}`
    //   // } else {
    //   //   content = `${originMessage?.content || ''}${currentThink}${currentContent}`
    //   // }

    //   return {
    //     content: content,
    //     role: 'assistant',
    //   }
    // },
    resolveAbortController: (controller) => {
      abortController.current = controller
    },
  })
  const getOffset = (e) => {
    const rect = dragDom.current.getBoundingClientRect()
    offset.current = {
      x: rect.right - e.clientX,
      y: e.clientY - rect.top,
    }
    document.addEventListener('mousemove', handleDrag)
    document.addEventListener('mouseup', finishDrag)
  }

  const handleDrag = useCallback(
    throttle((e) => {
      const rect = dragDom.current?.getBoundingClientRect()
      if (!rect) return
      let newX = window.innerWidth - e.clientX - offset.current.x
      let newY = e.clientY - offset.current.y
      newX = Math.max(0, Math.min(newX, window.innerWidth - rect.width))
      newY = Math.max(0, Math.min(newY, window.innerHeight - rect.height))
      setLayout((prev) => ({
        ...prev,
        move: { x: newX + 'px', y: newY + 'px' },
      }))
    }, 20),
    []
  )

  const finishDrag = useCallback(() => {
    document.removeEventListener('mousemove', handleDrag)
    document.removeEventListener('mouseup', finishDrag)
  }, [])

  const enterSend = (e) => {
    if (e.key === 'Enter' && !chat.isComposing) {
      e.preventDefault()
      startChat()
    }
  }

  const startChat = async (ques = userInput) => {
    if (chat.isWelcome)
      setChat((prev) => ({
        ...prev,
        isWelcome: false,
        welcomeCon: '',
        welQuestion: [],
      }))
    setChat((prev) => ({ ...prev, isLoading: true, userInput: '' }))
    const userMessage = {
      id: `user-${Date.now()}`,
      role: 'local',
      content: ques,
    }
    const aiMessage = {
      id: `ai-${Date.now()}`,
      role: 'ai',
      content: '',
    }
    setChat((prev) => ({
      ...prev,
      messages: [...prev.messages, userMessage, aiMessage],
    }))

    try {
      // const res = await fetchData(ques)
      const res = await fetchData(ques)
      if (res.body) {
        const reader = res.body.getReader()
        const decoder = new TextDecoder('utf-8')
        let buffer = ''
        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          buffer += decoder.decode(value)
          const chunks = buffer.split('\n\n')
          buffer = chunks.pop() || ''
          for (const chunk of chunks) {
            // handleData(chunk)
          }
        }
      }
    } catch (error) {
      clogging.custom({
        type: 'error',
        title: 'eventQuery页面startChat方法出错',
        message: error.message,
      })
    } finally {
      setChat((prev) => ({ ...prev, isLoading: false }))
    }
  }

  const fetchData = async (userInput) => {
    try {
      const res = await fetch('https://tdify.ctripcorp.com/v1/chat-messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${API_KEY}`,
        },
        body: JSON.stringify({
          inputs: {},
          query: `${searchParams.get('eventId')} ${userInput}`,
          response_mode: 'streaming',
          conversation_id: conversationId.current || '',
          user: userInfo.userName || '',
          files: [],
        }),
      })
      return res
    } catch (error) {
      clogging.custom({
        type: 'error',
        title: 'eventQuery页面fetchData方法出错',
        message: error.message,
      })
    }
  }

  const handleData = useCallback((chunk) => {
    if (chunk.startsWith('data: ')) {
      const data = chunk.slice(6).trim()
      const obj = JSON.parse(data)
      if (obj.event === 'message') {
        setChat((prev) => ({
          ...prev,
          chunkVal: prev.chunkVal + obj.answer,
        }))
      } else if (obj.event === 'node_started' && conversationId.current === '') {
        conversationId.current = obj.conversation_id
      } else if (obj.event === 'error') {
        const errorMap = {
          invalid_param: '传入参数异常',
          app_unavailable: 'App 配置不可用',
          provider_not_initialize: '无可用模型凭据配置',
          provider_quota_exceeded: '模型调用额度不足',
          model_currently_not_support: '当前模型不可用',
          completion_request_error: '文本生成失败',
          default: '不好意思出错了',
        }
        setChat((prev) => ({
          ...prev,
          chunkVal:
            prev.chunkVal + `错误: ${errorMap[obj.code] + ': ' + obj.message || errorMap.default}`,
        }))
      }
    }
  }, [])

  const addChunk = useCallback((chunk) => {
    setChat((prev) => {
      const newMessages = [...prev.messages]
      newMessages[newMessages.length - 1] = {
        ...newMessages[newMessages.length - 1],
        content: newMessages[newMessages.length - 1].content + chunk,
      }
      return { ...prev, messages: newMessages }
    })
  }, [])

  const closeChat = () => {
    handleTurn()
    // setChat((prev) => ({
    //   ...prev,
    //   messages: [],
    // }))
    // conversationId.current = ''
  }

  const handleNewChat = () => {
    setMessages([])
    sessionIdRef.current = ''
    // setChat((prev) => ({
    //   ...prev,
    //   messages: [],
    // }))
    // conversationId.current = ''
  }
  useAsyncEffect(async () => {
    // 切换分类，新对话
    setMessages([])
    sessionIdRef.current = ''
  }, [selectedTypeValue])

  useAsyncEffect(async () => {
    if (show) {
      const { body } = await getAiCategory()
      const qucikList = []
      const obj = {}
      body.forEach((item) => {
        obj[item.categoryId] = item
        if (item.showShortcut) {
          qucikList.push(item)
        }
      })
      allTypeObjRef.current = obj
      defaultTypeListRef.current = qucikList
      setQuickTypeList(qucikList)
      setTypeList(body)
    }
  }, [show])

  useEffect(() => {
    if (selectedTypeValue) {
      const openingQuestions = allTypeObjRef.current[selectedTypeValue]?.openingQuestions || []

      const promptItems = openingQuestions.map((item, index) => ({
        key: item,
        icon: <BulbOutlined style={{ color: '#FFD700' }} />,
        description: item,
      }))

      setPromptItems(promptItems)
    }
  }, [selectedTypeValue])
  useEffect(() => {
    if (interval.current) return
    interval.current = setInterval(() => {
      if (chat.index < chat.chunkVal.length) {
        addChunk(chat.chunkVal[chat.index])
        setChat((prev) => ({ ...prev, index: prev.index + 1 }))
      } else if (!chat.isLoading) {
        setChat((prev) => ({ ...prev, chunkVal: '', index: 0 }))
        clearInterval(interval.current)
        interval.current = null
      }
    }, 30)
    return () => {
      if (interval.current) {
        clearInterval(interval.current)
        interval.current = null
      }
    }
  }, [chat.chunkVal, chat.isLoading, chat.index])

  useEffect(() => {
    scrollContent.current?.scrollIntoView({ behavior: 'smooth' })
  }, [chat.messages])

  const handleTurn = () => {
    setShow(!show)
  }
  return (
    <>
      <DiscordOutlined className="chat-flag" onClick={handleTurn} />
      {show && (
        <>
          <div
            ref={dragDom}
            className={
              layout.isFull
                ? 'chat-help-body chat-hep-body-large'
                : 'chat-help-body chat-help-body-small'
            }
            style={{
              position: 'fixed',
              width: layout.isFull ? 800 : 500,
              height: layout.isFull ? 700 : 500,
              right: layout.move.x,
              top: layout.move.y,
            }}>
            <div className="chat-body-head" onMouseDown={getOffset}>
              <div>
                <Button
                  type="text"
                  onClick={() => {
                    if (chatUIType == 'chatting') {
                      setChatUIType('chat-topic')
                    } else {
                      setChatUIType('chatting')
                    }
                  }}
                  icon={
                    <Icon component={chatUIType == 'chatting' ? MenuOutlined : ArrowLeftOutlined} />
                  }
                />

                <Tooltip title="新对话">
                  <Button type="text" icon={<PlusOutlined />} onClick={handleNewChat} />
                </Tooltip>
              </div>
              <span className="chat-body-head-title">{chatUITypeEnum[chatUIType].title}</span>
              <div>
                <Button
                  type="text"
                  icon={<AuditOutlined />}
                  onClick={() => {
                    window.open(
                      'https://trip.larkenterprise.com/share/base/form/shrcniAcymwubrtAb3mKJLnoqkH'
                    )
                  }}
                />

                <Button
                  type="text"
                  onClick={() => {
                    setLayout((prev) => ({ ...prev, isFull: !prev.isFull }))
                  }}
                  icon={
                    <Icon component={layout.isFull ? FullscreenExitOutlined : FullscreenOutlined} />
                  }
                />

                <Button type="text" icon={<CloseOutlined />} onClick={closeChat} />
              </div>
            </div>
            <div className="chat-body-content">
              {/* {chat.messages.map((message) => classifyChat(message))}
        <div ref={scrollContent} /> */}

              <div
                className={
                  chatUIType == 'chat-topic'
                    ? 'chat-body-type-container active'
                    : 'chat-body-type-container hidden'
                }>
                <div className="chat-body-type">
                  {typeList.map((item) => {
                    return (
                      <div
                        key={item.categoryId}
                        className={chat.type === item.categoryId ? 'doc-item active' : 'doc-item'}
                        onClick={() => {
                          setSelectedTypeItem(item)
                          setSelectedTypeValue(item.categoryId)
                          setPromptOpen(true)
                          const list = [...defaultTypeListRef.current, item]

                          setQuickTypeList(unionBy(list, 'categoryId'))

                          setChatUIType('chatting')
                          setChat((prev) => ({ ...prev, type: item.value }))
                        }}>
                        {item.categoryName}
                      </div>
                    )
                  })}
                </div>
              </div>

              <div
                className={
                  chatUIType == 'chat-history'
                    ? 'chat-body-history active'
                    : 'chat-body-history hidden'
                }>
                {chatHistory.map((item) => {
                  const { sessionId, createdAt, title } = item
                  return (
                    <div
                      key={sessionId}
                      className="doc-item cursor-pointer"
                      onClick={async () => {
                        // 点击历史记录
                        const { body } = await getChatHistoryDetail(sessionId)
                        const list = body.map((item) => {
                          return {
                            id: item.messageId,
                            message: {
                              ...item,
                              question: item.message,
                              answer: item.message,
                            },
                          }
                        })
                        sessionIdRef.current = sessionId
                        setMessages(list)

                        setChatUIType('chatting')
                      }}>
                      <div className="doc-item-content-title">{title}</div>
                      <div className="doc-item-content-text">{createdAt}</div>
                    </div>
                  )
                })}
              </div>
              {/* <Flex vertical gap="middle"> */}
              <Bubble.List
                roles={roles}
                style={
                  layout.isFull
                    ? { maxHeight: 600, height: '600px', paddingTop: 10 }
                    : { maxHeight: 358, height: '358px', paddingTop: 10 }
                }
                items={messages.map(({ id, message, content, status }) => {
                  const { answer, role, question, messageId } = message || {}
                  return {
                    key: uuidv4(),
                    loading: status === 'loading',
                    role: role === 'local' ? 'local' : 'ai',
                    content:
                      role === 'local' ? (
                        question
                      ) : (
                        <MarkDown
                          remarkPlugins={[remarkGfm]}
                          rehypePlugins={[rehypeHighlight, rehypeRaw]}>
                          {answer || '正在思考中'}
                        </MarkDown>
                      ),
                  }
                })}
              />

              <div className="relative ant-prompts-container">
                {promptOpen && promptItems.length > 0 && (
                  <Prompts
                    title="🤔 你可能想问:"
                    items={promptItems}
                    className="absolute bottom-0  w-full"
                    vertical
                    onItemClick={(info) => {
                      setContent(info.data.description)
                      setPromptOpen(false)
                    }}
                  />
                )}
              </div>
              <div className="relative">
                <Sender
                  loading={agent.isRequesting()}
                  value={content}
                  className="sender-container"
                  header={
                    <Sender.Header open={true} closable={false}>
                      <Space.Compact size="small">
                        {quickTypeList.map((item) => {
                          return (
                            <Tag.CheckableTag
                              key={item.categoryId}
                              checked={selectedTypeValue === item.categoryId}
                              onClick={() => {
                                setSelectedTypeValue(item.categoryId)
                                setPromptOpen(true)
                                setChat((prev) => ({ ...prev, type: item.categoryId }))
                              }}>
                              {item.categoryName}
                            </Tag.CheckableTag>
                          )
                        })}
                      </Space.Compact>
                    </Sender.Header>
                  }
                  onChange={(val) => {
                    setPromptOpen(false)
                    setContent(val)
                  }}
                  actions={(_, info) => {
                    const { SendButton, LoadingButton, ClearButton, SpeechButton } = info.components

                    return (
                      <Space size={'small'}>
                        {_}
                        <Button
                          shape="circle"
                          type="primary"
                          onClick={async () => {
                            const { body } = await getAiChatSession()

                            setChatHistory(body || [])
                            setChatUIType('chat-history')
                          }}>
                          <HistoryOutlined />
                        </Button>
                      </Space>
                    )
                  }}
                  onSubmit={(nextContent) => {
                    onRequest({
                      role: 'local',
                      sessionId: sessionIdRef.current,
                      question: nextContent,
                      questionType: selectedTypeValue,
                    })
                    setContent('')

                    // startChat(nextContent)
                  }}
                />
              </div>

              {/* </Flex> */}
            </div>
            {/* <div className="chat-body-input">
              <Input
                style={{ height: 35 }}
                value={chat.userInput}
                onChange={(e) => {
                  setChat((prev) => ({ ...prev, userInput: e.target.value }))
                }}
                placeholder="输入你想知道的任何问题"
                onKeyDown={enterSend}
                onCompositionStart={() => {
                  setChat((prev) => ({ ...prev, isComposing: true }))
                }}
                onCompositionEnd={() => {
                  setChat((prev) => ({ ...prev, isComposing: false }))
                }}
              />
              <Button
                style={{ height: 35 }}
                type="primary"
                onClick={() => startChat()}
                loading={chat.isLoading}
                disabled={chat.userInput.length === 0}>
                search
              </Button>
            </div> */}
          </div>
        </>
      )}
    </>
  )
}
export default AIHelper
