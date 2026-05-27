import { Button, Card, Col, Form, message, Row, Space } from 'antd'
import { useRef, useState } from 'react'

import ProForm, {
  ProFormDependency,
  ProFormRadio,
  ProFormSelect,
  ProFormSwitch,
  ProFormText,
  ProFormTextArea,
} from '@ant-design/pro-form'

import { withNavigation } from '@/components/BasePage'
import { CodeEditor } from '@/components/CodeEditor'
import CommonHistoryList from '@/pages/dataproxy/access-test/CommonHistoryList'
import { getConfigDetail, saveConfig } from '@/services/dataproxy'
import { useAsyncEffect } from 'ahooks'
import { useSelector } from 'react-redux'
import { useLocation } from 'react-router-dom'

const layout = {
  labelCol: {
    span: 2,
  },
  wrapperCol: {
    span: 10,
  },
}

function Detail({ goto, query }) {
  const [form] = Form.useForm()
  let location = useLocation()
  const formRef = useRef()

  const { type, ruleNo, ruleVersion } = query

  const webSite = useSelector(({ common }) => common?.webSite)

  const [details, setDetails] = useState(() => location?.state || {})

  useAsyncEffect(async () => {
    if (ruleNo) {
      let { body } = await getConfigDetail(ruleNo, ruleVersion)
      setDetails({
        ...body,
      })
      formRef.current.setFieldsValue({
        ...body,
      })
    }
  }, [])
  console.log('details', details)

  /**
   * 保存
   * @param {Object} values
   */
  const submit = async (values) => {
    console.log('values---提交', values)

    const params = {
      id: type == 'edit' ? details?.id : undefined,
      ...values,
    }
    console.log('params--入参', params)

    const res = await saveConfig(params)

    if (res.code === '0') {
      message.success('保存成功')
      goto('/dataproxy/access/test')
    }
  }

  return (
    <div>
      <ProForm
        form={form}
        formRef={formRef}
        {...layout}
        readonly={type === 'view'}
        layout="horizontal"
        labelAlign="right"
        submitter={false}
        onFinish={submit}
        // initialValues={{
        //   ...editDetail,
        //   accessGroupNum: details.accessGroupNum?.substring(1),

        // }}
      >
        <Card title="基础信息">
          <Row>
            <Col span={24}>
              <ProFormSelect
                name="proxyType"
                label="服务类型"
                placeholder="请输入"
                options={[
                  {
                    label: 'SOA',
                    value: 'SOA',
                  },
                  {
                    label: 'DUBBO',
                    value: 'DUBBO',
                  },
                  {
                    label: 'RESTFUL',
                    value: 'RESTFUL',
                  },
                ]}
                rules={[{ required: true, message: '请选择' }]}
                disabled={type === 'edit'}
              />
            </Col>
            <Col span={24}>
              <ProFormSelect
                valueEnum={webSite.map}
                name="region"
                label="站点"
                placeholder="请输入"
                rules={[{ required: true, message: '请输入' }]}
                disabled={type === 'edit'}
              />
            </Col>

            <Col span={24}>
              <ProFormText
                name="serviceId"
                label="服务名称"
                placeholder="请输入"
                rules={[{ required: true, message: '请输入' }]}
                disabled={type === 'edit'}
              />
            </Col>
            <Col span={24}>
              <ProFormText name="desc" label="服务描述" placeholder="请输入" />
            </Col>
            <Col span={24}>
              <ProFormSwitch name="isCharged" label="计费标识" />
            </Col>
            <Col span={24}>
              <ProFormTextArea name="remark" label="备注" placeholder="请输入" />
            </Col>
          </Row>
        </Card>

        <Card title="接口配置">
          <Row>
            <ProFormDependency name={['proxyType']}>
              {({ proxyType }) => {
                if (proxyType === 'SOA') {
                  return (
                    <>
                      <Col span={24}>
                        <ProFormText
                          name="soaServiceName"
                          label="soaServiceName"
                          placeholder="请输入"
                          rules={[{ required: true, message: '请输入' }]}
                          disabled={type === 'edit'}
                        />
                      </Col>
                      <Col span={24}>
                        <ProFormText
                          name="nameSpace"
                          label="nameSpace"
                          placeholder="请输入"
                          rules={[{ required: true, message: '请输入' }]}
                          disabled={type === 'edit'}
                        />
                      </Col>
                      <Col span={24}>
                        <ProFormText
                          name="operation"
                          label="operation"
                          placeholder="请输入"
                          rules={[{ required: true, message: '请输入' }]}
                          disabled={type === 'edit'}
                        />
                      </Col>
                    </>
                  )
                } else if (proxyType === 'DUBBO') {
                  return (
                    <>
                      <Col span={24}>
                        <ProFormText
                          name="dubboServiceId"
                          label="dubboServiceId"
                          placeholder="请输入"
                          rules={[{ required: true, message: '请输入' }]}
                        />
                      </Col>
                      <Col span={24}>
                        <ProFormText
                          name="interfaceName"
                          label="interfaceName"
                          placeholder="请输入"
                          rules={[{ required: true, message: '请输入' }]}
                        />
                      </Col>
                      <Col span={24}>
                        <ProFormText
                          name="method"
                          label="method"
                          placeholder="请输入"
                          rules={[{ required: true, message: '请输入' }]}
                        />
                      </Col>
                      <Col span={24}>
                        <ProFormText name="group" label="group" placeholder="请输入" />
                      </Col>
                      <Col span={24}>
                        <ProFormText name="version" label="version" placeholder="请输入" />
                      </Col>
                    </>
                  )
                } else if (proxyType === 'RESTFUL') {
                  return (
                    <>
                      <Col span={24}>
                        <ProFormSelect
                          name="requestType"
                          label="requestType"
                          placeholder="请选择"
                          options={[
                            {
                              label: 'GET',
                              value: 'GET',
                            },
                            {
                              label: 'POST',
                              value: 'POST',
                            },
                          ]}
                          rules={[{ required: true, message: '请选择' }]}
                        />
                      </Col>
                      <Col span={24}>
                        <ProFormText name="url" label="url" placeholder="请输入" />
                      </Col>

                      <Col span={24}>
                        <ProFormRadio.Group
                          name="header"
                          label="header"
                          options={[
                            {
                              label: 'json',
                              value: 'JSON',
                            },
                            {
                              label: 'form-data',
                              value: 'FORM',
                            },
                          ]}
                        />
                      </Col>
                    </>
                  )
                }
                return null
              }}
            </ProFormDependency>

            <Col span={24}>
              <ProForm.Item
                label="服务接入"
                name="requestScript"
                rules={[{ required: true, message: '请输入实现逻辑' }]}
                // {...scriptLayout}
                wrapperCol={{
                  span: 15,
                }}>
                <CodeEditor
                  side={false}
                  // side={{ dataSource: dataSource, width: 404,showTags:[false, false, false, false, false] }}
                  // originalScript={details?.scriptContent}
                  historyType="BACKSTOP_RULE"
                  showAICompletionButton={false}
                  ruleNo={details?.ruleNo}
                  showFooter={false}></CodeEditor>
              </ProForm.Item>
            </Col>

            <Col span={24}>
              <ProForm.Item
                label="服务返回"
                name="responseScript"
                rules={[{ required: true, message: '请输入实现逻辑' }]}
                // {...scriptLayout}
                wrapperCol={{
                  span: 15,
                }}>
                <CodeEditor
                  side={false}
                  // side={{ dataSource: dataSource, width: 404,showTags:[false, false, false, false, false] }}
                  // originalScript={details?.scriptContent}
                  showAICompletionButton={false}
                  historyType="BACKSTOP_RULE"
                  ruleNo={details?.ruleNo}
                  showFooter={false}></CodeEditor>
              </ProForm.Item>
            </Col>

            {type == 'edit' && (
              <Col span={24}>
                <ProFormTextArea
                  label="变更描述:"
                  name="comment"
                  placeholder="请输入变更描述"
                  rules={[{ required: true, message: '请输入变更描述' }]}
                  rows={4}
                  maxLength={256}
                />
              </Col>
            )}
          </Row>
        </Card>

        {type == 'view' && (
          <>
            <CommonHistoryList ruleNo={ruleNo} editAuth={true} />
          </>
        )}
        <div className="details_footer">
          <Space size={'large'}>
            {type !== 'view' && (
              <>
                <Button type="primary" htmlType="submit">
                  保存
                </Button>
              </>
            )}

            <Button
              onClick={() => {
                goto('/dataproxy/access/test')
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
