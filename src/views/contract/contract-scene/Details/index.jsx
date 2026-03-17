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
  TreeSelect,
  Modal,
  Tabs,
  Upload,
  message,
  Table,
} from 'antd'
import { PlusOutlined, DeleteOutlined } from '@ant-design/icons'
const { Option } = Select
import ProForm from '@ant-design/pro-form'
const { TextArea } = Input
import { Expression } from '@/components/index'
import { EditTableScene, TestModal, Alert } from '../../component'
import NewAndOr from '@/components/NewAndOr'
import MyEditor from '@/components/MyEditor'
import { save, allScene, exportSceneField } from '@/services/business-contract/bizScene'
import { queryFieldListAll } from '@/services/business-contract'
import { convertExpressionToStr, convertStrToExpression } from '@/utils/expression'
import { test } from '@/services/business-contract/bizScene'
import { generateUUID,generateNoPrefix } from '@/utils'
import { checkQualified } from '@/utils/common'
import { getNSEFetchUrl } from '@/config'
import styles from './index.module.scss'
import './index.ctc.css'

const FormItem = Form.Item

// 决策结果一致率比对 - 表格枚举
const SITE_OPTIONS = [
  { label: 'SHA', value: 'SHA' },
  { label: 'SGP', value: 'SGP' },
]
const EXTRACT_TYPE_OPTIONS = [
  { label: '指定路径', value: 'path' },
  { label: '指定数值', value: 'value' },
  { label: '指定枚举', value: 'enum' },
  { label: 'List抽取', value: 'list' },
]
const COMPARE_TABLE_OPTIONS = [
  { label: '新引擎结果表', value: 'new' },
  { label: '旧引擎结果表', value: 'old' },
  { label: '自定义离线表', value: 'custom' },
]
const ORIGINAL_CP_OPTIONS = [
  { label: '新引擎结果表', value: 'new' },
  { label: '旧引擎结果表', value: 'old' },
]
const SPECIFIED_FIELD_TYPE_OPTIONS = [
  { label: '字段', value: '字段' },
  { label: '枚举', value: '枚举' },
]

/** 将 enumFields 规范为 string[]，避免嵌套 { enumFields: [...] } 结构 */
function normalizeEnumFields(val) {
  if (!Array.isArray(val)) return ['']
  if (val.length === 0) return ['']
  const first = val[0]
  if (typeof first === 'object' && first !== null && Array.isArray(first.enumFields)) {
    return first.enumFields
  }
  if (typeof first === 'string') return val
  return val.flatMap((item) =>
    typeof item === 'object' && item !== null && Array.isArray(item.enumFields) ? item.enumFields : typeof item === 'string' ? [item] : []
  )
}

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

export const processInputValidators = (processedFields) => {
  if (!processedFields) return processedFields
  return processedFields.map((field) => {
    const hasChildren = Object.prototype.hasOwnProperty.call(field, 'children')
    const { validatorConfigList } = field
    const result = { ...field }
    if (validatorConfigList && Object.keys(validatorConfigList).length > 0) {
      const configNos = validatorConfigList.map((item) => item.configNo)
      result.validate = configNos
    }
    if (hasChildren) {
      result.children = processInputValidators(field.children)
    }
    return result
  })
}

export const processOutputValidators = (fields) => {
  if (!fields) return []
  return fields.map((field) => {
    const hasChildren = Object.prototype.hasOwnProperty.call(field, 'children')
    const { validate, params, ...restField } = field

    // 过滤掉 configNo 为空的校验器配置
    const filteredValidatorConfigList = (field.validatorConfigList || []).filter(
      (config) => config.configNo && config.configNo.trim() !== ''
    )

    // 同时过滤掉 validate 字段中的空配置
    const filteredValidate = Array.isArray(field.validate)
      ? field.validate.filter((item) => {
        const configNo = typeof item === 'string' ? item : item.configNo
        return configNo && configNo.trim() !== ''
      })
      : field.validate

    const result = {
      ...restField,
      // 使用过滤后的校验器配置列表
      validatorConfigList: filteredValidatorConfigList,
      // 使用过滤后的校验器列表
      validate: filteredValidate,
      // 强制设置 validatorConfigs 为空对象
      validatorConfigs: {},
    }

    if (hasChildren) {
      result.children = processOutputValidators(field.children)
    }
    return result
  })
}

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

