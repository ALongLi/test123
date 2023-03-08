import ProTable from '@ant-design/pro-table'
import { Button, message, Popconfirm, Space, Tag } from 'antd'
import React, { useRef, useState } from 'react'
import { useSelector } from 'react-redux'
import { del, getPageList, resetPassword } from '@/services/user'
import { getPageList as getUserGroupList } from '@/services/userGroup'

import AuthWrapper from '@/components/AuthWrapper'
import { MyHocPage } from '@/components/BasePage'
import LinkButton from '@/components/LinkButton'
import { PlusOutlined } from '@ant-design/icons'
import { useAsyncEffect } from 'ahooks'
import { platform } from '@/utils'


function TableList({ goto }) {
  const actionRef = useRef()
  const formRef = useRef()
  const eventPoint = useSelector(({ common }) => common?.eventPoint)
  const [userGroupList, setUserGroupList] = useState([])

  const initColumns = [
    {
      title: 'appid',
      dataIndex: 'appId',
      hideInSearch:true
    },
    {
      title: '接入点',
      dataIndex: 'epNo',
      valueType: 'select',
      valueEnum:eventPoint?.selectMap
    },
    {
      title: '业务ID',
      dataIndex: 'bizId',
    },
    {
      title: 'riskLevel',
      dataIndex: 'riskLevel',
      hideInSearch:true
    },
    {
      title: '风控结果',
      dataIndex: 'riskMsg',
      hideInSearch:true
    },
    {
      title: '请求时间',
      dataIndex: 'requestTime',
      hideInSearch:true
    },
    {
      title: 'delayTime',
      dataIndex: 'delayTime',
      hideInSearch:true
    },
    {
      title: '执行时间',
      dataIndex: 'executeTime',
      hideInSearch:true
    },
    {
      title: '状态',
      dataIndex: 'status',
      valueType: 'select',
      valueEnum:  {
          SECONDS: '秒',
          MINUTES: '分钟'
        }
    },
    {
      title: '请求次数',
      dataIndex: 'reqTimes',
      hideInSearch:true
    },
    {
      title: '最新更新时间',
      dataIndex: 'dataChangeLastTime',
      hideInSearch:true
    },


    // {
    //   hideInTable: true,
    //   title: '权限组',
    //   dataIndex: 'userGroupNoList',

    //   valueType: 'select',
    //   fieldProps: {
    //     options: userGroupList,
    //     showSearch: true,
    //     // fieldNames: { label: 'userGroupName', value: 'userGroupNo' },
    //   },
    //   // valueEnum: resultCode
    // },
    {
      title: '操作',
      key: 'option',
      valueType: 'option',
      fixed: 'right',
      align: 'center',
      render: (_, record) => {
        const arr = [
          <AuthWrapper key="edit" auth="administrator">
            <a
              onClick={() => {
                // record.modalType = 'edit'
                // record.role_id = record.role_assign_list.map((item) => item.id)[0]
                goto(`/user/edit?type=edit&userId=${record.userId}`, {
                  state: record,
                })
                // onEdit(record)
              }}>
              编辑
            </a>
          </AuthWrapper>,
          <AuthWrapper key="delete" auth="administrator">
            <Popconfirm
              key="delete"
              title={`确认删除吗?`}
              okText="确定"
              cancelText="取消"
              onConfirm={() => {
                onDel(record)
              }}>
              <a key="del">删除</a>
            </Popconfirm>
          </AuthWrapper>,
        ]

        arr.push(
          <AuthWrapper key="reset" auth="administrator">
            <Popconfirm
              title={`确认重置吗?`}
              okText="确定"
              cancelText="取消"
              onConfirm={() => {
                onReset(record)
              }}>
              <a key="">重置密码</a>
            </Popconfirm>
          </AuthWrapper>
        )
        return arr
      },
    },
  ]

  const reload = () => {
    actionRef.current.reload()
  }

  useAsyncEffect(async () => {

  }, [])

  const onDel = async (record) => {
    await del(record.userId)
    reload()
  }
  const onReset = async (record) => {
    await resetPassword(record.userId)
    message.success('重置成功')
    reload()
  }
  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="userId"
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
          params?.userGroupNoList &&
            (relParams.userGroupNoList = [params?.userGroupNoList].filter(Boolean))
          delete relParams.current
          const { body } = await getPageList(relParams)

          return {
            data: body?.data || [],
            success: true,
            total: body?.totalCount || 0,
          }
        }}
        columns={initColumns}
        pagination={{
          pageSize: 100,
        }}
        search={{
          defaultCollapsed: false,
          // labelWidth: '120',
          labelWidth: 'auto',
          collapseRender: false,
          optionRender: (searchConfig, formProps, dom) => [
            ...dom.reverse(),

            <LinkButton key="create" href={`/user/edit?type=add`} goto={goto}>
              <Button icon={<PlusOutlined />} key="create" type="primary">
                新建
              </Button>
            </LinkButton>,
          ],
        }}
        manualRequest={false}
        scroll={{
          x: 1500,
        }}
        tableAlertRender={false}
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
