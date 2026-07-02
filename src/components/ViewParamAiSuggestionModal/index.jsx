import React, { useLayoutEffect, useRef, useState } from 'react'
import { Button, Empty, message, Modal } from 'antd'
import DiffEditor from '@/components/CodeEditor/DiffEditor'
import { viewWhitelistApproval } from '@/services/data-view'

const COLLAPSED_TEXT_HEIGHT = 44

const collapsiblePreStyle = {
  whiteSpace: 'pre-wrap',
  wordBreak: 'break-word',
  lineHeight: '22px',
  margin: 0,
}

function CollapsibleText({ content, active = true }) {
  const [isExpanded, setIsExpanded] = useState(false)
  const [needsCollapse, setNeedsCollapse] = useState(false)
  const measureRef = useRef(null)

  useLayoutEffect(() => {
    setIsExpanded(false)
    const el = measureRef.current
    if (!active || !el || !content) {
      setNeedsCollapse(false)
      return
    }

    const measure = () => {
      if (!measureRef.current || !content) {
        setNeedsCollapse(false)
        return
      }
      setNeedsCollapse(measureRef.current.offsetHeight > COLLAPSED_TEXT_HEIGHT)
    }

    measure()

    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [content, active])

  const displayContent = content || '暂无'

  return (
    <div style={{ margin: '8px 0 16px', position: 'relative' }}>
      <pre
        ref={measureRef}
        aria-hidden
        style={{
          ...collapsiblePreStyle,
          position: 'absolute',
          visibility: 'hidden',
          pointerEvents: 'none',
          height: 'auto',
          maxHeight: 'none',
          overflow: 'visible',
          left: 0,
          right: 0,
        }}>
        {displayContent}
      </pre>
      <pre
        style={{
          ...collapsiblePreStyle,
          maxHeight: isExpanded ? 'none' : `${COLLAPSED_TEXT_HEIGHT}px`,
          overflow: 'hidden',
        }}>
        {displayContent}
      </pre>
      {content && needsCollapse ? (
        <a
          onClick={(e) => {
            e.preventDefault()
            setIsExpanded((prev) => !prev)
          }}
          style={{ marginTop: '4px', display: 'block', cursor: 'pointer', color: '#1890ff' }}>
          {isExpanded ? '收起' : '展开'}
        </a>
      ) : null}
    </div>
  )
}

export default function ViewParamAiSuggestionModal({
  open,
  data,
  originalCode,
  confirmLoading,
  onReplace,
  onReturn,
  onApprovalSuccess,
  approvalParams,
  onBeforeApproval,
}) {
  const { reason, suggestion, suggestionCode } = data || {}
  const hasSuggestionCode = Boolean(suggestionCode)
  const [approvalLoading, setApprovalLoading] = useState(false)

  const handleSubmitApproval = async () => {
    if (!approvalParams) {
      message.warning('发起白名单审批参数缺失')
      return
    }
    setApprovalLoading(true)
    try {
      if (onBeforeApproval) {
        const saved = await onBeforeApproval()
        if (!saved) {
          return
        }
      }
      const res = await viewWhitelistApproval(approvalParams)
      if (res.code === '0') {
        message.success('白名单配置审批提交成功')
        if (onApprovalSuccess) {
          onApprovalSuccess()
        } else {
          onReturn?.()
        }
      }
    } finally {
      setApprovalLoading(false)
    }
  }

  return (
    <Modal
      title="AI 建议"
      open={open}
      width="60%"
      confirmLoading={confirmLoading}
      onCancel={onReturn}
      footer={[
        hasSuggestionCode ? (
          <Button key="replace" type="primary" onClick={() => onReplace?.(suggestionCode)}>
            AI一键替换
          </Button>
        ) : null,
        <Button key="return" onClick={onReturn}>
          返回修改
        </Button>,
        <Button key="approval" loading={approvalLoading} onClick={handleSubmitApproval}>
          提交白名单配置审批
        </Button>,
      ].filter(Boolean)}>
      <div style={{ lineHeight: 1.8 }}>
        <div>
          <strong>触发不规范校验的原因：</strong>
          <CollapsibleText content={reason} active={open} />
        </div>
        {suggestion ? (
          <div>
            <strong>修改意见：</strong>
            <CollapsibleText content={suggestion} active={open} />
          </div>
        ) : null}
        {hasSuggestionCode ? (
          <div>
            <strong>修改代码查看：</strong>
            <div style={{ marginTop: 8, height: 300, overflow: 'auto', border: '1px solid #f0f0f0' }}>
                <DiffEditor
                  original={originalCode || ''}
                  modified={suggestionCode}
                  leftTitle="原代码"
                  rightTitle="AI建议代码"
                />
            </div>
          </div>
        ) : (
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无 AI 建议代码，请自行修改" />
        )}
      </div>
    </Modal>
  )
}
