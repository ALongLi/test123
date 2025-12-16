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
import rehypeHighlight from 'rehype-highlight' // 代码高亮
import rehypeRaw from 'rehype-raw' // 支持 HTML 标签
import remarkGfm from 'remark-gfm' // 支持表格、任务列表
import { genFullURL } from '@/config/serviceUrl'

const sleep = () => new Promise((resolve) => setTimeout(resolve, 1000))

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
  const controllerRef = useRef(null)

  const [layout, setLayout] = useState({
    isFull: false,
    move: { x: '1%', y: '25%' },
  })
  const [chatUIType, setChatUIType] = useState('chatting')
  const [chatHistory, setChatHistory] = useState([])

  const offset = useRef({ x: 0, y: 0 })
  const dragDom = useRef(null)
  const abortController = useRef(null)
  const defaultTypeListRef = useRef([])
  const allTypeObjRef = useRef({})
  const sessionIdRef = useRef('')

  const [content, setContent] = useState('')
  const [selectedTypeItem, setSelectedTypeItem] = useState({})
  const [selectedTypeValue, setSelectedTypeValue] = useState('all')
  const [promptOpen, setPromptOpen] = useState(false)

  const [typeList, setTypeList] = useState([
    {
      name: '全部',
      value: 'all',
    },
  ])
  const [quickTypeList, setQuickTypeList] = useState([])
  const { userInfo } = useSelector(({ common }) => ({
    userInfo: common.userInfo || {},
  }))
  const userAvatar = useMemo(() => userInfo.userImg, [userInfo.userImg])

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
        controllerRef.current = new AbortController()
        const { signal } = controllerRef.current
        const res = await fetch(genFullURL('assistant/chat', 'assistant'), {
          method: 'POST',
          signal,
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
        clogging.custom({
          type: 'error',
          title: 'ai chat request error',
          message: error.message,
        })
        onError(error)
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
      if (error.name === 'AbortError') {
        return undefined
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

  const closeChat = () => {
    handleTurn()
  }

  const handleNewChat = () => {
    controllerRef.current?.abort()
    setChatUIType('chatting')
    setTimeout(() => {
      setMessages([])
      sessionIdRef.current = ''
    }, 0)
  }
  useAsyncEffect(async () => {
    // 切换分类，新对话
    setMessages([])
    sessionIdRef.current = ''
  }, [selectedTypeValue])

  useAsyncEffect(async () => {
    if (show) {
      const { body } = await getAiCategory()
      const qucikList = [
        {
          categoryId: 'all',
          categoryName: '全部',
          showShortcut: true,
        },
      ]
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
              zIndex: 9999,
              // transition: 'all 0.3s ease',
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
                        className={
                          selectedTypeValue === item.categoryId ? 'doc-item active' : 'doc-item'
                        }
                        onClick={() => {
                          setSelectedTypeItem(item)
                          setSelectedTypeValue(item.categoryId)
                          setPromptOpen(true)
                          const list = [...defaultTypeListRef.current, item]

                          setQuickTypeList(unionBy(list, 'categoryId'))

                          setChatUIType('chatting')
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
                items={messages.filter(Boolean).map(({ id, message, content, status }) => {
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
                    title={
                      <>
                        <div className="flex space-around justify-around">
                          <div className="flex-1">🤔 你可能想问:</div>
                          <div>
                            {' '}
                            <Button
                              type="text"
                              icon={<CloseOutlined />}
                              onClick={() => setPromptOpen(false)}
                            />
                          </div>
                        </div>
                      </>
                    }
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
                                handleNewChat()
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
                  }}
                />
              </div>
            </div>
          </div>
        </>
      )}
    </>
  )
}
export default AIHelper
