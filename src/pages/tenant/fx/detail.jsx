import ProForm, { ProFormText } from '@ant-design/pro-form'
import { Button, Card, Col, Form, message, Row, Space } from 'antd'
import { useRef } from 'react'

import { withNavigation } from '@/components/BasePage'
import { detailDataSource, saveDataSource } from '@/services/tenant/dataSource'
import { useAsyncEffect } from 'ahooks'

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
  const formRef = useRef()

  const { code: tenantCode, moduleCode, fxModuleName } = query

  useAsyncEffect(async () => {
    const { body } = await detailDataSource(tenantCode)
    form.setFieldsValue(body)
  }, [])

  /**
   * 保存
   * @param {Object} values
   */
  const submit = async (values) => {
    const params = {
      ...values,
      tenantCode,
    }
    const { code, message: msg } = await saveDataSource(params)
    if (code === '0') {
      message.success(msg)
      goto('/tenant/data/source')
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
        <Card title={fxModuleName} className="data_source_form_card">
          <ProForm.Group title="Kafaka(CTRIP)">
            <Row>
              <Col span={24}>
                <ProFormText
                  name={['eventKafkaTopicMap', 'Ctrip', 'topic']}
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
                  name={['eventKafkaTopicMap', 'Trip', 'topic']}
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
                goto('/tenant/data/source')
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
