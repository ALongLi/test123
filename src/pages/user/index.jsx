import React, { useState, useRef, useEffect } from 'react'
import ProTable from '@ant-design/pro-table'
import { Button, Popconfirm, Space, Tag } from 'antd'

import { del, getPageList } from '@/services/user'
import { getPageList as getUserGroupList } from '@/services/userGroup'

import AuthWrapper from '@/components/AuthWrapper'
import { PlusOutlined } from '@ant-design/icons'
import LinkButton from '@/components/LinkButton'
import { MyHocPage } from '@/components/BasePage'
import { useAsyncEffect } from 'ahooks'

function TableList({ goto }) {
  const actionRef = useRef()
  const formRef = useRef()

  const [userGroupList, setUserGroupList] = useState([])

  const initColumns = [
    {
      title: '用户名',
      dataIndex: 'userId',
      // hideInSearch: true,
    },
    {
      title: '姓名',
      dataIndex: 'userName',
      hideInSearch: true,
      render: (_, { administrator }) => {
        return (
          <>
            <span>
              {_}
              {administrator && (
                <Tag style={{ marginLeft: '8px' }} color="red">
                  管理员
                </Tag>
              )}
            </span>
          </>
        )
      },
    },

    {
      hideInTable: true,
      title: '权限组',
      dataIndex: 'userGroupNoList',

      valueType: 'select',
      fieldProps: {
        options: userGroupList,
        fieldNames: { label: 'userGroupName', value: 'userGroupNo' },
      },
      // valueEnum: resultCode
    },
    {
      title: '所属权限组',
      dataIndex: '',
      hideInSearch: true,
      width: '50%',
      render: (_, row) => {
        return (
          <>
            {Array.isArray(row.userGroupList) ? (
              <Space size={[8, 10]} wrap>
                {row.userGroupList.map((item) => (
                  <span key={item.userGroupNo}>
                    {item.userGroupName}
                    <Tag style={{ marginLeft: '8px' }}>{item.userGroupNo}</Tag>
                  </span>
                ))}
              </Space>
            ) : (
              _
            )}
          </>
        )
      },
    },
    {
      title: '手机',
      dataIndex: 'mobile',
      hideInSearch: true,
    },
    {
      title: '邮箱',
      dataIndex: 'email',
      hideInSearch: true,
    },

    {
      title: '操作',
      key: 'option',
      valueType: 'option',
      fixed: 'right',
      align: 'center',
      render: (_, record) => [
        <AuthWrapper key="edit" auth="nse_feature_function:view">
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
        <AuthWrapper key="delete" auth="nse_feature_function:view">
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
      ],
    },
  ]

  const reload = () => {
    actionRef.current.reload()
  }

  useAsyncEffect(async () => {
    const { body } = await getUserGroupList({
      pageNo: 1,
      pageSize: 1000,
    })
    setUserGroupList(body?.data)
  }, [])

  // /**
  //  * 查看数据源
  //  */
  // const onView = async (record) => {
  //   setDetailModalVisit(true)
  //   setTableRowData(record)
  // }
  // /**
  //  * 编辑数据源
  //  */
  // const onEdit = async (record) => {
  //   setEditModalVisit(true)

  //   setEditRowData(record)
  // }

  const onDel = async (record) => {
    await del(record.userId)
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
        request={async (params, sorter) => {
          const relParams = {
            ...params,
            pageNo: params.current,
            pageSize: params.pageSize,
          }
          debugger
          params?.userGroupNoList &&
            (relParams.userGroupNoList = [params?.userGroupNoList].filter(Boolean))
          delete relParams.current
          console.log(relParams, 'relParams')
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
          labelWidth: '120',
          // labelWidth: 'auto',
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
