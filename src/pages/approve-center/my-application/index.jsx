/*
 * @Author: binbinyu
 * @Date: 2024-11-07 15:03:16
 * @LastEditors: binbinyu
 * @LastEditTime: 2024-11-26 13:51:11
 * @FilePath: \cloudweb\src\pages\approve-center\my-application\index.jsx
 * @Description: 审批中心---我的申请
 * Copyright (c) 2024 by trip finance, All Rights Reserved. 
 */

import ProTable from '@ant-design/pro-table'
import { Button, Card, Checkbox, Col, 
  Form,Descriptions , message, Modal, Row, Space,Tabs } from 'antd'
import React, { useEffect, useRef, useState } from 'react'
import { useParams, useRouteLoaderData, useLocation } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { withNavigation } from '@/components/BasePage'
import { 
  getApproveRoleList,
  getAllDomains,
  getAllRoleGroup,
  getApproveEnums,
  getApplyList,
  getApproveList

} from '@/services/userGroup'
import moment from 'moment'
import { getTenantUserInfo } from '@/services/common'
import { useAsyncEffect } from 'ahooks'
import { isCanOption } from '@/components/AuthWrapper/index'
const { TabPane } = Tabs

const FormItem = Form.Item
const layout = {
  labelCol: {
    span: 4,
  },
  wrapperCol: {
    span: 10,
  },
}
const customLayout = {
  labelCol: {
    span: 3,
  },
  wrapperCol: {
    span: 20,
  },
}

