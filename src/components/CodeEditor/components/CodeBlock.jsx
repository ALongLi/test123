import { useState, isValidElement } from 'react'
import { Button, message, Tooltip } from 'antd'
import { CopyOutlined, FileAddOutlined, SwapOutlined } from '@ant-design/icons'
import copy from 'copy-to-clipboard'
import './CodeBlock.scss'

const extractText = (node) => {
  if (node === null || node === undefined) return ''
  if (typeof node === 'string' || typeof node === 'number') return String(node)

  if (Array.isArray(node)) {
    return node.map(extractText).join('')
  }

  if (isValidElement(node)) {
    return extractText(node.props.children)
  }

  // 处理可能存在的其他对象结构，避免 [object Object]
  if (typeof node === 'object') {
    return extractText(node.props?.children)
  }

  return ''
}

const CodeBlock = ({ children, className, onInsert, onReplace, onCopy }) => {
  const [copied, setCopied] = useState(false)

  // 提取语言类型
  const language = className ? className.replace('language-', '') : ''

  // 获取代码内容
  const code = extractText(children).replace(/\n$/, '')

  // 复制代码
  const handleCopy = () => {
    copy(code)
    setCopied(true)
    message.success('代码已复制')
    setTimeout(() => setCopied(false), 2000)
    if (onCopy) {
      onCopy(code)
    }
  }

  // 插入代码到编辑器
  const handleInsert = () => {
    if (onInsert) {
      onInsert(code)
      message.success('代码已插入到编辑器')
    }
  }

  // 用当前代码替换编辑器全部内容
  const handleReplace = () => {
    if (onReplace) {
      onReplace(code)
      message.success('已用当前代码替换编辑器内容')
    }
  }

  return (
    <div className="code-block-wrapper">
      <div className="code-block-header">
        {language && <span className="code-language">{language}</span>}
        <div className="code-block-actions">
          {onInsert && (
            <Tooltip title="插入到编辑器">
              <Button
                type="text"
                size="small"
                icon={<FileAddOutlined />}
                onClick={handleInsert}
                className="code-action-btn"
              >
                插入
              </Button>
            </Tooltip>
          )}
          {onReplace && (
            <Tooltip title="用当前代码替换编辑器内容">
              <Button
                type="text"
                size="small"
                icon={<SwapOutlined />}
                onClick={handleReplace}
                className="code-action-btn"
              >
                替换
              </Button>
            </Tooltip>
          )}
          <Tooltip title={copied ? '已复制' : '复制代码'}>
            <Button
              type="text"
              size="small"
              icon={<CopyOutlined />}
              onClick={handleCopy}
              className="code-action-btn"
            >
              {copied ? '已复制' : '复制'}
            </Button>
          </Tooltip>
        </div>
      </div>
      <pre>
        <code className={className}>{children}</code>
      </pre>
    </div>
  )
}

export default CodeBlock
