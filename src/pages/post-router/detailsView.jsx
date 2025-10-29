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
  notification,
} from 'antd'
import ProDescriptions from '@ant-design/pro-descriptions'

import ProForm, { ProFormText, ProFormSelect, ProFormTextArea } from '@ant-design/pro-form'
import { CodeEditor } from '@/components/CodeEditor'
import { compile, parse } from '@/services/script'
import { useSelector } from 'react-redux'
import { save, getDetail } from '@/services/post-routing'
import { ModalTest } from '@/components/ScriptTest/index'
import TabItem from '@/pages/basicconfig/eventpoint/editNormalizeRule/components/TabItem'
import { useAsyncEffect, useSetState } from 'ahooks'
import { getAllScenesInCp } from '@/services/cp-manager/attrbute-script'
import CommonHistoryList from '@/components/CommonHistoryList'
import { getAuthDomainKey } from '@/utils'
import { getCookie, querystring } from '@ctrip/nfes-util'
import { isCanOption } from '@/utils/member'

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
    query: { ruleNo, type, ruleVersion },
  } = props
  const roles = useSelector(({ common }) => common?.userInfo?.roles || [])

  const eventPointSelect = useSelector(({ common }) => common?.eventPointWrite?.writeList)
  const authDomainKey = getAuthDomainKey() //取风险域的key名

  const workDomain = JSON.parse(decodeURIComponent(getCookie(authDomainKey))).code

  const [form] = Form.useForm()
  const formRef = useRef()
  const [details, setDetails] = useState({
    ruleNo,
  })
  const [scenes, setScenes] = useState({ list: [], map: {} })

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
    })
    if (res.code === '0') {
      message.success('保存成功')
      goto('/post-routing')
    }
  }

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
  return (
    <div>
      {/* <Card title="基本信息" bordered={false}>
        <ProDescriptions
          labelStyle={{
            width: '120px',
            justifyContent: 'flex-end',
          }}
          dataSource={details}
          column={1}
          columns={[
            {
              title: '名称',
              dataIndex: 'ruleNo',
              copyable: true,
            },
            {
              title: '接入点',
              dataIndex: 'epNo',
              ellipsis: true,
              valueEnum: scenes.map,
            },
            {
              title: '场景',
              dataIndex: 'sceneCodes',
              valueType: 'select',
            },
          ]}></ProDescriptions>
      </Card> */}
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
                rules={[{ required: true, message: '请输入' }]}
                disabled
              />
            </Col>
            <Col span={24}>
              <FormItem label="接入点:" name="epNo" rules={[{ required: true, message: '请选择' }]}>
                <Select
                  placeholder="请选择"
                  showSearch
                  style={{ width: '100%' }}
                  allowClear
                  disabled
                  onChange={async (value) => {
                    handleScenesInCp(value)
                    // const { list,map} = await getAllScenesForCPS({epNos:[value],ruleNo:'',ruleType:''})
                    // console.log("list--",list,map)
                    // setScenes({list,map})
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
                disabled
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
                disabled
                valueEnum={{ SYNC: '正式', ASYNC: '观察' }}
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
                  side={false}
                  originalScript={details?.scriptContent}
                  // historyList={historyList}
                  historyType="postRoute"
                  ruleNo={details?.ruleNo}
                  onTest={onTest}
                  onCompile={onCompile}></CodeEditor>
              </FormItem>
            </Col>
          </Row>
        </Card>
        <CommonHistoryList
          historyType="POST_ROUTE"
          ruleNo={details?.ruleNo}
          editAuth={isCanOption(roles, ['post_route:edit', 'B00000057'])}
        />
        <div className="details_footer">
          <Space size={'large'}>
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
