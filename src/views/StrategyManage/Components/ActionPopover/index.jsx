import React from 'react'
import { ActionContent } from '@/components/TipsDesc/flow'
import { ExclamationCircleOutlined } from '@ant-design/icons'
import { Popover } from 'antd'
import './index.scss'
export default function index() {
  return (
    <div className='action-pop'>
      <Popover content={<ActionContent />} title="QMQ消息内容及邮件内容输入说明:">
        <ExclamationCircleOutlined />
        <span className="ap-title">输入说明</span>
      </Popover>
    </div>
  )
}
