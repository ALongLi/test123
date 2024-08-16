import ProForm, { ProFormText } from '@ant-design/pro-form'
import { Button, Card, Col, Form, message, Row, Space } from 'antd'
import { useRef, useState } from 'react'

import { withNavigation } from '@/components/BasePage'
import { detailDataSource, saveDataSource } from '@/services/tenant/dataSource'
import { useAsyncEffect } from 'ahooks'
import ProFormTree from '@/components/ProFormTree'
import { fxDetail, saveFx } from '@/services/tenant/fx'

const layout = {
  labelCol: {
    span: 2,
  },
  wrapperCol: {
    span: 6,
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

  const { moduleCode, fxModuleName } = query
  const [treeData, setTreeData] = useState([])

  useAsyncEffect(async () => {
    const { body } = await fxDetail(moduleCode)

    const checkedCodes = []
    body.forEach((item) => {
      if (item.module) {
        item.disabled = true
        if (item.module === moduleCode) {
          checkedCodes.push(item.code)
        }
      }
      if (item.children) {
        item.children.forEach((child) => {
          if (child.module) {
            child.disabled = true
            if (child.module === moduleCode) {
              checkedCodes.push(child.code)
            }
          }
        })
      }
    })
    setTreeData(body)
    form.setFieldsValue({
      menuModules: checkedCodes,
    })
  }, [])

  /**
   * 保存
   * @param {Object} values
   */
  const submit = async ({ menuModules }) => {
    const params = {
      menuModules: menuModules?.map((code) => ({ code })) || [],
      module: moduleCode,
    }
    const { code, message: msg } = await saveFx(params)

    if (code === '0') {
      message.success(msg)
      goto('/tenant/function/module')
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
              <ProForm.Item name="menuModules" label="菜单功能配置">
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
