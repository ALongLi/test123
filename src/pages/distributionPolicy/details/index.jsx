/*
 * @Author: Zhenwang Yang
 * @Date: 2022-09-27
 * @LastEditTime: 2022-10-08
 * @LastEditors:Zhenwang Yang
 * @Description: 数据分发策略
 */
import React, { useState, useRef } from 'react'
import {
  Form,
  Card,
  Row,
  Col,
  Input,
  Select,
  Switch,
  message,
  notification,
  Space,
  Button,
  Spin,
} from 'antd'
// import { useParams } from 'react-router-dom'
import { useSelector } from 'react-redux'
import DistributeCondition from '../components/DistributeCondition'
// import SqlMap from '../components/SqlMap'
import { getDetail, createOrUpdate } from '@/services/distributionPolicy'
import { useAsyncEffect } from 'ahooks'
import { useNavigate, useSearchParams } from 'react-router-dom'
const FormItem = Form.Item
const { TextArea } = Input
const { Option } = Select
const layout = {
  labelCol: {
    xs: { span: 8 },
    sm: { span: 3 },
  },
  wrapperCol: {
    xs: { span: 16 },
    sm: { span: 10 },
  },
}
const layout2 = {
  labelCol: {
    xs: { span: 8 },
    sm: { span: 3 },
  },
  wrapperCol: {
    xs: { span: 16 },
    sm: { span: 21 },
  },
}
let databaseColumnsDefault = []
for (let i = 1; i <= 15; i++) {
  databaseColumnsDefault.push({
    columnName: i < 10 ? `column0${i}` : `column${i}`,
    id: `0${i}`,
    display: false,
    index: false,
    newColumnSource: '',
  })
}
const Index = () => {
  // const { goto, query } = props
  const goto = useNavigate()
  const query = Object.fromEntries(useSearchParams()[0].entries())
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(true)
  const eventPointSelect = useSelector(({ common }) => common?.eventPoint?.list)
  const [details, setDetails] = useState({})
  const onFinish = async () => {
    let values = await form.validateFields()
    let res = await createOrUpdate({
      ...values,
      id: query?.id,
    })
    if (res.code === '0') {
      message.success('保存成功')
      goto('/distributionPolicy/list')
    } else {
      notification['error']({
        message: '保存失败!!!',
        description: res.message,
        duration: 5,
        key: 'error',
      })
    }
  }
  useAsyncEffect(async () => {
    if (query?.id) {
      let res = await getDetail({
        id: query?.id,
      })
      setLoading(false)
      if (res.code === '0') {
        setDetails({
          ...res?.body,
        })
        // form.resetFields()
        form.setFieldsValue({
          ...res?.body,
        })
      }
    } else {
      setLoading(false)
      setDetails({
        databaseColumns: databaseColumnsDefault,
      })
      // form.resetFields()
      form.setFieldsValue({
        databaseColumns: databaseColumnsDefault,
      })
    }
  }, [form])

  return (
    <div>
      <Card title="数据分发策略">
        <Spin spinning={loading}>
          <Form
            form={form}
            // onFinish={onFinish}
            initialValues={{
              ...details,
            }}
            {...layout}>
            <Row gutter={16}>
              <Col span={24}>
                <FormItem
                  label="接入点:"
                  name="epNo"
                  rules={[{ required: true, message: '请选择接入点' }]}>
                  <Select
                    placeholder="请选择接入点"
                    showSearch
                    style={{ width: '100%' }}
                    allowClear
                    // mode="multiple"
                    disabled={query?.id}>
                    {eventPointSelect.map((v) => {
                      return (
                        <Option key={v.key} value={v.code}>
                          {v.desc}
                        </Option>
                      )
                    })}
                  </Select>
                </FormItem>
              </Col>
              {/* <Col span={24}>
              <FormItem label="分发条件">
                <SqlMap />
              </FormItem>
            </Col> */}
              <Col span={24}>
                <FormItem
                  label="数据库字段映射"
                  tooltip="持久化保存，不允许使用明文字段!"
                  name="databaseColumns"
                  {...layout2}>
                  <DistributeCondition />
                </FormItem>
              </Col>
              <Col span={24}>
                <FormItem label="策略描述" name="desc">
                  <TextArea placeholder="请输入" rows={4} />
                </FormItem>
              </Col>
              <Col span={24}>
                <FormItem
                  label="风险事件-Rules表"
                  name="eventDataRulesEnabled"
                  valuePropName="checked">
                  <Switch checkedChildren="开启" unCheckedChildren="关闭" />
                </FormItem>
              </Col>
              <Col span={24}>
                <FormItem
                  label="风险事件-Scenes表"
                  name="eventDataScenesEnabled"
                  valuePropName="checked">
                  <Switch checkedChildren="开启" unCheckedChildren="关闭" />
                </FormItem>
              </Col>
              <Col span={24}>
                <FormItem label="是否启用" name="enabled" valuePropName="checked">
                  <Switch checkedChildren="开启" unCheckedChildren="关闭" />
                </FormItem>
              </Col>
            </Row>
          </Form>
          <div className="details_footer">
            <div className="details_footer_left"></div>
            <Space size={'large'}>
              <Button type="primary" onClick={onFinish}>
                保存
              </Button>
              <Button
                onClick={() => {
                  goto('/distributionPolicy/list')
                }}>
                返回列表页
              </Button>
            </Space>
          </div>
        </Spin>
      </Card>
    </div>
  )
}
export default Index
