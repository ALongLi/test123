/*
 * @Author: zhenwangYang
 * @Date: 2023-4-10
 * @LastEditTime: 2023-4-14
 * @LastEditors: zhenwangYang
 * @Description: 属性管理
 */
import { CodeEditor } from '@/components/CodeEditor'
import { ModalTest } from '@/components/ScriptTest/index'
import { replaceScript } from '@/services/common'
import {
  fuzzyQueryAttribute,
  getAllCategories,
  getAttributeCategoryEnumTree,
} from '@/services/cp-manager'
import { getAllScenesInCp, getEditorData, save } from '@/services/cp-manager/attrbute-script'
import { viewParamAiSuggestion } from '@/services/data-view'
import { compile, parse } from '@/services/script'
import { debounce } from '@/utils'
import { getEnumList } from '@/utils/common'
import { convertCategoriesToTreeData } from '@/views/cp-manager/Attrbute/TableListNew'
import { illegalValuesOptions } from '@/views/cp-manager/AttrbuteComplex/Details'
import {
  DeleteOutlined,
  ExclamationCircleOutlined,
  PlusOutlined,
  RightOutlined,
} from '@ant-design/icons'
import ProForm, { ProFormList, ProFormSelect, ProFormText } from '@ant-design/pro-form'
import { querystring } from '@ctrip/nfes-util'
import { useSetState } from 'ahooks'
import {
  Button,
  Card,
  Col,
  Collapse,
  Form,
  Input,
  message,
  Modal,
  Row,
  Select,
  Space,
  Table,
  Tabs,
  Tooltip,
  TreeSelect,
} from 'antd'
import { useEffect, useRef, useState } from 'react'
import { connect } from 'react-redux'
import './index.scss'
import { isCanOption } from '@/utils/member'
import { showCompileFailWithAI } from '@/utils/aiAnalyze'
import AttributeValidationConfig from '@/views/cp-manager/Components/AttributeValidationConfig'
import ViewParamAiSuggestionModal from '@/components/ViewParamAiSuggestionModal'
// import { replaceSubmit } from '@/views/FeatureManage/Feature/Details'
const VIEW_PARAM_INVALID_CODE = 'VIEW_PARAM_INVALID'
const FormItem = Form.Item
const { Panel } = Collapse
const layout = {
  labelCol: {
    xs: { span: 8 },
    lg: { span: 2 },
  },
  wrapperCol: {
    xs: { span: 16 },
    lg: { span: 10 },
  },
}
const layoutillegalValues = {
  labelCol: {
    xs: { span: 4 },
    lg: { span: 2 },
  },
  wrapperCol: {
    xs: { span: 18 },
    lg: { span: 22 },
  },
}
const formItemLayout2 = {
  labelCol: {
    xs: { span: 3 },
    sm: { span: 1 },
  },
  wrapperCol: {
    xs: { span: 21 },
    sm: { span: 23 },
  },
}
const { Option } = Select
const { TextArea } = Input
const attributeType = 'Single'
const convertCategoryToPath = (categoryObj) => {
  if (!categoryObj) return ''
  return [categoryObj.firstLevel, categoryObj.secondLevel, categoryObj.thirdLevel]
    .filter(Boolean)
    .join('/')
}

