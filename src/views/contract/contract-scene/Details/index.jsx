import MyEditor from '@/components/MyEditor'
import NewAndOr from '@/components/NewAndOr'
import { getNSEFetchUrl } from '@/config'
import { jsonParse, queryFieldListAll, suggestReuseField } from '@/services/business-contract'
import { allScene, exportSceneField, getDetail, save } from '@/services/business-contract/bizScene'
import { generateNoPrefix, generateUUID } from '@/utils'
import { checkQualified } from '@/utils/common'
import { convertExpressionToStr, convertStrToExpression } from '@/utils/expression'
import { markSafeNavigation } from '@/utils/navigationGuard'
import SimilarFieldModal from '@/views/contract/component/SimilarFieldModal'
import { PlusOutlined, UploadOutlined } from '@ant-design/icons'
import ProForm from '@ant-design/pro-form'
import {
  Button,
  Card,
  Col,
  Form,
  Input,
  message,
  Modal,
  Row,
  Select,
  Space,
  Tabs,
  Upload,
} from 'antd'
import { useEffect, useRef, useState } from 'react'
import { useSelector } from 'react-redux'
import { Alert, Comparison, EditTableScene, TestModal } from '@/views/contract/component'
import styles from './index.module.scss'
const { Option } = Select
const { TextArea } = Input

const FormItem = Form.Item

