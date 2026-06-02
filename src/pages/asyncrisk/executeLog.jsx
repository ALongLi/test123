import ProTable from '@ant-design/pro-table'
import { ExclamationCircleOutlined } from '@ant-design/icons'
import { Button, Modal, message, Popconfirm, Space, Tag } from 'antd'
const { confirm } = Modal
import React, { useRef, useState, useCallback } from 'react'
import { useAsyncEffect } from 'ahooks'
import { useSelector } from 'react-redux'
import { getLogQuery, operateAsyncTask, getTaskStatus } from '@/services/asyncrisk'

import AuthWrapper from '@/components/AuthWrapper'
import { MyHocPage } from '@/components/BasePage'
// import './executeLog.ctc.css'

function TableList({ goto }) {
  const actionRef = useRef()
  const formRef = useRef()
  const eventPoint = useSelector(({ common }) => common?.eventPoint)
  const [taskStatus, setTaskStatus] = useState({})
  const [selectedRowKeys, setSelectedRowKeys] = useState([])

  const initColumns = [
    {
      title: 'appid',
      dataIndex: 'appId',
      hideInSearch: true,
    },
    {
      title: '接入点',
      dataIndex: 'epNo',
      valueType: 'select',
      valueEnum: eventPoint?.selectMap,
      hideInTable: true,
    },
    {
      title: '接入点',
      dataIndex: 'eventPoint',
      hideInSearch: true,
    },
    {
      title: '业务ID',
      dataIndex: 'bizId',
    },
    {
      title: 'riskLevel',
      dataIndex: 'riskLevel',
      hideInSearch: true,
    },
    {
      title: '风控结果',
      dataIndex: 'riskMsg',
      hideInSearch: true,
      render: (_, record) => {
        return <span className="w500 inline-block break-all">{_}</span>
      },
    },
    {
      title: '请求时间',
      dataIndex: 'requestTime',
      hideInSearch: true,
    },
    {
      title: 'delayTime',
      dataIndex: 'delayTime',
      hideInSearch: true,
    },
    {
      title: '执行时间',
      dataIndex: 'executeTime',
      hideInSearch: true,
    },
    {
      title: '状态',
      dataIndex: 'status',
      valueType: 'select',
      valueEnum: taskStatus.map,
    },
    {
      title: '请求次数',
      dataIndex: 'reqTimes',
      hideInSearch: true,
    },
    {
      title: '最新更新时间',
      dataIndex: 'dataChangeLastTime',
      hideInSearch: true,
    },
  ]
  useAsyncEffect(async () => {
    const { body, code } = await getTaskStatus()
    let map = {}
    if (code == '0') {
      body?.forEach((item) => {
        map[item.value] = item.label
      })
    }
    setTaskStatus({
      list: body,
      map,
    })
  }, [])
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
        url = '/async_risk/cancel_tasks'
        title = '确认要取消吗?'
        break
      case 'pause':
        url = 'async_risk/task/manual_stop'
        title = '确认要暂停吗?'
        break
      case 'retry':
        url = 'async_risk/task/batch_retry'
        title = '确认要重试吗?'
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
        rowKey="id"
        actionRef={actionRef}
        formRef={formRef}
        form={{
          ignoreRules: false,
        }}
        request={async (params) => {
          const relParams = {
            ...params,
            pageNo: params.current,
            pageSize: params.pageSize,
          }
          if (!relParams.bizId) {
            delete relParams.bizId
          }
          delete relParams.current
          const { body } = await getLogQuery(relParams)
          // const { body } = executelogData
          return {
            data: body?.data || [],
            success: true,
            total: body?.totalCount || 0,
          }
        }}
        columns={initColumns}
        pagination={{
          pageSize: 10,
        }}
        search={{
          defaultCollapsed: false,
          // labelWidth: '120',
          labelWidth: 'auto',
          collapseRender: false,
          optionRender: (searchConfig, formProps, dom) => [...dom.reverse()],
        }}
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
            <AuthWrapper key="edit" auth={['async_risk_task:edit', 'B00000214']}>
              <Button
                key="show"
                disabled={selectedRowKeys.length === 0}
                onClick={() => operation('cancel')}>
                批量取消
              </Button>
            </AuthWrapper>,
            <AuthWrapper key="edit" auth={['async_risk_task:edit', 'B00000214']}>
              <Button
                key="out"
                disabled={selectedRowKeys.length === 0}
                onClick={() => operation('pause')}>
                批量暂停
              </Button>
            </AuthWrapper>,
            <AuthWrapper key="edit" auth={['async_risk_task:edit', 'B00000214']}>
              <Button
                key="add"
                disabled={selectedRowKeys.length === 0}
                onClick={() => operation('retry')}>
                批量重试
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
