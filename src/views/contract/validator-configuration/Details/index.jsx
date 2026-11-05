import React, { useState, useEffect, useMemo } from 'react'
import { Form, Card, Row, Col, Input, Space, Button, message, Modal, Select, Alert } from 'antd'
import { PlusOutlined, MinusCircleOutlined } from '@ant-design/icons'
import ProForm from '@ant-design/pro-form'
const { TextArea } = Input
import { useSetState } from 'ahooks'
import { CodeEditor } from '@/components/CodeEditor'
import ModalTest from '@/components/ScriptTest/ValidatorTest'
import { save, getTypeCheckBox } from '@/services/business-contract/validator-configuration'
import { checkQualified } from '@/utils/common'
import { compile, parse } from '@/services/script'
import styles from './index.module.scss'

const FormItem = Form.Item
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
const formItemLayout = {
  labelCol: {
    xs: { span: 3 },
    sm: { span: 1 },
  },
  wrapperCol: {
    xs: { span: 21 },
    sm: { span: 24 },
  },
}

const Details = (props) => {
  const { query, goto, details } = props

  let { type, ruleNo = '', ruleVersion = '' } = query
  const [form] = Form.useForm()
  console.log('🚀 ~ Details ~ ruleNo:', ruleNo)
  const [isModalVisible, setIsModalVisible] = useState(false)
  const [scriptInfo, setScriptInfo] = useSetState({
    sceneType: 'VALIDATOR',
    scriptBody: '',
    scriptNo: '',
    scriptType: 'JAVA',
    ruleNo: ruleNo,
    ruleVersion: ruleVersion,
  })
  console.log('🚀 ~ Details ~ scriptInfo:', scriptInfo)
  const [inputParams, setInputParams] = useState([])
  const [typeEnum, setTypeEnum] = useState([])

  const processedDetails = useMemo(() => {
    if (!details) return {}

    const constantParams = details.params?.filter((item) => item.type === 'constant') || []

    const expressionParams = details.params?.filter((item) => item.type === 'expression') || []

    return {
      ...details,
      constantParams,
      expressionParams,
    }
  }, [details])

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await getTypeCheckBox()
        if (res.code === '0') {
          setTypeEnum(res.body)
        }
      } catch (error) {
        console.log('🚀 ~ fetchData ~ error:', error)
      }
    }
    fetchData()
  }, [])

  const submit = async (values) => {
    const mergedParams = [...(values.constantParams || []), ...(values.expressionParams || [])]

    const submitValues = {
      ...values,
      params: mergedParams,
    }
    delete submitValues.constantParams
    delete submitValues.expressionParams

    if (type === 'edit') {
      submitValues.id = details.id
    }

    const result = await save(submitValues)
    let resMsg = ''
    if (result.code == '0') {
      resMsg = result.message || '保存成功'
    } else {
      resMsg = result.message || '保存失败'
    }
    Modal.info({
      title: '保存结果',
      content: <div>{resMsg}</div>,
      onOk() {
        if (result.code == '0') {
          goto('/validator-configuration')
        }
      },
    })
  }

  /**
   * 编译
   * @param {String} value  编辑器输入得内容
   */
  const onCompile = async (value, sceneType) => {
    let res = await parse({
      ...scriptInfo,
      sceneType,
      scriptBody: value,
    })
    if (res.code === '0') {
      let res2 = await compile({
        ...scriptInfo,
        sceneType,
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
   *@param {String} value  编辑器输入得内容
   */
  const onTest = async (value, sceneType) => {
    let res = await parse({
      ...scriptInfo,
      sceneType,
      scriptBody: value,
    })
    if (res.code === '0') {
      let res2 = await compile({
        ...scriptInfo,
        sceneType,
        scriptBody: value,
        paramDtoList: res.body.paramDtoList,
      })
      if (res2.code === '0') {
        // message.success('编译成功!')
        const constantParams = form.getFieldValue('constantParams') || []
        const expressionParams = form.getFieldValue('expressionParams') || []
        const allParams = [...constantParams, ...expressionParams]
        setInputParams([
          {
            paramName: 'java.lang.Object',
            dataType: 'OBJECT',
          },
          {
            paramName: '[Ljava.lang.String;',
            dataType: 'STRING',
          },
          {
            paramName: '[Ljava.lang.Object;',
            dataType: 'STRING',
          },
          {
            paramName: 'errorMessageTemplate',
            dataType: 'STRING',
            value: form.getFieldValue('errorMessageTemplate'),
          },
        ])
        setScriptInfo({
          scriptBody: value,
          sceneType,
          allParams, // 添加合并后的参数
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
  return (
    <div className={styles.fmDetails}>
      <ProForm
        layout="horizontal"
        labelAlign="right"
        submitter={false}
        form={form}
        {...layout}
        initialValues={processedDetails}
        onFinish={submit}>
        <Card title="基础信息">
          <Row gutter={16}>
            <Col span={24}>
              <FormItem
                label="配置编码:"
                name="configNo"
                rules={[
                  { required: true, message: '请输入配置编码' },
                  { validator: checkQualified },
                ]}>
                <Input />
              </FormItem>
            </Col>
            <Col span={24}>
              <FormItem
                label="配置描述:"
                name="desc"
                rules={[{ required: true, message: '请输入配置描述' }]}>
                <Input />
              </FormItem>
            </Col>
            <Col span={24}>
              <FormItem
                label="校验器类型:"
                name="validatorType"
                rules={[{ required: true, message: '请输入校验器类型' }]}>
               <Select
               options={[{label:"枚举校验",value:"ENUM"},{label:"格式校验",value:"FORMAT"}]}
               />
              </FormItem>
            </Col>
          </Row>
        </Card>
        <Card title="校验器配置">
          <Row gutter={16}>
            <Col span={24}>
              <FormItem
                label="适用类型:"
                name="type"
                rules={[{ required: true, message: '请选择适用类型' }]}>
                <Select options={typeEnum} mode="multiple" allowClear />
              </FormItem>
            </Col>
            <Col span={24}>
              <FormItem label="错误描述模板:">
                <FormItem
                  name="errorMessageTemplate"
                  rules={[{ required: true, message: '请输入错误描述模板' }]}
                  style={{ marginBottom: '2px' }}>
                  <Input />
                </FormItem>
                <Alert
                  message={
                    <span>
                      <span style={{ color: 'red' }}>&#123;path&#125;</span>
                      表示校验字段的路径，
                      <span style={{ color: 'red' }}>&#123;value&#125;</span>
                      表示校验值，
                      <span style={{ color: 'red' }}>&#123;constant0&#125;</span>
                      表示带一个固定值参数，
                      <span style={{ color: 'red' }}>&#123;expression0&#125;</span>
                      表示带一个表达式参数，
                      <span style={{ color: 'red' }}>&#123;expressionValue0&#125;</span>
                      表示带一个表达式对应的值。
                    </span>
                  }
                  type="info"
                  closable
                  showIcon
                  style={{ width: '100%' }}
                />
              </FormItem>
            </Col>
            <Col span={24}>
              <FormItem label="配置输入模版:">
                <FormItem
                  name="validatorDetailTemplate"
                  rules={[{ required: true, message: '请输入配置输入模版' }]}
                  style={{ marginBottom: '2px' }}>
                  <Input />
                </FormItem>
                <Alert
                  message={
                    <span>
                      <span style={{ color: 'red' }}>&#123;path&#125;</span>
                      表示校验字段的路径，
                      <span style={{ color: 'red' }}>&#123;constant0&#125;</span>
                      表示带一个固定值参数，
                      <span style={{ color: 'red' }}>&#123;expression0&#125;</span>
                      表示带一个表达式参数。
                    </span>
                  }
                  type="info"
                  closable
                  showIcon
                  style={{ width: '100%' }}
                />
              </FormItem>
            </Col>
            <Col span={24}>
              <FormItem label="固定值参数:">
                <Form.List name="constantParams">
                  {(fields, { add, remove }) => (
                    <div style={{ display: 'flex', flexDirection: 'column', marginLeft: '20px' }}>
                      {fields.map(({ key, name, ...restField }) => (
                        <Space key={key} align="baseline" size="large">
                          <Form.Item
                            {...restField}
                            name={[name, 'desc']}
                            label="描述"
                            rules={[{ required: true, message: '请输入描述' }]}>
                            <Input />
                          </Form.Item>
                          <Form.Item
                            {...restField}
                            label="样例"
                            name={[name, 'example']}
                            rules={[{ required: true, message: '请输入样例' }]}>
                            <Input />
                          </Form.Item>
                          <Form.Item
                            name={[name, 'type']}
                            initialValue="constant"
                            hidden
                            className='hidden'
                            ></Form.Item>
                          {fields.length > 0 && (
                            <MinusCircleOutlined onClick={() => remove(name)} />
                          )}
                        </Space>
                      ))}
                      <Button
                        type="dashed"
                        onClick={() => add()}
                        disabled={fields.length >= 3}
                        icon={<PlusOutlined />}
                      >
                        添加参数
                      </Button>
                    </div>
                  )}
                </Form.List>
              </FormItem>
              <FormItem label="表达式参数:">
                <Form.List name="expressionParams">
                  {(fields, { add, remove }) => (
                    <div style={{ display: 'flex', flexDirection: 'column', marginLeft: '20px' }}>
                      {fields.map(({ key, name, ...restField }) => (
                        <Space key={key} align="baseline" size="large">
                          <Form.Item
                            {...restField}
                            name={[name, 'desc']}
                            label="描述"
                            rules={[{ required: true, message: '请输入描述' }]}>
                            <Input />
                          </Form.Item>
                          <Form.Item
                            {...restField}
                            label="样例"
                            name={[name, 'example']}
                            rules={[{ required: true, message: '请输入样例' }]}>
                            <Input />
                          </Form.Item>
                          <Form.Item
                            name={[name, 'type']}
                            initialValue="expression"
                            hidden
                            className='hidden'></Form.Item>
                          {fields.length > 0 && (
                            <MinusCircleOutlined onClick={() => remove(name)} />
                          )}
                        </Space>
                      ))}
                      <Button
                        type="dashed"
                        onClick={() => add()}
                        disabled={fields.length >= 3}
                        icon={<PlusOutlined />}
                      >
                        添加参数
                      </Button>
                    </div>
                  )}
                </Form.List>
              </FormItem>
            </Col>
            <Alert
              message={
                <span>
                  在脚本可使用
                  <span style={{ color: 'red' }}>$value</span>
                  表示校验值，
                  <span style={{ color: 'red' }}>$constant[0]</span>
                  表示第一个固定值参数，
                  <span style={{ color: 'red' }}>$expressionValue[1]</span>
                  表示第一个表达式参数，对应的值，
                  <span style={{ color: 'red' }}>$validatorResult</span>
                  表示结果是否通过(true/false)
                </span>
              }
              type="info"
              closable
              showIcon
              style={{ width: '100%', margin: '0 8px' }}
            />
            <Col span={24}>
              <FormItem
                label=""
                name="scriptContent"
                {...formItemLayout}
                rules={[{ required: false }]}>
                <CodeEditor
                  side={false}
                  onCompile={(value) => {
                    onCompile(value, 'VALIDATOR')
                  }}
                  onTest={(value) => {
                    onTest(value, 'VALIDATOR')
                  }}
                  // showHead={false}
                  historyType="VALIDATOR"
                  originalScript={details?.requestScriptBody}
                  ruleNo={details?.configNo}
                />
              </FormItem>
            </Col>
          </Row>
        </Card>
        {type === 'edit' && (
          <>
            <Card>
              <Row gutter={16}>
                <Col span={24}>
                  <FormItem
                    label="变更描述:"
                    name="comment"
                    rules={[{ required: true, message: '请输入变更描述' }]}>
                    <TextArea placeholder="请输入备注" rows={4} maxLength={256} />
                  </FormItem>
                </Col>
              </Row>
            </Card>
          </>
        )}

        <div className={styles.fmDetails_footer}>
          <div className={styles.fmDetails_footer_left}></div>
          <Space size={'large'}>
            <Button type="primary" htmlType="submit">
              保存
            </Button>
            <Button
              type="primary"
              onClick={() => {
                goto('/validator-configuration')
              }}>
              返回列表页
            </Button>
          </Space>
        </div>
      </ProForm>
      <ModalTest
        visible={isModalVisible}
        setVisible={setIsModalVisible}
        scriptInfo={scriptInfo}
        inputParams={inputParams}
        params={scriptInfo.allParams || []}></ModalTest>
    </div>
  )
}

export default Details
