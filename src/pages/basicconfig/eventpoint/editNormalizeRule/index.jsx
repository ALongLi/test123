/*
 * @Author: Zhenwang Yang
 * @Date: 2021/9/30
 * @LastEditTime: 2022-09-30
 * @LastEditors:Zhenwang Yang
 * @Description: 迁移到京东云部署
 */

import React, { useState, useRef } from 'react'
import { MyHocPage } from '@/components/BasePage'
import {
  Form,
  Card,
  Row,
  Col,
  Space,
  Button,
  message,
  notification,
  Modal,
  Select,
  Switch,
} from 'antd'
import { CodeEditor } from '@/components/CodeEditor'
import { compile } from '@/services/script'
import { useSelector } from 'react-redux'
// import { useSearchParams } from 'react-router-dom'
import './index.less'
const FormItem = Form.Item
const { Option } = Select
const layout = {
  labelCol: {
    span: 2,
  },
  wrapperCol: {
    span: 10,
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
function Index(props) {
  const {
    goto,
    query: { epNo, target, type },
  } = props
  const eventPointSelect = useSelector(({ common }) => common?.eventPoint?.list)
  const [form] = Form.useForm()
  const formRef = useRef()
  /**
   *编译
   * @param {String} editorVal  编辑器输入得内容
   */
  const onCompile = async (editorVal) => {
    if (formRef?.current) {
      let validateParams = await formRef.current.validateFields()
      let res = await compile({
        scriptBody: editorVal,
      })
      if (res.code === '0') {
        message.success('编译成功')
      } else {
        Modal.error({
          width: '50%',
          title: '编译失败',
          content: <pre className="code">{res.message}</pre>,
        })
      }
    }
  }
  /**
   *
   * @param {String} editorVal  编辑器输入得内容
   */
  const onTest = async (editorVal) => {
    if (formRef?.current) {
      let validateParams = await formRef.current.validateFields(['scriptBody'])
      let res = await compile({
        scriptBody: editorVal,
      })
      if (res.code !== '0') {
        Modal.error({
          width: '50%',
          title: '编译失败',
          content: <pre className="code">{res.message}</pre>,
        })
        return false
      }
    }
  }
  return (
    <div>
      <Form
        form={form}
        formRef={formRef}
        {...layout}
        layout="horizontal"
        initialValues={{
          epNo,
          target,
          type,
        }}
        labelAlign="right">
        <Card title="接入点数据标准化规则">
          <Row>
            <Col span={24}>
              <FormItem label="接入点:" name="epNo" rules={[{ required: true, message: '请选择' }]}>
                <Select
                  placeholder="请选择"
                  showSearch
                  style={{ width: '100%' }}
                  allowClear
                  disabled={true}>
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
              <FormItem label="所属平台"></FormItem>
            </Col>
            <Col span={24}>
              <FormItem label="是否启用" name="enabled" valuePropName="checked">
                <Switch checkedChildren="开启" unCheckedChildren="关闭" />
              </FormItem>
            </Col>
            <Col span={24}>
              <FormItem
                label="标准化规则内容"
                name="scriptBody"
                rules={[{ required: true, message: '请输入' }]}
                {...scriptLayout}
                wrapperCol={{
                  span: 22,
                }}>
                <CodeEditor side={false} onTest={onTest} onCompile={onCompile}></CodeEditor>
              </FormItem>
            </Col>
          </Row>
        </Card>
      </Form>
    </div>
  )
}
export default MyHocPage(Index)
