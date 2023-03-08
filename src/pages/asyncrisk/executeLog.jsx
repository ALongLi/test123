import ProTable from '@ant-design/pro-table'
import { ExclamationCircleOutlined } from '@ant-design/icons';
import { Button, Modal, message, Popconfirm, Space, Tag } from 'antd'
const { confirm } = Modal;
import React, { useRef, useState,useCallback } from 'react'
import { useSelector } from 'react-redux'
import { del, resetPassword } from '@/services/user'
import { getLogQuery } from '@/services/asyncrisk'

import AuthWrapper from '@/components/AuthWrapper'
import { MyHocPage } from '@/components/BasePage'
import { executelogData } from './mock'

function TableList({ goto }) {
  const actionRef = useRef()
  const formRef = useRef()
  const eventPoint = useSelector(({ common }) => common?.eventPoint)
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
      width: '40%',
      hideInSearch: true,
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
      valueEnum: {
        SECONDS: '秒',
        MINUTES: '分钟',
      },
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

  const onDel = async (record) => {
    await del(record.userId)
    reload()
  }
  const onReset = async (record) => {
    await resetPassword(record.userId)
    message.success('重置成功')
    reload()
  }
  const onSelectChange = (selectedRowKeys) => {
    setSelectedRowKeys(selectedRowKeys)
  }
  const reload = useCallback(() => {
    actionRef.current.reload()
    setSelectedRowKeys([])
  }, [])
  const operation = (type) => {
    let title = '', content = ''
    switch (type) {
      case 'cancel':
        title = '确认要取消吗?'
        break;
      case 'pause':
        title='确认要暂停吗?'
        break;
      case 'retry':
        title='确认要重试吗?'
        break
    }
    confirm({
      title:title,
      icon: <ExclamationCircleOutlined />,
      content:content,
      okText: '确认',
      cancelText: '取消',
      onOk: async() => {
        let res = await getLogQuery({})
        if (res.code === '0') {
          message.success(`批量操作${title}成功`)
          setSelectedRowKeys([])
          reload()
        } else {
          message.warning(res?.message)
        }
      }
    });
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
          //const { body } = await getLogQuery(relParams)
          const { body } = executelogData
          return {
            data: body?.list || [],
            success: true,
            total: body?.totalCount || 0,
          }
        }}
        columns={initColumns}
        pagination={{
          pageSize: 20,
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
            <AuthWrapper key="edit" auth="administrator">
              <Button key="show" disabled={selectedRowKeys.length === 0} onClick={()=>operation('cancel')}>
                取消
              </Button>
            </AuthWrapper>,
            <AuthWrapper key="edit" auth="administrator">
              <Button key="out" disabled={selectedRowKeys.length === 0} onClick={()=>operation('pause')}>
                暂停
              </Button>
            </AuthWrapper>,
            <AuthWrapper key="edit" auth="administrator">
              <Button key="add" disabled={selectedRowKeys.length === 0} onClick={()=>operation('retry')}>
                重试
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
