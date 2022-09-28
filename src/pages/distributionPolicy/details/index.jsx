/*
 * @Author: Zhenwang Yang
 * @Date: 2022-09-27
 * @LastEditTime: 2022-09-27
 * @LastEditors:Zhenwang Yang
 * @Description: 数据分发策略
 */
import React, { useState, useRef } from 'react'
import { Form, Card, Row, Col, Input, Select } from 'antd'
import { useParams } from 'react-router-dom'
import { useSelector } from 'react-redux'
const FormItem = Form.Item
const { TextArea } = Input
const { Option } = Select
const layout = {
  labelCol: {
    xs: { span: 8 },
    sm: { span: 2 },
  },
  wrapperCol: {
    xs: { span: 16 },
    sm: { span: 10 },
  },
}
const Index = () => {
  const [form] = Form.useForm()
  const params = useParams()
  const eventPointSelect = useSelector(({ common }) => common?.eventPoint?.list)
  const onFinish = async (values) => {
    console.log(values)
  }
  return (
    <div>
      <Form form={form} onFinish={onFinish} initialValues={{}} {...layout}>
        <Card title="数据分发策略">
          <Row gutter={16}>
            <Col span={24}>
              <FormItem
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
            <Col span={24}>
              <FormItem label="分发条件"></FormItem>
            </Col>
            <Col span={24}>
              <FormItem label="数据库字段映射"></FormItem>
            </Col>
            <Col span={24}>
              <FormItem label="策略描述" name="remark">
                <TextArea placeholder="请输入" rows={4} maxLength={256} />
              </FormItem>
            </Col>
          </Row>
        </Card>
      </Form>
    </div>
  )
}
export default Index
