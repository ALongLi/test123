import React from 'react'
import FlowNodeEditor from './index'
import { Card, Space, Typography, Divider } from 'antd'
import './example.scss'

const { Title, Paragraph, Text } = Typography

/**
 * FlowNodeEditor 使用示例
 * 
 * 这个文件展示了如何在实际项目中使用流程图组件
 */
const FlowNodeEditorExample = () => {
  return (
    <div className="flow-node-editor-example">
      {/* 页面标题 */}
      <div className="page-header">
        <Title level={2}>流程图节点组件示例</Title>
        <Paragraph>
          基于 AntV X6 构建的流程图编辑器，支持节点拖拽、编辑、删除、自动布局等功能。
        </Paragraph>
      </div>

      {/* 使用说明 */}
      <Card className="usage-card" title="使用说明" size="small">
        <Space direction="vertical" size="middle" style={{ width: '100%' }}>
          <div>
            <Text strong>🎯 快速开始：</Text>
            <ul>
              <li>从左侧面板拖拽节点到画布</li>
              <li>双击节点可以编辑内容</li>
              <li>拖拽连接桩创建节点连接</li>
              <li>右键节点查看更多操作</li>
            </ul>
          </div>

          <div>
            <Text strong>⌨️ 快捷操作：</Text>
            <ul>
              <li><Text code>Shift + 拖拽</Text> - 平移画布</li>
              <li><Text code>Ctrl/Cmd + 滚轮</Text> - 缩放画布</li>
              <li><Text code>双击节点</Text> - 编辑节点</li>
              <li><Text code>右键节点</Text> - 显示菜单</li>
            </ul>
          </div>

          <div>
            <Text strong>📦 节点类型：</Text>
            <Space wrap>
              <Text type="danger">Boot节点</Text>
              <Divider type="vertical" />
              <Text style={{ color: '#722ed1' }}>Event节点</Text>
              <Divider type="vertical" />
              <Text type="warning">Action节点</Text>
              <Divider type="vertical" />
              <Text type="success">Pending节点</Text>
              <Divider type="vertical" />
              <Text style={{ color: '#1890ff' }}>Normal节点</Text>
            </Space>
          </div>
        </Space>
      </Card>

      {/* 流程图组件 */}
      <div className="flow-editor-wrapper">
        <FlowNodeEditor />
      </div>

      {/* 底部提示 */}
      <div className="footer-tips">
        <Text type="secondary">
          💡 提示：此组件适用于工作流设计、决策树、事件流等场景
        </Text>
      </div>
    </div>
  )
}

export default FlowNodeEditorExample