function ApprovePer({ goto, query, roles, userInfo }) {
  const [form] = Form.useForm()
  const { rsk_tenant_id } = useRouteLoaderData('root-layout')
  const { account, userName } = userInfo // account 就是userid
  const { tenantId } = useParams()
  const actionRef = useRef()
  const formRef = useRef()
  const  modalRef = useRef()
  console.log('userInfo', userInfo)
  // 风险域下拉
  const [dataGroupList,setDataGroupList] = useState([])
  // 角色下拉
  const [roleGroupList, setRoleGroupList] = useState([])

  // 选中申请的角色
  const [selectedRowKeys, setSelectedRowKeys] = useState([])

  // 所有下拉枚举
  const [approveEnums, setApproveEnums] = useState([])

  // 下拉枚举的map值

  const [approveEnumsMap, setApproveEnumsMap] = useState({})

  const [applyStatusList, setApplyStatusList] = useState([
    {
      value: 'WAIT_APPROVE',
      label: '待审批',
    },
    {
      value: 'APPROVED',
      label: '已审批',
    },
  ])

  const [applyStatusMap, setApplyStatusMap] = useState({
    'WAIT_APPROVE' : '待审批',
    'APPROVED':'已审批',
  
})
    // 申请角色弹窗
  useAsyncEffect(async () => {
    // 获取所有角色下拉
    const { body: roleGroup } = await getAllRoleGroup({
      tenantId: rsk_tenant_id ? rsk_tenant_id : tenantId,
    })
    const idMapObjects = roleGroup?.map(({ id, roleName, roleId }) => ({
      value: id,
      label: roleId + ' - ' + roleName,
    }))
    setRoleGroupList(idMapObjects)

     // 调用获取所有风险域
    const { body: dataGroupBody } = await getAllDomains()
   
      const  domainList = dataGroupBody.flatMap(item => item.domainVos); 
      console.log('domainList', domainList)
      const domainMapList = domainList?.map(({ domainCode, domainName}) => ({
        value: domainCode,
        label: domainCode + ' - ' + domainName,
      }))
      setDataGroupList(domainMapList)
      // 获取所有枚举
      const { body: approveEnums } = await getApproveEnums()
      const approveEnumsMap = approveEnums?.ApprovalApplyStatus.map(({ code, desc }) => ({
        value: code,
        label: desc,
      }))
      
      setApproveEnums(approveEnumsMap)
      const mapObj = approveEnumsMap.reduce((obj, item) => {
        obj[item.value] = item.label;
        return obj;
    }, {});
      setApproveEnumsMap(mapObj)
      console.log('approveEnumsMap', mapObj)
  }, [])

  // 选中多个角色
  const onSelectChange = (selectedRowKeys) => {
    setSelectedRowKeys(selectedRowKeys)
  }
  
  useEffect(() => {
   
  }, [])
  const initColumns = [
    {
      title: '申请角色',
      dataIndex: 'id',
      width: 200,
      hideInTable: true,
      valueType: 'select',
      fieldProps: {
        options: roleGroupList,
        showSearch: true,
        // fieldNames: { label: 'userGroupName', value: 'userGroupNo' },
      },
      
    },
    {
      title: '申请时间',
      dataIndex: 'dateTimeRange',
      valueType: 'dateTimeRange',
      hideInTable: true,
      fieldProps: {
        showTime: {
          defaultValue: [moment('00:00:00', 'HH:mm:ss'), moment('23:59:59', 'HH:mm:ss')],
        },
      },
    },
    {
      title: '申请内容',
      dataIndex: 'roleName',
      hideInSearch: true,
      width: 200,
      render: (text, record) => {
       
        return (
          <>
              <div>
                {record.roleId + '-'+ record.roleName}
              </div>
          </>
        )
     }
    },
    
    {
      title: '申请理由',
      dataIndex: 'applyReason',
      hideInSearch: true,
      width: 200,
    },
    {
      title: '审批状态',
      dataIndex: 'status',
      hideInSearch: true,
      width: 200,
      render: (text, record) => {
        return (
          <>
            {applyStatusMap[text]}
          </>
        )
       
      },
    },
    {
      title: '审批人列表',
      dataIndex: 'reviewerEmployees',
      hideInSearch: true,
      width: 200,
      render: (text, record) => {
        const idMapArray = Object.entries(record?.reviewerEmployees);  
        const idMapObjects = idMapArray.map(([key, value]) => ({ key, value }));  
        console.log("idMapObjects---",idMapObjects)
        return (
          <>
             {Array.isArray(idMapObjects) ? (
              <div>
                {idMapObjects.map((item) => (
                  <div key={item.key}>
                    {item.value}
                   
                  </div>
                ))}
              </div>
            ) : (
              _
            )}
          </>
        )
     }
    },
    {
      title: '申请时间',
      dataIndex: 'createTime',
      hideInSearch: true,
      width: 200,
    },
    {
      title: '审批单流水号',
      dataIndex: 'approveId',
      hideInSearch: true,
      width: 200,
    },
    
  ]

  return (
    <div>
     
        
           <ProTable
              columns={initColumns} 
              actionRef={actionRef}
              formRef={formRef}
              form={{
                labelWidth: 120,
                ignoreRules: false,
              }}
              rowKey="id"
              search={{
                defaultCollapsed: false,
                // labelWidth: '120',
                labelWidth: 'auto',
                collapseRender: false,
                optionRender: (searchConfig, formProps, dom) => [...dom.reverse()],
              }}
              
              scroll={{
                x: 1500,
              }}
              request={async (params) => {
                const relParams = {
                  ...params,
                 
                  pageNo: params.current || 1,
                  pageSize: params.pageSize || 20,
                  createTimeStart: params?.dateTimeRange?.[0] ? params?.dateTimeRange?.[0] :undefined,
                  createTimeEnd: params?.dateTimeRange?.[1] ? params?.dateTimeRange?.[1] :undefined,
                }
               
                delete relParams.current
                delete relParams.dateTimeRange
                const { body } = await getApplyList(relParams)
                return {
                  data: body?.data || [],
                  success: true,
                  total: body?.totalCount || 0,
                }

              }}
              manualRequest={false}
              tableAlertRender={false}
              rowSelection={{
                selectedRowKeys,
                onChange: onSelectChange,
              }}
             
            />
       

        
    
    </div>
  )
}

export default withNavigation(ApprovePer)
