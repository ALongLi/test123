/*
 * @Author: Zhenwang Yang
 * @Date: 2021/9/30
 * @LastEditTime: 2022-09-30
 * @LastEditors:Zhenwang Yang
 * @Description: 迁移到京东云部署
 */
import React, { useState, useRef } from 'react'
import { MyHocPage } from '@/components/BasePage'
import TabItem from './components/TabItem'
import {
  Form,
  Card,
  Row,
  Col,
  message,
  Modal,
  Select,
  Switch,
  Tabs,
  Space,
  Button,
  notification,
} from 'antd'
import { CodeEditor } from '@/components/CodeEditor'
import { compile } from '@/services/script'
import { useSelector } from 'react-redux'
// import { useSearchParams } from 'react-router-dom'
import { save, getDetail } from '@/services/basicconfig/editNormalizeRule'
import { useAsyncEffect } from 'ahooks'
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
  const [details, setDetails] = useState({})
  const [historyLists, setHistoryLists] = useState([])
  useAsyncEffect(async () => {
    let res = await getDetail()
    setDetails(res.body)
    setHistoryLists(
      res?.body?.map((item) => {
        return {
          label: item?.version,
          key: item?.version,
          children: <TabItem value={item?.ruleContent} />,
        }
      })
    )
  }, [])

  /**
   *编译
   * @param {String} editorVal  编辑器输入得内容
   */
  const onCompile = async (editorVal) => {
    if (formRef?.current) {
      // let validateParams = await formRef.current.validateFields()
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
   * 测试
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
  /**
   * 提交
   */
  const onSubmit = async () => {
    let vals = await form.validateFields()
    let res = await save({
      ...vals,
    })
    if (res.code === '0') {
      message.success('保存成功')
      goto('/basicconfig/eventpoint')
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
      <Card title="接入点数据标准化规则">
        {details && (
          <Form
            form={form}
            formRef={formRef}
            {...layout}
            layout="horizontal"
            initialValues={{
              epNo,
              target,
              type,
              ...details,
            }}
            labelAlign="right">
            <Row>
              <Col span={24}>
                <FormItem
                  label="接入点:"
                  name="epNo"
                  rules={[{ required: true, message: '请选择' }]}>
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
                <FormItem label="所属平台" name="platform"></FormItem>
              </Col>
              <Col span={24}>
                <FormItem label="是否启用" name="enabled" valuePropName="checked">
                  <Switch checkedChildren="开启" unCheckedChildren="关闭" />
                </FormItem>
              </Col>
              <Col span={24}>
                <FormItem
                  label="标准化规则内容"
                  name="ruleContent"
                  rules={[{ required: true, message: '请输入' }]}
                  {...scriptLayout}
                  wrapperCol={{
                    span: 22,
                  }}>
                  <CodeEditor side={false} onTest={onTest} onCompile={onCompile}></CodeEditor>
                </FormItem>
              </Col>
            </Row>
            <div className="details_footer">
              <div className="details_footer_left"></div>
              <Space size={'large'}>
                <Button type="primary" onClick={onSubmit}>
                  保存
                </Button>
                <Button
                  onClick={() => {
                    goto('/basicconfig/eventpoint')
                  }}>
                  返回列表页
                </Button>
              </Space>
            </div>
          </Form>
        )}
      </Card>
      <Card title="历史记录">
        <Tabs items={historyLists}></Tabs>
      </Card>
    </div>
  )
}
export default MyHocPage(Index)
