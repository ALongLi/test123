import React, { useCallback, useEffect, useRef, useState, useMemo } from 'react'
import './index.scss'
import { Button, Input, Flex, Space, Tag } from 'antd'
import { Bubble, Sender, useXAgent, useXChat } from '@ant-design/x'

import {
  FullscreenOutlined,
  CloseOutlined,
  FullscreenExitOutlined,
  RobotOutlined,
  OpenAIOutlined,
  MenuOutlined,
  ArrowLeftOutlined,
  UserOutlined,
  HistoryOutlined,
} from '@ant-design/icons'
import Icon from '@ant-design/icons/lib/components/Icon'
import { useSelector } from 'react-redux'
import { useSearchParams } from 'react-router-dom'
import MarkDown from 'react-markdown'
import remarkGfm from 'remark-gfm' // 支持表格、任务列表
import rehypeRaw from 'rehype-raw' // 支持 HTML 标签
import rehypeHighlight from 'rehype-highlight' // 代码高亮
import 'highlight.js/styles/atom-one-dark.css'
import { set, throttle } from 'lodash-es'
import * as clogging from '@/utils/clogging'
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
const ChatContent = ({ onClose }) => {
  const [layout, setLayout] = useState({
    isFull: false,
    move: { x: '1%', y: '25%' },
  })
  const [chatUIType, setChatUIType] = useState('chatting')
  const [title, setTitle] = useState('决策引擎智能助手')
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

  const [searchParams, setSearchParams] = useSearchParams()

  const [content, setContent] = React.useState('')

  const { userInfo } = useSelector(({ common }) => ({
    userInfo: common.userInfo || {},
  }))
  const userAvatar = useMemo(() => userInfo.userImg, [userInfo.userImg])
  const { userInput } = chat
  const roles = {
    ai: {
      placement: 'start',
      avatar: { icon: <RobotOutlined />, style: { background: '#fde3cf' } },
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
  // Agent for request
  const [agent] = useXAgent({
    baseURL: 'https://tdify.ctripcorp.com/v1/chat-messages',
    key: `Bearer ${API_KEY}`,
    dangerouslyApiKey: `Bearer ${API_KEY}`,
    // request: async ({ message }, { onSuccess, onError }) => {
    //   await sleep()
    //   mockSuccess = !mockSuccess
    //   if (mockSuccess) {
    //     onSuccess([`Mock success return. You said: ${message}`])
    //   }

    //   onError(new Error('Mock request failed'))
    // },
  })
  // Chat messages
  const { onRequest, messages } = useXChat({
    agent,
    requestFallback: (_, { error }) => {
      if (error.name === 'AbortError') {
        return {
          content: 'Request is aborted',
          role: 'assistant',
        }
      }
      return {
        content: 'Request failed, please try again!',
        role: 'assistant',
      }
    },
    requestPlaceholder: () => {
      return {
        content: 'Please wait...',
        role: 'assistant',
      }
    },
    transformMessage: (info) => {
      const { originMessage, chunk } = info || {}
      let currentContent = ''
      let currentThink = ''
      try {
        if (chunk?.data && !chunk?.data.includes('DONE')) {
          const message = JSON.parse(chunk?.data)
          currentThink = message?.choices?.[0]?.delta?.reasoning_content || ''
          currentContent = message?.choices?.[0]?.delta?.content || ''
        }
      } catch (error) {
        console.error(error)
      }

      let content = ''

      if (!originMessage?.content && currentThink) {
        content = `<think>${currentThink}`
      } else if (
        originMessage?.content?.includes('<think>') &&
        !originMessage?.content.includes('</think>') &&
        currentContent
      ) {
        content = `${originMessage?.content}</think>${currentContent}`
      } else {
        content = `${originMessage?.content || ''}${currentThink}${currentContent}`
      }

      return {
        content: content,
        role: 'assistant',
      }
    },
    resolveAbortController: (controller) => {
      abortController.current = controller
    },
  })
  console.log('message', messages)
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
            handleData(chunk)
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

  const classifyChat = (message) => {
    return (
      <div className={`${message.role}-area`} key={message.id}>
        <div className={`${message.role}-area-content`}>
          {message.role === 'user' ? (
            message.content
          ) : (
            <MarkDown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight, rehypeRaw]}>
              {message.content || '正在思考中'}
            </MarkDown>
          )}
        </div>
        {message.role === 'user' ? (
          <img className="user-area-img" src={userAvatar}></img>
        ) : (
          <RobotOutlined className="ai-area-img" />
        )}
      </div>
    )
  }

  const getWelcome = async () => {
    const API_KEY = 'app-aBDIJe3oTPtKqOSKlgZcGLGZ'
    const res = await fetch('https://tdify.ctripcorp.com/v1/parameters', {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${API_KEY}`,
      },
    })
    const obj = await res.json()
    setChat((prev) => ({
      ...prev,
      welcomeCon: obj.opening_statement,
      welQuestion: obj.suggested_questions,
    }))
  }

  const closeChat = () => {
    onClose()
    setChat((prev) => ({
      ...prev,
      messages: [],
    }))
    conversationId.current = ''
  }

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

  useEffect(() => {
    getWelcome()
  }, [])

  return (
    <div
      ref={dragDom}
      className={
        layout.isFull ? 'chat-help-body chat-hep-body-large' : 'chat-help-body chat-help-body-small'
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
          <Icon
            component={chatUIType == 'chatting' ? MenuOutlined : ArrowLeftOutlined}
            onClick={() => {
              if (chatUIType == 'chatting') {
                setChatUIType('chat-topic')
              } else {
                setChatUIType('chatting')
              }
            }}
            className="operation-icon"
          />
        </div>
        <span className="chat-body-head-title">{chatUITypeEnum[chatUIType].title}</span>
        <div>
          <Icon
            component={layout.isFull ? FullscreenExitOutlined : FullscreenOutlined}
            onClick={() => {
              setLayout((prev) => ({ ...prev, isFull: !prev.isFull }))
            }}
            className="operation-icon"
          />
          <CloseOutlined onClick={closeChat} className="operation-icon" />
        </div>
      </div>
      <div className="chat-body-content">
        {/* {chat.messages.map((message) => classifyChat(message))}
        <div ref={scrollContent} /> */}

        <div
          className={
            chatUIType == 'chat-topic' ? 'chat-body-type active' : 'chat-body-type hidden'
          }>
          <div className="doc-item">all</div>
          <div className="doc-item">ABTM</div>
          <div className="doc-item">AccountManager</div>
          <div className="doc-item">AccountUser</div>
          <div className="doc-item">Alliance</div>
          <div className="doc-item">AMS_BIZ_Helper</div>
          <div className="doc-item">AppUITest</div>
          <div className="doc-item">app_conf</div>
          <div className="doc-item">aqps</div>
          <div className="doc-item">ares</div>
          <div className="doc-item">ARESDOC</div>
          <div className="doc-item">AREX</div>
          <div className="doc-item">atom-xtaro</div>
          <div className="doc-item">BBK_cookbook_conf</div>
          <div className="doc-item">BBZTS</div>
          <div className="doc-item">bbz_accounts_myctrip</div>
          <div className="doc-item">BKBASE</div>
          <div className="doc-item">BPM</div>
          <div className="doc-item">brief-reference-template</div>
          <div className="doc-item">BusinessTravel_HOTEL</div>
          <div className="doc-item">c-train-fe-info</div>
          <div className="doc-item">c-train-test-help</div>
          <div className="doc-item">c-train-test-info</div>
          <div className="doc-item">Captain</div>
          <div className="doc-item">CAR</div>
          <div className="doc-item">CAR-TEST</div>
          <div className="doc-item">CDMAP</div>
          <div className="doc-item">cffe</div>
          <div className="doc-item">Code_vulnerability_guide</div>
          <div className="doc-item">coffeebean</div>
          <div className="doc-item">Commander</div>
          <div className="doc-item">common-qa-on-new-media-management-backend</div>
          <div className="doc-item">corpdata_aidoc</div>
          <div className="doc-item">CorpIntegrationGroup</div>
          <div className="doc-item">CQA</div>
          <div className="doc-item">CRM-Navigation</div>
          <div className="doc-item">ct-hack</div>
          <div className="doc-item">ctrip-account-contact-summary-table</div>
          <div className="doc-item">Data_retrieval_ool</div>
          <div className="doc-item">DCS-OpenDistributionService-API-Doc</div>
          <div className="doc-item">DevBook</div>
          <div className="doc-item">DeveloperTechSupport</div>
          <div className="doc-item">didaDoc</div>
          <div className="doc-item">doraemon</div>
          <div className="doc-item">DP_DI_DOC</div>
          <div className="doc-item">ebk-kit</div>
          <div className="doc-item">ebk-order</div>
          <div className="doc-item">EBK_HelpCenter</div>
          <div className="doc-item">espaas</div>
          <div className="doc-item">flight-campaign</div>
          <div className="doc-item">flight-reschedule</div>
          <div className="doc-item">Flight_PostService</div>
          <div className="doc-item">Flight_Supplier_QA_Dom</div>
          <div className="doc-item">Flight_Supplier_QA_Intl</div>
          <div className="doc-item">Flight_Supplier_Useful_QA_Dom</div>
          <div className="doc-item">Flight_Supplier_Useful_QA_Intl</div>
          <div className="doc-item">FLIGHT_TRAVELSKY_ISSUETICKET_DOC</div>
          <div className="doc-item">FlinkDoc</div>
          <div className="doc-item">FltInsight</div>
          <div className="doc-item">flt_server_call_zhiluo</div>
          <div className="doc-item">Flytest</div>
          <div className="doc-item">framework</div>
          <div className="doc-item">GEO</div>
          <div className="doc-item">GlobalTrainFrontend</div>
          <div className="doc-item">golang</div>
          <div className="doc-item">gopage</div>
          <div className="doc-item">gs-docs</div>
          <div className="doc-item">gs-docs-json</div>
          <div className="doc-item">gs-docs-ugc-docgpt</div>
          <div className="doc-item">he-trip-ui</div>
          <div className="doc-item">HEMicro</div>
          <div className="doc-item">hickwall</div>
          <div className="doc-item">HotelProductSearchCacheDoc</div>
          <div className="doc-item">Hotel_Marketing_Center</div>
          <div className="doc-item">htl-abg-ebk-ht</div>
          <div className="doc-item">htl-ebk-promotion-business-docs</div>
          <div className="doc-item">HTL-mysticmare</div>
          <div className="doc-item">htl-riskplatform</div>
          <div className="doc-item">HTL_INVO_VERIFY</div>
          <div className="doc-item">HTtest</div>
          <div className="doc-item">IBUHKHTL</div>
          <div className="doc-item">IBU_component</div>
          <div className="doc-item">idb</div>
          <div className="doc-item">iDev</div>
          <div className="doc-item">IMPlus_Ticket</div>
          <div className="doc-item">intlflight_creative_conf</div>
          <div className="doc-item">IT_helpdesk</div>
          <div className="doc-item">Legao</div>
          <div className="doc-item">Legao_Config</div>
          <div className="doc-item">lowcode_doc</div>
          <div className="doc-item">miniapp</div>
          <div className="doc-item">mixcode</div>
          <div className="doc-item">MKTBi20220726test</div>
          <div className="doc-item">MKTBi20220824</div>
          <div className="doc-item">mktbimaindoc</div>
          <div className="doc-item">monitor</div>
          <div className="doc-item">mpaas</div>
          <div className="doc-item">Muise</div>
          <div className="doc-item">new-media-management-backend-permission-application-guide</div>
          <div className="doc-item">new-media-traffic-monitoring-charging-standards</div>
          <div className="doc-item">newmedia</div>
          <div className="doc-item">new_media</div>
          <div className="doc-item">nfes</div>
          <div className="doc-item">nodejs</div>
          <div className="doc-item">OA</div>
          <div className="doc-item">OA_TrialVersion</div>
          <div className="doc-item">oms-fx</div>
          <div className="doc-item">order_status_qmq</div>
          <div className="doc-item">password-return-delivery-details-and-procedures</div>
          <div className="doc-item">PaymentOpsDoc</div>
          <div className="doc-item">PGC_DOC</div>
          <div className="doc-item">planet_service_doc</div>
          <div className="doc-item">PRD_ANALYSE</div>
          <div className="doc-item">Promocode</div>
          <div className="doc-item">Publish_Doc_Assistant</div>
          <div className="doc-item">qy_tao</div>
          <div className="doc-item">resource-manager-extra</div>
          <div className="doc-item">search-word-return-delivery-process-and-specifications</div>
          <div className="doc-item">Shark-Doc</div>
          <div className="doc-item">smartweb</div>
          <div className="doc-item">SSC</div>
          <div className="doc-item">Supplier_API</div>
          <div className="doc-item">Supplier_API_Detail</div>
          <div className="doc-item">Supplier_API_Plugin</div>
          <div className="doc-item">Supplier_CZB</div>
          <div className="doc-item">Supplier_Policy_Not_Displayed_Plugin</div>
          <div className="doc-item">Supplier_QA</div>
          <div className="doc-item">SwatMkt</div>
          <div className="doc-item">Task</div>
          <div className="doc-item">TestHub</div>
          <div className="doc-item">ThunderWolf</div>
          <div className="doc-item">TNT_BOOK_PRD</div>
          <div className="doc-item">TourProductTestDocs</div>
          <div className="doc-item">trainqa</div>
          <div className="doc-item">train_qa</div>
          <div className="doc-item">TripBizBICrmDocGPT</div>
          <div className="doc-item">TripPal</div>
          <div className="doc-item">trip_activity_conf</div>
          <div className="doc-item">TT</div>
          <div className="doc-item">TTD_DOC</div>
          <div className="doc-item">ubtdata</div>
          <div className="doc-item">VacLiveDocs</div>
          <div className="doc-item">welfare_offline</div>
          <div className="doc-item">WOT_DATA_KNOWLEDGE_TEST</div>
          <div className="doc-item">xiaohongshu-koc</div>
          <div className="doc-item">xiaohongshu-rules-and-procedures-for-posting-student-KOC</div>
          <div className="doc-item">xtaro</div>
          <div className="doc-item">zeus</div>
          <div className="doc-item">zhidu</div>
          <div className="doc-item">ztmini</div>
          <div className="doc-item">ztrip_hotel_knowledge</div>
          <div className="doc-item">ztrip_urls</div>
        </div>
        <div
          className={
            chatUIType == 'chat-history' ? 'chat-body-history active' : 'chat-body-history hidden'
          }>
          <div className="doc-item">
            <div className="doc-item-content-title">all</div>
            <div className="doc-item-content-text">2025-10-28 10:27:14</div>
          </div>
          <div className="doc-item">ABTM</div>
        </div>
        <Flex vertical gap="middle">
          <Bubble.List
            roles={roles}
            style={{ maxHeight: 358, height: '358px' }}
            items={chat.messages.map(({ id, message, content, status, role }) => {
              debugger
              return {
                key: id,
                loading: status === 'loading',
                role: role === 'local' ? 'local' : 'ai',
                content:
                  role === 'local' ? (
                    content
                  ) : (
                    <MarkDown
                      remarkPlugins={[remarkGfm]}
                      rehypePlugins={[rehypeHighlight, rehypeRaw]}>
                      {content || '正在思考中'}
                    </MarkDown>
                  ),
              }
            })}
          />
          <Sender
            loading={agent.isRequesting()}
            value={content}
            className="sender-container"
            header={
              <Sender.Header open={true} closable={false}>
                <Flex align="center" gap="small">
                  <Tag.CheckableTag>Tag 1</Tag.CheckableTag>
                  <Tag.CheckableTag checked> Tag 1</Tag.CheckableTag>
                  <Tag>
                    <a
                      href="https://github.com/ant-design/ant-design/issues/1862"
                      target="_blank"
                      rel="noopener noreferrer">
                      Link
                    </a>
                  </Tag>
                  <Tag closeIcon>Prevent Default</Tag>
                  <Tag onClose={console.log}>Tag 2</Tag>
                  <Tag onClose={console.log}>Tag 3</Tag>
                </Flex>
              </Sender.Header>
            }
            onChange={setContent}
            actions={(_, info) => {
              const { SendButton, LoadingButton, ClearButton, SpeechButton } = info.components

              return (
                <Space size={'small'}>
                  {_}
                  <Button
                    shape="circle"
                    type="primary"
                    onClick={() => {
                      setChatUIType('chat-history')
                    }}>
                    <HistoryOutlined />
                  </Button>
                </Space>
              )
            }}
            onSubmit={(nextContent) => {
              onRequest(nextContent)
              setContent('')

              startChat(nextContent)
            }}
          />
        </Flex>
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
  )
}
const AIHelper = () => {
  const [show, setShow] = useState(false)
  const handleTurn = () => {
    setShow(!show)
  }
  return (
    <>
      <OpenAIOutlined className="chat-flag" onClick={handleTurn} />
      {show && <ChatContent onClose={handleTurn} />}
    </>
  )
}
export default AIHelper
