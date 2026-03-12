import { Button, Card, Col, Form, message, Row, Space } from 'antd'
import { useRef, useState } from 'react'

import ProForm, { ProFormDigit, ProFormText } from '@ant-design/pro-form'

import { withNavigation } from '@/components/BasePage'
import { saveAccessGroup } from '@/services/userGroup'
import ProDescriptions from '@ant-design/pro-descriptions'
import { useSelector } from 'react-redux'
import { useLocation } from 'react-router-dom'
import BaseInfo from '../../components/base-info'

const layout = {
  labelCol: {
    span: 2,
  },
  wrapperCol: {
    span: 10,
  },
}

function AccountInfo({ goto, query }) {
  const [form] = Form.useForm()
  let location = useLocation()
  const formRef = useRef()

  const { type, ruleNo, ruleVersion } = query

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
      ...values,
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
      <BaseInfo ruleNo={ruleNo} ruleVersion={ruleVersion} />

      <Card title="账号信息" variant="borderless">
        <ProForm
          form={form}
          formRef={formRef}
          {...layout}
          layout="horizontal"
          labelAlign="right"
          // submitter={false}
          submitter={{
            render: (_, dom) => (
              <Row>
                <Col span={2}></Col>
                <Col span={10} className="text-right">
                  <Space>
                    {dom}

                    <Button color="cyan" className="text-cyan" variant="outlined">
                      试用
                    </Button>
                  </Space>
                </Col>
              </Row>
            ),
          }}
          onFinish={submit}
          // initialValues={{
          //   ...editDetail,
          //   accessGroupNum: details.accessGroupNum?.substring(1),

          // }}
        >
          <Row>
            <Col span={24}>
              <ProFormText
                name="accessGroupNameZh"
                label="账号"
                placeholder="请输入"
                rules={[{ required: true, message: '请输入' }]}
              />
            </Col>
            <Col span={24}>
              <ProFormText
                name="accessGroupDesc"
                label="密码"
                placeholder="请输入"
                rules={[{ required: true, message: '请输入' }]}
              />
            </Col>
            <Col span={24}>
              <ProFormDigit
                name="switch"
                label="有效期"
                rules={[{ required: true, message: '请输入' }]}
              />
            </Col>
          </Row>

          {/* <div className="details_footer">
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
        </div> */}
        </ProForm>
      </Card>
    </div>
  )
}

export default withNavigation(AccountInfo)
