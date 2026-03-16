import { useState } from 'react'
import {
  BarChartOutlined,
  ClockCircleOutlined,
  FileTextOutlined,
  SearchOutlined,
} from '@ant-design/icons'
import { Card, Col, message, Row, Spin } from 'antd'
import MarkDown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'
import rehypeRaw from 'rehype-raw'
import 'highlight.js/styles/atom-one-dark.css'
import { runChatFlow } from '@/services/eventQuery'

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

// let loading = false
export default function DataAssistant({ eventId }) {
  const [loading, setLoading] = useState(false)
  const [answerContent, setAnswerContent] = useState('')
  const [resultTitle, setResultTitle] = useState('')

  const handleCardClick = async (config) => {
    if (config.placeholder) {
      message.info('敬请期待')
      return
    }
    if (!eventId) {
      message.warning('缺少事件 ID')
      return
    }
    setResultTitle(config.title)
    setAnswerContent('')
    // loading = true
    setLoading(true)
    try {
      const res = await runChatFlow({
        eventId,
        // question: config.question,
        questionType: config.questionType,
      })
      if (res?.success && res?.body?.answer != null) {
        setAnswerContent(res.body.answer)
      } else {
        setAnswerContent(res?.message || '请求失败，暂无分析结果')
      }
    } catch (e) {
      setAnswerContent('请求异常，请稍后重试')
    } finally {
      setLoading(false)
      // loading = false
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
                  bordered
                  onClick={() => handleCardClick(config)}
                  style={{ cursor: 'pointer' }}>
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
                </Card>
              </Col>
            )
          }
        })}
      </Row>
      {(loading || answerContent || resultTitle) && (
        <div className="data-assistant-result">
          {resultTitle && <div className="data-assistant-result-title">{resultTitle}</div>}
          <Spin spinning={loading}>
            {!loading && answerContent && (
              <div className="data-assistant-markdown">
                <MarkDown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight, rehypeRaw]}>
                  {answerContent}
                </MarkDown>
              </div>
            )}
          </Spin>
        </div>
      )}
    </div>
  )
}
