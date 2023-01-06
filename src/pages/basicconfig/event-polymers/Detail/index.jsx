import { Button, Card, Col, Form, message, Row, Space } from 'antd'
import React, { useRef, useState } from 'react'

import ProForm, { ProFormSwitch, ProFormText } from '@ant-design/pro-form'
// import { MinusCircleOutlined, PlusOutlined } from '@ant-design/icons'

// import SceneLog from '../../Components/SceneLog'
import { edit, getIndexFieldsByEpNo, view } from '@/services/aggregate'
import './index.scss'

// import { query } from '@/services/tagManager'
import { withNavigation } from '@/components/BasePage'
import FilterConfig from '@/pages/basicconfig/event-polymers/Detail/FilterConfig'
import { useAsyncEffect } from 'ahooks'
import { useSearchParams } from 'react-router-dom'

const FormItem = Form.Item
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
    span: 22,
  },
}

function Detail(props) {
  const { goto } = props
  const [form] = Form.useForm()

  const formRef = useRef()

  const [searchParams] = useSearchParams()
  const type = searchParams.get('type')
  const [details, setDetails] = useState({
    processConditions: [
      {
        keyWord: '',
        keyConfigs: [
          {
            epNo: '',
            fieldName: '',
            filterConditions: [
              {
                op: '=',
              },
            ],
          },
        ],
      },
    ],
  })

  useAsyncEffect(async () => {
    const id = searchParams.get('id')
    if (id) {
      const { body } = await view(id)

      setDetails(body)
      form.setFieldsValue(body)
    }
  }, [])

  /**
   * 保存
   * @param {Object} values
   */
  const submit = async (values) => {
    console.log('values', values)
    // const type = searchParams.get('type')

    // values.inputs = values.inputs || []
    // let res

    // if (type == 'edit') {
    const { code } = await edit({
      ...values,
      id: searchParams.get('id'),
    })

    if (code === '0') {
      message.success('保存成功')
      goto('/basicconfig/event/polymers')
    }
  }

  // done()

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
        initialValues={{
          enabled: true,
          ...details,
        }}>
        <Card title="基础信息">
          <Row>
            <Col span={24}>
              <ProFormText
                name="processName"
                label="名称"
                placeholder="请输入名称"
                rules={[{ required: true, message: '请输入名称' }]}
                disabled={type === 'edit'}
              />
            </Col>
            <Col span={24}>
              <ProFormText
                name="processCode"
                label="配置编码"
                placeholder="请输入名称"
                rules={[{ required: true, message: '请输入' }]}
                disabled={type === 'edit'}
              />
            </Col>

            <Col span={24}>
              <ProFormSwitch
                name="enabled"
                layout="vertical"
                label="状态"
                fieldProps={{
                  checkedChildren: '启用',
                  unCheckedChildren: '禁用',
                }}
              />
            </Col>
            <Col span={24}>
              <ProFormText
                name="desc"
                label="描述"
                placeholder="请输入描述"
                rules={[{ required: true, message: '请输入描述' }]}
              />
            </Col>
          </Row>
        </Card>
        <Card title="配置信息">
          <Row>
            <Col span={24}>
              <FormItem
                label="字段配置:"
                {...customLayout}
                wrapperCol={{
                  span: 22,
                }}>
                {/* <Params name="inputs" defaultLayout={false} localOpt={true} checkEmpty={false} /> */}
                <FilterConfig initialProcessConditions={details?.processConditions || ''} />
              </FormItem>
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
              返回列表页
            </Button>
          </Space>
        </div>
      </ProForm>
    </div>
  )
}

export default withNavigation(Detail)
