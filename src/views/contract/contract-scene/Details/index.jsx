import React, { useState, useCallback, useEffect, useRef } from 'react'
import { useSelector } from 'react-redux'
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
  notification,
  TreeSelect,
  Modal,
  Tabs,
} from 'antd'
import { ExclamationCircleOutlined } from '@ant-design/icons'
import ProForm, { ProFormList, ProFormSelect, ProFormText } from '@ant-design/pro-form'
const { TextArea } = Input
import { connect } from 'react-redux'
import { useSetState } from 'ahooks'
import { CodeEditor } from '@/components/CodeEditor'
import { ModalTest } from '@/components/ScriptTest/index'
import { Expression } from '@/components/index'
import { EditTableScene, History } from '../../component'
import { save, queryList,validateEnum } from '@/services/business-contract/bizScene'
import { querystring } from '@ctrip/nfes-util'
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
    sm: { span: 23 },
  },
}

const Details = (props) => {
  const { query, goto } = props
  let { type} = query
  const [details, setDetail] = useState(() => {
    return {
      ...props.details,
      condition: props.details.condition ? JSON.parse(props.details.condition) : {},
      requestFields:props.details.requestFields || [],
      resultFields:props.details.resultFields || [],
    }
  })
  const [currentEpNo,setEpNo]=useState(props.details.epNo || '')
  const [form] = Form.useForm()
  const eventPointWrite = useSelector(({ common }) => common?.eventPointWrite)
  const [fieldsData, setFieldsData] = useState([])
  const [faScene, setFaScene] = useState([])
  const inputTableRef = useRef()
  const [isModalVisible, setIsModalVisible] = useState(false)
  const [scriptInfo, setScriptInfo] = useSetState({
    sceneType: 'CONTRACT',
    scriptBody: '',
    scriptNo: '',
    scriptType: 'JAVA',
    valueType: null,
    ruleNo: type == 'edit' ? querystring('configNo', location.href) : '',
    ruleVersion: querystring('version', location.href),
  })
  const [inputParams, setInputParams] = useState([])

  useEffect(() => {
    const initData = async () => {
      const result = await queryList({ pageNo: 1, pageSize: 10000 })
      console.log('result', result)
      if (result.code == '0') {
        const father = result.body.data.map((item) => {
          return {
            value: item.configNo,
            label: `${item.configNo}(${item.desc})`,
          }
        })
        setFaScene(father)
      }
    }
    initData()
  }, [])
  const submit = async (values) => {
    let param = {
      epNo: values.epNo,
      path: values.parentConfigNo ? `${values.parentConfigNo}.${values.configNo}` : values.configNo,
      configNo: values.configNo,
      desc: values.desc,
      condition: JSON.stringify(values.condition),
      requestFields:values.requestFields || [],
      requestScriptBody: values.requestScriptBody,
      resultFields:values.resultFields || [],
      resultScriptBody:values.resultScriptBody || ""
    }
    if (type == 'edit') {
      param['id'] = details.id
    }
    const result = await save(param)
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
          goto('/business-contract/scene')
        }
      },
    })
  }
  const loopConvertField=(data)=>{
    const loopData=(data,parentItem)=>{
      return  data.map((row)=>{
        if( row?.children?.length > 0){
          const newChildren=loopData(row.children,row)
          return {
            ...row,
            id:row.id.indexOf('add_')>-1?null:row.id, //纯新增的时候行号前有add_前缀，提交给后端时去掉，后端根据id来判断是新增还是修改
            path:row.level>0?`${parentItem.name}.${row.name}`:row.name,
            required:row.required=='Y'?true:false,
            children:newChildren
          }
        }else{
          return {
            ...row,
            id:row.id.indexOf('add_')>-1?null:row.id, //纯新增的时候行号前有add_前缀，提交给后端时去掉，后端根据id来判断是新增还是修改
            required:row.required=='Y'?true:false,
            path:row.level>0?`${parentItem.name}.${row.name}`:row.name
          }
        }

       })
    }
    const newdata=loopData(data)
    return newdata
  }

  /**
   * 编译
   * @param {String} value  编辑器输入得内容
   */
  const onCompile = async (value) => {
    const valueType = await form.getFieldValue('dataType')
    setScriptInfo({
      valueType: valueType || null,
    })
    let res = await parse({
      ...scriptInfo,
      scriptBody: value,
      valueType: valueType || null,
    })
    if (res.code === '0') {
      let res2 = await compile({
        ...scriptInfo,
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
  const onTest = async (value) => {
    const valueType = await form.getFieldValue('dataType')
    setScriptInfo({
      valueType: valueType || null,
    })
    let res = await parse({
      ...scriptInfo,
      scriptBody: value,
      valueType: valueType || null,
    })
    if (res.code === '0') {
      let res2 = await compile({
        ...scriptInfo,
        scriptBody: value,
        paramDtoList: res.body.paramDtoList,
        valueType: valueType || null,
      })
      if (res2.code === '0') {
        // message.success('编译成功!')
        setInputParams(res?.body?.paramDtoList)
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
        }}
        onFinish={submit}>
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
                  disabled={type == 'edit'}
                  onChange={async(val)=>{
                    const result = await queryList({ pageNo: 1, pageSize: 10000,epNo:val })
                    if (result.code == '0') {
                      const father = result.body.data.map((item) => {
                        return {
                          value: item.configNo,
                          label: `${item.configNo}(${item.desc})`,
                        }
                      })
                      setFaScene(father)
                    }
                    setEpNo(val)
                  }}
                  >
                  {eventPointWrite?.writeList?.map((v) => {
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
                label="契约编码:"
                name="configNo"
                rules={[
                  { required: true, message: '请输入契约编码' },
                  { validator: checkQualified },
                ]}>
                <Input />
              </FormItem>
            </Col>
            <Col span={24}>
              <FormItem label="父级契约编码:" name="parentConfigNo">
                <Select
                  placeholder="父级契约编码"
                  showSearch
                  options={faScene}
                  style={{ width: '100%' }}
                  allowClear></Select>
              </FormItem>
            </Col>
            <Col span={24}>
              <FormItem
                label="业务契约描述:"
                name="desc"
                rules={[{ required: true, message: '请输入业务契约描述' }]}>
                <TextArea placeholder="请输入业务契约描述" rows={4} maxLength={256} />
              </FormItem>
            </Col>
          </Row>
        </Card>
        <Card title="条件配置">
          <FormItem name="condition" {...formItemLayout}>
            <Expression title="" name="scene" type={type} />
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
                forceRender:true,
                children: (
                  <div>
                    <FormItem label="" name="requestFields" {...formItemLayout}>
                      <EditTableScene
                        tableRef={inputTableRef}
                        validateType="REQUEST"
                        query={query}
                        epNo={currentEpNo}
                        form={form}
                      />
                    </FormItem>
                    <FormItem
                      label=""
                      name="requestScriptBody"
                      {...formItemLayout}
                      rules={[{ required: false }]}>
                      <CodeEditor
                        side={false}
                        onCompile={onCompile}
                        onTest={onTest}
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
                forceRender:true,
                children: (
                  <div>
                    <FormItem label="" name="resultFields" {...formItemLayout}>
                      <EditTableScene
                        tableRef={inputTableRef}
                        validateType="RESPONSE"
                        query={query}
                        fieldsData={fieldsData}
                        epNo={currentEpNo}
                      />
                    </FormItem>
                    <FormItem
                      label=""
                      name="resultScriptBody"
                      {...formItemLayout}
                      rules={[{ required: false }]}>
                      <CodeEditor
                        side={false}
                        onCompile={onCompile}
                        onTest={onTest}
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
        {/* <Card title="字段配置">
          <EditTableScene
            tableRef={inputTableRef}
            validateType="REQUEST"
            query={query}
            fieldsData={fieldsData}
          />
        </Card> */}
        {/* <Card title="脚本信息">
          <FormItem
            label=""
            name="scriptBody"
            {...formItemLayout}
            rules={[{ required: true, message: '请输入脚本信息' }]}>
            <CodeEditor
              side={false}
              onCompile={onCompile}
              onTest={onTest}
              // showHead={false}
              historyType="BIZ_CONTRACT_SCENE"
              originalScript={details?.valueScript}
              ruleNo={details?.configKey}
            />
          </FormItem>
        </Card> */}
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
                goto('/business-contract/contract-scene')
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
        inputParams={inputParams}></ModalTest>
    </div>
  )
}

export default Details
