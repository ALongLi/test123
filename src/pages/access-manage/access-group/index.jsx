import ProTable from '@ant-design/pro-table'
import { Button, Popconfirm } from 'antd'
import React, { useRef, useState } from 'react'

import { del, getPageList as getUserGroupList,getAccessGroupList } from '@/services/userGroup'

import AuthWrapper from '@/components/AuthWrapper'
import { MyHocPage } from '@/components/BasePage'
import LinkButton from '@/components/LinkButton'
import { PlusOutlined } from '@ant-design/icons'
import { useAsyncEffect } from 'ahooks'

function TableList({ goto }) {
  const actionRef = useRef()
  const formRef = useRef()

  const [userGroupList, setUserGroupList] = useState([])

  const initColumns = [
    {
      title: '权限项',
      dataIndex: 'accessGroupNum',
      hideInTable: true,
      width: 100,
      // hideInSearch: true,
    },
    {
      hideInTable: true,
      title: '权限组',
      dataIndex: 'userGroupNo',
      valueType: 'select',
      fieldProps: {
        options: userGroupList,
        showSearch: true,
        // fieldNames: { label: 'userGroupName', value: 'userGroupNo' },
      },
      // valueEnum: resultCode
    },
    {
      title: '创建人',
      dataIndex: 'createUserName',
      hideInTable: true,
    },
   
    {
      title: '更新人',
      dataIndex: 'upDaterName',
      hideInTable: true,
    },
    
   
    
    {
      title: '功能权限组',
      dataIndex: 'accessGroupNameZh',
     
      hideInSearch: true,
      // render: (_, record) => {
      //   const { accessGroupMap } = record
      //   const accessGroupMapList =convertObjectToKeyValueArray(record.accessGroupMap) 
      //   return <>
      //     {accessGroupMapList.map(({ key, value }) => {
      //       return <div >{key + value}</div>
      //     })}
      //   </>
      // },
    },
    {
      title: '权限项',
      dataIndex: 'accessGroupNum',
      hideInSearch: true,
      // render: (_, record) => {
      //   const { eventPointMap } = record
      //   const eventPointMapList =convertObjectToKeyValueArray(record.eventPointMap) 
      //   return <>
      //     {eventPointMapList.map(({ key, value }) => {
      //       return <div >{key + value}</div>
      //     })}
      //   </>
      // },
    },
    {
      title: '创建人',
      dataIndex: 'createUserName',
      hideInSearch: true,
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      hideInSearch: true,
    },
    {
      title: '更新人',
      dataIndex: 'updateUserName',
      hideInSearch: true,
    },
    {
      title: '更新时间',
      dataIndex: 'updateTime',
      hideInSearch: true,
    },

    {
      title: '操作',
      key: 'option',
      valueType: 'option',
      fixed: 'right',
      align: 'center',
      render: (_, record) => [
        <AuthWrapper key="edit" auth="nse_auth_mnt:role">
          <a
            onClick={() => {
              // record.modalType = 'edit'
              // record.role_id = record.role_assign_list.map((item) => item.id)[0]
              goto(`/permission/edit?type=edit&userGroupNo=${record.userGroupNo}`, {
                state: record,
              })
              // onEdit(record)
            }}>
            编辑
          </a>
        </AuthWrapper>,
        <AuthWrapper key="delete" auth="nse_auth_mnt:role">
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
  function convertObjectToKeyValueArray(obj) {  
    // 使用 Object.entries() 方法将对象的键值对转换为数组  
    // 然后使用 map 方法将每个键值对转换为一个包含 key 和 value 属性的新对象  
    return Object.entries(obj).map(([key, value]) => ({  
      key,  
      value  
    }));  
  }  
  const reload = () => {
    actionRef.current.reload()
  }

  useAsyncEffect(async () => {
    const { body } = await getUserGroupList({
      pageNo: 1,
      pageSize: 1000,
    })
    // const { body:groupList } = await getAccessGroupList({
    //   pageNo: 1,
    //   pageSize: 20,
    // })
    // 下拉选项
    const userGroupList = body.data?.map(({ userGroupName, userGroupNo }) => ({
      label: userGroupNo + ' - ' + userGroupName,
      value: userGroupNo,
    }))
    setUserGroupList(userGroupList)
  }, [])

  const onDel = async (record) => {
    await del(record.userGroupNo)
    reload()
  }

  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="userGroupNo"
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

          delete relParams.current
          const { body } = await getAccessGroupList(relParams)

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
            <AuthWrapper key="delete" auth="nse_auth_mnt:role">
              <LinkButton key="create" href={`/permission/edit?type=add`} goto={goto}>
                <Button icon={<PlusOutlined />} key="create" type="primary">
                  新建
                </Button>
              </LinkButton>
            </AuthWrapper>,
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
