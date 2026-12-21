/*
 * @Author: Zhenwang Yang
 * @Date: 2022/12/29
 * @LastEditTime: 2022-12-29
 * @LastEditors:Zhenwang Yang
 * @Description: 后置路由-详情
 */
import React, { useState, useRef } from 'react'
import { MyHocPage } from '@/components/BasePage'
import {
  Form,
  Card,
  Row,
  Col,
  message,
  Modal,
  Select,
  Space,
  Button,
  Spin,
  Switch,
  Tabs,
  notification
} from 'antd'
import { CodeEditor } from '@/components/CodeEditor'
import { compile, parse } from '@/services/script'
import { useSelector } from 'react-redux'
import { save, getDetail } from '@/services/post-router'
import { ModalTest } from '@/components/ScriptTest/index'
import TabItem from '@/pages/basicconfig/eventpoint/editNormalizeRule/components/TabItem'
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
    query: { epNo },
  } = props
  const eventPointSelect = useSelector(({ common }) => common?.eventPointWrite?.writeList)
  const [form] = Form.useForm()
  const formRef = useRef()
  const [details, setDetails] = useState({
    epNo,
    enable: false,
    id: undefined,
  })
  const [historyLists, setHistoryLists] = useState([])
  const [loading, setLoading] = useState(true)
  // 脚本测试
  const [isModalVisible, setIsModalVisible] = useState(false)
  const [scriptInfo, setScriptInfo] = useSetState({
    sceneType: 'POST_ROUTE',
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
        setHistoryLists(
          res?.body?.historyLists?.map((item) => {
            return {
              label: item?.createAt,
              key: item?.id,
              children: <TabItem value={item?.content} />,
            }
          })
        )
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
    let res = await save({
      ...vals,
      id: details?.id,
    })
    if (res.code === '0') {
      message.success('保存成功')
      goto('/post-routing')
    }else if(res.code=='-5'){
      Modal.info({
        title:"保存成功",
        content:<div>
          <div> {res.message} </div>
         </div>,
        onOk:()=>{
          goto('/post-routing')
        }
      })      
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
                    disabled={epNo}>
                    {eventPointSelect?.map((v) => {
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
                <FormItem label="是否启用" name="enable" valuePropName="checked">
                  <Switch checkedChildren="开启" unCheckedChildren="关闭" />
                </FormItem>
              </Col>
              <Col span={24}>
                <FormItem
                  label="脚本"
                  name="content"
                  rules={[{ required: true, message: '请输入' }]}
                  {...scriptLayout}
                  wrapperCol={{
                    span: 22,
                  }}>
                  <CodeEditor
                    side={false}
                    ruleNo={epNo}
                    eventPoint={epNo}
                    historyType="postRoute"
                    originalScript={details?.content}
                    onTest={onTest}
                    onCompile={onCompile}></CodeEditor>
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
                    goto('/post-router')
                  }}>
                  返回列表页
                </Button>
              </Space>
            </div>
          </Form>
        </Card>
        {epNo && (
          <Card title="历史记录">
            <Tabs items={historyLists} type="card"></Tabs>
          </Card>
        )}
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
