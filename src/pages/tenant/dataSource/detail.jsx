import { Button, Card, Checkbox, Col, Form, message, Row, Space } from 'antd'
import React, { useRef, useState } from 'react'
import { useSelector } from 'react-redux'
import ProForm, { ProFormSwitch, ProFormText, ProFormSelect } from '@ant-design/pro-form'

import { withNavigation } from '@/components/BasePage'
import { getCheckInfo, save, update } from '@/services/user'
import { useAsyncEffect } from 'ahooks'
import { useLocation } from 'react-router-dom'
import { groupBy } from 'lodash-es'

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
          selectCCC: 'G001',
        }}>
        <Card title="数据源管理" className="data_source_form_card">
          <ProForm.Group title="Kafaka(CTRIP)">
            <Row>
              <Col span={24}>
                <ProFormText
                  name={['Ctrip', 'kafakaTopic']}
                  label="topic"
                  placeholder="请输入"
                  rules={[{ required: true, message: '请输入' }]}
                />
              </Col>
            </Row>
          </ProForm.Group>
          <ProForm.Group title="Kafaka(TRIP)">
            <Row>
              <Col span={24}>
                <ProFormText
                  name={['Trip', 'kafakaTopic']}
                  label="topic"
                  placeholder="请输入"
                  rules={[{ required: true, message: '请输入' }]}
                />
              </Col>
            </Row>
          </ProForm.Group>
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

const data = {
  trip: {
    kafakaTopic: '',
  },
  ctrip: {
    kafakaTopic: '',
  },
}
