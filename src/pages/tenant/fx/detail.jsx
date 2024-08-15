import ProForm, { ProFormText } from '@ant-design/pro-form'
import { Button, Card, Col, Form, message, Row, Space } from 'antd'
import { useRef } from 'react'

import { withNavigation } from '@/components/BasePage'
import { detailDataSource, saveDataSource } from '@/services/tenant/dataSource'
import { useAsyncEffect } from 'ahooks'
import ProFormTree from '@/components/ProFormTree'

const treeData = [
  {
    title: 'parent',
    id: '0',
    children: [
      {
        title: 'child 1',
        id: '0-0',
        disabled: true,
      },
      {
        title: 'child 2',
        id: '0-1',
        disableCheckbox: true,
      },
    ],
  },
]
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
          <Row gutter={16}>
            <Col span={24}>
              <ProForm.Item name="menuIds" label="菜单功能配置">
                <ProFormTree treeData={treeData}></ProFormTree>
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
