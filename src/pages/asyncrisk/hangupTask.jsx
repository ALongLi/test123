import ProTable from '@ant-design/pro-table'
import { ExclamationCircleOutlined } from '@ant-design/icons'
import { Button, Modal, message, Popconfirm, Space, Tag } from 'antd'
const { confirm } = Modal
import React, { useRef, useState, useCallback } from 'react'
import { useAsyncEffect } from 'ahooks'
import { useSelector } from 'react-redux'
import { operateAsyncTask, handUpQuery } from '@/services/asyncrisk'

import AuthWrapper from '@/components/AuthWrapper'
import { MyHocPage } from '@/components/BasePage'
import './hangupTask.ctc.css'

function TableList({ goto }) {
  const actionRef = useRef()
  const formRef = useRef()
  const [selectedRowKeys, setSelectedRowKeys] = useState([])

  const initColumns = [
    {
      title: 'CP点',
      dataIndex: 'eventPoint',
      hideInSearch: true,
    },
    {
      title: '最大重试次数',
      dataIndex: 'retryTimes',
      hideInSearch: true,
    },
    {
      title: '执行最大等待时间(分钟)',
      dataIndex: 'maxWaitTime',
      hideInSearch: true,
    },
    {
      title: '业务最大等待时间(分钟)',
      dataIndex: 'bizMaxWaitTime',
      hideInSearch: true,
    },
    {
      title: '挂起开关',
      dataIndex: 'switchStatus',
      hideInSearch: true,
      render: (val) => {
        return val == true ? <Tag color="#f50">ON</Tag> : <Tag color="#616161">OFF</Tag>
      },
    },
    {
      title: '挂起次数',
      dataIndex: 'taskNums',
      hideInSearch: true,
    },
  ]
  const onSelectChange = (selectedRowKeys) => {
    setSelectedRowKeys(selectedRowKeys)
  }
  const reload = useCallback(() => {
    actionRef.current.reload()
    setSelectedRowKeys([])
  }, [])
  const operation = (type) => {
    let title = '',
      content = '',
      url = ''
    switch (type) {
      case 'cancel':
        url = 'async_risk/cancel_handle_up'
        title = '确认要操作取消吗?'
        break
      case 'hangup':
        url = 'async_risk/handle_up'
        title = '确认要操作挂起吗?'
        break
    }
    confirm({
      title: title,
      icon: <ExclamationCircleOutlined />,
      content: content,
      okText: '确认',
      cancelText: '取消',
      onOk: async () => {
        let res = await operateAsyncTask({ url, data: selectedRowKeys })
        if (res.code === '0') {
          message.success(res.body)
          setSelectedRowKeys([])
          reload()
        } else {
          message.error(res?.message)
        }
      },
    })
  }
  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="eventPoint"
        actionRef={actionRef}
        formRef={formRef}
        form={{
          ignoreRules: false,
        }}
        request={async (params) => {
          const { body } = await handUpQuery()
          // const { body } = executelogData
          return {
            data: body || [],
            success: true,
          }
        }}
        columns={initColumns}
        pagination={false}
        search={false}
        manualRequest={false}
        scroll={{
          x: 1500,
        }}
        rowSelection={{
          selectedRowKeys,
          onChange: onSelectChange,
        }}
        tableAlertRender={false}
        toolBarRender={() => {
          let arr = [
            <AuthWrapper key="edit" auth="async_risk_handle_up:edit">
              <Button
                key="show"
                disabled={selectedRowKeys.length === 0}
                onClick={() => operation('hangup')}>
                批量挂起
              </Button>
            </AuthWrapper>,
            <AuthWrapper key="edit" auth="async_risk_handle_up:edit">
              <Button
                key="out"
                disabled={selectedRowKeys.length === 0}
                onClick={() => operation('cancel')}>
                批量取消挂起
              </Button>
            </AuthWrapper>,
          ]

          return arr
        }}
        options={{
          search: false,
          show: false,
          density: false,
          fullScreen: true,
          setting: true,
          reload: false,
        }}></ProTable>
    </>
  )
}

export default MyHocPage(TableList)
