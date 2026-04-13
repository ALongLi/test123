import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import {
  BarChartOutlined,
  ClockCircleOutlined,
  FileTextOutlined,
  LoadingOutlined,
  SearchOutlined,
} from '@ant-design/icons'
import { Card, Col, message, Row, Spin, Button } from 'antd'
import MarkDown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'
import rehypeRaw from 'rehype-raw'
import 'highlight.js/styles/atom-one-dark.css'
import { runChatFlowStream } from '@/services/eventQuery'

const CARD_CONFIG = [
  {
    type: 'summary',
    title: '简要分析',
    icon: BarChartOutlined,
    iconClass: 'summary',
    question: '请快速分析这个事件',
    questionType: 'BRIEF',
    intro: [
      '基于执行结果快速概览风险规则',
      '展示事件基本信息和关键特征',
      '查看命中规则和风险评分概要',
    ],
    sceneLabel: '适用场景',
    scenes: ['快速了解事件风险等级', '查看决策结果和建议操作'],
    placeholder: false,
  },
  {
    type: 'detail',
    title: '详细分析',
    icon: FileTextOutlined,
    iconClass: 'detail',
    question: '详细分析这个事件',
    questionType: 'DETAILED',

    intro: [
      '基于日志深度解读风险规则',
      '展示完整的规则执行条件和实际值',
      '提供详细的规则执行日志记录',
    ],
    sceneLabel: '适用场景',
    scenes: ['深入分析规则触发原因', '排查问题和审计追溯'],
    placeholder: false,
  },
  {
    type: 'timeout',
    title: '超时分析',
    icon: ClockCircleOutlined,
    iconClass: 'timeout',
    question: '超时分析这个事件',
    questionType: 'TIMEOUT',

    intro: [
      '全面分析事件执行的耗时分布',
      '识别决策流程中的性能瓶颈',
      '定位外部查询和特征计算的慢点',
    ],
    sceneLabel: '分析维度',
    scenes: [
      '决策流耗时：各决策流执行时间占比',
      '规则耗时：单条规则执行明细',
      '外部查询：API 调用响应时间分析',
    ],
    placeholder: false,
  },
  {
    type: 'free',
    title: '自由分析',
    icon: SearchOutlined,
    iconClass: 'free',
    question: '',
    questionType: 'FREE',

    intro: [
      '基于 AI 的智能对话式风险分析',
      '自由提问，获取事件相关的任何信息',
      '支持多轮对话，深入探索风险细节',
    ],
    sceneLabel: '使用场景',
    scenes: [
      '风险追溯：了解为什么被判定为高风险',
      '规则解读：解释规则触发的具体原因',
      '决策建议：获取后续处理建议',
    ],
    placeholder: true,
  },
]

export default function DataAssistant({ eventId, tabKey }) {
  const [loading, setLoading] = useState(false)
  const [thinking, setThinking] = useState(false)
  const [answerContent, setAnswerContent] = useState('')
  const [resultTitle, setResultTitle] = useState('')
  const abortRef = useRef(null)
  const thinkingTimer = useRef(null)
  /** 每次点击递增；用于忽略「已被取消的上一次请求」的 finally/catch/chunk，避免误关 loading */
  const requestSeqRef = useRef(0)

  const scrollContentToBottom = useCallback(() => {
    const el = document.getElementById('content')
    if (!el) return
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        el.scrollTop = el.scrollHeight
      })
    })
  }, [])

  // 流式输出时滚动外层 #content，始终贴底展示最新内容
  useLayoutEffect(() => {
    if (tabKey !== 'dataAssistant') return
    scrollContentToBottom()
  }, [answerContent, loading, thinking, scrollContentToBottom])

  // 超过 1.5s 没收到新 chunk 就显示 thinking
  const THINKING_DELAY = 1500

  const resetThinkingTimer = useCallback(() => {
    setThinking(false)
    clearTimeout(thinkingTimer.current)
    thinkingTimer.current = setTimeout(() => setThinking(true), THINKING_DELAY)
  }, [])

  const stopThinkingTimer = useCallback(() => {
    clearTimeout(thinkingTimer.current)
    setThinking(false)
  }, [])

  const handleCardClick = async (config) => {
    if (config.placeholder) {
      message.info('敬请期待')
      return
    }
    if (!eventId) {
      message.warning('缺少事件 ID')
      return
    }

    // 取消上一次未完成的请求
    abortRef.current?.abort()
    requestSeqRef.current += 1
    const seq = requestSeqRef.current
    const controller = new AbortController()
    abortRef.current = controller

    setResultTitle(config.title)
    setAnswerContent('')
    setLoading(true)
    resetThinkingTimer()

    try {
      await runChatFlowStream(
        { eventId, questionType: config.questionType },
        (chunk) => {
          if (seq !== requestSeqRef.current) return
          resetThinkingTimer()
          setAnswerContent((prev) => prev + chunk)
        },
        controller.signal
      )
    } catch (e) {
      if (seq !== requestSeqRef.current) return
      if (e.name !== 'AbortError') {
        setAnswerContent((prev) => prev || '请求异常，请稍后重试')
      }
    } finally {
      if (seq === requestSeqRef.current) {
        stopThinkingTimer()
        setLoading(false)
      }
    }
  }

  return (
    <div className="data-assistant-cards">
      <Row gutter={[24, 24]}>
        {CARD_CONFIG.map((config) => {
          const IconComp = config.icon
          if (config.questionType !== 'FREE') {
            return (
              <Col key={config.type} xs={24} sm={12} xl={6}>
                <Card
                  className={`data-assistant-card ${
                    config.placeholder ? 'data-assistant-card-placeholder' : ''
                  }`}
                  bordered>
                  <div className="data-assistant-card-header">
                    <IconComp className={`data-assistant-icon ${config.iconClass}`} />
                    <span className="data-assistant-title">{config.title}</span>
                  </div>
                  <div className="data-assistant-section">
                    <div className="data-assistant-label">功能介绍</div>
                    <ul>
                      {config.intro.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="data-assistant-section">
                    <div className="data-assistant-label">{config.sceneLabel}</div>
                    <ul>
                      {config.scenes.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  </div>
                  {config.placeholder && (
                    <div className="data-assistant-placeholder-tip">敬请期待</div>
                  )}
                  <div className="data-assistant-card-footer">
                    <Button
                      type="link"
                      size="small"
                      loading={loading && resultTitle === config.title}
                      onClick={() => handleCardClick(config)}>
                      {loading && resultTitle === config.title ? '分析中' : '开始分析'}
                    </Button>
                  </div>
                </Card>
              </Col>
            )
          }
        })}
      </Row>
      {(loading || answerContent || resultTitle) && (
        <div className="data-assistant-result">
          {resultTitle && <div className="data-assistant-result-title">{resultTitle}</div>}
          <Spin spinning={loading && !answerContent}>
            {answerContent && (
              <div className="data-assistant-markdown">
                <MarkDown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight, rehypeRaw]}>
                  {answerContent}
                </MarkDown>
              </div>
            )}
            {thinking && loading && (
              <div className="data-assistant-thinking">
                <LoadingOutlined spin />
                <span>思考中...</span>
              </div>
            )}
          </Spin>
        </div>
      )}
    </div>
  )
}
