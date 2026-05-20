/**
 * 带悬浮操作按钮的 Select 表单组件
 *
 * 作为 Form.Item 的直接子组件使用，antd Form 会自动注入 value/onChange
 * 鼠标悬浮时右上角浮出查看/复制按钮
 *
 * Props:
 * @param {string} value - Form 自动注入的值
 * @param {Function} onChange - Form 自动注入的回调
 * @param {Array} options - 下拉选项 [{ value, label }]
 * @param {boolean} [disabled] - 是否禁用
 * @param {string} [placeholder] - 占位文本
 * @param {string} [linkUrl] - 查看跳转链接（不传则不显示查看按钮）
 * @param {Function} [getLinkUrl] - 根据当前 value 动态生成跳转链接
 * @param {Function} [getCopyText] - 根据当前 value 动态生成复制文本，不传则复制 value
 * @param {object} [style] - 容器自定义样式
 * @param {object} [selectProps] - 透传给 Select 的其他 props
 */
import React, { useState } from 'react'
import { Button, message, Select, Tooltip } from 'antd'
import { CopyOutlined, EyeTwoTone, FileTwoTone } from '@ant-design/icons'

const ReadonlyFieldWithActions = ({
  value,
  onChange,
  options = [],
  disabled = false,
  placeholder,
  linkUrl,
  getLinkUrl,
  getCopyText,
  style,
  selectProps = {},
}) => {
  const [hovered, setHovered] = useState(true)

  const copyText = getCopyText ? getCopyText(value) : value

  const resolvedLinkUrl = getLinkUrl ? getLinkUrl(value) : linkUrl

  const handleCopy = (e) => {
    e.stopPropagation()
    if (!copyText) return
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard
        .writeText(copyText)
        .then(() => message.success('复制成功'))
        .catch(() => message.error('复制失败'))
    } else {
      const textarea = document.createElement('textarea')
      textarea.value = copyText
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
      message.success('复制成功')
    }
  }

  const handleView = (e) => {
    e.stopPropagation()
    if (resolvedLinkUrl) {
      window.open(resolvedLinkUrl)
    }
  }

  return (
    <div
      style={{ position: 'relative', ...style }}
      onMouseEnter={() => setHovered(true)}
    //   onMouseLeave={() => setHovered(false)}
      >
      {/* 透明扩展区域：向上延伸覆盖按钮位置，防止鼠标移向按钮时触发 mouseLeave */}
      {hovered && value && (
        <div
          style={{
            position: 'absolute',
            top: -30,
            left: 0,
            right: 0,
            height: 30,
          }}
        />
      )}
      {/* 悬浮时左上角显示操作按钮 */}
      {hovered && value && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: -28,
            zIndex: 100,
            display: 'flex',
            gap: 2,
          }}>
          {resolvedLinkUrl && (
            <Tooltip placement="top" title="查看">
              <Button
                size="small"
                icon={<EyeTwoTone style={{ fontSize: 14 }} />}
                onClick={handleView}
              />
            </Tooltip>
          )}
          <Tooltip placement="top" title="复制">
            <Button
              size="small"
              icon={<FileTwoTone style={{ fontSize: 14 }} />}
              onClick={handleCopy}
            />
          </Tooltip>
        </div>
      )}
      <Select
        value={value}
        onChange={onChange}
        disabled={disabled}
        placeholder={placeholder}
        showSearch
        optionFilterProp="label"
        options={options}
        {...selectProps}
      />
    </div>
  )
}

export default ReadonlyFieldWithActions
