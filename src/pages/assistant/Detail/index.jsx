import React, { useState, useEffect, useRef } from 'react'
import { Form, Card, Row, Col, Space, Button, message, notification, Modal } from 'antd'

import ProForm, {
  ProFormText,
  ProFormSelect,
  ProFormTextArea,
  ProFormSwitch,
  ProFormDigit,
  ProFormList,
  ProFormGroup,
  ProFormDependency,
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
              <ProFormText
                name="categoryName"
                label="分类名称"
                placeholder="请输入函数名称"
                rules={[{ required: true, message: '请输入函数名称' }]}
                disabled={type === 'edit'}
              />
            </Col>

            <Col span={24}>
              <ProFormText
                name="description"
                label="分类描述"
                placeholder="请输入函数描述"
                rules={[{ required: true, message: '请输入函数描述' }]}
              />
            </Col>

            <Col span={24}>
              <ProFormList
                name="openingQuestions"
                label="开场问题"
                // rules={[{ required: true, message: '这是必填项' }]}
                copyIconProps={false}
                // creatorButtonProps={false}
                // deleteIconProps={false}
                // {...layout}
              >
                <ProFormText
                  name="sourceFieldPath"
                  className="w-full"
                  placeholder="请输入开场问题"
                  rules={[{ required: true, message: '请输入' }]}
                />
              </ProFormList>
            </Col>
            <Col span={24}>
              <ProFormDigit name="priority" label="优先级" />
            </Col>
          </Row>
        </Card>
        <Card title="授权配置">
          <Row>
            <Col span={24}>
              <ProFormSelect
                name="workflowPlatform"
                label="工作流平台"
                placeholder="请选择返回类型"
                options={dataTypeOpt}
                rules={[{ required: true, message: '请选择返回类型' }]}
              />
            </Col>
            <Col span={24}>
              <ProFormText
                name="workflowConfig"
                label="工作流地址"
                placeholder="请输入函数描述"
                rules={[{ required: true, message: '请输入函数描述' }]}
              />
            </Col>
            <ProFormDependency name={['workflowPlatform']}>
              {({ workflowPlatform }) => {
                if (workflowPlatform == '1') {
                  return (
                    <>
                      <Col span={24}>
                        <ProFormText
                          name="domainCategoryName"
                          label="App ID"
                          placeholder=""
                          rules={[{ required: true, message: '不能为空' }]}
                        />
                      </Col>
                      <Col span={24}>
                        <ProFormText
                          name="domainCategoryName"
                          label="App Secret"
                          placeholder=""
                          rules={[{ required: true, message: '不能为空' }]}
                        />
                      </Col>
                    </>
                  )
                } else {
                  return (
                    <>
                      <Col span={24}>
                        <ProFormText
                          name="name"
                          label="API密钥"
                          placeholder=""
                          rules={[{ required: true, message: '不能为空' }]}
                        />
                      </Col>
                    </>
                  )
                }
              }}
            </ProFormDependency>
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
    </div>
  )
}

export default withNavigation(Detail)
