import React, { useState, useEffect, useRef } from 'react'
import { Form, Card, Row, Col, Space, Button, message, notification, Modal } from 'antd'

import ProForm, {
  ProFormText,
  ProFormSelect,
  ProFormTextArea,
  ProFormSwitch,
} from '@ant-design/pro-form'
// import { MinusCircleOutlined, PlusOutlined } from '@ant-design/icons'

import Params from '@/components/ExServiceMeter/Params'
import { ModalTest } from '@/components/ScriptTest/index'

import { querystring } from '@ctrip/nfes-util'
import { create, edit, view } from '@/services/func'
import { compile } from '@/services/script'
import styles from './index.module.scss'

import { CodeEditor } from '@/components/CodeEditor'
import { useSelector } from 'react-redux'
// import { query } from '@/services/tagManager'
import { useAsyncEffect, useSetState, useLockFn } from 'ahooks'
import { getDetail } from '@/services/feature-manage'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { withNavigation } from '@/components/BasePage'
import ProFormBeforeText from '@/components/ProFormBeforeText'

const FormItem = Form.Item
const layout = {
  labelCol: {
    span: 2,
  },
  wrapperCol: {
    span: 10,
  },
}

const customLayout = {
  labelCol: {
    span: 2,
  },
  wrapperCol: {
    span: 22,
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

let typeOpt = {
  STRING: '字符串',
  DOUBLE: '浮点数',
  LONG: '整数',
  BOOLEAN: '布尔',
}
function Detail(props) {
  const { goto } = props
  const [form] = Form.useForm()

  const formRef = useRef()

  // 表单当前值供 CodeEditor 补全使用（新建时用户已填的参数也参与补全）
  const funcName = Form.useWatch('funcName', form)
  const funcDesc = Form.useWatch('funcDesc', form)
  const returnType = Form.useWatch('returnType', form)

  const [searchParams] = useSearchParams()
  const type = searchParams.get('type')
  const [details, setDetails] = useState({
    useContextClass: false,
  })
  const dataTypeOpt = useSelector(({ common, user }) => {
    return common?.featureList?.featureEnum
  })

  const [scriptInfo, setScriptInfo] = useSetState({
    sceneType: 'Function',
    scriptBody: '',
    scriptNo: '',
    scriptType: 'JAVA',
    ruleNo: type == 'edit' ? querystring('ruleNo', location.href) : '',
    ruleVersion: querystring('ruleVersion', location.href),
  })
  const [inputParams, setInputParams] = useState([])

  useAsyncEffect(async () => {
    const ruleNo = searchParams.get('ruleNo')
    if (ruleNo) {
      const { body } = await view({
        ruleNo,
        ruleVersion: searchParams.get('ruleVersion'),
      })
      setDetails(body || {})
      form.setFieldsValue({ ...body, comment: '', useContextClass: body.useContextClass || false })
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

  /**
   *
   * @param {String} editorVal  编辑器输入得内容
   */
  const onTest = async (editorVal) => {
    if (formRef.current) {
      let validateParams = await formRef.current.validateFields([
        'fname',
        'funcDesc',
        'funcName',
        'scriptBody',
        'inputs',
        'returnType',
      ])
      console.log(validateParams)
      setScriptInfo({ scriptBody: editorVal })
      setScriptInfo({ valueType: validateParams.returnType })
      setInputParams(validateParams.inputs || [])
      let res = await compile({
        ...scriptInfo,
        scriptBody: editorVal,
        paramDtoList: validateParams.inputs,
        valueType: validateParams.returnType,
      })
      if (res.code != '0') {
        Modal.error({
          width: '50%',
          title: '编译失败',
          content: <pre className="code">{res.message}</pre>,
        })
        return false
      }
      setIsModalVisible(true)
      console.log('test', inputParams)
    }
  }
  /**
   *编译
   * @param {String} editorVal  编辑器输入得内容
   */
  const onCompile = async (editorVal) => {
    if (formRef.current) {
      let validateParams = await formRef.current.validateFields([
        'fname',
        'funcDesc',
        'funcName',
        'scriptBody',
        'inputs',
        'returnType',
      ])

      let res = await compile({
        ...scriptInfo,
        scriptBody: editorVal,
        paramDtoList: validateParams.inputs,
        valueType: validateParams.returnType,
      })
      if (res.code === '0') {
        message.success('编译成功')

        console.log('compile', validateParams.inputs)
      } else {
        Modal.error({
          width: '50%',
          title: '编译失败',
          content: <pre className="code">{res.message}</pre>,
        })
        // notification['error']({
        //   message: '编译!!!',
        //   description: res.message,
        //   duration: 6,
        //   key: 'compileError',
        // })
      }
    }
  }

  // done()

  const [isModalVisible, setIsModalVisible] = useState(false)

  return (
    <div className={styles.fmDetails}>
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
              <ProFormBeforeText
                name="funcName"
                label="函数名称"
                placeholder="请输入函数名称"
                rules={[{ required: true, message: '请输入函数名称' }]}
                disabled={type === 'edit'}
              />
            </Col>

            <Col span={24}>
              <ProFormText
                name="funcDesc"
                label="函数描述"
                placeholder="请输入函数描述"
                rules={[{ required: true, message: '请输入函数描述' }]}
              />
            </Col>

            <Col span={24}>
              <ProFormSelect
                options={dataTypeOpt}
                // options={[]}
                name="returnType"
                label="函数返回值类型"
                placeholder="请选择函数返回值类型"
                rules={[{ required: true, message: '不能为空' }]}
                disabled={type === 'edit'}
              />
            </Col>
            <Col span={24}>
              <ProFormSwitch
                name="useContextClass"
                label="是否使用上下文"
                checkedChildren="是"
                unCheckedChildren="否"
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
        <Card title="配置信息">
          <Row>
            <Col span={24}>
              <ProForm.Item
                label="入参配置:"
                name="fname"
                {...customLayout}
                wrapperCol={{
                  span: 22,
                }}
                rules={[
                  {
                    validator: async (rule, value) => {
                      //
                    },
                  },
                ]}>
                <Params
                  name="inputs"
                  defaultLayout={false}
                  localOpt={true}
                  checkEmpty={false}
                  showAbnormal
                />
              </ProForm.Item>
            </Col>

            <Col span={24}>
              <ProForm.Item
                label="实现逻辑:"
                name="scriptBody"
                rules={[{ required: true, message: '请输入实现逻辑' }]}
                {...scriptLayout}
                wrapperCol={{
                  span: 22,
                }}>
                <CodeEditor
                  side={false}
                  originalScript={details?.scriptBody}
                  // historyList={historyList}
                  historyType="FUNCTION"
                  ruleNo={details?.funcName ?? funcName}
                  onTest={onTest}
                  onCompile={onCompile}
                  configName={details?.funcName ?? funcName}
                  configDesc={details?.funcDesc ?? funcDesc}
                  configDataType={details?.returnType ?? returnType}
                />
              </ProForm.Item>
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
        <div className={styles.fmDetails_footer}>
          <div className={styles.fmDetails_footer_left}></div>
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

export default withNavigation(Detail)
