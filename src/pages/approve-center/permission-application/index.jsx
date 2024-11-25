/*
 * @Author: binbinyu
 * @Date: 2024-11-07 15:03:16
 * @LastEditors: binbinyu
 * @LastEditTime: 2024-11-25 17:50:22
 * @FilePath: \cloudweb\src\pages\approve-center\permission-application\index.jsx
 * @Description: 审批中心---权限申请页
 * Copyright (c) 2024 by trip finance, All Rights Reserved. 
 */

import ProTable from '@ant-design/pro-table'
import { Button, Card, Checkbox, Col, Form, message, Row, Space } from 'antd'
import React, { useEffect, useRef, useState } from 'react'
import { useParams, useRouteLoaderData, useLocation } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { withNavigation } from '@/components/BasePage'
import { 
  getApproveRoleList,
  getAllDomains,
  getAllRoleGroup
} from '@/services/userGroup'
import { getTenantUserInfo } from '@/services/common'
import { useAsyncEffect } from 'ahooks'
import { isCanOption } from '@/components/AuthWrapper/index'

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
  const { account, userName } = userInfo
  const { tenantId } = useParams()
  const actionRef = useRef()
  const formRef = useRef()
  // 风险域下拉
  const [dataGroupList,setDataGroupList] = useState([])
  // 角色下拉
  const [roleGroupList, setRoleGroupList] = useState([])
  useAsyncEffect(async () => {
    const { body: roleGroup } = await getAllRoleGroup({
      tenantId: rsk_tenant_id ? rsk_tenant_id : tenantId,
    })
    const idMapObjects = roleGroup?.map(({ id, roleName, roleId }) => ({
      value: id,
      label: roleId + ' - ' + roleName,
    }))
    setRoleGroupList(idMapObjects)

    // // 调用获取所有风险域
    const { body: dataGroupBody } = await getAllDomains()
   
  const  domainList = dataGroupBody.flatMap(item => item.domainVos); 
  console.log('domainList', domainList)
  const domainMapList = domainList?.map(({ domainCode, domainName}) => ({
    value: domainCode,
    label: domainCode + ' - ' + domainName,
  }))
  setDataGroupList(domainMapList)
  }, [])

  
  useEffect(() => {
   
  }, [])
  const initColumns = [
    {
      title: '角色名称',
      dataIndex: 'roleName',
      width: 200,
      valueType: 'select',
      fieldProps: {
        options: roleGroupList,
        showSearch: true,
        // fieldNames: { label: 'userGroupName', value: 'userGroupNo' },
      },
      
    },
    {
      hideInTable: true,
      title: '风险域',
      dataIndex: 'riskDomain',
      valueType: 'select',
      fieldProps: {
        options: dataGroupList,
        showSearch: true,
        // fieldNames: { label: 'userGroupName', value: 'userGroupNo' },
      },
    },
  ]


  return (
    <div>
     
        <Card
          title={
            <>
              租户信息
              <span style={{ fontSize: 14, color: '#000', marginLeft: 10 }}>
                {tenantId || rsk_tenant_id}
              </span>
            </>
          }>
          
        </Card>
        <Card>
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
              manualRequest={false}
              scroll={{
                x: 1500,
              }}
              request={async (params) => {
                
              }}
            
              tableAlertRender={false}
              pagination={false}
            />
       

        </Card>
            
       

    
    </div>
  )
}

export default withNavigation(ApprovePer)
