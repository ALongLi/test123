/*
 * @Author: binbinyu
 * @Date: 2024-11-07 15:03:16
 * @LastEditors: binbinyu
 * @LastEditTime: 2025-05-26 13:23:53
 * @FilePath: \cloudweb\src\pages\approve-center\permission-application\index.jsx
 * @Description: 审批中心---权限申请页
 * Copyright (c) 2024 by trip finance, All Rights Reserved. 
 */

import ProTable from '@ant-design/pro-table'
import { Button, Card, Checkbox, Col, 
  Form,Descriptions , message, Modal,Tag, Row, Space,Tabs } from 'antd'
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
      dataIndex: 'id',
      width: 200,
      valueType: 'select',
      hideInTable: true,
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
      title: '角色范围',
      dataIndex: 'approvalApplyStatus',
      hideInTable: true,
      width: 200,
      valueType: 'select',
      fieldProps: {
        options: approveEnums,
        showSearch: true,
        // fieldNames: { label: 'userGroupName', value: 'userGroupNo' },
      },
    },
    {
      title: '角色名称',
      dataIndex: 'roleName',
      hideInSearch: true,
      width: 200,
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
        return (
          <>
            <span>
              {record?.approvalApplyStatus == 'OWN' ? (
                 <Tag style={{ marginLeft: '8px' }} color="green">
                 {approveEnumsMap?.[record?.approvalApplyStatus]}
               </Tag>
              ) : record?.approvalApplyStatus == 'WAIT_APPROVE' ?(
                <Tag style={{ marginLeft: '8px' }} color="blue">
                 {approveEnumsMap?.[record?.approvalApplyStatus]}
               </Tag>
              ) :
               ( <Tag style={{ marginLeft: '8px' }} color="red">
              {approveEnumsMap?.[record?.approvalApplyStatus]}
            </Tag>)}
            </span>
          </>
        )
      },
    },
    // {
    //   title: '更新时间',
    //   dataIndex: 'updateTime',
    //   hideInSearch: true,
    //   width: 200,
    // },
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
              setRiskData(record)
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
        if(record?.approvalApplyStatus === 'NOT_OWN'){
          arr.push(
            <Button
              key="apply"
              type='primary'
              onClick={() => {
                setApplyData(record)
                setApplyModalVisible(true)
              }}>
              申请角色
            </Button>
          )
        }else{
          arr.push(
            <Button
              key="detail"
              style={{ color: '#fff' ,background: '#ccc',cursor: 'not-allowed' }}
             >
              申请角色
            </Button>
            )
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

  const handleApply = async (values) => {
    console.log('values', values,applyData)
    const { id,ids } = applyData || {}
    const {applyReason } = values || {}
    const params = {
      userId:account,
      tenantId: rsk_tenant_id ? rsk_tenant_id : tenantId,
      applyReason,
      ids: ids? ids : [id],
    }
    let res = await applyPermission(params)
    console.log(res,'res')
    if (res?.code == '0') {
      message.success('申请已提交，请等待审批！')
      setApplyModalVisible(false)
      actionRef.current?.reload()
    }else{
      message.error(res?.message || '角色已申请，请等待审批')
    }
  }
  const handleBatchApply = () => {
    console.log("selectedRowKeys---",selectedRowKeys)
    setApplyData({
      ids: selectedRowKeys,
    })
    setApplyModalVisible(true)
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
                  
                  return arr
                },
              }}
              toolBarRender={() => {
                let arr = []
                
                arr.push(
                  <Button key="batchApply" 
                   style={selectedRowKeys.length === 0 ? 
                    { color: '#666' ,background: '#fff',cursor: 'not-allowed',width: '120px' }
                  :{ color: '#fff' ,background: '#1890ff',width: '120px'}}
                  disabled={selectedRowKeys.length === 0} onClick={handleBatchApply}>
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
                getCheckboxProps: (record) => ({
                  disabled: record.approvalApplyStatus != 'NOT_OWN',
                }),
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
           
            setDataModalVisible(false)
          }}
          onCancel={()=>{
            setDataModalVisible(false)
          }}
          zIndex={1001}
        >
        <div style={{marginBottom: '10px'}}>
          角色名称：<span style={{marginLeft: '5px'}}>{riskData?.roleName}</span>
        </div>
        <Tabs defaultActiveKey={1} >
            <TabPane tab="查看" key="1">
              {riskData?.dataAccess?.allowViewRiskDomain && riskData?.dataAccess?.allowViewRiskDomain != {} ? Object.values(riskData?.dataAccess?.allowViewRiskDomain)?.map((item, index) => {
                  return (
                    
                    <Tag key={index} style={{ marginLeft: '2px' ,marginBottom:'10px'}} color="blue">
                      {item}
                    </Tag>
                  )
                }) : '暂无数据'}
                
            </TabPane>
            <TabPane tab="编辑" key="2">
              {riskData?.dataAccess?.allowEditRiskDomain && riskData?.dataAccess?.allowEditRiskDomain != {} ? Object.values(riskData?.dataAccess?.allowEditRiskDomain)?.map((item, index) => {
                  return (
                    
                    <Tag key={index} style={{ marginLeft: '2px' ,marginBottom:'10px'}} color="blue">
                      {item}
                    </Tag>
                  )
                }) : '暂无数据'}
                
            </TabPane>
            <TabPane tab="发布" key="3">
                {riskData?.dataAccess?.allowPublishRiskDomain && riskData?.dataAccess?.allowPublishRiskDomain != {} ? Object.values(riskData?.dataAccess?.allowPublishRiskDomain)?.map((item, index) => {
                  return (
                   
                    <Tag key={index} style={{ marginLeft: '2px' ,marginBottom:'10px'}} color="blue">
                      {item}
                    </Tag>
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
          角色名称：{riskData?.roleName}
        </div>
          <Tabs defaultActiveKey={1} >
            <TabPane tab="审批节点" key="1">
              <Descriptions title="" column={2}>
                 
                  <Descriptions.Item>审批人姓名</Descriptions.Item>
                  <Descriptions.Item>审批人账号</Descriptions.Item>
                  {Object.entries(reviewerData).map(([key, value]) => (
                  <>
                   <Descriptions.Item  >
                      {value?.match(/([^(]+)\(([^)]+)\)/)?.[2]}
                    </Descriptions.Item>
                    <Descriptions.Item  >
                      <span style={{marginRight: '10px'}}>
                         {value?.match(/([^(]+)\(([^)]+)\)/)?.[1]}
                      </span>
                  
                      <a
                        key="edit"
                        href={`https://c.ctrip.cn/s/e/${key}`}
                        target="_blank"
                        style={{ cursor: 'pointer',lineHeight: '-10px' }}
                        title={`联系审批人${key}`}
                        rel="noreferrer">
                          <svg
                              width="24px"
                              height="24px"
                              id="图层_1"
                              x="0px"
                              y="0px"
                              viewBox="0 0 30 30"
                              xmlSpace="preserve"
                              className="jss48">
                              <g>
                                <path
                                  d="M0.5,20.825l29,3v-17L2.843,3.149C1.604,2.978,0.5,3.94,0.5,5.191V20.825z"
                                  // style="fill: rgb(213, 224, 238);"
                                  style={{ fill: 'rgb(213, 224, 238)' }}></path>
                                <path
                                  d="M0.5,9.761v14.874c0,0.637,0.551,1.133,1.184,1.068l20.892-2.161 c0.225-0.023,0.451,0.025,0.647,0.138l5.389,3.111c0.395,0.228,0.888-0.057,0.888-0.513v-3.453v-6V6.057 c0-0.651-0.575-1.152-1.22-1.063L1.427,8.697C0.896,8.771,0.5,9.225,0.5,9.761z"
                                  // style="fill: rgb(40, 123, 247);"
                                  style={{ fill: 'rgb(40, 123, 247)' }}></path>
                                <g>
                                  <path
                                    d="M5.224,13.384v4.591H4.021v-4.591H2.649v-1.02h3.947v1.02H5.224z"
                                    style={{ fill: 'rgb(255, 255, 255)' }}></path>
                                  <path
                                    d="M7.7,15.181c0.11-0.365,0.268-0.639,0.473-0.819c0.206-0.182,0.46-0.272,0.765-0.272 c0.069,0,0.183,0.013,0.341,0.038c0.031,0.006,0.054,0.01,0.069,0.012l-0.165,1.173c-0.082-0.033-0.164-0.059-0.247-0.075 s-0.17-0.024-0.263-0.024c-0.332,0-0.571,0.085-0.716,0.255c-0.146,0.17-0.218,0.454-0.218,0.853v1.655H6.646v-3.759h1.077 L7.7,15.181z"
                                    style={{ fill: 'rgb(255, 255, 255)' }}></path>
                                  <path
                                    d="M9.788,12.671c0-0.174,0.062-0.323,0.188-0.448c0.125-0.125,0.274-0.188,0.448-0.188 c0.176,0,0.328,0.062,0.454,0.186s0.189,0.274,0.189,0.45c0,0.177-0.063,0.327-0.189,0.452s-0.278,0.188-0.454,0.188 c-0.174,0-0.323-0.064-0.448-0.192C9.851,12.992,9.788,12.843,9.788,12.671z M9.884,17.975v-3.759h1.088v3.759H9.884z"
                                    style={{ fill: 'rgb(255, 255, 255)' }}></path>
                                  <path
                                    d="M12.08,19.684v-5.468h1.046v0.62c0.143-0.25,0.319-0.438,0.527-0.562 c0.208-0.123,0.451-0.186,0.727-0.186c0.534,0,0.952,0.177,1.253,0.531c0.302,0.354,0.452,0.847,0.452,1.48 c0,0.61-0.151,1.101-0.456,1.47c-0.304,0.369-0.704,0.554-1.199,0.554c-0.299,0-0.553-0.056-0.761-0.167 c-0.208-0.11-0.387-0.285-0.535-0.522c0.013,0.095,0.022,0.197,0.029,0.309c0.006,0.11,0.01,0.237,0.01,0.381v1.56H12.08z  M13.076,16.089c0,0.34,0.084,0.604,0.251,0.794c0.167,0.188,0.4,0.283,0.7,0.283c0.299,0,0.532-0.095,0.699-0.283 c0.167-0.189,0.251-0.454,0.251-0.794c0-0.339-0.085-0.607-0.255-0.803s-0.404-0.293-0.703-0.293 c-0.289,0-0.518,0.099-0.688,0.295C13.161,15.485,13.076,15.752,13.076,16.089z"
                                    style={{ fill: 'rgb(255, 255, 255)' }}></path>
                                  <path
                                    d="M17.012,17.975v-5.61h1.379c0.736,0,1.279,0.141,1.631,0.422s0.527,0.715,0.527,1.303 c0,0.544-0.178,0.971-0.531,1.28c-0.354,0.309-0.844,0.463-1.47,0.463h-0.329v2.143H17.012z M18.219,14.898h0.172 c0.327,0,0.565-0.067,0.713-0.203c0.148-0.136,0.223-0.353,0.223-0.651c0-0.276-0.074-0.478-0.223-0.604 c-0.147-0.127-0.386-0.189-0.713-0.189h-0.172V14.898z"
                                    style={{ fill: 'rgb(255, 255, 255)' }}></path>
                                  <path
                                    d="M24.768,17.975H23.71l0.016-0.54c-0.148,0.237-0.327,0.412-0.535,0.522 c-0.208,0.111-0.462,0.167-0.761,0.167c-0.498,0-0.899-0.186-1.205-0.556c-0.305-0.37-0.458-0.859-0.458-1.468 c0-0.634,0.15-1.127,0.45-1.48c0.301-0.354,0.718-0.531,1.252-0.531c0.278,0,0.522,0.062,0.733,0.188 c0.211,0.126,0.388,0.312,0.53,0.56v-0.62h1.035V17.975z M23.772,16.089c0-0.337-0.085-0.604-0.255-0.801 c-0.17-0.196-0.399-0.295-0.688-0.295c-0.296,0-0.529,0.098-0.699,0.293s-0.255,0.464-0.255,0.803c0,0.34,0.084,0.604,0.251,0.794 c0.168,0.188,0.399,0.283,0.696,0.283c0.301,0,0.535-0.095,0.701-0.283C23.689,16.693,23.772,16.429,23.772,16.089z"
                                    style={{ fill: 'rgb(255, 255, 255)' }}></path>
                                  <path
                                    d="M25.837,17.975v-5.939h1.088v5.939H25.837z"
                                    style={{ fill: 'rgb(255, 255, 255)' }}></path>
                                </g>
                              </g>
                            </svg>
                      </a>
                      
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
