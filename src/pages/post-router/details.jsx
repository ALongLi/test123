/*
 * @Author: Zhenwang Yang
 * @Date: 2022/12/29
 * @LastEditTime: 2022-12-29
 * @LastEditors:Zhenwang Yang
 * @Description: 后置路由-详情
 */
import { MyHocPage } from '@/components/BasePage'
import { Button, Card, Col, Form, message, Modal, Row, Select, Space, notification } from 'antd'
import { useRef, useState } from 'react'

import { CodeEditor } from '@/components/CodeEditor'
import { ModalTest } from '@/components/ScriptTest/index'
import TabItem from '@/pages/basicconfig/eventpoint/editNormalizeRule/components/TabItem'
import { getAllScenesInCp } from '@/services/cp-manager/attrbute-script'
import { getEditorData } from '@/services/feature-manage'
import { getDetail, save } from '@/services/post-routing'
import { compile, parse } from '@/services/script'
import { checkQualified } from '@/utils/common'
import ProForm, { ProFormSelect, ProFormText, ProFormTextArea } from '@ant-design/pro-form'
import { useAsyncEffect, useSetState } from 'ahooks'
import { useSelector } from 'react-redux'
import { replaceSubmit } from '@/views/FeatureManage/Feature/Details'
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
    query: { epNo, type, ruleNo, ruleVersion },
  } = props
  const eventPointSelect = useSelector(({ common }) => common?.eventPointWrite?.writeList)
  const [form] = Form.useForm()
  const formRef = useRef()
  const [details, setDetails] = useState({
    epNo,
  })
  const [scenes, setScenes] = useState({ list: [], map: {} })

  // 辑器所有数据 - 特征、函数、数据视图,属性
  const [dataSource, setDataSource] = useState([[], [], [], []])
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
    let res = await getEditorData({
      dvScopeTypes: ['FEATURE', 'ATTRIBUTE_AND_FEATURE'],
      fname: '',
    })
    if (res.code === '0') {
      const { dataViews = [], features = [], functions = [], attributeDicts = [] } = res.body
      setDataSource([dataViews, functions, features, attributeDicts])
    }
    if (ruleNo) {
      let res = await getDetail({
        ruleNo,
        ruleVersion,
      })
      handleScenesInCp(res.body.epNo)

      if (res.code === '0') {
        form.setFieldsValue({
          ...details,
          ...res.body,
          sceneCodes: res.body.sceneCodes || [],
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
  const handleScenesInCp = async (epNo) => {
    const res = await getAllScenesInCp({ epNo })
    const { body = [] } = res
    if (res.code == '0') {
      let newObj = {}
      body.forEach((item) => {
        newObj[item?.key] = item?.key + '-' + item?.value

        item.label = item.value
        item.value = item.key
      })
      console.log('newObj--', newObj)
      console.log('list--', body)
      setScenes({ list: body, map: newObj })
    }
  }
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
  const onSubmit = replaceSubmit(async (vals, replaceScript) => {
    // let vals = await form.validateFields()
    if (replaceScript) {
      form.setFieldsValue({
        scriptContent: replaceScript,
      })
      return
    }
    let res = await save({
      ...details,
      ...vals,
    })
    if (res.code === '0') {
      message.success('保存成功')
      goto('/post-routing')
    } else if (res.code == '-5') {
      Modal.info({
        title: '保存成功',
        content: (
          <div>
            <div> {res.message} </div>
          </div>
        ),
        onOk: () => {
          goto('/post-routing')
        },
      })
    } else {
      notification['error']({
        message: '保存失败!!!',
        description: res.message,
        duration: 5,
        key: 'error',
      })
    }
  })
  return (
    <div>
      <ProForm
        form={form}
        formRef={formRef}
        {...layout}
        layout="horizontal"
        labelAlign="right"
        submitter={false}
        onFinish={onSubmit}
        initialValues={{
          ...details,
          comment: '',
        }}>
        <Card title="基础信息">
          <Row>
            <Col span={24}>
              <ProFormText
                name="ruleNo"
                label="后置路由名称"
                placeholder="请输入"
                rules={[{ required: true, message: '请输入' }, { validator: checkQualified }]}
                disabled={type === 'edit'}
              />
            </Col>
            <Col span={24}>
              <FormItem label="接入点:" name="epNo" rules={[{ required: true, message: '请选择' }]}>
                <Select
                  placeholder="请选择"
                  showSearch
                  style={{ width: '100%' }}
                  allowClear
                  disabled={type === 'view' || type === 'edit'}
                  onChange={async (value) => {
                    // const { list,map} = await getAllScenesForCPS({epNos:[value],ruleNo:'',ruleType:''})
                    setDetails((prev) => ({ ...prev, epNo: value }))
                    const res = await getAllScenesInCp({ epNo: value })
                    const { body = [] } = res
                    if (res.code == '0') {
                      let newObj = {}
                      body.forEach((item) => {
                        newObj[item?.key] = item?.key + '-' + item?.value

                        item.label = item.value
                        item.value = item.key
                      })
                      console.log('newObj--', newObj)
                      console.log('list--', body)
                      setScenes({ list: body, map: newObj })
                    }
                  }}
                // disabled={epNo}
                >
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
              <ProFormSelect
                name="sceneCodes"
                label="场景"
                placeholder="请选择"
                valueEnum={scenes.map}
                fieldProps={{
                  mode: 'multiple',
                  // options: scenes.list,
                  // fieldNames: { label: 'value', value: 'key' },
                }}
              />
            </Col>
            <Col span={24}>
              <ProFormSelect
                name="executeType"
                label="执行方式"
                placeholder="请选择"
                rules={[{ required: true, message: '请选择执行方式' }]}
                valueEnum={{ SYNC: '正式', ASYNC: '观察' }}
                disabled={type === 'edit'}
              />
            </Col>
          </Row>
        </Card>
        <Card title="配置信息">
          <Row>
            <Col span={24}>
              <FormItem
                label="脚本:"
                name="scriptContent"
                rules={[{ required: true, message: '请输入实现逻辑' }]}
                {...scriptLayout}
                wrapperCol={{
                  span: 22,
                }}>
                <CodeEditor
                  side={{ dataSource: dataSource, width: 404 }}
                  originalScript={details?.scriptContent}
                  eventPoint={details?.epNo}
                  // historyList={historyList}
                  historyType="postRoute"
                  ruleNo={details?.ruleNo}
                  onTest={onTest}
                  onCompile={onCompile}></CodeEditor>
              </FormItem>
            </Col>
            {type == 'edit' && (
              <Col span={24}>
                <ProFormTextArea
                  label="变更描述:"
                  name="comment"
                  placeholder="请输入变更描述"
                  rules={[{ required: true, message: '请输入变更描述' }]}
                  rows={4}
                  maxLength={256}
                />
              </Col>
            )}
          </Row>
        </Card>
        <div className="details_footer">
          <Space size={'large'}>
            <Button type="primary" htmlType="submit" id="btnSubmit">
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
      </ProForm>
      {/**
       *
       * 详细说明可以查看 http://nseconfig.backend.fat78.qa.nt.ctripcorp.com/swagger-ui/#/%E8%84%9A%E6%9C%AC%E7%9B%B8%E5%85%B3%E6%8E%A5%E5%8F%A3/parseUsingPOST
       * visible 控制模态框显示隐藏变量
       * setVisible  控制模态框显示隐藏方法,取消时,内部会调用 setVisible(false),关闭
       * scriptInfo 脚本信息
       * {
       *  "sceneType": "Attribute",
       * "scriptBody": "string",
       * "scriptNo": "string",
       * "scriptType": "JAVA"
       * }
       *
       * inputParams 入参信息
       *
       * [
       *  {
       *   "dataType": "BOOLEAN",
       *   "paramName": "string",
       *   "value": "string"
       *  }
       *  ]
       */}
      <ModalTest
        visible={isModalVisible}
        setVisible={setIsModalVisible}
        scriptInfo={scriptInfo}
        inputParams={inputParams}></ModalTest>
    </div>
  )
}
export default MyHocPage(Index)
