import { Button, Card, Checkbox, Col, Form, message, Row, Space } from 'antd'
import React, { useRef, useState } from 'react'
import { useSelector } from 'react-redux'
import ProForm, { ProFormSwitch, ProFormText, ProFormSelect } from '@ant-design/pro-form'

import { withNavigation } from '@/components/BasePage'
import { getCheckInfo, save, update } from '@/services/user'
import { useAsyncEffect } from 'ahooks'
import { useLocation } from 'react-router-dom'

const FormItem = Form.Item
const layout = {
  labelCol: {
    span: 2,
  },
  wrapperCol: {
    span: 10,
  },
}
const customLayout = {
  labelCol: {
    span: 2,
  },
  wrapperCol: {
    span: 20,
  },
}
function Detail({ goto, query }) {
  const [form] = Form.useForm()
  let location = useLocation()
  const userInfo = useSelector(({ common }) => common?.userInfo)
  const formRef = useRef()

  const { type } = query
  const [details] = useState(() => location?.state || {})
  const [checkboxMap, setCheckboxMap] = useState({ riskDomain: {}, userGroup: {} })
  const [userType,setUserType]=useState('')

  useAsyncEffect(async () => {
    const { userId } = query
    const { body } = await getCheckInfo(userId)
    // form.setFieldsValue(body)
    setCheckboxMap(body)
    form.setFieldsValue({
      userGroupCheck: body.userGroup.defaultValue,
      riskDomainCheck: body.riskDomain.defaultValue,
    })
  }, [])

  const userTypeChange = (value) => {
    setUserType(value)
    if (value == 'systemAdmin') {
      //选了系统管理员，默认给勾选的权限组
      form.setFieldsValue({
        userGroupCheck:['G001'],
      })
    } else {
      form.setFieldsValue({
        userGroupCheck:[],
      })
    }
    
  }

  /**
   * 保存
   * @param {Object} values
   */
  const submit = async (values) => {
    const params = {
      ...values,
      riskDomainCheckBoxGroup: {
        checkedValues: values.riskDomainCheck,
      },
      userGroupCheckBoxGroup: {
        checkedValues: values.userGroupCheck,
      },
    }
    delete params.riskDomainCheck
    delete params.userGroupCheck
    let res
    if (type == 'edit') {
      res = await update(params)
    } else {
      res = await save(params)
    }
    if (res.code === '0') {
      message.success('保存成功')
      goto('/user')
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
        onFinish={submit}
        initialValues={{
          ...details,
          comment: '',
          selectCCC:'G001'
        }}>
        <Card title="基础信息">
          <Row>
            <Col span={24}>
              <ProFormText
                name="userId"
                label="用户名"
                placeholder="请输入"
                rules={[{ required: true, message: '请输入' }]}
                disabled={type === 'edit'}
              />
            </Col>

            <Col span={24}>
              <ProFormText
                name="userName"
                label="姓名"
                placeholder="请输入"
                rules={[{ required: true, message: '请输入' }]}
              />
            </Col>

            <Col span={24}>
              <ProFormText name="mobile" label="其他手机" placeholder="请输入" />
            </Col>

            <Col span={24}>
              <ProFormText
                name="email"
                label="其他邮箱"
                placeholder="请输入"
                rules={[{ required: true, message: '请输入' }]}
              />
            </Col>
            <Col span={24}>
              {/* <ProFormSwitch name="administrator" layout="vertical" label="管理员" /> */}

              <ProFormSelect
                name="userType"
                label="用户类型"
                className="select"
                showSearch
                rules={[{ required: true, message: '请输入' }]}
                onChange={userTypeChange}
                valueEnum={
                  userInfo.administrator
                    ? {
                        systemAdmin: '系统管理员',
                        ordinaryUser: '普通用户',
                      }
                    : {
                        ordinaryUser: '普通用户',
                      }
                }
              />
            </Col>

            <Col span={24}>
              <FormItem label="风险域" name="riskDomainCheck" {...customLayout}>
                <Checkbox.Group>
                  <Row>
                    {checkboxMap?.riskDomain?.options?.map((item) => (
                      <Col span={6} className="mb-1" key={item.value}>
                        <Checkbox value={item.value}>{item.label}</Checkbox>
                      </Col>
                    ))}
                  </Row>
                </Checkbox.Group>
              </FormItem>
            </Col>

            <Col span={24}>
              <FormItem label="所属权限组" name="userGroupCheck" {...customLayout}>
                <Checkbox.Group >
                  <Row>
                    {checkboxMap?.userGroup?.options?.map((item) => (
                      <Col span={6} className="mb-1" key={item.value}>
                        {/* 普通用户不能分配系统管理员权限组 */}
                        <Checkbox value={item.value} disabled={userType=='ordinaryUser' && item.value=='G001'?true:false}>{item.label}</Checkbox>
                      </Col>
                    ))}
                  </Row>
                </Checkbox.Group>
              </FormItem>
            </Col>
          </Row>
        </Card>
        <div className="details_footer">
          <Space size={'large'}>
            <Button type="primary" htmlType="submit">
              保存
            </Button>
            <Button
              onClick={() => {
                goto('/user')
              }}>
              返回列表页
            </Button>
          </Space>
        </div>
      </ProForm>
    </div>
  )
}

export default withNavigation(Detail)