async function* fetchData(valueScriptContent) {
  for (const valueScriptItem of valueScriptContent) {
    const { body } = await replaceScript({
      content: valueScriptItem.valueScript,
    })
    const res = {
      ...valueScriptItem,
      ...body,
      valueScript: body.result,
    }
    if (body?.replaceItems?.length > 0) {
      body?.replaceItems.forEach((item) => {
        item.sceneCodes = valueScriptItem.sceneCodes
      })
      res.replace = true
    }
    yield res
  }
}
export const replaceSubmit = (submitFn) => {
  return async function (args) {
    const scenesGroupConfigures = args.scenesGroupConfigures || []
    const valueScriptContent = [
      {
        sceneCodes: ['default'],
        valueScript: args.valueScript,
      },
      ...scenesGroupConfigures,
    ].filter(Boolean)
    const resData = [],
      allReplaceItems = []
    try {
      for await (const data of fetchData(valueScriptContent)) {
        console.log(data)
        const { replace, replaceItems } = data
        if (replace) {
          // 是需要替换的项目
          allReplaceItems.push(...replaceItems)
        }
        resData.push(data)
      }

      if (allReplaceItems?.length > 0) {
        // 有替换的项
        Modal.confirm({
          title: '当前脚本引用了待下线变量，已有取值相同的规范变量，明细如下',
          icon: <ExclamationCircleOutlined />,
          width: '800px',
          content: (
            <>
              <Table
                dataSource={allReplaceItems}
                scroll={{ y: 55 * 5 }}
                columns={[
                  {
                    title: '所属场景',
                    dataIndex: 'sceneCodes',
                    render(row, { sceneCodes }) {
                      return <div>{sceneCodes.join('，')}</div>
                    },
                  },
                  {
                    title: '待下线变量',
                    dataIndex: 'originNo',
                  },
                  {
                    title: '待下线变量类型',
                    dataIndex: 'originType',
                  },
                  {
                    title: '替代变量',
                    dataIndex: 'replaceNo',
                  },
                  {
                    title: '替代变量类型',
                    dataIndex: 'replaceType',
                  },
                ]}></Table>
            </>
          ),
          okText: '一键替换',
          cancelText: '返回修改',
          onOk: async () => {
            await submitFn.apply(this, [args, resData])
          },
          onCancel: () => {
            // message.info('已取消')
          },
        })
      } else {
        submitFn.apply(this, [args])
      }
    } catch (error) {
      console.error('Error fetching data:', error)
    }
  }
}
const Details = (props) => {
  const {
    details,
    goto,
    type = 'add',
    attributeDataTypeSelect,
    eventPointSelect,
    eventPointWrite,
    attributeCategorySelect,
    roles,
  } = props
  const canUseAIChat = isCanOption(roles || [], ['B00000364'])
  const attributeDataTypeSelectOptions = getEnumList(attributeDataTypeSelect)
  const gotoUrl =
    attributeType === 'Single' ? '/cp-manager/attrbute-script' : '/cp-manager/attrbute-complex'
  // 辑器所有数据 - 属性、函数、数据视图,属性
  const [dataSource, setDataSource] = useState([[], [], [], []])
  const [scenes, setScenes] = useState({ list: [], map: {} })
  // const [scenesCode,setScenesCode]=useState([])
  const [form] = Form.useForm()
  // 脚本测试
  const [isModalVisible, setIsModalVisible] = useState(false)
  const [scriptInfo, setScriptInfo] = useSetState({
    sceneType: 'Attribute',
    scriptBody: '',
    scriptNo: '',
    scriptType: 'JAVA',
    valueType: null,
    ruleNo: type == 'edit' ? querystring('ruleNo', location.href) : '',
    ruleVersion: querystring('ruleVersion', location.href),
  })
  const [needDSLConvert, setNeedDSLConvert] = useState(false)
  const [inputParams, setInputParams] = useState([])
  const [saveLoading, setSaveLoading] = useState(false)
  const [temporarySubmitLoading, setTemporarySubmitLoading] = useState(false)
  const [viewParamSuggestion, setViewParamSuggestion] = useState({
    open: false,
    data: null,
    originalCode: '',
  })
  const [scriptRollback, setScriptRollback] = useState(null)
  const codeEditorRef = useRef(null)

  const mergeEditorScript = (values) => {
    const valueScript = codeEditorRef.current?.getValue?.()
    if (valueScript != null) {
      return { ...values, valueScript }
    }
    return values
  }

  const getSubmitValues = async () => {
    return mergeEditorScript(await form.validateFields())
  }

  // 脚本测试 --end
  // 模糊查询属性字典--start
  const [optionsList, setOptionsList] = useState([])
  const [attributeCategoryEnumTree, setAttributeCategoryEnumTree] = useState([])
  useEffect(() => {
    const fetchAttributeCategoryEnumTree = async () => {
      const res = await getAttributeCategoryEnumTree()
      const res2 = await getAllCategories()
      if (res.code === '0' && res2.code === '0') {
        const treeData = convertCategoriesToTreeData(res.body, res2.body) // 传入枚举数据
        setAttributeCategoryEnumTree(treeData)
      }
    }
    fetchAttributeCategoryEnumTree()
  }, [])
  const handleSearch = async (val) => {
    if (val) {
      let res = await fuzzyQueryAttribute({
        queryText: val,
        // type: 'BASIC',
        queryCategory: false,
        attributeType,
      })
      if (res.code === '0') {
        setOptionsList(res.body)
      } else {
        setOptionsList([])
      }
    }
  }
  const handleSelect = async (val) => {
    let selectObj = optionsList.filter((v) => v.code === val)
    if (Array.isArray(selectObj) && selectObj?.length > 0) {
      const convertCategoryToPath = (categoryObj) => {
        if (!categoryObj) return ''
        return [categoryObj.firstLevel, categoryObj.secondLevel, categoryObj.thirdLevel]
          .filter(Boolean)
          .join('/')
      }
      const multiLevelCategory = convertCategoryToPath(selectObj[0].multiLevelCategory) || ''
      form.setFieldsValue({
        attributeName: selectObj[0].name || '',
        attributeDataType: selectObj[0].dataType || '',
        multiLevelCategory: multiLevelCategory,
        defaultValue: selectObj[0].defaultValue || '',
        // valueScript: selectObj[0].valueScript || '', //修改属性名称时，脚本信息不带出
      })
    }
  }

  // 模糊查询属性字典 --end
  useEffect(() => {
    ;(async () => {
      let res = await getEditorData({
        dvScopeTypes: ['ATTRIBUTE', 'ATTRIBUTE_AND_FEATURE'],
      })

      if (res.code === '0') {
        const { dataViews = [], features = [], functions = [], attributeDicts = [] } = res.body
        setDataSource([dataViews, functions, features, attributeDicts])
      }

      //为啥加这个判断？以下情况:在新增页面时，1.进入页面 无epNo,此接口调用了返回的场景枚举为空，2.此时选了cp点之后，返回场景枚举
      // 有时候会遇到，2先返回，1后返回，此时场景的枚举为空
      if (details?.epNo) {
        const resScenes = await getAllScenesInCp({ epNo: details?.epNo })
        const { body = [] } = resScenes
        if (resScenes.code == '0') {
          let newObj = {}
          body.forEach((item) => {
            newObj[item?.key] = item?.key + '-' + item?.value
          })
          setScenes({ list: body, map: newObj })
        }
      }
    })()
  }, [])

  /**
   * 保存
   * @param {Object} values
   */
  const showViewParamSuggestion = async (values, errMsg) => {
    const scriptNo = values?.attributeCode || details?.code
    const epNo = values?.epNo || details?.epNo
    const res = await viewParamAiSuggestion({
      scriptSceneType: 'Attribute',
      scriptNo,
      epNo,
      scriptBody: values?.valueScript || '',
      scenesGroupConfigures: values?.scenesGroupConfigures,
    })
    if (res.code === '0') {
      setViewParamSuggestion({
        open: true,
        data: {
          ...res.body,
          reason: res.body?.reason || '',
        },
        requestParams: {
          scriptSceneType: 'Attribute',
          scriptNo,
          epNo,
          scriptBody: values?.valueScript || '',
          details: res.body?.details || [],
        },
        originalCode: values?.valueScript || '',
      })
      return
    }
  }

  const handleReplaceViewParamSuggestion = (suggestionCode) => {
    setScriptRollback({
      valueScript: form.getFieldValue('valueScript'),
    })
    form.setFieldsValue({
      valueScript: suggestionCode,
    })
    setViewParamSuggestion({
      open: false,
      data: null,
      originalCode: '',
    })
    message.success('已替换为 AI 建议代码，可点击脚本回退恢复')
  }

  const handleRollbackScript = () => {
    if (!scriptRollback) {
      return
    }
    form.setFieldsValue({
      valueScript: scriptRollback.valueScript,
    })
    setScriptRollback(null)
    message.success('已回退脚本')
  }

  const handleBeforeWhitelistApproval = async () => {
    const values = await getSubmitValues()
    const processCategoryCode = (path) => {
      if (!path) return null
      const levels = path.split('/').filter(Boolean)
      return {
        firstLevel: levels[0] || undefined,
        secondLevel: levels[1] || undefined,
        thirdLevel: levels[2] || undefined,
      }
    }
    const multiLevelCategory = processCategoryCode(values?.multiLevelCategory)
    const res = await save({
      ...values,
      needDSLConvert,
      code: type === 'edit' ? details?.code : undefined,
      id: type === 'edit' ? details?.id : undefined,
      multiLevelCategory,
      temporaryTag: true,
    })
    if (res.code === '0' || res.code === '-5') {
      return true
    }
    return false
  }

  const submit = replaceSubmit(async (values, replaceScript) => {
    const isTemporary = values?.temporaryTag
    if (!isTemporary) {
      setSaveLoading(true)
    }
    try {
      if (replaceScript) {
        form.setFieldsValue({
          valueScript: replaceScript[0].valueScript,
          scenesGroupConfigures: replaceScript.splice(1),
        })
        return
      }

      const processCategoryCode = (path) => {
        if (!path) return null
        const levels = path.split('/').filter(Boolean)
        return {
          firstLevel: levels[0] || undefined,
          secondLevel: levels[1] || undefined,
          thirdLevel: levels[2] || undefined,
        }
      }

      const multiLevelCategory = processCategoryCode(values?.multiLevelCategory)

      let res = await save({
        ...values,
        needDSLConvert,
        code: type === 'edit' ? details?.code : undefined,
        id: type === 'edit' ? details?.id : undefined,
        multiLevelCategory,
      })
      if (res.code === '0') {
        message.success(isTemporary ? '暂存成功' : '保存成功')
        goto(gotoUrl)
      } else if (res.code == '-5') {
        Modal.info({
          title: isTemporary ? '暂存成功' : '保存成功',
          content: (
            <div>
              <div> {res.message} </div>
            </div>
          ),
          onOk: () => {
            goto(gotoUrl)
          },
        })
      } else if (res.code === VIEW_PARAM_INVALID_CODE) {
        message.warning('由于触发视图入参不规范，AI修改建议生成中，请耐心等待（超时时间一分钟）')
        await showViewParamSuggestion(values, res.message)
      } else {
        showCompileFailWithAI({
          errMsg: res.message,
          req: { ...scriptInfo, scriptBody: values.valueScript, valueType: values.attributeDataType || scriptInfo.valueType },
          canUseAIChat,
          title: '保存失败',
        })
      }
    } finally {
      if (!isTemporary) {
        setSaveLoading(false)
      }
    }
  })
  /**
   * 暂存
   */
  const holdSubmit = async () => {
    try {
      setTemporarySubmitLoading(true)
      await submit({
        ...(await getSubmitValues()),
        temporaryTag: true,
      })
    } finally {
      setTemporarySubmitLoading(false)
    }
  }
  /**
   * 获取编译参数（用于一键转DSL）
   * @param {String} scriptBody 编辑器内容
   * @returns {Promise<Object>} 编译参数
   */
  const onGetCompileParams = async (scriptBody) => {
    const valueType = await form.getFieldValue('attributeDataType')
    const currentCode = details?.code || form.getFieldValue('attributeCode')
    const currentScriptNo = currentCode || undefined

    // 先调用 parse 获取 paramDtoList
    const res = await parse({
      ...scriptInfo,
      scriptNo: currentScriptNo,
      scriptBody,
      valueType: valueType || null,
    })

    if (res.code === '0') {
      // 返回完整的编译参数，和 compile 调用时完全一致
      return {
        ...scriptInfo,
        scriptNo: currentScriptNo,
        scriptBody,
        paramDtoList: res.body.paramDtoList,
        valueType: valueType || null,
        needDSLConvert,
      }
    } else {
      throw new Error(res.message || '解析脚本失败')
    }
  }

  /**
   * 编译
   * @param {String} value  编辑器输入得内容
   */
  const onCompile = async (value) => {
    const valueType = await form.getFieldValue('attributeDataType')
    const currentCode = details?.code || form.getFieldValue('attributeCode')
    const currentScriptNo = currentCode || undefined

    setScriptInfo({
      valueType: valueType || null,
      scriptNo: currentScriptNo,
    })
    let res = await parse({
      ...scriptInfo,
      scriptNo: currentScriptNo,
      scriptBody: value,
      valueType: valueType || null,
    })
    if (res.code === '0') {
      let res2 = await compile({
        ...scriptInfo,
        scriptNo: currentScriptNo,
        scriptBody: value,
        paramDtoList: res.body.paramDtoList,
        valueType: valueType || null,
        needDSLConvert,
      })
      if (res2.code === '0') {
        message.success('编译成功!')
      } else {
        showCompileFailWithAI({
          errMsg: res2.message,
          req: {
            ...scriptInfo,
            scriptNo: currentScriptNo,
            scriptBody: value,
            paramDtoList: res?.body?.paramDtoList,
            valueType: valueType || null,
            needDSLConvert,
          },
          canUseAIChat,
        })
      }
    } else {
      showCompileFailWithAI({
        errMsg: res.message,
        req: {
          ...scriptInfo,
          scriptNo: currentScriptNo,
          scriptBody: value,
          valueType: valueType || null,
          needDSLConvert,
        },
        canUseAIChat,
      })
    }
  }
  /**
   * 测试
   *@param {String} value  编辑器输入得内容
   */
  const onTest = async (value) => {
    const valueType = await form.getFieldValue('dataType')
    const currentCode = details?.code || form.getFieldValue('attributeCode')
    const currentScriptNo = currentCode || undefined

    setScriptInfo({
      valueType: valueType || null,
      scriptNo: currentScriptNo,
      needDSLConvert,
    })
    let res = await parse({
      ...scriptInfo,
      scriptNo: currentScriptNo,
      scriptBody: value,
      valueType: valueType || null,
    })
    if (res.code === '0') {
      let res2 = await compile({
        ...scriptInfo,
        scriptNo: currentScriptNo,
        scriptBody: value,
        paramDtoList: res.body.paramDtoList,
        valueType: valueType || null,
        needDSLConvert,
      })
      if (res2.code === '0') {
        // message.success('编译成功!')
        setInputParams(res?.body?.paramDtoList)
        setScriptInfo({
          scriptBody: value,
          scriptNo: currentScriptNo,
          needDSLConvert,
        })
        setIsModalVisible(true)
      } else {
        showCompileFailWithAI({
          errMsg: res2.message,
          req: {
            ...scriptInfo,
            scriptNo: currentScriptNo,
            scriptBody: value,
            paramDtoList: res?.body?.paramDtoList,
            valueType: valueType || null,
            needDSLConvert,
          },
          canUseAIChat,
        })
      }
    } else {
      showCompileFailWithAI({
        errMsg: res.message,
        req: {
          ...scriptInfo,
          scriptNo: currentScriptNo,
          scriptBody: value,
          valueType: valueType || null,
          needDSLConvert,
        },
        canUseAIChat,
      })
    }
  }
  const MyCustomDeleteIcon = (props) => {
    // 自定义删除图标组件
    return (
      <Button type="text" {...props} style={{ color: 'red', marginLeft: 8 }}>
        <RightOutlined />
      </Button>
    )
  }
  return (
    <div className="attr-details">
      <ProForm
        form={form}
        layout="horizontal"
        labelAlign="right"
        submitter={false}
        {...layout}
        onFinish={(values) => submit(mergeEditorScript(values))}
        initialValues={{
          ...details,
          comment: '',
          multiLevelCategory: convertCategoryToPath(details.multiLevelCategory),
        }}>
        <Card title="基础信息">
          <Row gutter={16}>
            <Col span={24}>
              <FormItem
                label="CP点"
                name="epNo"
                rules={[{ required: true, message: '请选择CP点' }]}>
                <Select
                  placeholder="请选择"
                  showSearch
                  disabled={type === 'view' || type === 'edit'}
                  onChange={async (value) => {
                    // const { list,map} = await getAllScenesForCPS({epNos:[value],ruleNo:'',ruleType:''})
                    const res = await getAllScenesInCp({ epNo: value })
                    const { body = [] } = res
                    if (res.code == '0') {
                      let newObj = {}
                      body.forEach((item) => {
                        newObj[item?.key] = item?.key + '-' + item?.value
                      })
                      console.log('newObj--', newObj)
                      console.log('list--', body)
                      setScenes({ list: body, map: newObj })
                    }

                    // console.log("list--",list,map)
                    // setScenes({list,map})
                  }}>
                  {eventPointWrite?.writeList?.map((item) => {
                    return (
                      <Option key={item.key} value={item.key}>
                        {item.desc}
                      </Option>
                    )
                  })}
                </Select>
              </FormItem>

              <FormItem
                label="属性名称"
                name="attributeCode"
                rules={[{ required: true, message: '请选择' }]}>
                <Select
                  showSearch
                  onSearch={(val) => {
                    debounce(handleSearch(val), 300)
                  }}
                  onSelect={handleSelect}
                  notFoundContent={null}
                  filterOption={false}
                  placeholder="请选择"
                  disabled={type === 'edit'}
                  allowClear>
                  {optionsList.map(({ code, name, nodeType, originConfigNo }) => (
                    <Option key={code} className={nodeType === 'CATEGORY' ? 'item_class' : ''}>
                      {`${code} | ${name}`}
                      {originConfigNo ? (
                        <span style={{ color: '#ff4d4f', marginLeft: '10px' }}>
                          替代待下线属性:{originConfigNo}
                        </span>
                      ) : null}
                    </Option>
                  ))}
                </Select>
              </FormItem>

              <FormItem
                label="属性描述"
                name="attributeName"
                rules={[{ required: true, message: '请输入' }]}>
                <Input placeholder="选择属性名称后带出,不可编辑" disabled={true} />
              </FormItem>
              <FormItem
                label="属性分类"
                name="multiLevelCategory"
                rules={[{ required: true, message: '请选择' }]}>
                <TreeSelect
                  placeholder="选择属性名称后带出,不可编辑"
                  showSearch
                  disabled={true}
                  treeData={attributeCategoryEnumTree}
                  treeNodeFilterProp="title"
                  treeDefaultExpandAll
                  allowClear
                  fieldNames={{
                    label: 'title',
                    value: 'value',
                    children: 'children',
                  }}
                />
              </FormItem>
              <FormItem
                label="属性数据类型"
                name="attributeDataType"
                rules={[{ required: true, message: '请选择' }]}>
                <Select
                  placeholder="选择属性名称后带出,不可编辑"
                  options={attributeDataTypeSelectOptions}
                  disabled={true}
                />
              </FormItem>

              <FormItem
                shouldUpdate={(prevValues, currentValues) =>
                  prevValues.attributeDataType !== currentValues.attributeDataType
                }
                noStyle>
                {({ getFieldValue }) => {
                  const dataTypeVal = getFieldValue('attributeDataType')
                  return (
                    <FormItem
                      label="属性默认值"
                      name="defaultValue"
                      disabled={type === 'edit'}
                      rules={[
                        {
                          required: dataTypeVal === 'STRING' ? false : true,
                          message: '请输入默认值',
                        },
                      ]}>
                      <Input placeholder="请输入默认值(若不填默认值为空)" />
                    </FormItem>
                  )
                }}
              </FormItem>
            </Col>
            <Col span={24}>
              <FormItem label="属性异常值" {...layoutillegalValues}>
                <ProFormList
                  className="propError"
                  name="illegalValues"
                  creatorButtonProps={{
                    creatorButtonText: '新建',
                    icon: false,
                    type: 'link',
                    style: { width: 'unset' },
                  }}
                  copyIconProps={false}
                  deleteIconProps={{ tooltipText: '删除' }}
                  itemRender={({ listDom, action }) => (
                    <div
                      style={{
                        display: 'inline-flex',
                        marginInlineEnd: 25,
                      }}>
                      {listDom}
                      {action}
                    </div>
                  )}>
                  <Input.Group compact>
                    <ProFormSelect
                      key="useMode"
                      initialValue="common"
                      options={illegalValuesOptions}
                      width="xs"
                      name={['illegalValueType']}
                      allowClear={false}
                      rules={[
                        {
                          required: true,
                          message: '请选择',
                        },
                      ]}
                    />
                    <ProFormText
                      allowClear={false}
                      width="xs"
                      name={['value']}
                      rules={[
                        {
                          required: true,
                          message: '请输入',
                        },
                      ]}
                    />
                  </Input.Group>
                </ProFormList>
              </FormItem>
              <FormItem label="备注信息" name="remark">
                <TextArea placeholder="请输入备注" rows={4} maxLength={256} />
              </FormItem>
            </Col>
          </Row>
        </Card>
        <Card title="脚本信息">
          <Collapse className="mb20" defaultActiveKey="1" style={{ marginBottom: '20px' }}>
            <Panel header="default脚本" key="1">
              <FormItem
                shouldUpdate={(prevValues, currentValues) =>
                  prevValues.attributeCode !== currentValues.attributeCode ||
                  prevValues.attributeName !== currentValues.attributeName ||
                  prevValues.remark !== currentValues.remark ||
                  prevValues.epNo !== currentValues.epNo ||
                  prevValues.attributeDataType !== currentValues.attributeDataType
                }
                noStyle>
                {({ getFieldValue }) => {
                  const attributeCode = getFieldValue('attributeCode')
                  const attributeName = getFieldValue('attributeName')
                  const remark = getFieldValue('remark')
                  const epNo = getFieldValue('epNo')
                  const attributeDataType = getFieldValue('attributeDataType')

                  return (
                    <>
                      <Tabs
                        type="card"
                        size="small"
                        items={[
                          {
                            key: '1',
                            label: '脚本信息',
                            children: (
                              <FormItem
                                label=""
                                name="valueScript"
                                {...formItemLayout2}
                                rules={[{ required: true, message: '请输入脚本信息' }]}>
                                <CodeEditor
                                  ref={codeEditorRef}
                                  side={{
                                    dataSource: dataSource,
                                    width: 404,
                                    showTags: [true, true, false, true, false],
                                  }}
                                  onCompile={onCompile}
                                  onTest={onTest}
                                  historyType="STANDARD_ATTRIBUTE"
                                  originalScript={details?.valueScript}
                                  ruleNo={details?.code}
                                  configName={attributeCode}
                                  configDesc={attributeName}
                                  configRemark={remark}
                                  eventPoint={epNo}
                                  configDataType={attributeDataType}
                                  needDSLConvert={needDSLConvert}
                                  onDSLConvertChange={setNeedDSLConvert}
                                  onGetCompileParams={onGetCompileParams}
                                />
                              </FormItem>
                            ),
                          },
                          {
                            key: '2',
                            label: '属性校验',
                            children: (
                              <FormItem
                                label=""
                                name="validatorConfigList"
                                {...formItemLayout2}>
                                <AttributeValidationConfig
                                  readOnly={false}
                                  epNo={epNo}
                                  validateType="REQUEST"
                                />
                              </FormItem>
                            ),
                          },
                        ]}
                      />
                    </>
                  )
                }}
              </FormItem>
            </Panel>
          </Collapse>

          <FormItem label="" {...formItemLayout2}>
            <ProFormList
              className="propCodeList"
              name="scenesGroupConfigures"
              creatorButtonProps={{
                creatorButtonText: '添加场景脚本',
                icon: <PlusOutlined />,
                type: 'Button',
                style: { background: '#1890FF', color: '#fff', width: '200px', marginTop: '20px' },
              }}
              // min={1}
              copyIconProps={false}
              deleteIconProps={false}
              // deleteIconProps={{tooltipText: '删除' }}
            >
              {(f, index, action) => {
                console.log('详情回显', f, index, action)
                return (
                  <>
                    <Row
                      style={{
                        alignItems: 'baseline',
                        width: '90%',
                        marginTop: '20px',
                        marginBottom: '10px',
                      }}>
                      <Col span={12}>
                        <ProFormSelect
                          name="sceneCodes"
                          label="场景"
                          className="select"
                          mode="multiple"
                          showSearch
                          valueEnum={scenes?.map}
                        />
                      </Col>
                      <Col span={6}>
                        <Tooltip title="删除场景脚本">
                          <DeleteOutlined
                            style={{
                              marginLeft: '10px',
                              marginTop: '8px',
                            }}
                            onClick={() => {
                              action.remove?.(index)
                            }}
                          />
                        </Tooltip>
                      </Col>
                    </Row>

                    <Collapse className="mb20">
                      <Panel header="场景脚本信息" key="1">
                        <FormItem
                          noStyle
                          shouldUpdate={(prevValues, currentValues) =>
                            prevValues.attributeCode !== currentValues.attributeCode ||
                            prevValues.attributeName !== currentValues.attributeName ||
                            prevValues.remark !== currentValues.remark ||
                            prevValues.epNo !== currentValues.epNo ||
                            prevValues.attributeDataType !== currentValues.attributeDataType
                          }>
                          {(formInstance) => {
                            const attributeCode = formInstance.getFieldValue('attributeCode')
                            const attributeName = formInstance.getFieldValue('attributeName')
                            const remark = formInstance.getFieldValue('remark')
                            const epNo = formInstance.getFieldValue('epNo')
                            const attributeDataType =
                              formInstance.getFieldValue('attributeDataType')

                            return (
                              <Tabs
                                type="card"
                                size="small"
                                items={[
                                  {
                                    key: '1',
                                    label: '脚本信息',
                                    children: (
                                      <FormItem name={[f.name, 'valueScript']}>
                                        <CodeEditor
                                          side={{
                                            dataSource: dataSource,
                                            width: 404,
                                            showTags: [true, true, false, true, false],
                                          }}
                                          style={{ width: '100%' }}
                                          onCompile={onCompile}
                                          onTest={onTest}
                                          historyType="STANDARD_ATTRIBUTE"
                                          sceneNos={details?.scenesGroupConfigures?.[index]?.sceneCodes}
                                          originalScript={
                                            details?.scenesGroupConfigures?.[index]?.valueScript
                                          }
                                          ruleNo={details?.code}
                                          configName={attributeCode}
                                          configDesc={attributeName}
                                          configRemark={remark}
                                          eventPoint={epNo}
                                          configDataType={attributeDataType}
                                          needDSLConvert={needDSLConvert}
                                          onDSLConvertChange={setNeedDSLConvert}
                                          onGetCompileParams={onGetCompileParams}
                                        />
                                      </FormItem>
                                    ),
                                  },
                                  {
                                    key: '2',
                                    label: '属性校验',
                                    children: (
                                      <FormItem
                                        label=""
                                        name={[f.name, 'validatorConfigList']}
                                        {...formItemLayout2}>
                                        <AttributeValidationConfig
                                          readOnly={false}
                                          epNo={epNo}
                                          validateType="REQUEST"
                                        />
                                      </FormItem>
                                    ),
                                  },
                                ]}
                              />
                            )
                          }}
                        </FormItem>
                      </Panel>
                    </Collapse>
                  </>
                )
              }}
            </ProFormList>
          </FormItem>

          {type === 'edit' && (
            <Row gutter={16}>
              <Col span={24}>
                <FormItem
                  label="变更描述"
                  name="comment"
                  rules={[{ required: true, message: '请输入变更描述' }]}>
                  <TextArea placeholder="请输入备注" rows={4} maxLength={256} />
                </FormItem>
              </Col>
            </Row>
          )}
        </Card>

        <div className="details_footer">
          <div className="details_footer_left"></div>
          <Space size={'large'}>
            {scriptRollback ? (
              <Button onClick={handleRollbackScript}>
                脚本回退
              </Button>
            ) : null}
            <Button type="primary" htmlType="submit" loading={saveLoading}>
              保存
            </Button>
            <Button onClick={holdSubmit} loading={temporarySubmitLoading}>
              暂存
            </Button>
            <Button
              onClick={() => {
                goto(gotoUrl)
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
      <ViewParamAiSuggestionModal
        open={viewParamSuggestion.open}
        data={viewParamSuggestion.data}
        originalCode={viewParamSuggestion.originalCode}
        approvalParams={viewParamSuggestion.requestParams}
        onBeforeApproval={handleBeforeWhitelistApproval}
        onReplace={handleReplaceViewParamSuggestion}
        onReturn={() => {
          setViewParamSuggestion({
            open: false,
            data: null,
            originalCode: '',
          })
        }}
        onApprovalSuccess={() => {
          setViewParamSuggestion({
            open: false,
            data: null,
            originalCode: '',
          })
          goto(gotoUrl)
        }}
      />
    </div>
  )
}
function mapStateToProps(state) {
  const {
    enumList: { eventPointSelect, attributeDataTypeSelect, attributeCategorySelect },
  } = state.common
  const roles = state.common?.userInfo?.roles || []
  return { attributeDataTypeSelect, eventPointSelect, attributeCategorySelect, roles }
}
export default connect(mapStateToProps)(Details)
