import { withNavigation } from '@/components/BasePage'
import BaseInfo from '@/pages/dataproxy/components/base-info'
import {
  getConfigDetail,
  getProxyTestResponse,
  getRequestSchema,
  setRequestSchema,
} from '@/services/dataproxy'
import ProForm, { ProFormTextArea } from '@ant-design/pro-form'
import { useAsyncEffect } from 'ahooks'
import { Button, Card, Col, Form, Modal, Row, Space, message } from 'antd'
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
  const [importLoading, setImportLoading] = useState(false)
  const [updateLoading, setUpdateLoading] = useState(false)
  const [serviceId, setServiceId] = useState('')

  const { ruleNo, ruleVersion } = query

  // 通过 ruleNo (configId) 获取 serviceId
  useAsyncEffect(async () => {
    if (!ruleNo) return
    const res = await getConfigDetail(ruleNo)
    if (res?.body?.serviceId) {
      setServiceId(res.body.serviceId)
    }
  }, [ruleNo])

  // 导入用例：拉取已保存的请求报文 schema 回填
  const handleImportCase = async () => {
    if (!serviceId) {
      message.warning('未获取到服务编号，请稍候再试')
      return
    }
    setImportLoading(true)
    try {
      const res = await getRequestSchema(serviceId)
      const schema = res?.body ?? res
      if (!schema) {
        message.info('暂无已保存的用例')
        return
      }
      // 尝试格式化展示
      let formatted = schema
      if (typeof schema === 'string') {
        try {
          formatted = JSON.stringify(JSON.parse(schema), null, 2)
        } catch (e) {
          formatted = schema
        }
      } else {
        formatted = JSON.stringify(schema, null, 2)
      }
      form.setFieldsValue({ requestPayload: formatted })
      message.success('用例已导入')
    } finally {
      setImportLoading(false)
    }
  }

  // 更新用例：把当前请求报文保存为 schema
  const handleUpdateCase = async () => {
    if (!serviceId) {
      message.warning('未获取到服务编号，请稍候再试')
      return
    }
    const requestPayload = form.getFieldValue('requestPayload')
    if (!requestPayload || !requestPayload.trim()) {
      message.error('请输入请求报文')
      return
    }
    // 校验 JSON
    try {
      JSON.parse(requestPayload)
    } catch (e) {
      message.error('请求报文不是有效的 JSON')
      return
    }
    Modal.confirm({
      title: '确认更新用例？',
      content: '更新后将覆盖已保存的请求报文用例',
      onOk: async () => {
        setUpdateLoading(true)
        try {
          await setRequestSchema({ serviceId, requestSchema: requestPayload })
          message
          .success('用例已更新')
        } finally {
          setUpdateLoading(false)
        }
      },
    })
  }

  // 测试：调用 getResponse 获取响应
  const onSubmit = async (values) => {
    if (!serviceId) {
      message.warning('未获取到服务编号，请稍候再试')
      return false
    }
    if (!values?.requestPayload) {
      message.error('请输入请求报文')
      return false
    }
    // 校验 JSON
    try {
      JSON.parse(values.requestPayload)
    } catch (error) {
      message.error('请求报文不是有效的 JSON')
      return false
    }
    setLoading(true)
    try {
      const res = await getProxyTestResponse({
        serviceId,
        params: values.requestPayload,
      })
      // getResponse 返回结构：res.body 为 ProxyTestResp { code, message, body, mac }
      // 真正的服务响应内容在 res.body.body
      const proxyResp = res?.body ?? {}
      const responsePayload = proxyResp?.body ?? proxyResp
      let formatted = responsePayload
      if (typeof responsePayload === 'string') {
        try {
          formatted = JSON.stringify(JSON.parse(responsePayload), null, 2)
        } catch (e) {
          formatted = responsePayload
        }
      } else {
        formatted = JSON.stringify(responsePayload ?? {}, null, 2)
      }
      form.setFieldsValue({ responsePayload: formatted })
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
            <Col offset={2} span={14} style={{ marginBottom: 12 }}>
              <Space>
                <Button type="primary" loading={importLoading} onClick={handleImportCase}>
                  导入用例
                </Button>
                <Button type="primary" loading={updateLoading} onClick={handleUpdateCase}>
                  更新用例
                </Button>
              </Space>
            </Col>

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
