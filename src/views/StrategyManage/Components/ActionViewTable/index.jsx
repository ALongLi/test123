import React, { useRef, useState } from 'react'
import {
  Popover
} from 'antd'
import { ExclamationCircleOutlined} from '@ant-design/icons'
import { ActionContent } from '@/components/TipsDesc/flow'
import ProTable from '@ant-design/pro-table'
// import { Button } from 'antd'
import '../ActionEditTable/index.scss'
import './index.ctc.css'
import './index.scss'
import { useSetState } from 'ahooks'
const Index = (props) => {
  const { dataSource } = props
  const columnsQmq = [
    {
      title: 'QMQ主题',
      dataIndex: 'topic',
      ellipsis: true,
    },
    {
      title: '消息内容',
      dataIndex: 'body',
      ellipsis: true,
      valueType: 'textarea',
    },
  ]
  const columnsEmail = [
    {
      title: '收件人',
      dataIndex: 'receivers',
      ellipsis: true,
    },
    {
      title: '邮件主题',
      dataIndex: 'subject',
      ellipsis: true,
    },
    {
      title: '邮件内容',
      dataIndex: 'content',
      ellipsis: true,
      valueType: 'textarea',
    },
  ]
  const columnsCounter = [
    {
      title: '名单库编号',
      dataIndex: 'no',
      ellipsis: true,
    },
    {
      title: '属性',
      dataIndex: 'prop',
      ellipsis: true,
    },
    {
      title: '有效期(天)',
      dataIndex: 'time',
      valueType: 'digit',
      ellipsis: true,
    },
  ]
  return (
    <div className="action-table mt10">
      {dataSource?.dataSourceQmq?.length > 0 && (
        <ProTable
          rowKey="id"
          columns={columnsQmq}
          headerTitle="发送QMQ消息"
          dataSource={dataSource?.dataSourceQmq}
          search={false}
          options={false}
          pagination={false}
          bordered
        />
      )}
      {dataSource?.dataSourceEmail?.length > 0 && (
        <ProTable
          rowKey="id"
          columns={columnsEmail}
          dataSource={dataSource?.dataSourceEmail}
          headerTitle="发送邮件"
          search={false}
          options={false}
          pagination={false}
          bordered
        />
      )}
      {dataSource?.dataSourceCounter?.length > 0 && (
        <ProTable
          rowKey="id"
          dataSource={dataSource?.dataSourceCounter}
          columns={columnsCounter}
          headerTitle="加入counter名单库"
          search={false}
          options={false}
          pagination={false}
          bordered
        />
      )}
    </div>
  )
}
export default Index
