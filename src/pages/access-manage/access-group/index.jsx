import ProTable from '@ant-design/pro-table'
import { Button, Popconfirm, Space, Tag,message } from 'antd'
import React, { useRef, useState } from 'react'

import { getAllAccessGroup,getAccessGroupList ,
  getAccessTree,delAccessGroup} from '@/services/userGroup'

import AuthWrapper from '@/components/AuthWrapper'
import { MyHocPage } from '@/components/BasePage'
import LinkButton from '@/components/LinkButton'
import { PlusOutlined } from '@ant-design/icons'
import { useSelector } from 'react-redux'
import { useAsyncEffect } from 'ahooks'
import { useRouteLoaderData} from 'react-router-dom'

function TableList({ goto }) {
  const actionRef = useRef()
  const formRef = useRef()


  const [userGroupList, setUserGroupList] = useState([])
  // 所有权限组Tree
  const [accessGroupMapTree,setAccessGroupMapTree] = useState([])
 // 所有权限组 平铺展示array
 const  [accessGroupMapArray,setAccessGroupMapArray] = useState([])
  const {rsk_tenant_id} =  useRouteLoaderData('root-layout') 
  const initColumns = [
    {
      title: '权限项',
      dataIndex: 'accessDetailId',
      valueType: 'select',
      hideInTable: true,
      fieldProps: {
        options: accessGroupMapArray,
        showSearch: true,
        fieldNames: { label: 'zhName', value: 'code' },
      },
    
    },
    {
      hideInTable: true,
      title: '权限组',
      dataIndex: 'groupId',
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
      title: '功能权限组',
      dataIndex: 'accessGroupNameZh',
      width: 200,
      hideInSearch: true,
      render: (_, record) => {
        const { accessGroupNameZh,accessGroupNum } = record
       
        return (
            <>
            <span>
              {accessGroupNameZh}
              {accessGroupNum && (
                <Tag style={{ marginLeft: '8px' }}
                  color='blue'
                >
                  {accessGroupNum}
                </Tag>
              )}
            </span>
            </>
        )
      },
    },
    {
      title: '权限项',
      dataIndex: 'accessGroupNum',
      hideInSearch: true,
      width:'60%',
      render: (_, record) => {
        const { accessGroupMap } = record
        const accessTreeList = accessGroupMapArray?.filter(item => accessGroupMap?.hasOwnProperty(item.code));  
        console.log("accessTreeList--",accessTreeList)
        return (
          <>
           {accessTreeList?.map((item,index) => {
              return <Tag key={index} style={{ marginLeft: '2px' ,marginBottom:'10px'}}>{item.zhName}</Tag>
            
            })}
          </>
        )
      },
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
        <AuthWrapper key="edit" auth={["B00000224",'administrator']}>
        <a
        onClick={() => {
         
          goto(`/accessGroup/edit?type=edit&tenantId=${record.tenantId}`, {
            state: record,
          })
          // onEdit(record)
        }}>
        编辑
      </a>
      </AuthWrapper>,
      <AuthWrapper key="delete" auth={["B00000225",'administrator']}>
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


  // 将tree平铺
  function flattenList(list) {  
    let result = [];  
  
    // 递归函数来遍历每个元素及其子元素  
    function traverse(items) {  
        for (let item of items) {  
            // 添加当前项的code和zhName到结果数组  
            result.push({ code: item.code, zhName: item.zhName });  
  
            // 如果当前项有子元素，则递归遍历这些子元素  
            if (item.children && item.children.length > 0) {  
                traverse(item.children);  
            }  
        }  
    }  
  
    // 开始遍历给定的list  
    traverse(list);  
  
    // 返回结果数组  
    return result;  
}  

  // 处理权限项的展示  通过code找到对应的权限zhName
  // function mapCodesToZhNames(accessGroupMap, list) {  
  //   const zhNameList = [];  
  
  //   // 辅助函数，用于递归查找zhName  
  //   function findZhName(code, list) {  
  //       for (const item of list) {  
  //        // console.log("item.data.code---",item)
  //           if (item?.data?.code === code) {  
  //               return item.data.zhName;  
  //           } 
  //           if (item?.children && item?.children.length > 0) {  
  //               const result = findZhName(code, item.children);  
  //               if (result) {  
  //                   return result;  
  //               }  
  //           }  
  //       }  
  //       return null; // 如果没有找到，返回null  
  //   }  
  
  //   // 遍历accessGroupMap，查找并映射zhName  
  //   for (const code in accessGroupMap) {  
  //     console.log("code---",code)
  //       const zhName = findZhName(code, list);  
  //       if (zhName) {  
  //           zhNameList.push({ code, zhName });  
  //       }  
  //   }  
  
  //   return zhNameList;  
  // }  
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

    const { body:groupList } = await getAllAccessGroup({
      tenantId:rsk_tenant_id
    })
    
    // 下拉选项
    const userGroupList = groupList?.map(({ accessGroupNameZh, accessGroupNum,id }) => ({
      label: accessGroupNum + ' - ' + accessGroupNameZh,
      value: id,
    }))
    setUserGroupList(userGroupList)

    const { body:accessTree } = await getAccessTree(
      {
        system:'nse'
      }
    )
    const treeArray = flattenList(accessTree)
    setAccessGroupMapTree(accessTree);
    setAccessGroupMapArray(treeArray)
  }, [rsk_tenant_id])

  const onDel = async (record) => {
    const  res = await delAccessGroup({id:record.id})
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

          delete relParams.current
          const { body } = await getAccessGroupList(relParams)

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
            <AuthWrapper key="delete" auth={["B00000224",'administrator']}>
                 <LinkButton key="create" href={`/accessGroup/edit?type=add`} goto={goto}>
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