const Details = (props) => {
  const { query, goto } = props
  console.log('🚀 ~ Details ~ props:', props)
  let { type, ruleNo = '', ruleVersion = '' } = query
  const [details, setDetail] = useState(() => {
    const requestFields = processInputValidators(props.details.requestFields || [])
    console.log('🚀 ~ const[details,setDetail]=useState ~ requestFields:', requestFields)
    const resultFields = processInputValidators(props.details.resultFields || [])
    return {
      ...props.details,
      condition: props.details.condition ? convertStrToExpression(props.details.condition) : {},
      requestFields: loopDataSource(requestFields || []),
      resultFields: loopDataSource(resultFields || []),
    }
  })
  const andOrRef = useRef()
  console.log('🚀 ~ const[details,setDetail]=useState ~ details:', details)
  const [currentEpNo, setEpNo] = useState(props.details.epNo || '')
  const [form] = Form.useForm()
  const eventPointRead = useSelector(({ common }) => common?.eventPointRead)
  const webSite = useSelector(({ common }) => common?.webSite || { list: [] })
  const [fileList, setFileList] = useState([])
  const [faScene, setFaScene] = useState([])
  const inputTableRef = useRef()
  const outputTableRef = useRef()
  const [isTestModalOpen, setIsTestModalOpen] = useState(false)
  const [testDetails, setTestDetails] = useState(null)
  const decisionCompareList = Form.useWatch('decisionCompareList', form) || []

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


  const submit = async () => {
    const values = form.getFieldsValue()
    if (type == 'edit' && !values.comment) {
      message.error('变更描述不可为空')
    }
    await form.validateFields()
    debugger
    const andOrData = await andOrRef.current?.getData()
    if (andOrData?.code == '-1') {
      message.error(andOrData?.message?.join('\n\r'))
      return
    }
    const requestFields = values?.requestFields || []
    const resultFields = values?.resultFields || []
    await inputTableRef?.current?.checkForm()

    // 处理字段，确保validatorConfigs为空对象
    const processedRequestFields = processOutputValidators(requestFields || [])
    const processedResultFields = processOutputValidators(resultFields || [])

    // const decisionCompareListNormalized = (values.decisionCompareList || []).map((row) => ({
    //   ...row,
    //  enumFields: normalizeEnumFields(row.enumFields),
    // }))
    let param = {
      epNo: values.epNo,
      path: values.parentConfigNo ? `${values.parentConfigNo}.${values.configNo}` : values.configNo,
      configNo: values.configNo,
      desc: values.desc,
      richTextDesc: values.richTextDesc,
      condition: convertExpressionToStr(values.condition),
      requestFields: loopConvertField(processedRequestFields),
      resultFields: loopConvertField(processedResultFields),
      unauthorizedCondition: andOrData?.graphJSON,
      comment: values.comment,
      decisionCompareList:values.decisionCompareList,
      exceptionRequestAlertConfig:values.exceptionRequestAlertConfig,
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

  const handleOpenTestModal = () => {
    // 获取当前表单值
    const formValues = form.getFieldsValue()
    // 处理字段（与submit函数相同的处理逻辑）
    const requestFields = processOutputValidators(formValues?.requestFields || [])
    const resultFields = processOutputValidators(formValues?.resultFields || [])
    // 构建测试参数
    const testDetails = {
      ...formValues,
      path: props.details?.path,
      condition: convertExpressionToStr(formValues.condition || {}),
      requestFields: loopConvertField(requestFields),
      resultFields: loopConvertField(resultFields),
    }
    // 直接传递处理后的数据给TestModal
    setIsTestModalOpen(true)
    setTestDetails(testDetails) // 新增状态用于存储测试数据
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

  const loopDataForimport = (data, currentLevel = 0) => {
    let ids = [],
      expandIds = []

    const loopData = (nodes, level) => {
      return nodes.map((item) => {
        const id = item.id || generateUUID()
        ids.push(id)

        // 创建基础节点对象
        const baseItem = {
          ...item,
          id,
          level, // 设置当前层级
          required: item.required ? 'Y' : 'N',
        }

        // 处理子节点
        if (item.children?.length > 0) {
          const children = loopData(item.children, level + 1)
          expandIds.push(id)
          return {
            ...baseItem,
            children,
          }
        } else {
          // 没有子节点时显式设置 children: null
          return {
            ...baseItem,
            children: null,
          }
        }
      })
    }
    return {
      newdata: loopData(data, currentLevel),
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
          const requestFields = processInputValidators(newdata || [])
          const resultFields = processInputValidators(outData || [])
          form.setFieldValue('requestFields', requestFields)
          form.setFieldValue('resultFields', resultFields)
          inputTableRef.current.update(requestFields, ids, expandIds)
          outputTableRef.current.update(resultFields, outIds, outExpandIds)
        } else {
          Modal.warning({
            title: '导入失败',
            content: <div>{res.message}</div>,
            afterClose: {},
          })
        }
      } else {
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
          configNo: type === 'copy' ? `${details.configNo || ''}_copy` : details.configNo,
          // decisionCompareList 结构: [{ ruleName, enumFields: string[], ... }]，如 [{ ruleName: 'flag1', enumFields: ['1','2','3'] }]
          decisionCompareList: (() => {
            const list = details?.decisionCompareList?.length ? details.decisionCompareList : [{ ruleName: 'flag1', enumFields: [''] }]
            return list.map((row) => ({
              ...row,
              ruleName: row.ruleName ?? `flag${list.indexOf(row) + 1}`,
              //enumFields: normalizeEnumFields(row.enumFields),
              //relevanceFields: Array.isArray(row.relevanceFields) && row.relevanceFields.length > 0 ? row.relevanceFields : [{}],
            }))
          })(),
          // 请求异常告警：无数据时给默认值
          exceptionRequestAlertConfig: details?.exceptionRequestAlertConfig?.length
            ? details.exceptionRequestAlertConfig
            : [
                {
                  alertConditions: [{ id:generateNoPrefix(), type: 'GTE_VALUE', nparam:"", xparam:"" }],
                  emails: null,
                  mobiles: null,
                  chatGroups: [],
                  tpGroups: null,
                  level: "4",
                  accounts: [],
                  owner: '',
                  frequency: 'ONE_HOUR',
                  timeRange: [],
                },
              ],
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
                    if (val && type === 'add') {
                      Modal.confirm({
                        title: '提示',
                        content: '是否带入契约字段默认值？',
                        onOk: async () => {
                          const res = await queryFieldListAll(val)
                          if (res.code === '0') {
                            const requestFields = res.body?.requestFieldList || []
                            const resultFields = res.body?.responseFieldList || []
                            const {
                              newdata: newRequestData,
                              ids: requestIds,
                              expandIds: requestExpandIds,
                            } = loopDataForimport(requestFields)
                            const {
                              newdata: newResultData,
                              ids: resultIds,
                              expandIds: resultExpandIds,
                            } = loopDataForimport(resultFields)
                            // 设置表单字段
                            form.setFieldsValue({
                              requestFields: newRequestData,
                              resultFields: newResultData,
                            })
                            // 更新入参表格
                            inputTableRef.current.update(
                              newRequestData,
                              requestIds,
                              requestExpandIds
                            )
                            // 更新出参表格
                            outputTableRef.current.update(newResultData, resultIds, resultExpandIds)
                          } else {
                            message.error(res.message || '获取默认字段失败')
                          }
                        },
                      })
                    }
                  }}>
                  {eventPointRead?.readList?.map((v) => {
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
                <Input disabled={type == 'edit'} />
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
                  styles={{
                    popup: {
                      root: {
                        maxHeight: 400,
                        overflow: 'auto',
                      },
                    },
                  }}
                  allowClear
                  treeDefaultExpandAll
                  treeData={faScene}
                  disabled={type == 'edit'}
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
        <Card
          title={
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>字段配置</span>
              <Button type="primary" onClick={handleOpenTestModal}>
                测试
              </Button>
            </div>
          }>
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
                        epNo={currentEpNo}
                      />
                    </FormItem>
                  </div>
                ),
              },
              {
                label: '越权请求配置',
                key: '3',
                children: (
                  <div>                      
                      <NewAndOr
                        andOrRef={andOrRef}
                        data={details?.unauthorizedCondition || ''}
                        configNo={details?.epNo}
                        configVersion={''}
                        configType="BIZ_SCENE_CONTRACT"
                        highlightID={[]}
                      />
                  </div>
                ),
              },
              // {
              //   label: '决策结果一致率比对',
              //   key: '4',
              //   children: (
              //     <div>
              //       <Form.List name="decisionCompareList">
              //         {(fields, { add, remove }) => (
              //           <>
              //             <Table
              //               size="small"
              //               pagination={false}
              //               rowKey={(_, i) => String(i)}
              //               scroll={{ x: 2500 }}
              //               columns={[
              //                 {
              //                   title: '规则名称',
              //                   dataIndex: 'ruleName',
              //                   width: 150,
              //                   render: (_, __, index) => (
              //                     <Form.Item
              //                       name={[index, 'ruleName']}
              //                       rules={[{ required: true, message: '请输入规则名称' }]}
              //                       style={{ marginBottom: 0 }}
              //                     >
              //                       <Input placeholder="请输入规则名称" style={{ width: 150 }} />
              //                     </Form.Item>
              //                   ),
              //                 },
              //                 {
              //                   title: '原接入点底表',
              //                   dataIndex: 'dibiao',
              //                   width: 150,
              //                   render: (_, __, index) => (
              //                     <Form.Item
              //                       name={[index, 'underTable']}
              //                       rules={[{ required: true, message: '请选择原接入点底表' }]}
              //                       style={{ marginBottom: 0 }}
              //                     >
              //                       <Select
              //                         placeholder="请选择"
              //                         allowClear
              //                         style={{ width: 150 }}
              //                         options={ORIGINAL_CP_OPTIONS}
              //                       />
              //                     </Form.Item>
              //                   ),
              //                 },
              //                 {
              //                   title: '站点',
              //                   dataIndex: 'site',
              //                   width: 80,
              //                   render: (_, __, index) => {
              //                     const row = decisionCompareList[index] || {}
              //                     const show = row.dibiao === '新引擎结果表'
              //                     if (!show) return null
              //                     return <Form.Item
              //                       name={[index, 'site']}
              //                       rules={[{ required: true, message: '请选择站点' }]}
              //                       style={{ marginBottom: 0 }}
              //                     >
              //                       <Select
              //                         placeholder="请选择"
              //                         allowClear
              //                         style={{ width: 80 }}
              //                         options={webSite.list}
              //                       />
              //                     </Form.Item>
              //                   },
              //                 },
              //                 {
              //                   title: '原始字段抽取方式',
              //                   dataIndex: 'extractType',
              //                   width: 150,
              //                   render: (_, __, index) => (
              //                     <Form.Item
              //                       name={[index, 'extractType']}
              //                       rules={[{ required: true, message: '请选择' }]}
              //                       style={{ marginBottom: 0 }}
              //                     >
              //                       <Select
              //                         placeholder="请选择"
              //                         allowClear
              //                         style={{ width: 150 }}
              //                         options={EXTRACT_TYPE_OPTIONS}
              //                       />
              //                     </Form.Item>
              //                   ),
              //                 },
              //                 {
              //                   title: '指定路径',  //原指定字段
              //                   dataIndex: 'specifyPath',
              //                   width: 220,
              //                   render: (_, __, index) => {
              //                     return (
              //                       // <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              //                       <Space.Compact style={{ width: '100%' }}>
              //                         <Form.Item name={[index, 'specifyType']} style={{ marginBottom: 0 }}>
              //                           <Select placeholder="请选择" allowClear style={{ width: 70 }} options={SPECIFIED_FIELD_TYPE_OPTIONS} />
              //                         </Form.Item>
              //                         <Form.Item name={[index, 'specifyField']} style={{ marginBottom: 0 }}>
              //                           <Input placeholder="请输入" style={{ width: 70 }} />
              //                         </Form.Item>
              //                       </Space.Compact>
              //                       // </div>
              //                     )
              //                   },
              //                 },
              //                 {
              //                   title: '数值/枚举',  //原指定字段
              //                   dataIndex: 'pathOrEnumValue',
              //                   width: 140,
              //                   render: (_, __, index) => {
              //                     const row = decisionCompareList[index] || {}
              //                     if (row.extractType === 'value' || row.extractType === 'enum') {
              //                       return <Form.Item name={[index, 'pathOrEnumValue']} style={{ marginBottom: 0 }}>
              //                         <Input placeholder="请输入数值/枚举值" style={{ width: 140 }} />
              //                       </Form.Item>
              //                     }
              //                     return null
              //                   },
              //                 },
              //                 {
              //                   title: '比对用底表',
              //                   dataIndex: 'compareTable',
              //                   width: 140,
              //                   render: (_, __, index) => (
              //                     <Form.Item
              //                       name={[index, 'compareTable']}
              //                       rules={[{ required: true, message: '请选择' }]}
              //                       style={{ marginBottom: 0 }}
              //                     >
              //                       <Select
              //                         placeholder="请选择"
              //                         allowClear
              //                         style={{ width: 140 }}
              //                         options={COMPARE_TABLE_OPTIONS}
              //                       />
              //                     </Form.Item>
              //                   ),
              //                 },
              //                 {
              //                   title: '表名',  //原字段比对接入点
              //                   dataIndex: 'compareTableName',
              //                   width: 140,
              //                   render: (_, __, index) => {
              //                     const row = decisionCompareList[index] || {}
              //                     if (row.compareTable === 'new' || row.compareTable === 'old') {
              //                       return (
              //                         <Form.Item
              //                           name={[index, 'compareTableName']}
              //                           rules={[{ required: true, message: '请选择比对接入点' }]}
              //                           style={{ marginBottom: 0 }}
              //                         >
              //                           <Select
              //                             placeholder="请选择生产启用接入点"
              //                             allowClear
              //                             style={{ width: 140 }}
              //                             options={eventPointRead.readList.map((item) => ({
              //                               label: item.desc,
              //                               value: item.code,
              //                             }))}
              //                           />
              //                         </Form.Item>
              //                       )
              //                     }
              //                     return (
              //                       <Form.Item
              //                         name={[index, 'offlineTableName']}
              //                         rules={[{ required: true, message: '请选择比对离线表名' }]}
              //                         style={{ marginBottom: 0 }}
              //                       >
              //                         <Select
              //                           placeholder="请选择比对离线表名"
              //                           allowClear
              //                           style={{ width: 140 }}
              //                           options={[{ label: 'table_test_count', value: "table_test_count" }]}
              //                         />
              //                       </Form.Item>
              //                     )

              //                   },
              //                 },
              //                 {
              //                   title: '比对逻辑',
              //                   dataIndex: 'comparisonLogic',
              //                   width: 140,
              //                   render: (_, __, index) => {
              //                     return (
              //                       <Form.Item
              //                         name={[index, 'comparisonLogic']}
              //                         rules={[{ required: true, message: '请选择比对离线表名' }]}
              //                         style={{ marginBottom: 0 }}
              //                       >
              //                         <Select
              //                           placeholder="请选择比对离线表名"
              //                           allowClear
              //                           style={{ width: 140 }}
              //                           options={[{ label: '等于', value: "=" }, { label: '不等于', value: "!=" }, { label: '不在...内', value: "not in" }, { label: '在枚举内', value: "in enum" }]}
              //                         />
              //                       </Form.Item>
              //                     )
              //                   },
              //                 },
              //                 {
              //                   title: '比对字段取值',
              //                   dataIndex: 'comparisonGetValue',
              //                   width: 140,
              //                   render: (_, __, index) => {
              //                     const row = decisionCompareList[index] || {}
              //                     const show = row.comparisonLogic == 'not in'
              //                     if (show) return null
              //                     return (
              //                       // <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              //                       <Space.Compact style={{ width: '100%' }}>
              //                         <Form.Item name={[index, 'comparisonGetValue_left']} style={{ marginBottom: 0 }}>
              //                           <Select placeholder="请选择" allowClear style={{ width: 70 }} options={SPECIFIED_FIELD_TYPE_OPTIONS} />
              //                         </Form.Item>
              //                         <Form.Item name={[index, 'comparisonGetValue_right']} style={{ marginBottom: 0 }}>
              //                           <Input placeholder="请输入" style={{ width: 70 }} />
              //                         </Form.Item>
              //                       </Space.Compact>
              //                       // </div>
              //                     )
              //                   },
              //                 },
              //                 {
              //                   title: '枚举字段',
              //                   dataIndex: 'enumFields',
              //                   width: 160,
              //                   render: (_, __, index) => {
              //                     const row = decisionCompareList[index] || {}
              //                     const show = row.comparisonLogic === 'in enum' || row.comparisonLogic === 'not in enum'
              //                     if (!show) return null

              //                     return <Form.List name={[index, 'enumFields']}>
              //                       {(subFields, { add: subAdd, remove: subRemove }) => (
              //                         <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              //                           {subFields.map((subField, subIndex) => (
              //                             <div key={subField.key} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              //                               <Form.Item
              //                                {...subField}
              //                                 style={{ marginBottom: 0, flex: 1 }}
              //                               >
              //                                 <Input placeholder="请输入枚举字段" style={{ width: 160 }} />
              //                               </Form.Item>
              //                               <Button
              //                                 type="text"
              //                                 danger
              //                                 size="small"
              //                                 icon={<DeleteOutlined />}
              //                                 onClick={() => subRemove(subIndex)}
              //                                 disabled={subFields.length <= 1}
              //                               />
              //                             </div>
              //                           ))}
              //                           <Button type="dashed" size="small" onClick={() => subAdd()} icon={<PlusOutlined />}>
              //                           </Button>
              //                         </div>
              //                       )}
              //                     </Form.List>
              //                   },
              //                 },
              //                 {
              //                   title: '关联字段',
              //                   dataIndex: 'relevanceFields',
              //                   width: 260,
              //                   render: (_, __, index) => (
              //                     <Form.List name={[index, 'relevanceFields']}>
              //                       {(relevanceFields, { add: subAdd, remove: subRemove }) => (
              //                         <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              //                           {relevanceFields.map((subField, subIndex) => (
              //                             <div key={subField.key} className='aaa' style={{ border: '1px solid #ccc', paddingTop: 10 }}>
              //                               <Form.Item
              //                                 style={{ marginBottom: 5, flex: 1 }}
              //                                 label="关联字段"
              //                                 labelCol={{ span: 10 }}
              //                                 wrapperCol={{ span: 14 }}
              //                               >
              //                                 {/* <Input placeholder="请输入关联字段" style={{ width: 160 }} /> */}
              //                                 <Space.Compact style={{ width: '100%' }}>
              //                                   <Form.Item name={[subField.name, 'relationOrigField']} style={{ marginBottom: 0 }}>
              //                                     <Select placeholder="请选择" allowClear style={{ width: 70 }} options={SPECIFIED_FIELD_TYPE_OPTIONS} />
              //                                   </Form.Item>
              //                                   <Form.Item name={[subField.name, 'relationOrigValue']} style={{ marginBottom: 0 }}>
              //                                     <Input placeholder="请输入" style={{ width: 100 }} />
              //                                   </Form.Item>
              //                                 </Space.Compact>
              //                               </Form.Item>
              //                               <Form.Item
              //                                 style={{ marginBottom: 5, flex: 1 }}
              //                                 label="源接入点取值"
              //                                 labelCol={{ span: 10 }}
              //                                 wrapperCol={{ span: 14 }}
              //                               >
              //                                 <Space.Compact style={{ width: '100%' }}>
              //                                   <Form.Item name={[subField.name, 'relationCompareField']} style={{ marginBottom: 0 }}>
              //                                     <Select placeholder="请选择" allowClear style={{ width: 70 }} options={SPECIFIED_FIELD_TYPE_OPTIONS} />
              //                                   </Form.Item>
              //                                   <Form.Item name={[subField.name, 'relationCompareValue']} style={{ marginBottom: 0 }}>
              //                                     <Input placeholder="请输入" style={{ width: 100 }} />
              //                                   </Form.Item>
              //                                 </Space.Compact>
              //                               </Form.Item>
              //                               <Form.Item
              //                                 style={{ marginBottom: 5, flex: 1 }}
              //                                 label="比对离线表取值"
              //                                 labelCol={{ span: 10 }}
              //                                 wrapperCol={{ span: 14 }}
              //                               >
              //                                 <Space.Compact style={{ width: '100%' }}>
              //                                   <Form.Item name={[subField.name, 'relationOfflineField']} style={{ marginBottom: 0 }}>
              //                                     <Select placeholder="请选择" allowClear style={{ width: 70 }} options={SPECIFIED_FIELD_TYPE_OPTIONS} />
              //                                   </Form.Item>
              //                                   <Form.Item name={[subField.name, 'relationOfflineValue']} style={{ marginBottom: 0 }}>
              //                                     <Input placeholder="请输入" style={{ width: 100 }} />
              //                                   </Form.Item>
              //                                 </Space.Compact>
              //                               </Form.Item>
              //                               <Button
              //                                 type="text"
              //                                 danger
              //                                 size="small"
              //                                 icon={<DeleteOutlined />}
              //                                 onClick={() => subRemove(subIndex)}
              //                                 disabled={relevanceFields.length <= 1}
              //                               />
              //                             </div>
              //                           ))}
              //                           <Button type="dashed" size="small" onClick={() => subAdd()} icon={<PlusOutlined />}>
              //                           </Button>
              //                         </div>
              //                       )}
              //                     </Form.List>
              //                   ),
              //                 },
              //                 {
              //                   title: '操作',
              //                   width: 80,
              //                   fixed: 'right',
              //                   render: (_, __, index) => (
              //                     <Button
              //                       type="link"
              //                       danger
              //                       icon={<DeleteOutlined />}
              //                       onClick={() => remove(index)}
              //                     >
              //                       删除
              //                     </Button>
              //                   ),
              //                 },
              //               ]}
              //               dataSource={fields}
              //             />
              //             <Form.Item style={{ marginTop: 8, width: '100%' }}>
              //               <Button
              //                 type="primary"
              //                 onClick={() => add({ ruleName: `flag${decisionCompareList.length + 1}`, enumFields: [''], relevanceFields: [{}] })}
              //                 // block
              //                 icon={<PlusOutlined />}
              //                 style={{ width: 100 }}
              //               >
              //                 新增一行
              //               </Button>
              //             </Form.Item>
              //           </>
              //         )}
              //       </Form.List>
              //       <Button
              //         type="primary"
              //         onClick={() => {
              //           console.log('🚀 ~ onClick ~ decisionCompareList:', JSON.stringify(decisionCompareList))
              //          }}
              //       >
              //         测试取值
              //       </Button>
              //     </div>
              //   ),
              // },
              {
                label: '请求异常告警',
                key: '5',
                forceRender: true,
                children: (
                  <Card>
                    <Alert name="exceptionRequestAlertConfig" />
                    <Button
                      type="primary"
                      onClick={() => {
                        console.log('🚀 ~ onClick ~ alerts:', JSON.stringify(form.getFieldValue('exceptionRequestAlertConfig')))
                       }}
                    >
                      测试取值
                    </Button>
                  </Card>
                ),
              }
            ]}
          />
        </Card>
        <Card title="契约备注">
          <FormItem
            wrapperCol={{
              span: 24,
            }}
            label=""
            name="richTextDesc">
            <MyEditor />
          </FormItem>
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
            <Button type="primary" onClick={submit}>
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
      <TestModal
        isTestModalOpen={isTestModalOpen}
        setIsTestModalOpen={setIsTestModalOpen}
        details={testDetails || props.details}
      />
    </div>
  )
}

export default Details
