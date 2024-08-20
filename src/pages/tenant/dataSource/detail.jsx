import ProForm, { ProFormText, ProFormSelect } from '@ant-design/pro-form'
import { Button, Card, Col, Form, message, Row, Space } from 'antd'
import { useRef, useState } from 'react'

import { withNavigation } from '@/components/BasePage'
import { detailDataSource, saveDataSource } from '@/services/tenant/dataSource'
import { useAsyncEffect } from 'ahooks'
import { getTenantTopicTypeList } from '@/services/common'

const layout = {
  labelCol: {
    span: 6,
  },
  wrapperCol: {
    span: 18,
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

  const { code: tenantCode } = query

  const [topicType, setTopicType] = useState([])
  const [sites, setSites] = useState([])
  useAsyncEffect(async () => {
    const { body } = await detailDataSource(tenantCode)
    const { tenantSiteMap, sites } = body
    setSites(sites)
    form.setFieldsValue(body)
  }, [])

  useAsyncEffect(async () => {
    const { body } = await getTenantTopicTypeList()
    setTopicType(body)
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
        // {...layout}
        layout="horizontal"
        labelAlign="right"
        submitter={false}
        onFinish={submit}
        initialValues={{}}>
        <Card title="数据源管理" className="data_source_form_card">
          <Card title="ALLEvent配置" bordered={false}>
            {sites.includes('Ctrip') && (
              <ProForm.Group title="ALLEvent(CTRIP)">
                <Row>
                  <Col span={8} offset={1}>
                    <ProFormText
                      name={['tenantSiteMap', 'Ctrip', 'allEventConfig', 'bypassTopic', 'topic']}
                      label="旁路topic"
                      placeholder="请输入"
                      rules={[{ required: true, message: '请输入' }]}
                    />
                  </Col>
                  <Col span={8}>
                    <ProFormSelect
                      name={['tenantSiteMap', 'Ctrip', 'allEventConfig', 'bypassTopic', 'type']}
                      label="类型"
                      placeholder="请输入"
                      fieldProps={{
                        options: topicType,
                        fieldNames: {
                          label: 'desc',
                          value: 'name',
                        },
                      }}
                      rules={[{ required: true, message: '请输入' }]}
                    />
                  </Col>
                  {/* <Col span={7}></Col> */}
                  <Col span={8} offset={1}>
                    <ProFormText
                      name={['tenantSiteMap', 'Ctrip', 'allEventConfig', 'mainTopic', 'topic']}
                      label="正式主topic"
                      placeholder="请输入"
                      rules={[{ required: true, message: '请输入' }]}
                    />
                  </Col>
                  <Col span={8}>
                    <ProFormSelect
                      name={['tenantSiteMap', 'Ctrip', 'allEventConfig', 'mainTopic', 'type']}
                      label="类型"
                      placeholder="请输入"
                      fieldProps={{
                        options: topicType,
                        fieldNames: {
                          label: 'desc',
                          value: 'name',
                        },
                      }}
                      rules={[{ required: true, message: '请输入' }]}
                    />
                  </Col>
                  <Col span={8} offset={1}>
                    <ProFormText
                      name={['tenantSiteMap', 'Ctrip', 'allEventConfig', 'backUpTopic', 'topic']}
                      label="正式备份topic"
                      placeholder="请输入"
                      rules={[{ required: true, message: '请输入' }]}
                    />
                  </Col>
                  <Col span={8}>
                    <ProFormSelect
                      name={['tenantSiteMap', 'Ctrip', 'allEventConfig', 'backUpTopic', 'type']}
                      label="类型"
                      placeholder="请输入"
                      fieldProps={{
                        options: topicType,
                        fieldNames: {
                          label: 'desc',
                          value: 'name',
                        },
                      }}
                      rules={[{ required: true, message: '请输入' }]}
                    />
                  </Col>
                </Row>
              </ProForm.Group>
            )}

            {sites.includes('Trip') && (
              <ProForm.Group title="ALLEvent(TRIP)">
                <Row>
                  {/* <Col span={1}></Col> */}
                  <Col span={8} offset={1}>
                    <ProFormText
                      name={['tenantSiteMap', 'Trip', 'allEventConfig', 'bypassTopic', 'topic']}
                      label="旁路topic"
                      placeholder="请输入"
                      rules={[{ required: true, message: '请输入' }]}
                    />
                  </Col>
                  <Col span={8}>
                    <ProFormSelect
                      name={['tenantSiteMap', 'Trip', 'allEventConfig', 'bypassTopic', 'type']}
                      label="类型"
                      placeholder="请输入"
                      fieldProps={{
                        options: topicType,
                        fieldNames: {
                          label: 'desc',
                          value: 'name',
                        },
                      }}
                      rules={[{ required: true, message: '请输入' }]}
                    />
                  </Col>
                  {/* <Col span={7}></Col> */}
                  <Col span={8} offset={1}>
                    <ProFormText
                      name={['tenantSiteMap', 'Trip', 'allEventConfig', 'mainTopic', 'topic']}
                      label="正式主topic"
                      placeholder="请输入"
                      rules={[{ required: true, message: '请输入' }]}
                    />
                  </Col>
                  <Col span={8}>
                    <ProFormSelect
                      name={['tenantSiteMap', 'Trip', 'allEventConfig', 'mainTopic', 'type']}
                      label="类型"
                      placeholder="请输入"
                      fieldProps={{
                        options: topicType,
                        fieldNames: {
                          label: 'desc',
                          value: 'name',
                        },
                      }}
                      rules={[{ required: true, message: '请输入' }]}
                    />
                  </Col>
                  <Col span={8} offset={1}>
                    <ProFormText
                      name={['tenantSiteMap', 'Trip', 'allEventConfig', 'backUpTopic', 'topic']}
                      label="正式备份topic"
                      placeholder="请输入"
                      rules={[{ required: true, message: '请输入' }]}
                    />
                  </Col>
                  <Col span={8}>
                    <ProFormSelect
                      name={['tenantSiteMap', 'Trip', 'allEventConfig', 'backUpTopic', 'type']}
                      label="类型"
                      placeholder="请输入"
                      fieldProps={{
                        options: topicType,
                        fieldNames: {
                          label: 'desc',
                          value: 'name',
                        },
                      }}
                      rules={[{ required: true, message: '请输入' }]}
                    />
                  </Col>
                </Row>
              </ProForm.Group>
            )}
          </Card>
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
  eventKafkaTopicMap: {
    Ctrip: {
      allEventConfig: {
        backUpTopic: {
          topic: 'test',
          type: 'KAFKA',
        },
        bypassTopic: {
          topic: 'test',
          type: 'KAFKA',
        },
        mainTopic: {
          topic: 'test',
          type: 'KAFKA',
        },
      },
    },
    Trip: {
      allEventConfig: {
        backUpTopic: {
          topic: 'test',
          type: 'KAFKA',
        },
        bypassTopic: {
          topic: 'test',
          type: 'KAFKA',
        },
        mainTopic: {
          topic: 'test',
          type: 'KAFKA',
        },
      },
    },
  },
  tenantCode: 'f69438',
}
