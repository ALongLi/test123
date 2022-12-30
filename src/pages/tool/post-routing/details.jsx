/*
 * @Author: Zhenwang Yang
 * @Date: 2022/12/29
 * @LastEditTime: 2022-12-29
 * @LastEditors:Zhenwang Yang
 * @Description: 后置路由-详情
 */
import React, { useState, useRef } from 'react'
import { MyHocPage } from '@/components/BasePage'
import { Form, Card, Row, Col, message, Modal, Select, Space, Button, Spin } from 'antd'
import { CodeEditor } from '@/components/CodeEditor'
import { compile, parse } from '@/services/script'
import { useSelector } from 'react-redux'
import { createOrUpdate, getDetail } from '@/services/post-routing'
import { ModalTest } from '@/components/ScriptTest/index'
import { useAsyncEffect, useSetState } from 'ahooks'
// import './index.less'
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
    query: { epNo, id },
  } = props
  const eventPointSelect = useSelector(({ common }) => common?.eventPoint?.list)
  const [form] = Form.useForm()
  const formRef = useRef()
  const [details, setDetails] = useState({
    epNo,
  })
  const [loading, setLoading] = useState(true)
  // 脚本测试
  const [isModalVisible, setIsModalVisible] = useState(false)
  const [scriptInfo, setScriptInfo] = useSetState({
    sceneType: 'NORMALIZE_RULE',
    scriptBody: '',
    scriptNo: '',
    scriptType: 'JAVA',
    valueType: 'STRING',
  })
  const [inputParams, setInputParams] = useState([])
  // 脚本测试 --end
  useAsyncEffect(async () => {
    if (epNo) {
      let res = await getDetail({
        epNo,
      })
      if (res.code === '0') {
        form.setFieldsValue({
          ...details,
          ...res.body,
        })
        setDetails({
          ...details,
          ...res.body,
        })
      }
    }
    setLoading(false)
  }, [])

  /**
   *编译
   * @param {String} value  编辑器输入得内容
   */
  const onCompile = async (value) => {
    let res = await parse({
      ...scriptInfo,
      scriptBody: value,
    })
    if (res.code === '0') {
      let res2 = await compile({
        ...scriptInfo,
        scriptBody: value,
        paramDtoList: res.body.paramDtoList,
      })
      if (res2.code === '0') {
        message.success('编译成功!')
      } else {
        Modal.error({
          width: '50%',
          title: '编译失败',
          content: <pre className="code">{res2.message}</pre>,
        })
      }
    } else {
      Modal.error({
        width: '50%',
        title: '编译失败',
        content: <pre className="code">{res.message}</pre>,
      })
    }
  }
  /**
   * 测试
   * @param {String} value  编辑器输入得内容
   */
  const onTest = async (value) => {
    let res = await parse({
      ...scriptInfo,
      scriptBody: value,
    })
    if (res.code === '0') {
      let res2 = await compile({
        ...scriptInfo,
        scriptBody: value,
        paramDtoList: res.body?.paramDtoList,
      })
      if (res2.code === '0') {
        setInputParams(res.body?.paramDtoList)
        setScriptInfo({
          scriptBody: value,
        })
        setIsModalVisible(true)
      } else {
        Modal.error({
          width: '50%',
          title: '编译失败',
          content: <pre className="code">{res2.message}</pre>,
        })
      }
    } else {
      Modal.error({
        width: '50%',
        title: '编译失败',
        content: <pre className="code">{res.message}</pre>,
      })
    }
  }
  /**
   * 提交
   */
  const onSubmit = async () => {
    let vals = await form.validateFields()
    let res = await createOrUpdate({
      ...vals,
    })
    if (res.code === '0') {
      message.success('保存成功')
      goto('/post-routing')
    }
  }
  return (
    <div className="main-con">
      <Spin spinning={loading}>
        <Card title="后置路由">
          <Form
            form={form}
            formRef={formRef}
            {...layout}
            layout="horizontal"
            initialValues={{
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
                <FormItem
                  label="脚本"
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
              <Space size={'large'}>
                <Button type="primary" onClick={onSubmit}>
                  保存
                </Button>
                <Button
                  onClick={() => {
                    goto('/post-routing')
                  }}>
                  返回列表页
                </Button>
              </Space>
            </div>
          </Form>
        </Card>
        <ModalTest
          visible={isModalVisible}
          setVisible={setIsModalVisible}
          scriptInfo={scriptInfo}
          inputParams={inputParams}></ModalTest>
      </Spin>
    </div>
  )
}
export default MyHocPage(Index)
