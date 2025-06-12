import { Button, Card, Col, Form, message, notification, Row, Select, Space } from 'antd'
import { useRef, useState } from 'react'

import ProForm, { ProFormDigit, ProFormText, ProFormTextArea } from '@ant-design/pro-form'
// import { MinusCircleOutlined, PlusOutlined } from '@ant-design/icons'

import { create, edit, view } from '@/services/func'
import { querystring } from '@ctrip/nfes-util'

import { Expression } from '@/components'
import { withNavigation } from '@/components/BasePage'
import { useAsyncEffect, useLockFn } from 'ahooks'
import { useSelector } from 'react-redux'
import { useSearchParams } from 'react-router-dom'

const layout = {
  labelCol: {
    span: 2,
  },
  wrapperCol: {
    span: 10,
  },
}

const formItemLayout = {
  labelCol: {
    xs: { span: 3 },
    sm: { span: 1 },
  },
  wrapperCol: {
    xs: { span: 21 },
    sm: { span: 23 },
  },
}
function Detail(props) {
  const { goto } = props
  const [form] = Form.useForm()

  const formRef = useRef()

  const [searchParams] = useSearchParams()
  const type = searchParams.get('type')
  const eventPointWrite = useSelector(({ common }) => common?.eventPointWrite || {})

  const { writeList = [] } = eventPointWrite

  const [details, setDetails] = useState({
    useContextClass: false,
  })

  useAsyncEffect(async () => {
    const ruleNo = searchParams.get('ruleNo')
    if (ruleNo) {
      const { body } = await view({
        ruleNo,
        ruleVersion: searchParams.get('ruleVersion'),
      })
      form.setFieldsValue({ ...body, comment: '' })
    }
  }, [])

  /**
   * 保存
   * @param {Object} values
   */
  const submit = useLockFn(async (values) => {
    const type = querystring('type', location.href)
    values.inputs = values.inputs || []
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
    // return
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
  })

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
          ...details,
          comment: '',
        }}>
        <Card title="基础信息">
          <Row>
            <Col span={24}>
              <ProForm.Item
                label="接入点:"
                name="epNos"
                rules={[{ required: true, message: '请选择接入点' }]}>
                <Select
                  placeholder="请选择接入点"
                  showSearch
                  style={{ width: '100%' }}
                  allowClear
                  // mode="multiple"
                >
                  {writeList?.map((v) => {
                    return (
                      <Select.Option key={v.key} value={v.code}>
                        {v.desc}
                      </Select.Option>
                    )
                  })}
                </Select>
              </ProForm.Item>
            </Col>

            <Col span={24}>
              <ProFormText
                name="funcDesc"
                label="配置名称"
                placeholder="请输入"
                rules={[{ required: true, message: '请输入' }]}
              />
            </Col>

            <Col span={24}>
              <ProFormDigit
                name="priority"
                label="优先级"
                placeholder="请输入"
                rules={[{ required: true, message: '请输入' }]}
              />
            </Col>

            <Col span={24}>
              <ProFormTextArea
                label="备注信息:"
                name="remark"
                placeholder="请输入备注"
                rows={4}
                maxLength={256}
              />
            </Col>
          </Row>
        </Card>
        <Card title="拆分条件">
          <ProForm.Item name="identifyCondition" {...formItemLayout}>
            <Expression title="" name="condit" type={type} />
          </ProForm.Item>
        </Card>

        <div className="details_footer">
          <Space size={'large'}>
            <Button type="primary" htmlType="submit" id="btnSubmit">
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
