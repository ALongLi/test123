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
import { Form, Card, Row, Col, message, Modal, Select, Switch, Tabs, Space, Button } from 'antd'
import { CodeEditor } from '@/components/CodeEditor'
import { compile, parse } from '@/services/script'
import { useSelector } from 'react-redux'
// import { useSearchParams } from 'react-router-dom'
import {
  save,
  getDetail,
  saveNormalizeRule,
  getDetailNormalizeRule,
} from '@/services/basicconfig/editNormalizeRule'
import { ModalTest } from '@/components/ScriptTest/index'
import { useAsyncEffect, useSetState } from 'ahooks'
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
const platformList = [
  { label: '携程', value: 'CTRIP' },
  { label: '去哪儿', value: 'QUNAR' },
]
function Index(props) {
  const {
    goto,
    query: { epNo, target, type },
  } = props
  const eventPointSelect = useSelector(({ common }) => common?.eventPoint?.list)
  const [form] = Form.useForm()
  // const formRef = useRef()
  const [details, setDetails] = useState({})
  const [historyLists, setHistoryLists] = useState([])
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
    // 根据type判断接口是后处理还是标准化规则
    let res =
      type === 'POST'
        ? await getDetail({
            epNo,
            target,
          })
        : await getDetailNormalizeRule({
            epNo,
            target,
          })
    if (res.code === '0') {
      form.setFieldsValue({
        epNo,
        ...res?.body,
        platform: target,
      })
      setDetails(res.body)
      setHistoryLists(
        res?.body?.historyLists?.map((item) => {
          return {
            label: item?.version,
            key: item?.version,
            children: <TabItem value={item?.ruleContent} />,
          }
        })
      )
    }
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
        // message.success('编译成功!')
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
    // 根据type判断接口是后处理还是标准化规则
    let res =
      type === 'POST'
        ? await save({
            ...vals,
          })
        : await saveNormalizeRule({
            ...vals,
          })
    if (res.code === '0') {
      message.success('保存成功')
      goto('/basicconfig/eventpoint')
    }
  }
  return (
    <div className="main-con">
      <Card title="接入点数据标准化规则">
        {details && (
          <Form
            form={form}
            // formRef={formRef}
            {...layout}
            layout="horizontal"
            initialValues={{
              ...details,
              epNo,
              platform: target,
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
                <FormItem label="所属平台" name="platform">
                  <Select options={platformList} disabled></Select>
                </FormItem>
              </Col>
              <Col span={24}>
                <FormItem label="是否启用" name="enable" valuePropName="checked">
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
        <Tabs items={historyLists} type="card"></Tabs>
      </Card>
      <ModalTest
        visible={isModalVisible}
        setVisible={setIsModalVisible}
        scriptInfo={scriptInfo}
        inputParams={inputParams}></ModalTest>
    </div>
  )
}
export default MyHocPage(Index)
