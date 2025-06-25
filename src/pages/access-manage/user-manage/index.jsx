import ProTable from '@ant-design/pro-table'
import { message, Popconfirm, Space, Tag } from 'antd'
import { useRef, useState } from 'react'

import { deleteUser, getAllAccessGroup, getAllRoleGroup, getUserList } from '@/services/userGroup'

import AuthWrapper from '@/components/AuthWrapper'
import { MyHocPage } from '@/components/BasePage'
import { platform } from '@/utils'
import { useAsyncEffect } from 'ahooks'
import { useRouteLoaderData } from 'react-router-dom'
console.log('platform', platform)
function TableList({ goto }) {
  const actionRef = useRef()
  const formRef = useRef()

  const { rsk_tenant_id } = useRouteLoaderData('root-layout')
  // all 权限组数据
  const [allGroupList, setAllGroupList] = useState([])
  const [allRoleList, setAllRoleList] = useState([])

  // 权限组下拉
  const [userGroupList, setUserGroupList] = useState([])
  // 角色下拉
  const [roleGroupList, setRoleGroupList] = useState([])

  const initColumns = [
    {
      title: '用户姓名',
      dataIndex: 'userName',
      width: 200,
      hideInTable: true,
    },
    {
      hideInTable: true,
      title: '角色',
      dataIndex: 'roleId',
      valueType: 'select',

      fieldProps: {
        options: roleGroupList,
        showSearch: true,
        // fieldNames: { label: 'userGroupName', value: 'userGroupNo' },
      },
    },
    {
      hideInTable: true,
      title: '权限组',
      dataIndex: 'functionGroupId',
      valueType: 'select',
      fieldProps: {
        options: userGroupList,
        showSearch: true,
        // fieldNames: { label: 'userGroupName', value: 'userGroupNo' },
      },
    },

    {
      title: '更新人',
      dataIndex: 'updateUserName',
      hideInTable: true,
    },
    {
      title: '用户名',
      dataIndex: 'userId',
      width: 200,
      hideInSearch: true,
    },
    {
      title: '姓名',
      dataIndex: 'userName',
      hideInSearch: true,
      width: 200,
      render: (_, { isAdmin }) => {
        return (
          <>
            <span>
              {_}
              {isAdmin === 'true' && (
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
      title: '在职状态',
      dataIndex: 'employeeStatus',
      hideInSearch: true,
      width: 200,
      render: (_, { employeeStatus }) => {
        return (
          <>
            <span>
              {employeeStatus == '1' ? (
                 <Tag style={{ marginLeft: '8px' }} color="green">
                 在职
               </Tag>
              ) : ( <Tag style={{ marginLeft: '8px' }} color="red">
              离职
            </Tag>)}
            </span>
          </>
        )
      },
    },
    {
      title: '角色',
      dataIndex: 'roles',
      hideInSearch: true,
      width: 300,
      render: (_, { roles }) => {
        return (
          <>
            {Array.isArray(roles) ? (
              <Space size={[8, 10]} wrap>
                {roles.map((item) => (
                  <span key={item.roleId}>
                    {item.roleName}
                    <Tag style={{ marginLeft: '10px', color: 'green' }}>{item.roleId}</Tag>
                    {item?.status == '审批通过' ? (
                      <Tag color="green">{item?.status}</Tag>
                    ) : item?.status == '待审批' ? (
                      <Tag color="gray">{item?.status}</Tag>
                    ) : item?.status ? (
                      <Tag color="red">{item?.status}</Tag>
                    ) : null}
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
      title: '功能权限组',
      dataIndex: 'functionAccess',
      hideInSearch: true,
      width: 300,
      render: (text, record) => {
        const idMapObjects = record?.functionAccess?.map(
          ({ accessGroupNum, accessGroupNameZh }) => ({
            key: accessGroupNum,
            value: accessGroupNameZh,
          })
        )

        return (
          <>
            {Array.isArray(idMapObjects) ? (
              <Space size={[8, 10]} wrap>
                {idMapObjects.map((item) => (
                  <span key={item.key}>
                    {item.value}
                    <Tag style={{ marginLeft: '8px' }} color="blue">
                      {item.key}
                    </Tag>
                  </span>
                ))}
              </Space>
            ) : (
              text
            )}
          </>
        )
      },
    },

    {
      title: '数据权限',
      dataIndex: 'allowViewRiskDomain',
      hideInSearch: true,
      width: 300,
      render: (text, record) => {
        const allRiskDomain = {
          ...record?.dataAccess?.allowViewRiskDomain,
          ...record?.dataAccess?.allowEditRiskDomain,
          ...record?.dataAccess?.allowPublishRiskDomain
        }
        const idMapArray = Object.entries(allRiskDomain)
        const idMapObjects = idMapArray.map(([key, value]) => ({ key, value }))

        return (
          <>
            {Array.isArray(idMapObjects) ? (
              <Space size={[8, 10]} wrap>
                {idMapObjects.map((item, index) => (
                  <span key={item.key}>
                    {item.value}
                    {index != idMapObjects.length - 1 && '、'}
                  </span>
                ))}
              </Space>
            ) : (
              text
            )}
          </>
        )
      },
    },

    {
      title: '创建人',
      width: 200,
      dataIndex: 'createUserName',
      hideInSearch: true,
    },
    {
      title: '创建时间',
      width: 200,
      dataIndex: 'createTime',
      hideInSearch: true,
    },
    {
      title: '更新人',
      width: 200,
      dataIndex: 'updateUserName',
      hideInSearch: true,
    },
    {
      title: '更新时间',
      width: 200,
      dataIndex: 'updateTime',
      hideInSearch: true,

      sorter: (a, b) => a.updateAt - b.updateAt,
    },
    {
      title: '操作',
      key: 'option',
      valueType: 'option',
      fixed: 'right',
      align: 'center',
      render: (_, record) => {
        const arr =
          record?.tenantBindFlag === 'true'
            ? [
                <AuthWrapper key="edit" auth={['B00000218', 'administrator']}>
                  <a
                    onClick={() => {
                      goto(`/access-manage/user-manage/edit?type=edit&userId=${record.userId}`, {
                        state: record,
                      })
                      // onEdit(record)
                    }}>
                    编辑
                  </a>
                </AuthWrapper>,
              ]
            : [
                <AuthWrapper key="edit" auth={['B00000218', 'administrator']}>
                  <a
                    onClick={() => {
                      goto(`/access-manage/user-manage/edit?type=edit&userId=${record.userId}`, {
                        state: record,
                      })
                      // onEdit(record)
                    }}>
                    编辑
                  </a>
                </AuthWrapper>,

                <AuthWrapper key="delete" auth={['B00000219', 'administrator']}>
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

        return arr
      },
    },
  ]

  const reload = () => {
    actionRef.current.reload()
  }

  useAsyncEffect(async () => {
    const { body: groupList } = await getAllAccessGroup({
      tenantId: rsk_tenant_id,
    })
    setAllGroupList(groupList)
    const { body: roleGroup } = await getAllRoleGroup({
      tenantId: rsk_tenant_id,
    })
    setAllRoleList(roleGroup)
    // 权限组下拉选项
    const userGroupList = groupList?.map(({ accessGroupNameZh, accessGroupNum, id }) => ({
      label: accessGroupNum + ' - ' + accessGroupNameZh,
      value: id,
    }))

    const idMapObjects = roleGroup?.map(({ id, roleName, roleId }) => ({
      value: id,
      label: roleId + ' - ' + roleName,
    }))

    setUserGroupList(userGroupList)
    setRoleGroupList(idMapObjects)
  }, [rsk_tenant_id])

  const onDel = async (record) => {
    const res = await deleteUser({ id: record.id })
    if (res.code == '0') {
      message.success('删除成功')
      reload()
    } else {
      message.error(res.message)
    }
  }
  const onReset = async (record) => {
    message.success('重置成功')
    reload()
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
        request={async (params, sorter) => {
          console.log('sorter---', sorter)
          const sorterKey = Object.keys(sorter)[0]
          const sorterVal = Object.values(sorter)[0]
          const relParams = {
            ...params,

            pageNo: params.current,
            pageSize: params.pageSize,
            ascendBy: sorterVal === 'ascend' ? sorterKey : undefined,
            descendBy:
              sorterVal === 'descend'
                ? sorterKey
                : sorterVal === 'ascend'
                ? undefined
                : 'updateTime',
            updateUserName: params.updateUserName ? params.updateUserName : undefined,
          }
          if (relParams?.functionGroupId) {
            const foundItem = allGroupList.find((item) => item.id === relParams?.functionGroupId)
            console.log('foundItem', foundItem)
            const functionGroupObj = {}
            if (foundItem) {
              functionGroupObj[foundItem.id] = foundItem.accessGroupNameZh
            }
            relParams.functionGroupId =
              functionGroupObj && Object.keys(functionGroupObj).length > 0
                ? functionGroupObj
                : undefined
          }
          if (relParams?.roleId) {
            const roleItem = allRoleList?.find((item) => item.id === relParams?.roleId)
            const roleObj = {}
            if (roleItem) {
              roleObj[roleItem.id] = roleItem.roleName
            }

            relParams.roleId = roleObj && Object.keys(roleObj).length > 0 ? roleObj : undefined
          }

          delete relParams.current
          const { body } = await getUserList(relParams)

          return {
            data: body?.data || [],
            success: true,
            total: body?.totalCount || 0,
          }
        }}
        columns={initColumns}
        // pagination={{
        //   pageSize: 100,
        // }}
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
