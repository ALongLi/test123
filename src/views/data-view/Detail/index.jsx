import { DeleteOutlined, MinusCircleOutlined, PlusCircleOutlined } from '@ant-design/icons'
import ProForm, {
  ProFormCheckbox,
  ProFormDependency,
  ProFormSelect,
  ProFormText,
  ProFormTextArea,
} from '@ant-design/pro-form'
import ProTable from '@ant-design/pro-table'
import {
  Button,
  Card,
  Col,
  Form,
  Input,
  message,
  Modal,
  notification,
  Row,
  Select,
  Space,
} from 'antd'
import { useEffect, useRef, useState } from 'react'
const { warning } = Modal
// import { MinusCircleOutlined, PlusOutlined } from '@ant-design/icons'

import { cloneDeep, ModalTest } from '@/components/ScriptTest/index'
import { compile } from '@/services/script'
import { querystring } from '@ctrip/nfes-util'

import { add, edit, getViewList, viewDvScopeType, viewDvType } from '@/services/data-view'
import { uniqueArr } from '@/utils/common'
import styles from './index.module.scss'

import { CodeEditor } from '@/components/CodeEditor'
import { useSelector } from 'react-redux'
// import { query } from '@/services/tagManager'
//test
import { getEditorData } from '@/services/feature-manage'
import { useAsyncEffect, useSetState } from 'ahooks'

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

let allDvType = {}

import ProFormBeforeText from '@/components/ProFormBeforeText'
import { runModeEnum } from '../operate'
import { getDataBloodLineType } from '@/services/blood-line/index'
import { debounce } from '@/utils'

