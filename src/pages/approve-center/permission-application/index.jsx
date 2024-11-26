/*
 * @Author: binbinyu
 * @Date: 2024-11-07 15:03:16
 * @LastEditors: binbinyu
 * @LastEditTime: 2024-11-26 10:18:33
 * @FilePath: \cloudweb\src\pages\approve-center\permission-application\index.jsx
 * @Description: 审批中心---权限申请页
 * Copyright (c) 2024 by trip finance, All Rights Reserved. 
 */

import ProTable from '@ant-design/pro-table'
import { Button, Card, Checkbox, Col, 
  Form,Descriptions , message, Modal, Row, Space,Tabs } from 'antd'
import { ModalForm, ProFormTextArea } from '@ant-design/pro-form'
import React, { useEffect, useRef, useState } from 'react'
import { useParams, useRouteLoaderData, useLocation } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { withNavigation } from '@/components/BasePage'
import { 
  getApproveRoleList,
  getAllDomains,
  getAllRoleGroup,
  getApproveEnums,
  applyPermission,
  getUserDetail
} from '@/services/userGroup'
import { getTenantUserInfo } from '@/services/common'
import { useAsyncEffect } from 'ahooks'
import { isCanOption } from '@/components/AuthWrapper/index'
import { on } from 'events'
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


    //数据风险域 弹窗
    const [dataModalVisible,setDataModalVisible] = useState(false)
    // 数据风险域  数据
  
    const [riskData,setRiskData] = useState({})
  
    // 审批流详情 弹窗
    const [reviewerVisible,setReviewerVisible] = useState(false)
    // 审批流详情  数据
  
    const [reviewerData,setReviewerData] = useState({})

    // 申请权限弹窗
    const  [applyModalVisible,setApplyModalVisible] = useState(false)

    // 申请权限 数据
    const [applyData,setApplyData] = useState({})
    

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
    {
      title: '角色编号',
      dataIndex: 'roleId',
      hideInSearch: true,
      width: 200,
    },
    {
      title: '是否拥有',
      dataIndex: 'approvalApplyStatus',
      hideInSearch: true,
      width: 200,
      render: (_, record) => {
        return <div>{approveEnumsMap?.[record?.approvalApplyStatus]}</div>
      },
    },
    {
      title: '更新时间',
      dataIndex: 'updateTime',
      hideInSearch: true,
      width: 200,
    },
    {
      title: '数据权限',
      key: 'allowViewRiskDomain',
      width: 150,
      valueType: 'option',
      fixed: 'right',
      align: 'left',
      render: (_, record) => {
        let arr = [
          
        ]
        arr.push(
          <a
            key="view"
            onClick={() => {
              setRiskData(record)
              setDataModalVisible(true)
            }}>
            查看
          </a>
        )
       
        
        return arr
      },
    },
    {
      title: '审批流详情',
      key: 'reviewerIds',
      width: 150,
      valueType: 'option',
      fixed: 'right',
      align: 'left',
      render: (_, record) => {
        let arr = [
          
        ]
        arr.push(
          <a
            key="viewReviewer"
            onClick={() => {
              console.log('record?.roleReviewer--',record?.roleReviewer)
              setReviewerData(record?.roleReviewer)
              setReviewerVisible(true)
             
            }}>
            查看
          </a>
        )
       
        
        return arr
      },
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
        arr.push(
          <a
            key="apply"
            onClick={() => {
              setApplyData(record)
              setApplyModalVisible(true)
            }}>
            申请角色
          </a>
        )
       
        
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

  const handleApply = async (values) => {
    console.log('values', values,applyData)
    const { id } = applyData || {}
    const {applyReason } = values || {}
    const params = {
      userId:account,
      tenantId: rsk_tenant_id ? rsk_tenant_id : tenantId,
      applyReason,
      ids: [id],
    }
    const { code,body,message } = await applyPermission(params)
    if (code == '0') {
      message.success(message)
      setApplyModalVisible(false)
      actionRef.current?.reload()
    }
  }
  const handleBatchApply = () => {
    // Modal.confirm({
    //   title: '确认删除吗？',
    //   icon: <ExclamationCircleOutlined />,
    //   content: '',
    //   okText: '确认',
    //   cancelText: '取消',
    //   onOk: async (close) => {
    //     let res = await del(selectedRowKeys)
    //     if (res.code === '0') {
    //       message.success(res.message || '删除成功')
    //       actionRef.current.reload()
    //     } else if (res.code == 1) {
    //       message.warning(res?.message)
    //       actionRef.current.reload()
    //     } else {
    //       close()
    //     }
    //   },
    //   // centered: true,
    // })
  }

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
                optionRender: (searchConfig, formProps, dom) => {
                  let arr = [...dom.reverse()]
                  // if (isCanOption(roles, ['nse_decision_table:edit','B00000102'])) {
                  //   arr.push(
                  //     ...[
                  //       <Button
                  //         icon={<PlusOutlined />}
                  //         key="submit"
                  //         type="primary"
                  //         // disabled={!isCanOption(roles, ['nse_feature_function:edit'])}
                  //         onClick={() => {
                  //           goto(`/decision-table/details?type=add`)
                  //         }}>
                  //         新建
                  //       </Button>,
                  //     ]
                  //   )
                  // }
                  return arr
                },
              }}
              toolBarRender={() => {
                let arr = []
                
                arr.push(
                  <Button key="del" disabled={selectedRowKeys.length === 0} onClick={handleBatchApply}>
                    批量申请
                  </Button>
                )
                return arr
              }}
              
              scroll={{
                x: 1500,
              }}
              request={async (params) => {
                const relParams = {
                  ...params,
                 
                  pageNo: params.current || 1,
                  pageSize: params.pageSize || 20,
                
                }
                delete relParams.current
                const { body } = await getApproveRoleList(relParams)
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
       

        </Card>
        <Modal
          width={600}
          title="数据权限（风险域）"
          open={dataModalVisible}
          maskClosable={false}
          onOk={() => {
            console.log(1111)
            setDataModalVisible(false)
          }}
          onCancel={()=>{
            setDataModalVisible(false)
          }}
          zIndex={1001}
        >
        <div >
          角色名称：{riskData?.roleName}
        </div>
        <Tabs defaultActiveKey={1} >
            <TabPane tab="查看" key="1">
              {riskData?.allowViewRiskDomain && riskData?.allowViewRiskDomain != {} ? Object.values(riskData?.allowViewRiskDomain)?.map((item, index) => {
                  return (
                    <div key={index}>
                      {item}
                    </div>
                  )
                }) : '暂无数据'}
                
            </TabPane>
            <TabPane tab="编辑" key="2">
              {riskData?.allowEditRiskDomain && riskData?.allowEditRiskDomain != {} ? Object.values(riskData?.allowEditRiskDomain)?.map((item, index) => {
                  return (
                    <div key={index}>
                      {item}
                    </div>
                  )
                }) : '暂无数据'}
                
            </TabPane>
            <TabPane tab="发布" key="3">
                {riskData?.allowPublishRiskDomain && riskData?.allowPublishRiskDomain != {} ? Object.values(riskData?.allowPublishRiskDomain)?.map((item, index) => {
                  return (
                    <div key={index}>
                      {item}
                    </div>
                  )
                }) : '暂无数据'}
                
            </TabPane>
          
          </Tabs>
          
        </Modal>

        <Modal
          width={600}
          title="审批流详情"
          open={reviewerVisible}
          maskClosable={false}
          onOk={() => {
           
            setReviewerVisible(false)
          }}
          onCancel={()=>{
            
            setReviewerVisible(false)
          }}
          zIndex={1001}
        >
        <div >
          角色名称：{reviewerData?.roleName}
        </div>
          <Tabs defaultActiveKey={1} >
            <TabPane tab="审批节点" key="1">
              <Descriptions title="" column={2}>
                {Object.entries(reviewerData).map(([key, value]) => (
                  <>
                    <Descriptions.Item  label="审批人工号"key={key}  span={1}>
                      {key}
                    </Descriptions.Item>
                    <Descriptions.Item  label="审批人姓名"key={key}  span={2}>
                      {value}
                    </Descriptions.Item>
                  </>
                  
                ))}
              </Descriptions>
            </TabPane>
           
          
          </Tabs>
        </Modal>
        
        <ModalForm
          title={'权限申请'}
          formRef={modalRef}
          width="500px"
          visible={applyModalVisible}
          onFinish={handleApply}
          onVisibleChange={handleApplyChange}
          {...modalLayout}
          layout="horizontal"
          labelAlign="left">
          <ProFormTextArea
            width="xl"
            label="申请理由"
            name="applyReason"
            rules={[{ required: true, message: '请输入申请理由' }]}
          />
        </ModalForm>
      

    
    </div>
  )
}

export default withNavigation(ApprovePer)
