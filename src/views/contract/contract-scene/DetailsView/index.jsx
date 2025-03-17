import React, { useState } from 'react'
import {
  Form,
  Card,
  Row,
  Col,
  Select,
  Input,
  Space,
  Button,
  message,
  Modal,
  Tabs,
} from 'antd'
import ProForm from '@ant-design/pro-form'
const { TextArea } = Input
import { useSetState } from 'ahooks'
import { CodeEditor } from '@/components/CodeEditor'
import { ModalTest } from '@/components/ScriptTest/index'
import { Expression } from '@/components/index'
import { EditTableScene } from '../../component'
import { querystring } from '@ctrip/nfes-util'
import { checkQualified } from '@/utils/common'
import { compile, parse } from '@/services/script'
import { convertStrToExpression } from '@/utils/expression'
import CommonHistoryList from '@/components/CommonHistoryList'
import { generateUUID } from '@/utils'
import { isCanOption } from '@/utils/member'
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
    sm: { span: 23 },
  },
}

const Details = (props) => {
  const { query, goto, roles } = props
  let { type } = query

  const loopDataSource = (data) => {
    return data.map((item) => {
      const id = item.id || generateUUID()
      if (item.children?.length > 0) {
        const newChildren = loopDataSource(item.children)
        return {
          ...item,
          id,
          required: item.required ? 'Y' : 'N',
          children: newChildren,
        }
      } else {
        return {
          ...item,
          id,
          required: item.required ? 'Y' : 'N',
          disabled: true,
        }
      }
    })
  }
  const processInputValidators = (processedFields) => {
    if (!processedFields) return []
    return processedFields.map(field => {
      const hasChildren = Object.prototype.hasOwnProperty.call(field, 'children')
      const { validatorConfigs, ...restField } = field
      const result = { ...restField }
      if (validatorConfigs && Object.keys(validatorConfigs).length > 0) {
        const [validateType] = Object.keys(validatorConfigs)
        const paramsArray = validatorConfigs[validateType] || []
        result.validate = validateType
        result.params = paramsArray
      }
      if (hasChildren) {
        result.children = processInputValidators(field.children)
      }
      return result
    })
  }
  const [details, setDetail] = useState(() => {
    const requestFields = processInputValidators(props.details.requestFields || [])
    const resultFields = processInputValidators(props.details.resultFields || [])
    return {
      ...props.details,
      condition: props.details.condition ? convertStrToExpression(props.details.condition) : {},
      requestFields: loopDataSource(requestFields || []),
      resultFields: loopDataSource(resultFields || []),
    }
  })
  const [form] = Form.useForm()
  const [isModalVisible, setIsModalVisible] = useState(false)
  const [scriptInfo, setScriptInfo] = useSetState({
    sceneType: 'CONTRACT',
    scriptBody: '',
    scriptNo: '',
    scriptType: 'JAVA',
    valueType: null,
    ruleNo: type == 'edit' ? querystring('ruleNo', location.href) : '',
    ruleVersion: querystring('version', location.href),
  })
  const [inputParams, setInputParams] = useState([])



  /**
   * 编译
   * @param {String} value  编辑器输入得内容
   */
  const onCompile = async (value, sceneType) => {
    const valueType = await form.getFieldValue('dataType')
    setScriptInfo({
      valueType: valueType || null,
    })
    let res = await parse({
      ...scriptInfo,
      sceneType,
      scriptBody: value,
      valueType: valueType || null,
    })
    if (res.code === '0') {
      let res2 = await compile({
        ...scriptInfo,
        sceneType,
        scriptBody: value,
        paramDtoList: res.body.paramDtoList,
        valueType: valueType || null,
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
    const valueType = await form.getFieldValue('dataType')
    setScriptInfo({
      valueType: valueType || null,
    })
    let res = await parse({
      ...scriptInfo,
      sceneType,
      scriptBody: value,
      valueType: valueType || null,
    })
    if (res.code === '0') {
      let res2 = await compile({
        ...scriptInfo,
        sceneType,
        scriptBody: value,
        paramDtoList: res.body.paramDtoList,
        valueType: valueType || null,
      })
      if (res2.code === '0') {
        // message.success('编译成功!')
        setInputParams(res?.body?.paramDtoList)
        setScriptInfo({
          scriptBody: value,
          sceneType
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
        initialValues={{
          ...details,

        }}>
        <Card title="基础信息">
          <Row gutter={16}>
            <Col span={24}>
              <FormItem
                label="接入点:"
                name="epNo"
                rules={[{ required: true, message: '请选择接入点' }]}>
                <Select
                  placeholder="请选择接入点"
                  showSearch
                  style={{ width: '100%' }}
                  allowClear
                  disabled={true}
                >
                </Select>
              </FormItem>
            </Col>
            <Col span={24}>
              <FormItem
                label="契约编码:"
                name="configNo"
                rules={[
                  { required: true, message: '请输入契约编码' },
                  { validator: checkQualified },
                ]}>
                <Input disabled={true} />
              </FormItem>
            </Col>
            <Col span={24}>
              <FormItem label="父级契约编码:" name="parentConfigNo">
                <Select
                  placeholder="父级契约编码"
                  showSearch
                  style={{ width: '100%' }}
                  allowClear
                  disabled={true}
                ></Select>
              </FormItem>
            </Col>
            <Col span={24}>
              <FormItem
                label="业务契约描述:"
                name="desc"
                rules={[{ required: true, message: '请输入业务契约描述' }]}>
                <TextArea placeholder="请输入业务契约描述" rows={4} maxLength={256} disabled={true} />
              </FormItem>
            </Col>
          </Row>
        </Card>
        <Card title="条件配置">
          <FormItem name="condition" {...formItemLayout}>
            <Expression title="" name="scene" type={"view"} />
          </FormItem>
        </Card>
        <Card title="字段配置">
          <Tabs
            defaultActiveKey="1"
            type="card"
            items={[
              {
                label: '入参配置',
                key: '1',
                children: (
                  <div>
                    <FormItem label="" name="requestFields" {...formItemLayout}>
                      <EditTableScene
                        validateType="REQUEST"
                        query={query}
                        epNo={details.epNo}
                        type={"view"}
                      />
                    </FormItem>
                    <FormItem
                      label=""
                      name="requestScriptBody"
                      {...formItemLayout}
                      rules={[{ required: false }]}>
                      <CodeEditor
                        side={false}
                        onCompile={(value) => { onCompile(value, 'REQUEST_CONTRACT') }}
                        onTest={(value) => { onTest(value, 'REQUEST_CONTRACT') }}
                        // showHead={false}
                        historyType="BIZ_SCENE_CONTRACT"
                        originalScript={details?.requestScriptBody}
                        ruleNo={details?.configNo}
                      />
                    </FormItem>
                  </div>
                ),
              },
              {
                label: '出参配置',
                key: '2',
                children: (
                  <div>
                    <FormItem label="" name="resultFields" {...formItemLayout}>
                      <EditTableScene
                        validateType="RESPONSE"
                        query={query}
                        epNo={details.epNo}
                        type={"view"}
                      />
                    </FormItem>
                    <FormItem
                      label=""
                      name="resultScriptBody"
                      {...formItemLayout}
                      rules={[{ required: false }]}>
                      <CodeEditor
                        side={false}
                        onCompile={(value) => { onCompile(value, 'RESULT_CONTRACT') }}
                        onTest={(value) => { onTest(value, 'RESULT_CONTRACT') }}
                        // showHead={false}
                        historyType="BIZ_SCENE_CONTRACT"
                        originalScript={details?.resultScriptBody}
                        ruleNo={details?.configNo}
                      />
                    </FormItem>
                  </div>
                ),
              },
            ]}
          />
        </Card>
        <div className={styles.fmDetails_footer}>
          <div className={styles.fmDetails_footer_left}></div>
          <Space size={'large'}>
            <Button
              type="primary"
              onClick={() => {
                goto('/business-contract/scene')
              }}>
              返回列表页
            </Button>
          </Space>
        </div>
      </ProForm>
      <CommonHistoryList
        historyType="BIZ_SCENE_CONTRACT"
        ruleNo={details?.configNo}
        editAuth={isCanOption(roles, ['B00000274'])}
      />
      <ModalTest
        visible={isModalVisible}
        setVisible={setIsModalVisible}
        scriptInfo={scriptInfo}
        inputParams={inputParams}></ModalTest>
    </div>
  )
}

export default Details