/** 单条越权：描述 + NewAndOr，ref 按行 index 注册到 refsArr */
function UnauthorizedRuleRow({ index, dataStr, epNo, configNo, refsArr }) {
  const innerRef = useRef(null)
  useEffect(() => {
    if (!refsArr.current) refsArr.current = []
    refsArr.current[index] = innerRef
    return () => {
      refsArr.current[index] = undefined
    }
  }, [index, refsArr])
  return (
    <NewAndOr
      andOrRef={innerRef}
      data={dataStr || ''}
      epNo={epNo}
      configNo={configNo}
      configVersion=""
      configType="BIZ_SCENE_CONTRACT"
      highlightID={[]}
    />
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
        required: item.required,
        children: newChildren,
      }
    } else {
      return {
        ...item,
        id,
        required: item.required,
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
  const unauthorizedAndOrRefs = useRef([])
  console.log('🚀 ~ const[details,setDetail]=useState ~ details:', details)
  const [currentEpNo, setEpNo] = useState(props.details.epNo || '')
  const [form] = Form.useForm()
  const eventPointRead = useSelector(({ common }) => common?.eventPointRead)
  const [fileList, setFileList] = useState([])
  const [faScene, setFaScene] = useState([])
  const inputTableRef = useRef()
  const outputTableRef = useRef()
  const [isTestModalOpen, setIsTestModalOpen] = useState(false)
  const [testDetails, setTestDetails] = useState(null)
  const [similarFieldModalVisible, setSimilarFieldModalVisible] = useState(false)
  const [similarFieldData, setSimilarFieldData] = useState([])
  const [pendingSaveParam, setPendingSaveParam] = useState(null)
  const [isJsonImportModalOpen, setIsJsonImportModalOpen] = useState(false)
  const jsonImportAreaRef = useRef()
  const decisionCompareList = Form.useWatch('decisionCompareList', form) || []
  const unauthorizedConditionList = Form.useWatch('unauthorizedCondition', form) || []

  const refreshFieldTables = async () => {
    const configNo = form.getFieldValue('configNo') || ruleNo
    const res = await getDetail({
      configNo,
      version: ruleVersion,
    })
    if (res?.code !== '0') {
      message.error(res?.message || '刷新字段数据失败')
      return
    }

    const requestFields = loopDataSource(processInputValidators(res.body?.requestFields || []))
    const resultFields = loopDataSource(processInputValidators(res.body?.resultFields || []))
    const refreshedDetails = {
      ...res.body,
      condition: res.body?.condition ? convertStrToExpression(res.body.condition) : {},
      requestFields,
      resultFields,
    }

    setDetail(refreshedDetails)
    setEpNo(res.body?.epNo || '')
    form.setFieldsValue({ requestFields, resultFields })
    inputTableRef.current?.update(requestFields, [], [])
    outputTableRef.current?.update(resultFields, [], [])
  }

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
    const uwRows = values.unauthorizedCondition || []
    const unauthorizedConditionPayload = []
    for (let i = 0; i < uwRows.length; i++) {
      const refObj = unauthorizedAndOrRefs.current[i]
      const andOrData = await refObj?.current?.getData?.()
      if (andOrData?.code === '-1') {
        message.error(`越权规则第 ${i + 1} 条：${andOrData?.message?.join('\n\r') || '校验失败'}`)
        return
      }
      unauthorizedConditionPayload.push({
        desc: uwRows[i]?.desc ?? '',
        unauthorizedCondition: andOrData?.graphJSON ?? uwRows[i]?.unauthorizedCondition ?? '',
      })
    }
    const requestFields = values?.requestFields || []
    const resultFields = values?.resultFields || []
    await inputTableRef?.current?.checkForm()

    // 处理字段，确保validatorConfigs为空对象
    const processedRequestFields = processOutputValidators(requestFields || [])
    const processedResultFields = processOutputValidators(resultFields || [])

    let param = {
      epNo: values.epNo,
      path: values.parentConfigNo ? `${values.parentConfigNo}.${values.configNo}` : values.configNo,
      configNo: values.configNo,
      desc: values.desc,
      richTextDesc: values.richTextDesc,
      condition: convertExpressionToStr(values.condition),
      requestFields: loopConvertField(processedRequestFields),
      resultFields: loopConvertField(processedResultFields),
      unauthorizedCondition: unauthorizedConditionPayload,
      comment: values.comment,
      decisionConsistencyConfigs: values.decisionConsistencyConfigs,
      exceptionRequestAlertConfig: values.exceptionRequestAlertConfig,
    }
    if (type == 'edit') {
      param['id'] = details.id
    }
    // 保存前调用 suggestReuseField 检查相似字段
    await doSaveWithSimilarCheck(param)
  }

  const saveBeforeRefreshFields = async () => {
    const values = form.getFieldsValue()
    const uwRows = values.unauthorizedCondition || []
    const unauthorizedConditionPayload = []
    for (let i = 0; i < uwRows.length; i++) {
      const refObj = unauthorizedAndOrRefs.current[i]
      const andOrData = await refObj?.current?.getData?.()
      if (andOrData?.code === '-1') {
        const errorMessage = `越权规则第 ${i + 1} 条：${
          andOrData?.message?.join('\n\r') || '校验失败'
        }`
        message.error(errorMessage)
        throw new Error(errorMessage)
      }
      unauthorizedConditionPayload.push({
        desc: uwRows[i]?.desc ?? '',
        unauthorizedCondition: andOrData?.graphJSON ?? uwRows[i]?.unauthorizedCondition ?? '',
      })
    }

    const processedRequestFields = processOutputValidators(values?.requestFields || [])
    const processedResultFields = processOutputValidators(values?.resultFields || [])
    const param = {
      epNo: values.epNo,
      path: values.parentConfigNo ? `${values.parentConfigNo}.${values.configNo}` : values.configNo,
      configNo: values.configNo,
      desc: values.desc,
      richTextDesc: values.richTextDesc,
      condition: convertExpressionToStr(values.condition),
      requestFields: loopConvertField(processedRequestFields),
      resultFields: loopConvertField(processedResultFields),
      unauthorizedCondition: unauthorizedConditionPayload,
      decisionConsistencyConfigs: values.decisionConsistencyConfigs,
      exceptionRequestAlertConfig: values.exceptionRequestAlertConfig,
    }
    if (type == 'edit') {
      param.id = details.id
    }

    const result = await save(param)
    if (result?.code !== '0') {
      const errorMessage = result?.message || '保存失败'
      message.error(errorMessage)
      throw new Error(errorMessage)
    }
  }

  // 收集标记为 manualInput 的字段（后端未命中的新增字段）
  const collectNewFields = (fields, parentPath = '') => {
    const result = []
    if (!fields) return result
    for (const field of fields) {
      const currentPath = parentPath ? `${parentPath}.${field.name}` : field.name
      if (field.manualInput) {
        result.push({ name: field.name, path: currentPath })
      }
      if (field.children?.length) {
        result.push(...collectNewFields(field.children, currentPath))
      }
    }
    return result
  }

  // 调用 suggestReuseField 接口，有相似字段则弹窗，否则直接保存
  const doSaveWithSimilarCheck = async (param) => {
    const formValues = form.getFieldsValue()
    const requestFields = formValues?.requestFields || []
    const resultFields = formValues?.resultFields || []
    const newFields = [...collectNewFields(requestFields), ...collectNewFields(resultFields)]

    if (newFields.length === 0) {
      // 没有新增字段，直接保存
      await doSave(param)
      return
    }

    try {
      const res = await suggestReuseField(param)

      if (res?.code === '0' && res.body?.length > 0) {
        // 后端返回了相似字段建议，弹窗让用户选择
        setSimilarFieldData(res.body)
        setPendingSaveParam(param)
        setSimilarFieldModalVisible(true)
      } else {
        // 没有相似字段，直接保存
        await doSave(param)
      }
    } catch (e) {
      // 接口异常不阻断保存
      await doSave(param)
    }
  }

  // 用户在相似字段弹窗中点击"复用"：只替换下拉框有选择的行，未选择的不替换
  // 复用后不调用保存接口，仅更新页面数据，用户确认后再主动点保存
  const handleSimilarFieldConfirm = async (selectedMappings) => {
    setSimilarFieldModalVisible(false)

    if (!selectedMappings || selectedMappings.length === 0) {
      // 没有任何选择，不做任何操作
      setPendingSaveParam(null)
      setSimilarFieldData([])
      return
    }

    // 使用保存时构建的参数中的字段数据
    const param = pendingSaveParam
    if (!param) return
    const currentRequestFields = param.requestFields || []
    const currentResultFields = param.resultFields || []
    // 递归替换匹配的字段（按 path 匹配）
    const replaceFields = (fields, parentPath = '') => {
      if (!fields) return fields
      return fields.map((field) => {
        // 优先使用字段自身的 path 属性
        const currentPath = field.path || (parentPath ? `${parentPath}.${field.name}` : field.name)
        const mapping = selectedMappings.find((m) => m.path === currentPath)
        if (mapping && mapping.selectedField) {
          return {
            ...field,
            name: mapping.selectedField.name,
            path: mapping.selectedField.path || currentPath,
            type: mapping.selectedField.type || field.type,
            desc: mapping.selectedField.desc || field.desc,
            remark: mapping.selectedField.remark || field.remark,
            required: mapping.selectedField.required ?? field.required,

            validatorConfigList: mapping.selectedField.validatorConfigList,
            validate: mapping.selectedField.validatorConfigList,
            manualInput: false,
            locked: true,
            children: field.children ? replaceFields(field.children, currentPath) : field.children,
          }
        }
        if (field.children) {
          return { ...field, children: replaceFields(field.children, currentPath) }
        }
        return field
      })
    }

    const newRequestFields = replaceFields(currentRequestFields)
    const newResultFields = replaceFields(currentResultFields)

    // 去重：复用后如果同层级已存在相同 name 的字段，移除重复项（保留先出现的）
    const dedup = (fields) => {
      if (!fields) return fields
      const seen = new Set()
      return fields
        .map((field) => {
          const newField = field.children ? { ...field, children: dedup(field.children) } : field
          return newField
        })
        .filter((field) => {
          if (!field.name) return true
          if (seen.has(field.name)) return false
          seen.add(field.name)
          return true
        })
    }

    const dedupedRequestFields = dedup(newRequestFields)
    const dedupedResultFields = dedup(newResultFields)

    // 收集所有节点 id 和需要展开的节点 id
    const collectIds = (fields) => {
      const ids = []
      const expandIds = []
      const traverse = (nodes) => {
        nodes.forEach((node) => {
          if (node.id) ids.push(node.id)
          if (node.children?.length > 0) {
            expandIds.push(node.id)
            traverse(node.children)
          }
        })
      }
      traverse(fields)
      return { ids, expandIds }
    }

    const { ids: requestIds, expandIds: requestExpandIds } = collectIds(dedupedRequestFields)
    const { ids: resultIds, expandIds: resultExpandIds } = collectIds(dedupedResultFields)
    // 参考"带入契约字段默认值"的方式，用 update 更新表格
    form.setFieldsValue({ requestFields: dedupedRequestFields, resultFields: dedupedResultFields })
    inputTableRef.current.update(dedupedRequestFields, requestIds, requestExpandIds)
    outputTableRef.current.update(dedupedResultFields, resultIds, resultExpandIds)

    setPendingSaveParam(null)
    setSimilarFieldData([])
    message.success('已复用相似字段，请确认后再点击保存')
  }

  // 用户在相似字段弹窗中点击"跳过，继续保存"
  const handleSimilarFieldCancel = async () => {
    setSimilarFieldModalVisible(false)
    const param = pendingSaveParam
    if (param) {
      await doSave(param)
    }
    setPendingSaveParam(null)
    setSimilarFieldData([])
  }

  // 实际执行保存
  const doSave = async (param) => {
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
          markSafeNavigation()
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
            required: row.required,
            children: newChildren,
          }
        } else {
          return {
            ...row,
            required: row.required,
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
          required: item.required,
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
          decisionConsistencyConfigs: details?.decisionConsistencyConfigs?.length
            ? details.decisionConsistencyConfigs
            : [],
          // 请求异常告警：无数据时给默认值
          exceptionRequestAlertConfig: details?.exceptionRequestAlertConfig?.length
            ? details.exceptionRequestAlertConfig
            : [
                {
                  alertConditions: [
                    { id: generateNoPrefix(), type: 'GTE_VALUE', nparam: '', xparam: '' },
                  ],
                  emails: null,
                  mobiles: null,
                  chatGroups: [],
                  tpGroups: null,
                  level: '4',
                  accounts: [],
                  owner: '',
                  frequency: 'ONE_HOUR',
                  timeRange: [],
                },
              ],
          unauthorizedCondition: details?.unauthorizedCondition?.length
            ? details.unauthorizedCondition
            : [{ desc: '', unauthorizedCondition: '' }],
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
            {/* <Col span={24}>
              <FormItem label="父级契约编码:" name="parentConfigNo">
               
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
                  // disabled={type == 'edit'}
                  disabled={true}
                />
              </FormItem>
            </Col> */}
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
        {/* <Card title="条件配置">
          <FormItem name="condition" {...formItemLayout}>
            <Expression title="" name="condition" type={type} />
          </FormItem>
        </Card> */}
        <Card className="flex justify-right">
          <Button
            type="primary"
            className="mr10"
            onClick={() => {
              setIsJsonImportModalOpen(true)
            }}>
            报文导入
          </Button>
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
                        onRefreshFields={refreshFieldTables}
                        onSaveBeforeRefresh={saveBeforeRefreshFields}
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
                        form={form}
                        onRefreshFields={refreshFieldTables}
                        onSaveBeforeRefresh={saveBeforeRefreshFields}
                      />
                    </FormItem>
                  </div>
                ),
              },
              {
                label: '越权请求配置',
                key: '3',
                forceRender: true,
                children: (
                  <div>
                    <Form.List name="unauthorizedCondition">
                      {(fields, { add, remove }) => (
                        <>
                          {fields.map((field, index) => (
                            <Card
                              key={field.key}
                              size="small"
                              style={{ marginBottom: 16 }}
                              title={`越权规则 ${index + 1}`}
                              extra={
                                <>
                                  <Button
                                    type="link"
                                    icon={<PlusOutlined />}
                                    onClick={() => add({ desc: '', unauthorizedCondition: '' })}>
                                    新增越权规则
                                  </Button>
                                  <Button
                                    type="link"
                                    danger
                                    size="small"
                                    onClick={() => remove(field.name)}>
                                    删除
                                  </Button>
                                </>
                              }>
                              <Row gutter={[16, 12]}>
                                <Col span={24}>
                                  <FormItem
                                    label="描述"
                                    name={[field.name, 'desc']}
                                    style={{ marginBottom: 8 }}
                                    labelCol={{ span: 2 }}
                                    wrapperCol={{ span: 10 }}>
                                    <Input
                                      placeholder="请输入描述"
                                      allowClear
                                      style={{ width: 200 }}
                                    />
                                  </FormItem>
                                </Col>
                                <Col span={24}>
                                  <UnauthorizedRuleRow
                                    index={index}
                                    dataStr={
                                      unauthorizedConditionList[index]?.unauthorizedCondition
                                    }
                                    epNo={details?.epNo}
                                    configNo={details?.configNo}
                                    refsArr={unauthorizedAndOrRefs}
                                  />
                                </Col>
                              </Row>
                            </Card>
                          ))}
                        </>
                      )}
                    </Form.List>
                  </div>
                ),
              },
              {
                label: '决策结果一致率比对',
                key: '4',
                forceRender: true,
                children: (
                  <div>
                    <Comparison name="decisionConsistencyConfigs" form={form} mode="edit" />
                  </div>
                ),
              },
              {
                label: '请求异常告警',
                key: '5',
                forceRender: true,
                children: (
                  <Card>
                    <Alert name="exceptionRequestAlertConfig" mode="edit" />
                  </Card>
                ),
              },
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
      <SimilarFieldModal
        visible={similarFieldModalVisible}
        similarFields={similarFieldData}
        onConfirm={handleSimilarFieldConfirm}
        onCancel={handleSimilarFieldCancel}
      />
      <Modal
        width={'40%'}
        title="报文导入"
        open={isJsonImportModalOpen}
        destroyOnClose
        onOk={async () => {
          const epNo = form.getFieldValue('epNo') || currentEpNo
          if (!epNo) {
            message.error('请先选择接入点')
            return
          }
          const value = jsonImportAreaRef.current?.resizableTextArea?.textArea?.value
          if (!value || !value.trim()) {
            message.error('请输入JSON报文内容')
            return
          }
          const res = await jsonParse({ epNo, jsonStr: value })
          if (res.code == '0') {
            // const requestFields = res.body?.requestFields || []
            // const resultFields = res.body?.resultFields || []
            // const {
            //   newdata: newRequestData,
            //   ids: requestIds,
            //   expandIds: requestExpandIds,
            // } = loopDataForimport(requestFields)
            // const {
            //   newdata: newResultData,
            //   ids: resultIds,
            //   expandIds: resultExpandIds,
            // } = loopDataForimport(resultFields)
            // const processedRequest = processInputValidators(newRequestData || [])
            // const processedResult = processInputValidators(newResultData || [])
            // debugger
            // form.setFieldsValue({
            //   requestFields: processedRequest,
            //   resultFields: processedResult,
            // })
            // inputTableRef.current.update(processedRequest, requestIds, requestExpandIds)
            // outputTableRef.current.update(processedResult, resultIds, resultExpandIds)

            let inputData = [],
              outputData = []
            res.body.forEach((item) => {
              if (item.validateType == 'REQUEST') {
                inputData.push(item)
              } else {
                outputData.push(item)
              }
            })
            const { newdata, ids, expandIds } = loopDataForimport(inputData)
            const {
              newdata: outData,
              ids: outIds,
              expandIds: outExpandIds,
            } = loopDataForimport(outputData)
            form.setFieldsValue({
              requestFields: newdata,
              resultFields: outData,
            })
            inputTableRef.current.update(newdata, ids, expandIds)
            outputTableRef.current.update(outData, outIds, outExpandIds)
            Modal.success({
              title: '导入成功',
              content: <div>导入成功</div>,
              onOk: () => {
                setIsJsonImportModalOpen(false)
              },
            })
          }
        }}
        onCancel={() => {
          setIsJsonImportModalOpen(false)
        }}>
        <TextArea
          ref={jsonImportAreaRef}
          placeholder="请输入JSON报文"
          autoSize={{ minRows: 10, maxRows: 10 }}
        />
      </Modal>
    </div>
  )
}

export default Details
