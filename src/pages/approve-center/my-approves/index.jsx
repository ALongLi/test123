/*
 * @Author: binbinyu
 * @Date: 2024-11-07 15:03:16
 * @LastEditors: binbinyu
 * @LastEditTime: 2024-11-27 17:19:31
 * @FilePath: \cloudweb\src\pages\approve-center\my-approves\index.jsx
 * @Description: 审批中心---我的申请
 * Copyright (c) 2024 by trip finance, All Rights Reserved. 
 */

import ProTable from '@ant-design/pro-table'
import { ModalForm, ProFormTextArea } from '@ant-design/pro-form'
import { Button, Card, Checkbox, Col, 
  Form,Descriptions , message, Modal, Row, Space,Tabs,Tag } from 'antd'
import React, { useEffect, useRef, useState } from 'react'
import { useParams, useRouteLoaderData, useLocation } from 'react-router-dom'
import { withNavigation } from '@/components/BasePage'
import { 
  getAllDomains,
  getAllRoleGroup,
  getApproveEnums,
  getApproveList,
  approveApplication

} from '@/services/userGroup'
import moment from 'moment'
import { useAsyncEffect } from 'ahooks'
import { isCanOption } from '@/components/AuthWrapper/index'



const modalLayout = {
  labelCol: {
    span: 4,
  },
  wrapperCol: {
    span: 18,
  },
}

