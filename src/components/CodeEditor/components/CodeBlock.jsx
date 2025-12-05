import { useState } from 'react'
import { Button, message, Tooltip } from 'antd'
import { CopyOutlined, FileAddOutlined } from '@ant-design/icons'
import copy from 'copy-to-clipboard'
import './CodeBlock.scss'

const CodeBlock = ({ children, className, onInsert }) => {
  const [copied, setCopied] = useState(false)

  // 提取语言类型
  const language = className ? className.replace('language-', '') : ''

  // 获取代码内容
  const code = String(children).replace(/\n$/, '')

  // 复制代码
  const handleCopy = () => {
    copy(code)
    setCopied(true)
    message.success('代码已复制')
    setTimeout(() => setCopied(false), 2000)
  }

  // 插入代码到编辑器
  const handleInsert = () => {
    if (onInsert) {
      onInsert(code)
      message.success('代码已插入到编辑器')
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
              />
            </Tooltip>
          )}
          <Tooltip title={copied ? '已复制' : '复制代码'}>
            <Button
              type="text"
              size="small"
              icon={<CopyOutlined />}
              onClick={handleCopy}
              className="code-action-btn"
            />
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

