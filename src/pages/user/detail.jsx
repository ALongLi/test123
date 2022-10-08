import React, { useState, useEffect, useRef } from 'react'
import { Form, Card, Row, Col, Space, Button, message, notification, Modal } from 'antd'

import ProForm, {
  ProFormText,
  ProFormSelect,
  ProFormTextArea,
  ProFormCheckbox,
} from '@ant-design/pro-form'
// import { MinusCircleOutlined, PlusOutlined } from '@ant-design/icons'

import Params from '@/components/ExServiceMeter/Params'

import { querystring } from '@ctrip/nfes-util'
// import SceneLog from '../../Components/SceneLog'
import { create, edit, view } from '@/services/func'
import { compile } from '@/services/script'

import { CodeEditor } from '@/components/CodeEditor'
import { useSelector } from 'react-redux'
// import { query } from '@/services/tagManager'
import { useAsyncEffect, useSetState } from 'ahooks'
import { getDetail } from '@/services/feature-manage'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { withNavigation } from '@/components/BasePage'
import { getCheckInfo } from '@/services/user'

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

const scriptLayout = {
  labelCol: {
    span: 2,
  },
  wrapperCol: {
    span: 15,
  },
}

function Detail({ goto, query }) {
  const [form] = Form.useForm()

  const formRef = useRef()

  const [searchParams] = useSearchParams()
  const type = searchParams.get('type')
  const [details, setDetails] = useState({})

  useAsyncEffect(async () => {
    const { userId } = query
    if (userId) {
      const { body } = await getCheckInfo()
      // form.setFieldsValue(body)
    }
  }, [])

  /**
   * 保存
   * @param {Object} values
   */
  const submit = async (values) => {
    const type = querystring('type', location.href)
    let res
    if (type == 'edit') {
      res = await edit({
        ...values,
      })
    } else {
      res = await create({
        ...values,
      })
    }
    if (res.code === '0') {
      message.success('保存成功')
      goto('/feature-manage/func')
    } else {
      notification['error']({
        message: '保存失败!!!',
        description: res.message,
        duration: 5,
        key: 'error',
      })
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
        initialValues={{
          ...details,
          comment: '',
        }}>
        <Card title="基础信息">
          <Row>
            <Col span={24}>
              <ProFormText
                name="userId"
                label="用户名"
                placeholder="请输入"
                rules={[{ required: true, message: '请输入' }]}
                disabled={type === 'edit'}
              />
            </Col>

            <Col span={24}>
              <ProFormText
                name="userName"
                label="姓名"
                placeholder="请输入"
                rules={[{ required: true, message: '请输入' }]}
              />
            </Col>

            <Col span={24}>
              <ProFormText
                name="mobile"
                label="其他手机"
                placeholder="请输入"
                rules={[{ required: true, message: '请输入' }]}
              />
            </Col>

            <Col span={24}>
              <ProFormText
                name="email"
                label="其他邮箱"
                placeholder="请输入"
                rules={[{ required: true, message: '请输入' }]}
              />
            </Col>
            <Col span={24}>
              <ProFormCheckbox.Group
                name="checkbox"
                layout="vertical"
                label="管理员"
                options={['']}
              />
            </Col>

            <Col span={24}>
              <ProFormCheckbox.Group name="checkbox" label="风险域">
                <Row>
                  <Col span={8}>
                    <ProFormCheckbox value="A">A</ProFormCheckbox>
                  </Col>
                  <Col span={8}>
                    <ProFormCheckbox value="B">B</ProFormCheckbox>
                  </Col>
                  <Col span={8}>
                    <ProFormCheckbox value="C">C</ProFormCheckbox>
                  </Col>
                  <Col span={8}>
                    <ProFormCheckbox value="D">D</ProFormCheckbox>
                  </Col>
                  <Col span={8}>
                    <ProFormCheckbox value="E">E</ProFormCheckbox>
                  </Col>
                </Row>
              </ProFormCheckbox.Group>
            </Col>

            <Col span={24}>
              <ProFormCheckbox.Group name="checkbox" label="所属权限组">
                <Row>
                  <Col span={8}>
                    <ProFormCheckbox value="A">A</ProFormCheckbox>
                  </Col>
                  <Col span={8}>
                    <ProFormCheckbox value="B">B</ProFormCheckbox>
                  </Col>
                  <Col span={8}>
                    <ProFormCheckbox value="C">C</ProFormCheckbox>
                  </Col>
                  <Col span={8}>
                    <ProFormCheckbox value="D">D</ProFormCheckbox>
                  </Col>
                  <Col span={8}>
                    <ProFormCheckbox value="E">E</ProFormCheckbox>
                  </Col>
                </Row>
              </ProFormCheckbox.Group>
            </Col>
          </Row>
        </Card>

        <div className="detail_back">
          <Space size={'large'}>
            <Button type="primary" htmlType="submit">
              保存
            </Button>
            <Button
              onClick={() => {
                goto('/feature-manage/func')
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