function ApprovePer({ goto, query, roles, userInfo }) {
  const [form] = Form.useForm()
  const { rsk_tenant_id } = useRouteLoaderData('root-layout')
  const { tenantId } = useParams()
  const actionRef = useRef()
  const formRef = useRef()
  const  modalRef = useRef()
  console.log('userInfo', userInfo)
  // 角色下拉
  const [roleGroupList, setRoleGroupList] = useState([])

  // 选中申请的角色
  const [selectedRowKeys, setSelectedRowKeys] = useState([])


  const [applyStatusList, setApplyStatusList] = useState([
  ])
  const [applyStatusMap, setApplyStatusMap] = useState({
   
})
    // 审批弹窗
    const  [applyModalVisible,setApplyModalVisible] = useState(false)

    // 审批权限 数据
    const [applyData,setApplyData] = useState({})

    //审批详情 弹窗
      
  const [approveDetailVisible,setApproveDetailVisible] = useState(false)
  const [approveDetailData,setApproveDetailData] = useState({})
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

      // 获取所有枚举
      const { body: allEnum } = await getApproveEnums()
      const applyStatusList = allEnum?.ApplyStatus.map(({ code, desc }) => ({
        value: code,
        label: desc,
      }))
      
      setApplyStatusList(applyStatusList)
      const mapObj = applyStatusList.reduce((obj, item) => {
        obj[item.value] = item.label;
        return obj;
    }, {});
      setApplyStatusMap(mapObj)
  }, [])

  // 选中多个角色
  const onSelectChange = (selectedRowKeys) => {
    setSelectedRowKeys(selectedRowKeys)
  }
  
  useEffect(() => {
   
  }, [])
  const initColumns = [
    {
      title: '审批角色',
      dataIndex: 'roleId',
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
      title: '申请人姓名',
      dataIndex: 'applyUserId',
      hideInTable: true,
    },
    {
      title: '审批状态',
      dataIndex: 'status',
      width: 200,
      hideInTable: true,
      valueType: 'select',
      fieldProps: {
        options: applyStatusList,
        
        // fieldNames: { label: 'userGroupName', value: 'userGroupNo' },
      },
      
    },
    {
      title: '审批单编号',
      dataIndex: 'approveId',
      hideInTable: true,
    },

    {
      title: '申请内容',
      dataIndex: 'roleDaoId',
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
      title: '申请人',
      dataIndex: 'applicantUserName',
      hideInSearch: true,
      width: 200,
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
            <span>
              {text == 'WAIT_APPROVE' ? (
                 <Tag style={{ marginLeft: '8px' }} color="blue">
                 {applyStatusMap[text]}
               </Tag>
              ) : text == 'APPROVED' ? ( <Tag style={{ marginLeft: '8px' }} color="green">
               {applyStatusMap[text]}
            </Tag>) : ( <Tag style={{ marginLeft: '8px' }} color="red"> {applyStatusMap[text]}</Tag>)}
            </span>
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
        return (
          <>
             {Array.isArray(idMapObjects) ? (
              <div>
                {idMapObjects.map((item) => (
                  <div key={item.key}>
                    {item.value}
                    {/* <Tag style={{ marginLeft: '8px' }}>{item.key}</Tag> */}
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
    {
      title: '操作',
      key: 'option',
      width: 150,
      valueType: 'option',
      fixed: 'right',
      align: 'left',
      render: (_, record) => {
        let arr = [
          
        ]
        if(record?.status === 'WAIT_APPROVE'){
          arr.push(
            <a
              key="apply"
              onClick={() => {
                setApplyData(record)
                setApplyModalVisible(true)
              }}>
              审批
            </a>
          )
        }else {
          arr.push(<a
              key="detail"
              onClick={() => {
                setApproveDetailData(record)
                setApproveDetailVisible(true)
              }}>
              详情
            </a>)
        }
       
       
        
        return arr
      },
    }    
  ]
  const handleApplyChange = (visible) => {
    if (visible) {
      modalRef?.current?.resetFields()
    }
    setApplyModalVisible(visible)
  }
  const handleApply = async () => {
    // 使用 formRef 获取表单实例，并调用 validateFields 方法进行验证
    const values = await modalRef.current?.validateFields();
    console.log('values', values,applyData)
    const { approveId } = applyData || {}
    const {comment } = values || {}
    const params = {
      approveId,
      action:1,
      comment:comment ? comment : undefined,
      
    }
    let res = await approveApplication(params)
    
    if(res?.code == '0'){
      message.success('角色权限申请已审批通过' || res?.message)
      setApplyModalVisible(false)
      await getApproveList({
        pageNo: 1,
        pageSize: 20,
      })
      actionRef.current.reload()
      formRef.current.resetFields()
    }else{
      message.error(res?.message)
      actionRef.current.reload()
      formRef.current.reload()
    }
  }
  const handleConfuse = async () => {
     // 使用 formRef 获取表单实例，并调用 validateFields 方法进行验证
     const values = await modalRef.current?.validateFields();
    console.log('values', values,applyData)
    const { approveId } = applyData || {}
    const {comment } = values || {}
    const params = {
      approveId,
      action:-1,
      comment:comment ? comment : undefined,
      
    }
    let res  = await approveApplication(params)
    setApplyModalVisible(false)
    if(res?.code == '0'){
      message.success('角色权限申请已审批拒绝' || res?.message)
      setApplyModalVisible(false)
      await getApproveList({
        pageNo: 1,
        pageSize: 20,
      })
      actionRef.current.reload()
      formRef.current.reload()
    }else{
      message.error(res?.message)
      actionRef.current.reload()
      formRef.current.reload()
    }
  }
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
                const { body } = await getApproveList(relParams)
                return {
                  data: body?.data || [],
                  success: true,
                  total: body?.totalCount || 0,
                }

              }}
              manualRequest={false}
              tableAlertRender={false}
             
             
            />
       
       <ModalForm
          title={'权限审批'}
          formRef={modalRef}
          width="500px"
          okText="提交"
          visible={applyModalVisible}
          onFinish={handleApply}
          onVisibleChange={handleApplyChange}
          {...modalLayout}
          layout="horizontal"
          labelAlign="left"
          submitter={{
            render: (_, dom) => [
               // 自定义取消/重置按钮（如果需要）
               <Button key="cancel" onClick={handleConfuse}>
               拒绝
             </Button>,
              // 自定义提交按钮
              <Button type="primary" key="submit"onClick={handleApply}>
                通过
              </Button>,
             
            ],
          }}
          >
          <ProFormTextArea
            width="xl"
            label="审批备注"
            name="comment"
           
          />
        </ModalForm>
         <Modal
          title={'权限审批详情'}
          open={approveDetailVisible}
          maskClosable={false}
          onOk={() => {
           
            setApproveDetailVisible(false)
          }}
          onCancel={()=>{
            
            setApproveDetailVisible(false)
          }}
          

          >
            <div>
              <span>审批备注:</span>
              <span>{approveDetailData?.comment}</span>
            </div>

         </Modal>
      
        
    
    </div>
  )
}

export default withNavigation(ApprovePer)
