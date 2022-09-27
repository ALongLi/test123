import React from 'react'

import { Tag } from 'antd'
import './index.scss'
const enabledEnum = {
  true: {
    text: '草稿(启用)',
    status: 'Success',
  },
  false: {
    text: '草稿(禁用)',
    status: 'Error',
  },
}
const onlineEnabledEnum = {
  true: {
    text: '生产(启用)',
    status: 'Success',
  },
  false: {
    text: '生产(禁用)',
    status: 'Error',
  },
}
const freezingEnabledEnum = {
  true: {
    text: '冻结(启用)',
    status: 'Success',
  },
  false: {
    text: '冻结(禁用)',
    status: 'Error',
  },
}
export default function Index(props) {
  const { record } = props

  return (
    <div className='status-tag'>
      {record?.draftEnable !== null && (
        <Tag color={record.draftEnable ? 'green' : 'volcano'}>
          {enabledEnum[record.draftEnable]?.text}
        </Tag>
      )}
      {record?.freezingEnable !== null && (
        <Tag color={record.freezingEnable ? 'green' : 'volcano'}>
          {freezingEnabledEnum[record.freezingEnable]?.text}
        </Tag>
      )}
      {record?.onlineEnable !== null && (
        <Tag color={record.onlineEnable ? 'green' : 'volcano'}>
          {onlineEnabledEnum[record.onlineEnable]?.text}
        </Tag>
      )}
    </div>
  )
}
