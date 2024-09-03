import ProTable from '@ant-design/pro-table'
import { Button, message, Popconfirm, Space, Tag } from 'antd'
import React, { useRef, useState } from 'react'

import { getPageList, resetPassword } from '@/services/user'
import { getAllRoleGroup,getAllAccessGroup,getUserList,deleteUser } from '@/services/userGroup'

import AuthWrapper from '@/components/AuthWrapper'
import { MyHocPage } from '@/components/BasePage'
import LinkButton from '@/components/LinkButton'
import { PlusOutlined } from '@ant-design/icons'
import { useAsyncEffect } from 'ahooks'
import { platform } from '@/utils'

import { useSelector } from 'react-redux'
console.log('platform', platform)
function TableList({ goto }) {
  const actionRef = useRef()
  const formRef = useRef()
 // all 权限组数据
 const  [allGroupList, setAllGroupList] = useState([])
 const [allRoleList, setAllRoleList] = useState([])


  // 权限组下拉
  const [userGroupList, setUserGroupList] = useState([])
  // 角色下拉
  const [roleGroupList, setRoleGroupList] = useState([])

  const initColumns = [
    {
      title: '用户名',
      dataIndex: 'userId',
      // hideInSearch: true,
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
      dataIndex: 'updateUserId',
      hideInTable: true,
    },
   

    {
      title: '姓名',
      dataIndex: 'userName',
      hideInSearch: true,
      width: 200,
      render: (_, { isAdmin}) => {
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
      title: '角色',
      dataIndex: 'roles',
      hideInSearch: true,
      width: 300,
      render: (_, { roles }) => {
        console.log("roles--",roles)
        return(
          <>
           {Array.isArray(roles) ? (
              <Space size={[8, 10]} wrap>
                {roles.map((item) => (
                  <span key={item.roleId}>
                    {item.roleName}
                    <Tag style={{ marginLeft: '10px',color:'green' }}>{item.roleId}</Tag>
                    {item?.status =='审批通过' ? (
                      <Tag color="green">{item?.status}</Tag>
                    ) : item?.status =='待审批'? (
                      <Tag color="gray">{item?.status}</Tag>
                    ) :  item?.status ? (
                      <Tag color="red">{item?.status}</Tag>
                    ):null}
                  
                  </span>
                ))}
              </Space>
            ) : (
              _
            )}
           
          </>
        )
      }

    },
    {
      title: '功能权限组',
      dataIndex: 'functionAccess',
      hideInSearch: true,
      width: 400,
      render: (text, record) => {
        // const idMapArray = Object.entries(record?.functionAccess);  
        const idMapObjects = record?.functionAccess?.map(({accessGroupNum
          , accessGroupNameZh}) => ({ 
          key:accessGroupNum,
           value:accessGroupNameZh 
        }));  
       
        return (
          <>
             {Array.isArray(idMapObjects) ? (
              <Space size={[8, 10]} wrap>
                {idMapObjects.map((item) => (
                  <span key={item.key}>
                    {item.value}
                    <Tag style={{ marginLeft: '8px' }} color='blue'>{item.key}</Tag>
                  </span>
                ))}
              </Space>
            ) : (
              _
            )}
          </>
        )
     }
    },
   
    {
      title: '数据权限',
      dataIndex: 'allowViewRiskDomain',
      hideInSearch: true,
      width: 300,
      render: (text, record) => {
        const allRiskDomain = {
          ...record?.allowViewRiskDomain,
          ...record?.allowEditRiskDomain,
          ...record?.allowPublishRiskDomain
        }
        const idMapArray = Object.entries(allRiskDomain);  
        const idMapObjects = idMapArray.map(([key, value]) => ({ key, value }));  
       
        return (
          <>
             {Array.isArray(idMapObjects) ? (
              <Space size={[8, 10]} wrap>
                {idMapObjects.map((item,index) => (
                  <span key={item.key}>
                    {item.value}
                   {index != idMapObjects.length-1 && '、'}
                  </span>
                ))}
              </Space>
            ) : (
              _
            )}
          </>
        )
     }
    },
    
    
    // {
    //   title: '手机',
    //   dataIndex: 'phoneNum',
    //   hideInSearch: true,
    // },
    // {
    //   title: '邮箱',
    //   dataIndex: 'email',
    //   hideInSearch: true,
    // },
    {
      title: '创建人',
      dataIndex: 'createUserId',
      hideInSearch: true,
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      hideInSearch: true,
    },
    {
      title: '更新人',
      dataIndex: 'updateUserId',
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
      render: (_, record) => {
        const arr = [
          // <AuthWrapper key="edit" auth="nse_auth_mnt:user_mnt">
          //   <a
          //     onClick={() => {
                
          //       goto(`/access-manage/user-manage/edit?type=edit&userId=${record.userId}`, {
          //         state: record,
          //       })
          //       // onEdit(record)
          //     }}>
          //     编辑
          //   </a>
          // </AuthWrapper>,
          // <AuthWrapper key="delete" auth="nse_auth_mnt:user_mnt">
          //   <Popconfirm
          //     key="delete"
          //     title={`确认删除吗?`}
          //     okText="确定"
          //     cancelText="取消"
          //     onConfirm={() => {
          //       onDel(record)
          //     }}>
          //     <a key="del">删除</a>
          //   </Popconfirm>
          // </AuthWrapper>,
                      <a
                      onClick={() => {
                        
                        goto(`/access-manage/user-manage/edit?type=edit&userId=${record.userId}`, {
                          state: record,
                        })
                        // onEdit(record)
                      }}>
                      编辑
                    </a>,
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
          
        ]

       
        return arr
      },
    },
  ]

  const reload = () => {
    actionRef.current.reload()
  }

  useAsyncEffect(async () => {
    const { body:groupList } = await getAllAccessGroup({
        tenantId:'finance'
      })
      setAllGroupList(groupList)
      const { body:roleGroup } = await getAllRoleGroup({
        tenantId:'finance'
      })
      setAllRoleList(roleGroup)
      // 权限组下拉选项
      const userGroupList = groupList?.map(({ accessGroupNameZh, accessGroupNum }) => ({
        label: accessGroupNum + ' - ' + accessGroupNameZh,
        value: accessGroupNum,
      }))
      // const idMapArray = Object.entries(roleGroup);  
      // const idMapObjects = idMapArray.map(([value, label]) => ({ 
      //   value, 
      //   label:value + ' - ' + label
      // }));  
      const idMapObjects = roleGroup?.map(({id, roleName,roleId}) => ({ 
        value:id, 
        label:roleId + ' - ' + roleName
      }));  

      setUserGroupList(userGroupList)
      setRoleGroupList(idMapObjects)
  }, [])

  const onDel = async (record) => {
    await deleteUser({id:record.id})
    reload()
  }
  const onReset = async (record) => {
   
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
          if(relParams?.functionGroupId){
            const  foundItem = allGroupList.find(item => item.accessGroupNum === relParams?.functionGroupId);
            console.log("foundItem",foundItem)
            const functionGroupObj = {};  
            if (foundItem) {  
              functionGroupObj[foundItem.accessGroupNum] = foundItem.accessGroupNameZh;  
            }
            relParams.functionGroupId = functionGroupObj
          }
          if(relParams?.roleId){
            const  roleObj = {}
            roleObj[relParams?.roleId] = allRoleList[relParams?.roleId]
            relParams.roleId = roleObj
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
