import ProTable from '@ant-design/pro-table'
import { Button, Popconfirm,Tag ,Space,message} from 'antd'
import React, { useRef, useState } from 'react'

import { deleteRole,getAllRoleGroup,getAllAccessGroup,getRoleList} from '@/services/userGroup'

import AuthWrapper from '@/components/AuthWrapper'
import { MyHocPage } from '@/components/BasePage'
import LinkButton from '@/components/LinkButton'
import { PlusOutlined } from '@ant-design/icons'
import { useAsyncEffect } from 'ahooks'
import { useSelector } from 'react-redux'
import { useRouteLoaderData } from 'react-router-dom'
function TableList({ goto }) {
  const actionRef = useRef()
  const formRef = useRef()

  const {rsk_tenant_id} =  useRouteLoaderData('root-layout') 
 // all 权限组数据
  const  [allGroupList, setAllGroupList] = useState([])

  
  // 权限组下拉
  const [userGroupList, setUserGroupList] = useState([])
  // 角色下拉
  const [roleGroupList, setRoleGroupList] = useState([])

  const initColumns = [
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
      // valueEnum: resultCode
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
      // valueEnum: resultCode
    },
    {
      title: '创建人',
      dataIndex: 'createUserId',
      hideInTable: true,
    },
   
    {
      title: '更新人',
      dataIndex: 'updateUserId',
      hideInTable: true,
    },


    {
      title: '角色',
      dataIndex: 'roleId',
      hideInSearch: true,
      width: 200,
      render: (_, record) => {
        return (
          <div>{record?.roleName} <Tag color='green'>{record?.roleId}</Tag></div>
        )
     }
    },
    {
      title: '功能权限组',
      dataIndex: 'functionGroupInfos',
      hideInSearch: true,
      width: 300,
      render: (text, record) => {
       
        const idMapObjects = record?.functionGroupInfos?.map(({accessGroupNum
          , accessGroupNameZh}) => ({ 
          key:accessGroupNum,
           value:accessGroupNameZh 
        }));  
        console.log("idMapObjects---",idMapObjects)
        return (
          <>
             {Array.isArray(idMapObjects) ? (
              <Space size={[8, 10]} wrap>
                {idMapObjects.map((item,index) => (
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
          ...record?.dataAccess?.allowViewRiskDomain,
          ...record?.dataAccess?.allowEditRiskDomain,
          ...record?.dataAccess?.allowPublishRiskDomain
        }
        const idMapArray = Object.entries(allRiskDomain);  
        const idMapObjects = idMapArray.map(([key, value]) => ({ key, value }));  
       
        console.log("idMapObjects---",idMapObjects)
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
    {
      title: '审批人',
      dataIndex: 'reviewerIds',
      hideInSearch: true,
      width: 250,
      render: (text, record) => {
        const idMapArray = Object.entries(record?.reviewerIds);  
        const idMapObjects = idMapArray.map(([key, value]) => ({ key, value }));  
        console.log("idMapObjects---",idMapObjects)
        return (
          <>
             {Array.isArray(idMapObjects) ? (
              <Space size={[8, 10]} wrap>
                {idMapObjects.map((item) => (
                  <span key={item.key}>
                    {item.value}
                    <Tag style={{ marginLeft: '8px' }}>{item.key}</Tag>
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
      title: '创建人',
      dataIndex: 'createUserName',
      hideInSearch: true,
      width: 200,
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      hideInSearch: true,
      width: 200,
    },
    {
      title: '更新人',
      dataIndex: 'updateUserName',
      hideInSearch: true,
      width: 200,
    },
    {
      title: '更新时间',
      dataIndex: 'updateTime',
      hideInSearch: true,
      width: 200,
    },
    {
      title: '操作',
      key: 'option',
      valueType: 'option',
      fixed: 'right',
      align: 'center',
      render: (_, record) => [
        <AuthWrapper key="edit" auth={['B00000221','administrator']}>
          <a
            onClick={() => {
              // record.modalType = 'edit'
              // record.role_id = record.role_assign_list.map((item) => item.id)[0]
              goto(`/accessManage/roleList/edit?type=edit&roleId=${record.roleId}`, {
                state: record,
              })
              // onEdit(record)
            }}>
            编辑
          </a>
        </AuthWrapper>,
       
        <AuthWrapper key="delete" auth={['B00000222','administrator']}>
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

      const { body:groupList } = await getAllAccessGroup({
        tenantId:rsk_tenant_id
      })
      const { body:roleGroup } = await getAllRoleGroup({
        tenantId:rsk_tenant_id
      })
      setAllGroupList(groupList)
      // 权限组下拉选项
      const userGroupList = groupList?.map(({ accessGroupNameZh, accessGroupNum,id }) => ({
        label: accessGroupNum + ' - ' + accessGroupNameZh,
        value: id,
      }))
      // const idMapArray = Object.entries(roleGroup);  
      const idMapObjects = roleGroup?.map(({id, roleName,roleId}) => ({ 
        value:id, 
        label:roleId + ' - ' + roleName
      }));  
      console.log("userGroupList---",userGroupList)
      console.log("idMapObjects--",idMapObjects)
      setUserGroupList(userGroupList)
      setRoleGroupList(idMapObjects)
   
  }, [rsk_tenant_id])

  const onDel = async (record) => {
    const res = await deleteRole({id:record.id})
    if(res.code == "0"){
      message.success('删除成功')
      reload()
    }else{
      message.error(res.message)
    }
    
   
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
            createUserId: params.createUserId ? params.createUserId : undefined,
            updateUserId: params.updateUserId ? params.updateUserId : undefined,
          }
          const  foundItem = allGroupList?.find(item => item.id === relParams?.functionGroupId);
          console.log("foundItem",foundItem)
          const functionGroupObj = {};  
          if (foundItem) {  
            functionGroupObj[foundItem.id] = foundItem.accessGroupNameZh;  
          }

          relParams.functionGroupId = (functionGroupObj && Object.keys(functionGroupObj).length >0 ) ? functionGroupObj : undefined
          delete relParams.current
          const { body } = await getRoleList(relParams)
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
          optionRender: (searchConfig, formProps, dom) => [
            ...dom.reverse(),
            <AuthWrapper key="delete" auth={["B00000221",'administrator']}>
               <LinkButton key="create" href={`/accessManage/roleList/edit?type=add`} goto={goto}>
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
