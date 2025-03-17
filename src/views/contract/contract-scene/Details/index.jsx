import React, { useState, useEffect, useRef } from 'react'
import { UploadOutlined } from '@ant-design/icons'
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
  TreeSelect,
  Modal,
  Tabs,
  Upload,
} from 'antd'
import ProForm from '@ant-design/pro-form'
const { TextArea } = Input
import { useSetState } from 'ahooks'
import { CodeEditor } from '@/components/CodeEditor'
import { ModalTest } from '@/components/ScriptTest/index'
import { Expression } from '@/components/index'
import { EditTableScene } from '../../component'
import {
  save,
  allScene,
  exportSceneField,
} from '@/services/business-contract/bizScene'
import { convertExpressionToStr, convertStrToExpression } from '@/utils/expression'
import { generateUUID } from '@/utils'
import { checkQualified } from '@/utils/common'
import { compile, parse } from '@/services/script'
import { getNSEFetchUrl } from '@/config'
import styles from './index.module.scss'
import './index.ctc.css'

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
  let { type, ruleNo = '', ruleVersion = '' } = query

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
  const processOutputValidators = (fields) => {
    if (!fields) return []
    return fields.map(field => {
      const hasChildren = Object.prototype.hasOwnProperty.call(field, 'children')
      const { validate, params, ...restField } = field
      const validatorConfigs = {}
      if (validate) {
        validatorConfigs[validate] = Array.isArray(params)
          ? params
          : params !== undefined
            ? [params]
            : []
      }
      const result = {
        ...restField,
        validatorConfigs: Object.keys(validatorConfigs).length ? validatorConfigs : {}
      }
      if (hasChildren) {
        result.children = processOutputValidators(field.children)
      }
      return result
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
  console.log("🚀 ~ const[details,setDetail]=useState ~ details:", details)
  const [currentEpNo, setEpNo] = useState(props.details.epNo || '')
  const [form] = Form.useForm()
  const eventPointWrite = useSelector(({ common }) => common?.eventPointWrite)
  const [fieldsData, setFieldsData] = useState([])
  const [fileList, setFileList] = useState([])
  const [faScene, setFaScene] = useState([])
  const inputTableRef = useRef()
  const outputTableRef = useRef()
  const [isModalVisible, setIsModalVisible] = useState(false)
  const [scriptInfo, setScriptInfo] = useSetState({
    sceneType: 'CONTRACT',
    scriptBody: '',
    scriptNo: '',
    scriptType: 'JAVA',
    valueType: null,
    ruleNo: ruleNo,
    ruleVersion: ruleVersion,
  })
  const [inputParams, setInputParams] = useState([])

  useEffect(() => {
    if (!details.epNo) {
      return
    }
    getAllScene({
      pageNo: 1,
      pageSize: 10000,
      epNo: details.epNo,
      excludeConfigNo: type == 'edit' ? [query.ruleNo] : [],
    })
  }, [])

  const getAllScene = async (param) => {
    const result = await allScene({
      ...param,
    })
    if (result.code == '0') {
      // const father = result.body.map((item) => {
      //   return {
      //     ...item,
      //     title: `${item.title}(${item.value})`,
      //   }
      // })
      setFaScene(result.body)
    }
  }
  const submit = async (values) => {
    const requestFields = processOutputValidators(values?.requestFields || []);
    const resultFields = processOutputValidators(values?.resultFields || []);
    console.log("🚀 ~ submit ~ values:", values)
    await inputTableRef?.current?.checkForm()
    let param = {
      epNo: values.epNo,
      path: values.parentConfigNo ? `${values.parentConfigNo}.${values.configNo}` : values.configNo,
      configNo: values.configNo,
      desc: values.desc,
      condition: convertExpressionToStr(values.condition),
      requestFields: loopConvertField(requestFields || []),
      requestScriptBody: values.requestScriptBody,
      resultFields: loopConvertField(resultFields || []),
      resultScriptBody: values.resultScriptBody || '',
      comment: values.comment,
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
  const loopConvertField = (data) => {
    const loopData = (data, parentItem) => {
      return data.map((row) => {
        if (row?.children?.length > 0) {
          const newChildren = loopData(row.children, row)
          return {
            ...row,
            required: row.required == 'Y' ? true : false,
            children: newChildren,
          }
        } else {
          return {
            ...row,
            required: row.required == 'Y' ? true : false,
          }
        }
      })
    }
    const newdata = loopData(data)
    return newdata
  }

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
          sceneType,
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

  const loopDataForimport = (data) => {
    let ids = [],
      expandIds = []
    const loopData = (data) => {
      return data.map((item, index) => {
        const id = item.id || `add_${generateUUID()}` //没有ID给它生成一个
        ids.push(id)
        if (item.children?.length > 0) {
          expandIds.push(id)
          const newChildren = loopData(item.children)
          return {
            ...item,
            id,
            required: item.required ? 'Y' : 'N',
            children: newChildren,
          }
        }
        return {
          ...item,
          id,
          required: item.required ? 'Y' : 'N',
          children: null,
        }
      })
    }
    const newdata = loopData(data)
    return {
      newdata,
      ids,
      expandIds,
    }
  }
  const serviceUrl = getNSEFetchUrl(`bizSceneContract/importJson`)
  const uploadProps = {
    name: 'jsonFile',
    action: serviceUrl,
    withCredentials: true,
    headers: {
      ...window.cusReqHeads,
    },
    onRemove: (file) => {
      const index = fileList.indexOf(file)
      const newFileList = fileList.slice()
      newFileList.splice(index, 1)
      setFileList(newFileList)
    },
    beforeUpload: (file) => {
      setFileList([...fileList, file])
    },
    maxCount: 1,
    onChange(info) {
      // const file = info.file
      //if (file) {
      // const reader = new FileReader()
      // // 读取文件完成后的回调函数
      // let res = {}
      // reader.onload = function (e) {
      //   const content = e.target.result
      //   const res = JSON.parse(content)
      //   if (!res.requestFields && !res.resultFields) {
      //     //文件格式不正确，缺少入参和出参
      //     message.error('文件格式不正确，缺少入参和出参')
      //     return
      //   }

      //   const { newdata, ids, expandIds } = loopDataForimport(res.requestFields || [])
      //   const {
      //     newdata: outData,
      //     ids: outIds,
      //     expandIds: outExpandIds,
      //   } = loopDataForimport(res.resultFields || [])
      //   form.setFieldValue('requestFields', newdata)
      //   form.setFieldValue('resultFields', outData)
      //   inputTableRef.current.update(newdata, ids, expandIds)
      //   outputTableRef.current.update(outData, outIds, outExpandIds)

      // }
      // // 读取文件为文本
      // reader.readAsText(file)
      //} 

      if (info.file.status === 'done') {
        const res = info.file.response

        if (res.code === '0' && res.success) {
          Modal.success({
            title: '导入成功',
            content: <div>导入成功</div>,
          })
          const { newdata, ids, expandIds } = loopDataForimport(res.body?.requestFields || [])
          const {
            newdata: outData,
            ids: outIds,
            expandIds: outExpandIds,
          } = loopDataForimport(res.body?.resultFields || [])
          form.setFieldValue('requestFields', newdata)
          form.setFieldValue('resultFields', outData)
          inputTableRef.current.update(newdata, ids, expandIds)
          outputTableRef.current.update(outData, outIds, outExpandIds)
        } else {
          Modal.warning({
            title: '导入失败',
            content: <div>{res.message}</div>,
            afterClose: {},
          })
        }
      }
      else {
        console.log('No file selected')
      }
    },
  }
  const exportField = async () => {
    const res = await exportSceneField(ruleNo)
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
                  onChange={async (val) => {
                    getAllScene({
                      pageNo: 1,
                      pageSize: 10000,
                      epNo: val,
                      excludeConfigNo: type == 'edit' ? [query.ruleNo] : [],
                    })
                    setEpNo(val)
                  }}>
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
                {/* <Select
                  placeholder="父级契约编码"
                  showSearch
                  options={faScene}
                  style={{ width: '100%' }}
                  allowClear></Select> */}
                <TreeSelect
                  showSearch
                  style={{ width: '100%' }}
                  dropdownStyle={{ maxHeight: 400, overflow: 'auto' }}
                  allowClear
                  treeDefaultExpandAll
                  treeData={faScene}
                />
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
            <Expression title="" name="condition" type={type} />
          </FormItem>
        </Card>
        <Card className="df jcr">
          <Button
            type="primary"
            className="mr10"
            onClick={() => {
              exportField()
            }}>
            契约导出
          </Button>
          <Upload {...uploadProps}>
            <Button type="primary" icon={<UploadOutlined />}>
              契约导入
            </Button>
          </Upload>
        </Card>
        <Card title="字段配置">
          <Tabs
            defaultActiveKey="1"
            type="card"
            items={[
              {
                label: '入参配置',
                key: '1',
                forceRender: true,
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
                        onCompile={(value) => {
                          onCompile(value, 'REQUEST_CONTRACT')
                        }}
                        onTest={(value) => {
                          onTest(value, 'REQUEST_CONTRACT')
                        }}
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
                forceRender: true,
                children: (
                  <div>
                    <FormItem label="" name="resultFields" {...formItemLayout}>
                      <EditTableScene
                        tableRef={outputTableRef}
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
                        onCompile={(value) => {
                          onCompile(value, 'RESULT_CONTRACT')
                        }}
                        onTest={(value) => {
                          onTest(value, 'RESULT_CONTRACT')
                        }}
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
                goto('/business-contract/scene')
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
