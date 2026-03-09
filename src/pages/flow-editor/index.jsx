import React from 'react'
import FlowNodeEditor from '@/components/node'
import { Card } from 'antd'
import './index.scss'

/**
 * 流程图编辑器页面
 * 展示流程图组件的完整功能
 */
const FlowEditorPage = () => {
  return (
    <div className="flow-editor-page">
      <div className="page-header">
        <Card>
          <h2>流程图编辑器</h2>
          <p>
            基于 AntV X6 的流程图编辑器，支持节点拖拽、编辑、删除、自动布局等功能。
            适用于工作流设计、决策树、事件流等场景。
          </p>
        </Card>
      </div>
      
      <div className="editor-container">
        <FlowNodeEditor />
      </div>
    </div>
  )
}

export default FlowEditorPage

