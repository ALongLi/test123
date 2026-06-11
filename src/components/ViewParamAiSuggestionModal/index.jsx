import React, { useState } from 'react'
import { Button, Empty, message, Modal } from 'antd'
import DiffEditor from '@/components/CodeEditor/DiffEditor'
import { viewWhitelistApproval } from '@/services/data-view'

const COLLAPSED_TEXT_HEIGHT = 44

function CollapsibleText({ content }) {
  const [isExpanded, setIsExpanded] = useState(false)

  return (
    <div style={{ margin: '8px 0 16px' }}>
      <pre
        style={{
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word',
          lineHeight: '22px',
          maxHeight: isExpanded ? 'none' : `${COLLAPSED_TEXT_HEIGHT}px`,
          overflow: 'hidden',
          margin: 0,
        }}>
        {content || '暂无'}
      </pre>
      {content ? (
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
        onReturn?.()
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
          <CollapsibleText content={reason} />
        </div>
        {suggestion ? (
          <div>
            <strong>修改意见：</strong>
            <CollapsibleText content={suggestion} />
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
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无 AI 建议代码" />
        )}
      </div>
    </Modal>
  )
}
