import { Button, Card, Checkbox, Col, Form, message, Modal, Row, Space } from 'antd'
import React, { useEffect, useRef, useState } from 'react'
import {
  ExclamationCircleOutlined,

} from '@ant-design/icons'
import ProForm, { ProFormText, ProFormTextArea } from '@ant-design/pro-form'
import { useParams, useRouteLoaderData, useLocation } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { withNavigation } from '@/components/BasePage'
import { saveUserAdd } from '@/services/userGroup'
import { getTenantUserInfo } from '@/services/common'
import { useAsyncEffect } from 'ahooks'
import { isCanOption } from '@/components/AuthWrapper/index'
import { getTenantGenerate, domainGenerate } from '@/services/tenant/tenAndUser'

const FormItem = Form.Item
const layout = {
  labelCol: {
    span: 3,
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
function Detail({ goto, query, roles, userInfo }) {
  const [form] = Form.useForm()

  const { account, userName } = userInfo
  const tenantDomain = useRouteLoaderData('root-layout') || {}
  const { rsk_tenant_id = '', tenantList} = tenantDomain // 当前token中的租户id
  const { tenantId } = useParams() // 获取路由参数 当前路由
  let location = useLocation()
  const formRef = useRef()
  console.log('rsk_tenant_id',tenantDomain, rsk_tenant_id)
  console.log('tenantId', tenantId)
  const tenantIdList =  tenantList?.map(item => item?.tenantId);

  useAsyncEffect(async () => {
    if(rsk_tenant_id === tenantId){
      setTimeout(() => {
        goto('/approval/permission/application')
      }, 1000)
    }else if(tenantIdList?.includes(tenantId)){
      console.log('tenantIdList', tenantIdList,tenantId)
      const tenToken = await getTenantGenerate({ tenantId: tenantId })
      Modal.confirm({
        title: '确认前往角色申请页？',
        icon: <ExclamationCircleOutlined />,
        content: '您已拥有该租户下用户权限，即将跳转到该租户下角色申请页面',
        okText: '确认',
        cancelText: '前往角色申请页',
        onOk: async (close) => {
          console.log('url222', window.location.href)
          const newOriginUrl = trimUrl(window.location.href)
          console.log('newOriginUrl', newOriginUrl)
          window.location.href = newOriginUrl + '/approval/permission/application'
          close()
        },
        onCancel:async (close) => {
          const tenToken = await getTenantGenerate({ tenantId: tenantId })
          const newOriginUrl = trimUrl(window.location.href)
          window.location.href = newOriginUrl + '/approval/permission/application'
          close()
        },
      })
     
     
   
    }
  }, [rsk_tenant_id,tenantId])
  function trimUrl(url) {
    // 使用 URL 对象解析传入的 URL 字符串
    const parsedUrl = new URL(url)
    // 构造新的 URL 字符串，仅保留协议、主机名和端口
    return `${parsedUrl.protocol}//${parsedUrl.host}`
  }
  // 偶现的bug 一进来就先set一下
  useEffect(() => {
    form.setFieldsValue({
      userId: account,
      userName: userName,
    })
  }, [account])


 
  /**
   * 保存
   * @param {Object} values
   */
  const submit = async (values) => {
    console.log('values--', values)
    const { userName, userId, applyReason } = values || {}
    const params = {
      tenantId: tenantId,
      applyReason: applyReason,
      userId,
      userName,
    
    }
    const  res = await saveUserAdd(params)
    if (res.code === '0') {
      Modal.confirm({
        title: '前往角色申请页',
        icon: <ExclamationCircleOutlined />,
        content: '您已提交该租户下用户申请，请点击确认前往角色申请页',
        okText: '确认',
        cancelText: '前往角色申请页',
        onOk: async (close) => {
          const tenToken = await getTenantGenerate({ tenantId: tenantId })
          const newOriginUrl = trimUrl(window.location.href)
          window.location.href = newOriginUrl + '/approval/permission/application'
          close()
        },
        onCancel:async (close) => {
          const tenToken = await getTenantGenerate({ tenantId: tenantId })
          const newOriginUrl = trimUrl(window.location.href)
          window.location.href = newOriginUrl + '/approval/permission/application'
          close()
        },
      })
     // message.success('您已提交该租户下用户申请，请等待管理员审批，审核通过后，请刷新页面。')
      // setTimeout(() => {
      //   goto('/approval/permission/application')
      // }, 1000)
     
    }else{
      Modal.error({
       
        title: '操作失败',
        content:<div>{res?.message || '请检查租户码'}</div>,
        zIndex: 1100,
      })
    
    }
  }

  return (
    <div>
      <ProForm
        form={form}
        formRef={formRef}
        {...layout}
        layout="horizontal"
        labelAlign="right"
        submitter={false}
        initialValues={{
          userId: account,
          userName: userName,
        }}
        onFinish={submit}>
        <Card
          title={
            <>
              <div>
              用户信息
              <span style={{ fontSize: 14, color: '#000' }}>
                  ( 系统： nse )
                </span>
                <span style={{ fontSize: 14, color: '#000', marginLeft: 10 }}>
                  (租户：{tenantId || rsk_tenant_id})
                </span>
              </div>
              {((rsk_tenant_id === tenantId) || tenantIdList?.includes(tenantId)) && (
                  <div
                  style={{
                    color: '#999',
                    fontSize: 14,
                    marginTop: 10,
                  }}
                >您当前已拥有系统用户权限，如需新增权限，请前往
                <a
                 key="view"
                  onClick={() => {
                    window.open(`/approval/permission/application`)
                  }}>
                  权限申请页
                </a>
                
                </div>
                )
              
              }


              
            </>
          }>
          
          <Row>
            <Col span={24}>
              <ProFormText
                name="userId"
                label="用户名"
                placeholder="请输入"
                disabled
                rules={[{ required: true, message: '请输入' }]}
              />
            </Col>
            <Col span={24}>
              <ProFormText
                name="userName"
                label="姓名"
                disabled
                placeholder="请输入"
                rules={[{ required: true, message: '请输入' }]}
              />
            </Col>
           
          </Row>
        </Card>
        {(rsk_tenant_id != tenantId ) && 
          <Card title="申请原因">
            <Row>
              <Col span={24}>
                <ProFormTextArea
                  name="applyReason"
                  label="申请原因"
                  placeholder="请输入申请原因"
                  rules={[{ required: true, message: '请输入申请原因' }]}
                />
              </Col>
            </Row>
          </Card>
        }
       

        <div className="details_footer">
          <Space size={'large'}>
            <Button type="primary" htmlType="submit">
              {tenantId ? '提交申请' : '保存'}
            </Button>
           
          </Space>
        </div>
      </ProForm>
    </div>
  )
}

export default withNavigation(Detail)
