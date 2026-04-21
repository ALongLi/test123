import { withNavigation } from '@/components/BasePage'
import BaseInfo from '@/pages/dataproxy/components/base-info'
import { serviceTest } from '@/services/dataproxy'
import ProForm, { ProFormTextArea } from '@ant-design/pro-form'
import { Button, Card, Col, Form, Row, Space, message } from 'antd'
import { useState } from 'react'

const layout = {
  labelCol: {
    span: 2,
  },
  wrapperCol: {
    span: 14,
  },
}

function ServiceTest({ goto, query }) {
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)

  const { ruleNo, ruleVersion } = query

  const onSubmit = async (values) => {
    let requestPayload
    try {
      requestPayload = values?.requestPayload ? JSON.parse(values.requestPayload) : {}
    } catch (error) {
      message.error('请求报文不是有效的 JSON')
      return false
    }

    setLoading(true)
    try {
      const res = await serviceTest({
        configId: ruleNo,
        version: ruleVersion,
        requestPayload,
      })

      const responsePayload = res?.body ?? res
      form.setFieldsValue({
        responsePayload:
          typeof responsePayload === 'string'
            ? responsePayload
            : JSON.stringify(responsePayload ?? {}, null, 2),
      })
    } finally {
      setLoading(false)
    }

    return true
  }

  return (
    <div>
      <BaseInfo ruleNo={ruleNo} ruleVersion={ruleVersion} />

      <Card title="测试信息" variant="borderless">
        <ProForm
          form={form}
          {...layout}
          layout="horizontal"
          labelAlign="right"
          submitter={{
            render: (_, dom) => (
              <Row>
                <Col span={2}></Col>
                <Col span={14}>
                  <Space>
                    <Button type="primary" htmlType="submit" loading={loading}>
                      测试
                    </Button>
                    <Button
                      onClick={() => {
                        goto('/dataproxy/access/test')
                      }}>
                      返回列表页
                    </Button>
                  </Space>
                </Col>
              </Row>
            ),
          }}
          onFinish={onSubmit}>
          <Row>
            <Col span={24}>
              <ProFormTextArea
                name="requestPayload"
                label="请求报文"
                placeholder="请输入 JSON 格式的请求报文"
                fieldProps={{ rows: 10 }}
                rules={[{ required: true, message: '请输入请求报文' }]}
              />
            </Col>
            <Col span={24}>
              <ProFormTextArea
                name="responsePayload"
                label="响应报文"
                placeholder="点击测试后展示响应报文"
                fieldProps={{ rows: 10 }}
                readonly
              />
            </Col>
          </Row>
        </ProForm>
      </Card>
    </div>
  )
}

export default withNavigation(ServiceTest)
