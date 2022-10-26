import { Button, Card, Col, Form, message, Row, Space } from 'antd'
import React, { useRef } from 'react'

import ProForm, { ProFormText } from '@ant-design/pro-form'

import { withNavigation } from '@/components/BasePage'
import { profile, updateProfile } from '@/services/user'
import { useAsyncEffect } from 'ahooks'

const layout = {
  labelCol: {
    span: 2,
  },
  wrapperCol: {
    span: 10,
  },
}

function Detail({ goto }) {
  const [form] = Form.useForm()
  const formRef = useRef()

  useAsyncEffect(async () => {
    const { body } = await profile()
    form.setFieldsValue({
      ...body,
    })
  }, [])

  /**
   * 保存
   * @param {Object} values
   */
  const submit = async (values) => {
    let { code } = await updateProfile(values)
    if (code === '0') {
      message.success('保存成功')
      goto(-1)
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
        initialValues={{}}>
        <Card title="个人信息">
          <Row>
            <Col span={24}>
              <ProFormText
                name="userId"
                label="用户名"
                placeholder="请输入"
                rules={[{ required: true, message: '请输入' }]}
                disabled={true}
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
              <ProFormText name="email" label="其他邮箱" placeholder="请输入" />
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
                goto(-1)
              }}>
              返回
            </Button>
          </Space>
        </div>
      </ProForm>
    </div>
  )
}

export default withNavigation(Detail)
