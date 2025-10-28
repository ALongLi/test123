import React, { useCallback, useEffect, useRef, useState, useMemo } from 'react'
import './index.scss'
import { Button, Input, Flex } from 'antd'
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
} from '@ant-design/icons'
import Icon from '@ant-design/icons/lib/components/Icon'
import { useSelector } from 'react-redux'
import { useSearchParams } from 'react-router-dom'
import MarkDown from 'react-markdown'
import remarkGfm from 'remark-gfm' // 支持表格、任务列表
import rehypeRaw from 'rehype-raw' // 支持 HTML 标签
import rehypeHighlight from 'rehype-highlight' // 代码高亮
import 'highlight.js/styles/atom-one-dark.css'
import { throttle } from 'lodash-es'
import * as clogging from '@/utils/clogging'

const sleep = () => new Promise((resolve) => setTimeout(resolve, 1000))

const roles = {
  ai: {
    placement: 'start',
    avatar: { icon: <UserOutlined />, style: { background: '#fde3cf' } },
    typing: { step: 5, interval: 20 },
    style: {
      maxWidth: 600,
    },
  },
  local: {
    placement: 'end',
    avatar: { icon: <UserOutlined />, style: { background: '#87d068' } },
  },
}

let mockSuccess = false

const ChatContent = ({ onClose }) => {
  const [layout, setLayout] = useState({
    isFull: false,
    move: { x: '1%', y: '25%' },
  })
  const [isChatting, setIsChatting] = useState(true)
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
  const [searchParams, setSearchParams] = useSearchParams()

  const [content, setContent] = React.useState('')

  const { userInfo } = useSelector(({ common }) => ({
    userInfo: common.userInfo || {},
  }))
  const userAvatar = useMemo(() => userInfo.userImg, [userInfo.userImg])
  const { userInput } = chat

  // Agent for request
  const [agent] = useXAgent({
    request: async ({ message }, { onSuccess, onError }) => {
      await sleep()
      mockSuccess = !mockSuccess
      if (mockSuccess) {
        onSuccess([`Mock success return. You said: ${message}`])
      }

      onError(new Error('Mock request failed'))
    },
  })
  // Chat messages
  const { onRequest, messages } = useXChat({
    agent,
    requestPlaceholder: 'Waiting...',
    requestFallback: 'Mock failed return. Please try again later.',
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
      role: 'user',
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
      const API_KEY = 'app-aBDIJe3oTPtKqOSKlgZcGLGZ'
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
      className="chat-body"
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
            component={isChatting ? MenuOutlined : ArrowLeftOutlined}
            onClick={() => {
              if (isChatting) {
                setTitle('全部分类')
              } else {
                setTitle('决策引擎智能助手')
              }
              setIsChatting(!isChatting)
            }}
            className="operation-icon"
          />
        </div>
        <span className="chat-body-head-title">{title}</span>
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

        <Flex vertical gap="middle">
          <Bubble.List
            roles={roles}
            style={{ maxHeight: 300 }}
            items={messages.map(({ id, message, status }) => ({
              key: id,
              loading: status === 'loading',
              role: status === 'local' ? 'local' : 'ai',
              content: message,
            }))}
          />
          <Sender
            loading={agent.isRequesting()}
            value={content}
            onChange={setContent}
            onSubmit={(nextContent) => {
              onRequest(nextContent)
              setContent('')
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