export default function Detail(props) {
  const { details, goto, type } = props
  let publishStatus = false
  if (type != 'copy') {
    publishStatus = details?.publishStatus || false
  }
  const dataBloodLineTypeDisabledRef = useRef(false)
  const [form] = Form.useForm()
  // 表单当前值供 CodeEditor 补全使用（新建时用户已填的参数也参与补全）
  const dvNameWatch = Form.useWatch('dvName', form)
  const descWatch = Form.useWatch('desc', form)
  const dvTypeWatch = Form.useWatch('dvType', form)
  const [dataBloodLineType, setDataBloodLineType] = useState([])

  const [inputParam, setInputParam] = useState([
    {
      key: `paramName_${new Date().getTime()}`,
      paramName: '',
      dataType: '',
      paramValue: '',
      paramDesc: '',
      illegalValues: [
        {
          key: 'illegalValuesAdd' + Date.now(),

          value: '',
          illegalValueType: 'common',
        },
      ],
    },
  ])
  const [outputParam, setOutPutParam] = useState([])
  // const [dataTypeEnum, setDataTypeEnum] = useState({ map: {}, list: [] })
  const [scopeTypeEnum, setScopeTypeEnum] = useState({ map: {}, list: [] })
  const [dvTypeEnum, setDVTypeEnum] = useState([])
  const [isModalVisible, setIsModalVisible] = useState(false)
  const [attributeList, setAttributeList] = useState([])
  const [editKeys, setEditKeys] = useState([])
  const [outputIsDisable, setOutputIsDisable] = useState(false)
  const [dvType, setDvType] = useState(details?.dvType)

  const [dataViewList, setDataViewList] = useState([])

  const dataTypeOpt = useSelector(({ common }) => common?.featureList?.featureEnum)

  const formRef = useRef()
  const actionRef = useRef()
  useEffect(() => {
    if (type == 'copy') {
      form.setFieldsValue({ ...details, comment: '', configMark: 'Normal', replaceConfigNo: '' })
    } else {
      form.setFieldsValue({ ...details, comment: '' })
    }
    ; (async () => {
      // const datatype = await viewDataType()
      const scopetype = await viewDvScopeType()
      const dvtype = await viewDvType()
      // setDataTypeEnum(datatype)
      setScopeTypeEnum(scopetype)
      allDvType = dvtype
      if (details.supportOutputMapping == false) {
        setOutputIsDisable(true)
      }

      // setDVTypeEnum(dvtype.list.filter(Boolean))
      if (type != 'add') {
        details.inputParameter.map((item, index) => {
          item.key = `input_${index}`
          item.illegalValues = item.illegalValues || [
            {
              key: 'illegalValuesAdd' + Date.now(),

              value: '',
              illegalValueType: 'common',
            },
          ]
        })
        details.outputMapping?.map((item, index) => {
          item.key = `output_${index}`
        })

        dataBloodLineTypeDisabledRef.current =
          details?.inputParameter.filter((item) => item.dataBloodLineType).length > 0
        setInputParam(details.inputParameter)
        setOutPutParam(details.outputMapping || [])
        // setScopeForDVType(details.dvType)
        setDVTypeEnumFunc(details.dvScopeType)
      }
    })()
  }, [details?.dvName])

  const [scriptInfo, setScriptInfo] = useSetState({
    sceneType: 'View',
    scriptBody: '',
    scriptNo: '',
    scriptType: 'JAVA',
    ruleNo: type == 'edit' ? querystring('ruleNo', location.href) : '',

    ruleVersion: querystring('ruleVersion', location.href),
  })

  /**
   * 保存
   * @param {Object} values
   */
  const submit = async (values) => {
    let res = {}
    if (!checkParam()) {
      return
    }
    const dvPreview = formRef.current.getFieldValue('dvPreview')
    if (!dvPreview) {
      warning({
        title: '视图预览不可为空',
        content: <>请检查视图预览</>,
      })
      return
    }
    const param = {
      ...values,
      inputParameter: inputParam,
      outputMapping: outputParam,
      supportOutputMapping: formRef.current.getFieldValue('supportOutputMapping'),
    }
    if (type == 'edit') {
      res = await edit(param)
    } else {
      res = await add(param)
    }
    if (res.code === '0') {
      message.success('保存成功')
      goto('/feature-manage/data-view')
    } else {
      notification['error']({
        message: '保存失败!!!',
        description: res.message,
        duration: 5,
        key: 'error',
      })
    }
  }
  const checkParam = () => {
    let inputCheck = true,
      outputCheck = true
    let title = []
    let tmpInput = [],
      tmpOutput = []
    if (inputParam.length == 0) {
      inputCheck = false
    }
    inputParam.forEach((item) => {
      const { paramName, dataType, paramValue, paramDesc, valueType } = item
      tmpInput.push(paramName)
      if (!paramName || !dataType || !paramValue || !paramDesc || !valueType) {
        inputCheck = false
      }
    })
    outputParam.forEach((item) => {
      const { alias, path } = item
      tmpOutput.push(alias)
      if (!alias || !path) {
        outputCheck = false
      }
    })
    if (!inputCheck) {
      title.push(<div>入参数据不可为空</div>)
    }
    if (!outputCheck) {
      title.push(<div>出参数据不可为空</div>)
    }
    if (title.length > 0) {
      //先判一下是否为空
      warning({
        title: '参数校验失败',
        content: <>{title}</>,
      })
      return false
    }
    if (inputParam.length != uniqueArr(tmpInput).length) {
      outputCheck = false
      title.push(<div>入参名不可重复</div>)
    }
    if (outputParam.length != uniqueArr(tmpOutput).length) {
      outputCheck = false
      title.push(<div>出参名不可重复</div>)
    }

    if (title.length > 0) {
      warning({
        title: '参数校验失败',
        content: <>{title}</>,
      })
    }
    return inputCheck && outputCheck
  }

  const onCompile = async (val) => {
    console.log(val)
    let res = await compile({
      ...scriptInfo,
      scriptBody: val,
      paramDtoList: inputParam,
    })
    if (res.code === '0') {
      message.success('编译成功!')
    } else {
      Modal.error({
        width: '50%',
        title: '编译失败',
        content: <pre className="code">{res.message}</pre>,
      })
    }
  }

  const fieldColumns = [
    {
      title: '显示名称',
      dataIndex: 'paramName',
      hideInSearch: true,
      render: !publishStatus
        ? (value, record, rowIndex) => {
          return (
            <>
              {/* <span className="required_flag"></span> */}
              <Input
                id={'paramName_' + rowIndex}
                className="required_flag"
                defaultValue={record.paramName}
                style={{ width: '90%', marginLeft: '10px' }}
                onChange={(e) =>
                  fieldChange({
                    fieldType: 'paramName',
                    value: e.target.value,
                    rowIndex,
                    paramType: 'input',
                  })
                }
              />
            </>
          )
        }
        : '',
    },
    {
      title: '取值类型',
      dataIndex: 'valueType',
      width: 120,
      hideInSearch: true,
      render: (value, record, rowIndex) => {
        return (
          //   <ProFormSelect
          //   valueEnum={scopeTypeEnum.map}
          //   onChange={handleDVScopeChange}
          //   name="dvScopeType"
          //   label="适用范围"
          //   disabled={publishStatus}
          //   rules={[{ required: true, message: '不能为空' }]}
          // />
          <div className="table-select">
            <Select
              id={'valueType_' + rowIndex}
              defaultValue={record.valueType}
              value={record.valueType}
              style={{ width: '100%', marginBottom: 0 }}
              options={[
                { label: '属性', value: 'ATTRIBUTE' },
                { label: '常量', value: 'CONSTANT' },
                { label: 'Map', value: 'MAP' },
              ]}
              disabled={publishStatus}
              onChange={(val) =>
                fieldChange({ fieldType: 'valueType', value: val, rowIndex, paramType: 'input' })
              }
            />
          </div>
        )
      },
    },
    {
      title: '取值(属性/常量)',
      dataIndex: 'paramValue',
      hideInSearch: true,
      render: !publishStatus
        ? (value, record, rowIndex) => {
          if (record.valueType == 'ATTRIBUTE') {
            return (
              <Select
                id={'paramValue_' + rowIndex}
                className="w-100"
                defaultValue={record.paramValue?.split(',')?.filter(Boolean)}
                // valueEnum={attributeEnum}
                mode="multiple"
                value={record.paramValue?.split(',')?.filter(Boolean)}
                optionLabelProp="value"
                showSearch={true}
                options={attributeList}
                disabled={publishStatus}
                onChange={(val) =>
                  fieldChange({
                    fieldType: 'paramValue',
                    value: val,
                    rowIndex,
                    paramType: 'input',
                  })
                }
              />
            )
          } else {
            return (
              <Input
                id={'paramValue_' + rowIndex}
                defaultValue={record.paramValue}
                value={record.paramValue}
                onChange={(e) =>
                  fieldChange({
                    fieldType: 'paramValue',
                    value: e.target.value,
                    rowIndex,
                    paramType: 'input',
                  })
                }
              />
            )
          }
        }
        : '',
    },
    {
      title: '数据类型',
      dataIndex: 'dataType',
      width: 120,
      hideInSearch: true,
      // options: dataTypeEnum.list,
      // valueEnum: dataTypeEnum.list,
      render: (value, record, rowIndex) => {
        // if( !Array.isArray(record.dataType) ){
        //   value= record.dataType.split(",").filter(Boolean)
        // }
        // if (record.valueType == 'ATTRIBUTE') {
        //   return (
        //     <Select
        //     defaultValue={ record.dataType.split(",").filter(Boolean)}
        //     options={dataTypeOpt}
        //     value={ record.dataType.split(",").filter(Boolean)}
        //     mode="multiple"
        //     disabled={publishStatus || record.valueType == 'ATTRIBUTE' || record.valueType == 'MAP'}
        //     onChange={(val) =>
        //       fieldChange({ type: 'dataType', value: val, rowIndex, paramType: 'input' })
        //     }
        //   />
        // )
        // }
        return (
          <Select
            id={'dataType_' + rowIndex}
            defaultValue={record.dataType}
            options={dataTypeOpt}
            value={record.dataType}
            disabled={publishStatus || record.valueType == 'ATTRIBUTE' || record.valueType == 'MAP'}
            onChange={(val) =>
              fieldChange({ fieldType: 'dataType', value: val, rowIndex, paramType: 'input' })
            }
          />
        )
      },
    },

    {
      title: '描述',
      dataIndex: 'paramDesc',
      render: (value, record, rowIndex) => {
        return (
          <Input
            defaultValue={record.paramDesc}
            onChange={(e) =>
              fieldChange({
                fieldType: 'paramDesc',
                value: e.target.value,
                rowIndex,
                paramType: 'input',
              })
            }
          />
        )
      },
    },
    {
      title: '血缘类型',
      dataIndex: 'dataBloodLineType',
      width: 120,
      hideInSearch: true,
      // options: dataTypeEnum.list,
      // valueEnum: dataTypeEnum.list,
      // Counter, BWList, DecisionTable, Model, Maxx

      render: (value, record, rowIndex) => {
        return (
          <Select
            id={'dataType_' + rowIndex}
            defaultValue={record.dataBloodLineType}
            // options={[
            //   // {
            //   //   label: '不记录',
            //   //   value: '',
            //   // },
            //   window.tenantAndDomain?.rsk_tenant_id == 'finance'
            //     ? {
            //         label: 'counter名称',
            //         value: 'Counter',
            //       }
            //     : null,
            //   {
            //     label: '名单名称',
            //     value: 'BWList',
            //   },
            //   {
            //     label: '决策表名称',
            //     value: 'DecisionTable',
            //   },
            //   {
            //     label: '模型名称',
            //     value: 'Model',
            //   },
            //   {
            //     label: '实时宽表名称',
            //     value: 'WideTable',
            //   },
            //   window.tenantAndDomain?.rsk_tenant_id == 'finance'
            //     ? {
            //         label: 'maxx名称',
            //         value: 'Maxx',
            //       }
            //     : null,
            // ].filter(Boolean)}

            options={dataBloodLineType}
            value={record.dataBloodLineType || undefined}
            allowClear
            disabled={publishStatus && dataBloodLineTypeDisabledRef.current}
            onChange={(val) =>
              fieldChange({
                fieldType: 'dataBloodLineType',
                value: val,
                rowIndex,
                paramType: 'input',
              })
            }
          />
        )
      },
    },
    {
      title: '异常值',
      dataIndex: 'illegalValues',
      render: (value, record, rowIndex) => {
        const illegalValues = record.illegalValues || [{}]
        // const illegalValues = [{}, {}]
        const count = illegalValues.length
        // const count = 2

        return illegalValues.map((item, index) => {
          return (
            <Input.Group compact key={`${item.key}`}>
              <Select
                defaultValue={item.illegalValueType || 'common'}
                onChange={(value) =>
                  fieldChange({
                    fieldType: 'illegalValueType',
                    value,
                    rowIndex,
                    paramType: 'illegalValues',
                    index,
                  })
                }>
                <Select.Option value="common">常规</Select.Option>
                <Select.Option value="regex">正则</Select.Option>
              </Select>
              <Input
                style={{ width: '50%' }}
                defaultValue={item.value}
                onChange={(e) =>
                  fieldChange({
                    fieldType: 'value',
                    value: e.target.value,
                    rowIndex,
                    paramType: 'illegalValues',
                    index,
                  })
                }
              />
              {index == count - 1 ? (
                <PlusCircleOutlined
                  style={{
                    marginTop: '8px',
                    marginLeft: '10px',
                    color: '#007eff',
                  }}
                  onClick={() =>
                    fieldChange({
                      fieldType: '',
                      value,
                      rowIndex,
                      paramType: 'illegalValuesAdd',
                      index,
                    })
                  }
                />
              ) : (
                <DeleteOutlined
                  style={{
                    marginTop: '8px',
                    marginLeft: '10px',
                    color: '#007eff',
                  }}
                  onClick={() =>
                    fieldChange({
                      fieldType: '',
                      value,
                      rowIndex,
                      paramType: 'illegalValuesDel',
                      index,
                    })
                  }
                />
              )}
            </Input.Group>
          )
        })
      },
    },
  ]
  !publishStatus &&
    fieldColumns.push({
      title: '操作',
      width: 120,
      render: (_, record, rowIndex) => {
        return (
          <MinusCircleOutlined
            className="font-size-16 c-#FF0000"
            onClick={() => delField('input', rowIndex)}
          />
        )
      },
    })
  const outputColumns = [
    {
      title: '出参名',
      dataIndex: 'alias',
      hideInSearch: true,
      render: (value, record, rowIndex) => {
        return (
          <Input
            id={'alias_' + rowIndex}
            defaultValue={record.alias}
            disabled={publishStatus && !editKeys.includes(record.key)}
            onChange={(e) =>
              fieldChange({
                fieldType: 'alias',
                value: e.target.value,
                rowIndex,
                paramType: 'output',
              })
            }
          />
        )
      },
    },
    {
      title: '全路径',
      dataIndex: 'path',
      hideInSearch: true,
      render: (value, record, rowIndex) => {
        return (
          <Input
            id={'put_' + rowIndex}
            defaultValue={record.path}
            onChange={(e) =>
              fieldChange({
                fieldType: 'path',
                value: e.target.value,
                rowIndex,
                paramType: 'output',
              })
            }
          />
        )
      },
    },
  ]

  !publishStatus &&
    outputColumns.push({
      title: '操作',
      width: 120,
      render: (_, record, rowIndex) => {
        return (
          <MinusCircleOutlined
            className="font-size-16 c-#FF0000"
            onClick={() => delField('output', rowIndex)}
          />
        )
      },
    })
  const fieldChange = ({ fieldType, value, rowIndex, paramType, index }) => {
    if (paramType == 'input') {
      // inputParam[rowIndex][type] = value
      let oldValue = inputParam[rowIndex][fieldType]

      // 切换取值类型，清空取值
      if (fieldType == 'valueType') {
        inputParam[rowIndex]['paramValue'] = ''
      }
      if (fieldType == 'valueType' && value == 'MAP') {
        inputParam[rowIndex]['dataType'] = 'MAP'
      }
      if (fieldType == 'paramValue' && inputParam[rowIndex].valueType == 'ATTRIBUTE') {
        // 取属性的返回值类型
        let checkAttr, dataType
        if (Array.isArray(value)) {
          // inputParam[rowIndex][type] = value.join()
          checkAttr = value.map(
            (valItem) => attributeList.filter((item) => item.insertText == valItem)?.[0]
          )
          dataType = checkAttr.map((item) => item.dataType)
          dataType = Array.from(new Set(dataType))

          if (dataType.length > 1) {
            message.error('数据类型不一致')
            inputParam[rowIndex][fieldType] = oldValue
          } else {
            inputParam[rowIndex]['dataType'] = dataType[0]
            inputParam[rowIndex][fieldType] = value.join()
          }
          dataType = dataType?.[0]
        } else {
          checkAttr = attributeList.filter((item) => item.insertText == value)
          dataType = checkAttr[0]?.dataType
        }

        inputParam[rowIndex]['dataType'] = dataType || 'STRING'
      } else {
        inputParam[rowIndex][fieldType] = value
      }
      if (fieldType == 'dataBloodLineType') {
        // 血缘类型
        inputParam.forEach((item) => {
          item.dataBloodLineType = undefined
        })
        inputParam[rowIndex]['dataBloodLineType'] = value
      }
      // if (type == 'paramValue') {
      //   inputParam[rowIndex]['value'] = value
      // }
      const cloneparams = cloneDeep(inputParam)
      setInputParam(cloneparams)

      //改了入参，清空视图预览，需重新生成, (描述改了不需要清空)
      if (!(fieldType == 'paramDesc' || fieldType == 'dataBloodLineType')) {
        formRef.current.setFieldsValue({ dvPreview: '' })
      }
    } else if (paramType == 'output') {
      outputParam[rowIndex][fieldType] = value
    } else if (paramType == 'illegalValues') {
      // 文件里的异常值
      if (inputParam[rowIndex].illegalValues) {
        inputParam[rowIndex].illegalValues[index][fieldType] = value
      } else {
        //
      }

      const cloneparams = cloneDeep(inputParam)
      setInputParam(cloneparams)
    } else if (paramType == 'illegalValuesAdd') {
      // 增加异常值
      inputParam[rowIndex].illegalValues.push({
        key: 'illegalValuesAdd' + Date.now(),
        illegalValueType: 'common',
        value: '',
      })

      const cloneparams = cloneDeep(inputParam)
      setInputParam(cloneparams)
    } else if (paramType == 'illegalValuesDel') {
      // 增加异常值
      // inputParam[rowIndex].illegalValues.push({
      //   illegalValueType: 'common',
      //   value: '',
      // })
      // const newInput = JSON.parse(JSON.stringify(inputParam))
      inputParam[rowIndex].illegalValues.splice(index, 1)
      // setInputParam(newInput)
      const cloneparams = cloneDeep(inputParam)
      setInputParam(cloneparams)
    }
  }
  const addParam = (paramType) => {
    if (paramType == 'input') {
      //新增入参
      const newInput = cloneDeep(inputParam)
      newInput.push({
        key: `paramName_${new Date().getTime()}`,
        paramName: '',
        dataType: '',
        paramValue: '',
        paramDesc: '',
        illegalValues: [
          {
            key: 'illegalValuesAdd' + Date.now(),

            value: '',
            illegalValueType: 'common',
          },
        ],
      })
      setInputParam(newInput)
      //改了入参，清空视图预览，需重新生成
      formRef.current.setFieldsValue({ dvPreview: '' })
    } else if (paramType == 'output') {
      let newOutput = JSON.parse(JSON.stringify(outputParam))

      let key = `alias_${new Date().getTime()}`
      newOutput.push({
        key,
        alias: '',
        path: '',
      })
      setOutPutParam(newOutput)
      setEditKeys([...editKeys, key])
    }

    //setDetail(newDetail)
  }
  const delField = (paramType, rowIndex) => {
    if (paramType == 'input') {
      const newInput = JSON.parse(JSON.stringify(inputParam))
      newInput.splice(rowIndex, 1)
      setInputParam(newInput)
      //改了入参，清空视图预览，需重新生成
      formRef.current.setFieldsValue({ dvPreview: '' })
    } else if (paramType == 'output') {
      const newOutput = JSON.parse(JSON.stringify(outputParam))
      newOutput.splice(rowIndex, 1)
      setOutPutParam(newOutput)
    }
  }

  /**
   *
   * @param {String} editorVal  编辑器输入得内容
   */
  const onTest = async (editorVal) => {
    if (formRef.current) {
      const validateFields = await formRef.current.validateFields([
        'dvName',
        'desc',
        'dvType',
        'dvScopeType',
        'fname',
        'script',
        'supportOutputMapping',
      ])
      setScriptInfo({
        scriptBody: editorVal,
        outputPathExist: validateFields.supportOutputMapping,
        dvType: validateFields?.dvType,
      })
      let res = await compile({
        ...scriptInfo,
        scriptBody: editorVal,
        paramDtoList: inputParam,
        outputPathExist: validateFields.supportOutputMapping,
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
    }
  }
  const onViewPreview = async () => {
    let validateParams = await formRef.current.validateFields([
      'dvName',
      'desc',
      'dvType',
      'dvScopeType',
      'fname',
      'script',
      'supportOutputMapping',
    ])
    let drPriview = `@@${validateParams.dvName}(`
    if (!checkParam()) {
      return
    }
    inputParam.forEach((item) => {
      if (item.valueType == 'CONSTANT') {
        if (item.dataType == 'STRING') {
          drPriview += `"${item.paramValue.split(',')[0]}",`
        } else {
          drPriview += `${item.paramValue.split(',')[0]},`
        }
      } else if (item.valueType == 'ATTRIBUTE') {
        let val = item.paramValue.split(',')?.[0]
        drPriview += `${val},`
      } else {
        drPriview += `${item.paramValue},`
      }
    })
    if (validateParams.supportOutputMapping) {
      drPriview += `"path")`
    } else {
      drPriview = drPriview.substring(0, drPriview.length - 1) + ')'
    }
    /*
    生成出来的格式为:@@xxx("uid","mobile","order_date",path)
    其中xxx为视图名，勾了出参路径则拼上path，否则没有
    */
    formRef.current.setFieldsValue({ dvPreview: drPriview })
  }

  // const onDVTypeChange = async (value) => {
  //   //切换了视图类型，清空适用范围
  //   formRef.current.setFieldsValue({ dvScopeType: '' })
  //   setScopeForDVType(value)
  // }
  const handleDVScopeChange = async (value) => {
    //切换了视图范围，重新请求视图类型列表并清空视图类型
    // const dvtype = await viewDvType()
    console.log(value, 'handleDVScopeChange')
    setDVTypeEnumFunc(value)
    // setDVTypeEnum(dvtype)
    formRef.current.setFieldsValue({ dvType: '' })
  }

  const setDVTypeEnumFunc = (value) => {
    if (value != 'FEATURE') {
      let filterList = allDvType.list.filter(
        (item) => item.code == 'PROXY' || item.code == 'CUSTOM'
      )
      setDVTypeEnum(filterList)
    } else {
      setDVTypeEnum(allDvType.list)
    }
    console.log(allDvType.list)
  }
  const setPathStatus = () => {
    const supportOutVal = formRef.current.getFieldValue('supportOutputMapping')
    formRef.current.setFieldsValue({ dvPreview: '' })
    if (supportOutVal) {
      setOutputIsDisable(false)
    } else {
      setOutputIsDisable(true)
      setOutPutParam([])
    }
  }

  useEffect(() => {
    ; (async () => {
      let res = await getEditorData({
        dvScopeTypes: ['FEATURE', 'ATTRIBUTE_AND_FEATURE'],
        fname: '',
      })
      if (res.code === '0') {
        const { attributeDicts = [] } = res.body

        attributeDicts.forEach((item) => {
          item.label = item.insertText + ' (' + item.detail + ' | ' + item.dataType + ')'
          item.value = item.insertText
        })
        setAttributeList(attributeDicts)
      }
    })()
  }, [])
  // done()

  const handleSearch = debounce(async (v) => {
    if (v.length >= 3) {
      const { body } = await getViewList({
        pageNo: 1,
        pageSize: 50,
        dvName: v,
        runtimeStatus: 'ONLINE',
      })

      setDataViewList(
        body.data?.map((item) => {
          return {
            ...item,
            label: item.dvName + '（' + item.dvDes + '）',
          }
        })
      )
    }
  }, 300)

  useAsyncEffect(async () => {
    const { body } = await getViewList({
      pageNo: 1,
      pageSize: 50,
      dvName: '',
      runtimeStatus: 'ONLINE',
    })
    setDataViewList(
      body.data?.map((item) => {
        return {
          ...item,
          label: item.dvName + '（' + item.dvDes + '）',
        }
      })
    )
  }, [])
  useAsyncEffect(async () => {
    const { code, body } = await getDataBloodLineType()
    setDataBloodLineType(body)
  }, [])

  return (
    <div className={styles.fmDetails}>
      <ProForm
        form={form}
        actionRef={actionRef}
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
                name="dvName"
                label="视图名称"
                disabled={type == 'edit' ? true : false}
                placeholder="请输入视图名称"
                onChange={() => formRef.current.setFieldsValue({ dvPreview: '' })}
                rules={[{ required: true, message: '请输入视图名称' }]}
              />
            </Col>

            <Col span={24}>
              <ProFormText
                name="desc"
                label="视图描述"
                placeholder="请输入视图描述"
                rules={[{ required: true, message: '请输入视图描述' }]}
              />
            </Col>
            <Col span={24}>
              <ProFormSelect
                options={dataTypeOpt}
                name="returnType"
                label="返回类型"
                disabled={publishStatus}
                rules={[{ required: true, message: '不能为空' }]}
              />
            </Col>
            <Col span={24}>
              <ProFormSelect
                valueEnum={scopeTypeEnum.map}
                onChange={handleDVScopeChange}
                name="dvScopeType"
                label="适用范围"
                disabled={publishStatus}
                rules={[{ required: true, message: '不能为空' }]}
              />
            </Col>
            <Col span={24}>
              <ProFormSelect
                // valueEnum={dvTypeEnum}
                onChange={(value) => setDvType(value)}
                options={dvTypeEnum}
                name="dvType"
                label="视图类型"
                disabled={publishStatus}
                placeholder="请选择视图类型"
                rules={[{ required: true, message: '不能为空' }]}
              />
            </Col>

            <Col span={24}>
              <ProFormSelect
                // onChange={paidQueryChange}
                options={runModeEnum}
                name="runMode"
                label="有成本收费"
                placeholder="请选择"
                rules={[{ required: true, message: '不能为空' }]}
              />
              <ProFormDependency name={['runMode']}>
                {({ runMode }) => {
                  return runMode ? (
                    <div className="mb24 c-#ff0000 font-bold">
                      配制收费视图请注意，需在视图脚本中对视图运行状态进行判断，保证同步引擎直接查征信，异步引擎查缓存或不查！！！
                    </div>
                  ) : null
                }}
              </ProFormDependency>
            </Col>
            <Col span={24}>
              <ProForm.Item
                name="configMark"
                label="视图使用标记"
                placeholder="请选择"
                rules={[{ required: true, message: '不能为空' }]}>
                <Select
                  // disabled={details?.configMark == 'Disable' || type === 'add' || type == 'copy'}
                  onChange={() => {
                    formRef.current.setFieldsValue({ replaceConfigNo: undefined })
                  }}
                  options={[
                    {
                      label: '正常使用',
                      value: 'Normal',
                      // disabled: details?.configMark != 'Normal',
                    },
                    { label: '待下线', value: 'Deprecated' },
                    { label: '禁止使用', value: 'Disable' },
                  ]}></Select>
              </ProForm.Item>
            </Col>
            <ProFormDependency name={['configMark']}>
              {({ configMark }) => {
                if (configMark == 'Deprecated') {
                  return (
                    <>
                      <Col span={24}>
                        <ProFormSelect
                          // onChange={paidQueryChange}
                          options={dataViewList}
                          fieldProps={{
                            fieldNames: {
                              value: 'dvName',
                              label: 'label',
                            },
                            placeholder: '请搜索选择',
                            onSearch: handleSearch,
                            optionFilterProp: 'label',
                            showSearch: true,
                          }}
                          name="replaceConfigNo"
                          label="替代视图推荐"
                          placeholder="请搜索选择"
                          rules={[{ required: true, message: '不能为空' }]}
                        />
                      </Col>
                    </>
                  )
                }
              }}
            </ProFormDependency>
            <Col span={24}>
              <ProFormTextArea
                label="视图备注:"
                name="remark"
                placeholder="请输入视图备注"
                rows={4}
                maxLength={256}
              />
            </Col>
          </Row>
        </Card>
        <Card title="配置信息">
          <Row>
            <Col span={24}>
              <FormItem label="入参配置:" name="fname" {...customLayout}>
                {!publishStatus && (
                  <Button
                    className="mb10"
                    key="submit"
                    type="primary"
                    onClick={() => addParam('input')}>
                    新增入参
                  </Button>
                )}
                <div className="w100%">
                  {inputParam.length > 0 && (
                    <ProTable
                      pagination={false}
                      style={{ border: '1px solid #E5E5E5' }}
                      options={false}
                      search={false}
                      toolBarRender={false}
                      headerTitle=""
                      rowKey={'key'}
                      scroll={{ y: 500 }}
                      columns={fieldColumns}
                      dataSource={inputParam}></ProTable>
                  )}
                </div>
              </FormItem>
            </Col>

            <Col span={24}>
              <FormItem
                label="实现逻辑:"
                name="script"
                rules={[{ required: true, message: '请输入实现逻辑' }]}
                {...scriptLayout}
                wrapperCol={{
                  span: 22,
                }}>
                {/* <RiskEditor side={false} onCompile={onCompile} onTest={onTest}></RiskEditor> */}
                <CodeEditor
                  side={false}
                  onTest={onTest}
                  originalScript={details?.script}
                  historyType="DATA_VIEW"
                  onCompile={onCompile}
                  configName={details?.dvName ?? dvNameWatch}
                  configDesc={details?.dvDesc ?? descWatch}
                  configDataType={details?.returnType ?? details?.dvType ?? dvTypeWatch}
                />
              </FormItem>
            </Col>

            <Col span={24}>
              <FormItem label="出参路径设置:" name="fname">
                <div className="flex">
                  {
                    <Button
                      id="btnAddOutput"
                      className="mb10 mr20"
                      key="submit"
                      type="primary"
                      disabled={outputIsDisable}
                      onClick={() => addParam('output')}>
                      新增出参
                    </Button>
                  }
                  <ProFormCheckbox
                    labelCol={{ span: 20 }}
                    onChange={setPathStatus}
                    name="supportOutputMapping"
                    disabled={publishStatus}
                    label={'有出参路径'}
                  />
                </div>

                <div className="w68%">
                  {outputParam.length > 0 && (
                    <ProTable
                      pagination={false}
                      style={{ border: '1px solid #E5E5E5' }}
                      options={false}
                      search={false}
                      toolBarRender={false}
                      headerTitle=""
                      rowKey={'key'}
                      scroll={{ y: 500 }}
                      columns={outputColumns}
                      dataSource={outputParam}></ProTable>
                  )}
                </div>
              </FormItem>
            </Col>
            <Col span={24}>
              <FormItem label="视图查询预览:" {...customLayout}>
                <ProFormTextArea
                  wrapperCol={{ span: 16 }}
                  disabled
                  name="dvPreview"
                  rows={4}
                  placeholder="请点击生成预览"
                />
                {!publishStatus && (
                  <Button type="primary" onClick={onViewPreview} id="btnPreView">
                    生成预览
                  </Button>
                )}
              </FormItem>
            </Col>
          </Row>
        </Card>
        {type === 'edit' && (
          <Card>
            <Row>
              <Col span={24}>
                <FormItem
                  {...customLayout}
                  label="变更描述:"
                  name="comment"
                  rules={[{ required: true, message: '请输入变更描述' }]}>
                  <ProFormTextArea wrapperCol={{ span: 16 }} placeholder="请输入备注" rows={4} />
                </FormItem>
              </Col>
            </Row>
          </Card>
        )}
        <div className={styles.fmDetails_footer}>
          <div className={styles.fmDetails_footer_left}></div>
          <Space size={'large'}>
            <Button type="primary" htmlType="submit" id="btnSave">
              保存
            </Button>
            <Button
              onClick={() => {
                goto('/feature-manage/data-view')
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
        inputParams={inputParam}></ModalTest>
    </div>
  )
}
