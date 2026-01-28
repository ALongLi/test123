import { Button, Card, Col, Form, message, Row, Space } from 'antd'
import { useRef, useState } from 'react'

import ProForm, { ProFormDependency, ProFormRadio, ProFormSelect, ProFormSwitch, ProFormText, ProFormTextArea } from '@ant-design/pro-form'

import { withNavigation } from '@/components/BasePage'
import { CodeEditor } from '@/components/CodeEditor'
import { saveAccessGroup } from '@/services/userGroup'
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
const customLayout = {
  labelCol: {
    span: 3,
  },
  wrapperCol: {
    span: 20,
  },
}


function Detail({ goto, query }) {
  const [form] = Form.useForm()
  let location = useLocation()
  const formRef = useRef()

  const { type } = query

  const webSite = useSelector(({ common }) => common?.webSite)

  const [details, setDetails] = useState(() => location?.state || {})
  console.log('details', details)








  /**
   * 保存
   * @param {Object} values
   */
  const submit = async (values) => {
    console.log('values---提交', values)


    const params = {
      id: type == 'edit' ? details?.id : undefined,
      ...values
    }
    console.log('params--入参', params)

    const res = await saveAccessGroup(params)

    if (res.code === '0') {
      message.success('保存成功')
      goto('/accessManage/accessGroup')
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
      // initialValues={{
      //   ...editDetail,
      //   accessGroupNum: details.accessGroupNum?.substring(1),

      // }}
      >
        <Card title="基础信息">
          <Row>
            <Col span={24}>
              <ProFormSelect
                name="serverType"
                label="服务类型"
                placeholder="请输入"
                options={[{
                  label: 'SOA',
                  value: 'SOA',
                }, {
                  label: 'Dubbo',
                  value: 'Dubbo',
                }, {
                  label: 'REST',
                  value: 'REST',
                }]}
                rules={[{ required: true, message: '请选择' }]}
                disabled={type === 'edit'}
              />
            </Col>
            <Col span={24}>
              <ProFormSelect
                valueEnum={webSite.map}
                name="accessGroupNum"
                label="站点"
                placeholder="请输入"
                rules={[{ required: true, message: '请输入' }]}
                disabled={type === 'edit'}
              />
            </Col>

            <Col span={24}>
              <ProFormText
                name="accessGroupNameZh"
                label="服务名称"
                placeholder="请输入"
                rules={[{ required: true, message: '请输入' }]}
              />
            </Col>
            <Col span={24}>
              <ProFormText
                name="accessGroupDesc"
                label="服务描述"
                placeholder="请输入"

              />
            </Col>
            <Col span={24}>
              <ProFormSwitch name="switch" label="计费标识" />

            </Col>
            <Col span={24}>
              <ProFormTextArea
                name="accessGroupDesc"
                label="备注"
                placeholder="请输入"

              />
            </Col>
          </Row>
        </Card>

        <Card title="接口配置">
          <Row>

            <ProFormDependency name={['serverType']}>
              {({ serverType }) => {
                if (serverType === 'SOA') {
                  return <>
                    <Col span={24}>
                      <ProFormText
                        name="namespace"
                        label="namespace"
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
                } else if (serverType === 'Dubbo') {

                  return <>
                    <Col span={24}>
                      <ProFormText
                        name="interfacename"
                        label="interfacename"
                        placeholder="请输入"
                        rules={[{ required: true, message: '请输入' }]}
                      />
                    </Col>
                    <Col span={24}>
                      <ProFormText
                        name="method"
                        label="method"
                        placeholder="请输入"

                      />
                    </Col>
                  </>
                } else if (serverType === 'REST') {
                  return <>
                    <Col span={24}>
                      <ProFormText
                        name="requesttype"
                        label="requesttype"
                        placeholder="请输入"
                        rules={[{ required: true, message: '请输入' }]}
                      />
                    </Col>
                    <Col span={24}>
                      <ProFormText
                        name="url"
                        label="url"
                        placeholder="请输入"

                      />
                    </Col>



                    <Col span={24}>
                      <ProFormRadio.Group
                        name="header"
                        label="header"
                        options={[
                          {
                            label: 'json',
                            value: 'json',
                          },
                          {
                            label: 'form-data',
                            value: 'form-data',
                          },

                        ]}
                      />
                    </Col>

                  </>
                }
                return null
              }}
            </ProFormDependency>


            <Col span={24}>
              <ProForm.Item
                label="服务接入"
                name="scriptContent"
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
                  ruleNo={details?.ruleNo}
                  showFooter={false}


                ></CodeEditor>
              </ProForm.Item>
            </Col>



            <Col span={24}>
              <ProForm.Item
                label="服务返回"
                name="scriptContent"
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
                  ruleNo={details?.ruleNo}
                  showFooter={false}


                ></CodeEditor>
              </ProForm.Item>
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
