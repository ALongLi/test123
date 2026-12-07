/**
 * 决策操作下拉选择项 下 table表单
 *
 */
import { WorksheetTypeEnum } from '@/config/strategyManager'
import {
  getAllBwListNos,
  getDimensionsByNo,
  getExtDimensions,
  getOfflineAutoWorksheetActionFields,
  getOfflineBlackTypes,
  getAllBwListNoDesc,
  getRiskLabelAllBwListNoDesc,
  queryLabelData,
} from '@/services/common'
import { getAttrFeature } from '@/services/graph'
import { getAllConfigIds, getVertices } from '@/services/graph-config'
import {
  getAllOnlineWideTables,
  getAllVariable,
  getMerchantAction,
  getRiskLabelOnlineWideTables,
} from '@/services/strategy-manage/action'
import { ExclamationCircleOutlined, InfoCircleOutlined } from '@ant-design/icons'
import { EditableProTable } from '@ant-design/pro-table'
import { useAsyncEffect, useSetState, useUpdateEffect } from 'ahooks'
import { Checkbox, Form, Popover, Radio, Space, Tag, Tooltip, Select, Input, InputNumber, Button, Modal } from 'antd'
import { useEffect, useRef, useState } from 'react'
import { queryFeiShuGroupList, createFeiShuGroup } from '@/services/fact-monitor/definition'
import AutoMatic from './AutoMatic'
import BlackList from './BlackList'
import DimensionInput from './DimensionInput'
import IvrBasicInfo from './IvrBasicInfo'
import IvrStrategy from './IvrStrategy'
import IvrExtended from './IvrExtended'
import IdentityBasicInfo from './IdentityBasicInfo'
import IdentityVerificationItems from './IdentityVerificationItems'
import { getIvrUuis } from '@/services/common'
import './index.scss'
import MerchatInput from './MerchatInput'
import MutiInput from './MutiInput'
import TimeInput from './TimeInput'
import VarInput from './VarInput'
import WideInput from './WideInput'
import WideOutput from './WideOutput'
import ActionPop from '@/views/StrategyManage/Components/ActionPopover'
import GraphMediumsEditor from './GraphMediumsEditor'
import MultiAttrFeatureSelect from './MultiAttrFeatureSelect'
import {
  RiskLabelDimensionInput,
  RiskLabelExtInput,
  validateRiskLabelDimensions,
} from './RiskLabelBwListInput'
import { RISK_LABEL_BW_EXT_FIELDS, RISK_LABEL_TTL_REG } from '@/views/StrategyManage/utils'

const Index = (props) => {
  const {
    dataSource,
    setDataSource,
    editableKeys,
    setEditableRowKeys,
    actionsType,
    formTP,
    formQmq,
    formEmail,
    formEngine,
    formWideTable, //推送实时宽表
    formRiskLabelWideTable, //推送标签平台实时宽表
    formRiskLabelBwList, //推送标签平台名单库
    formPushVar,
    formAutoMatic, //自动定性且录黑 表单
    formMerchat,
    formWorkOrder,
    formHandlerTip,
    formIvr,
    formGraphConfig,
    formIdentityVerification,
    formWhaleGuard,
    formTripAccount,
  } = props
  const [extForm] = Form.useForm()
  const editorFormRefTP = useRef()
  const editorFormRefQmq = useRef()
  const editorFormRefEmail = useRef()
  const editorFormRefCounter = useRef()
  const {
    dataSourceEngine,
    dataSourceWIDETABLE, //推送实时宽表
    dataSourceRiskLabelWideTable, // 推送标签平台实时宽表
    dataSourceRiskLabelBwList = [], // 推送标签平台名单库
    dataSourceVARIABLE,
    dataSourceAutoMatic, //自动定性且录黑
    dataSourceMerchant,
    dataSourceWorkOrder,
    dataSourceIvr,
    dataSourceGraphConfig = [],
    dataSourceIdentityVerification = [], // 风险核身决策
    dataSourceWhaleGuard = [], // 鲸盾封禁解封
    dataSourceTripAccount = [], // Trip账号处置
  } = dataSource
  console.log('dataSourceWIDETABLE', dataSourceWIDETABLE)
  const [state, setState] = useSetState({
    bwList: [], // 所有名单库列表
    bwDescList: [],// 名单库带描述 列表
    varList: [], // 实时变量表名
    wideTableList: [], //  实时宽表 表名list
    riskLabelWideTableList: [], // 标签平台实时宽表 表名list
    riskLabelBwDescList: [], // 标签平台启用的名单库 带描述 列表
    riskLabelBwDims: {}, // 标签平台名单库维度 { [listNo]: { fields, multi } }
    merchantList: [],
    dimensionList: [], // 扩展维度的枚举
    judgeType: '', // 自动定性且录黑 服务名称
    judgeTypeList: [
      {
        key: 'judgeA',
        value: 'judgeA',
        label: '自动定性',
      },
      {
        key: 'judgeB',
        value: 'judgeB',
        label: '生成工单',
      },
    ],
    autoRequiredList: [], // 自动定性必填枚举值
    autoNotRequiredList: [], // 自动定性可选枚举值
    generateRequiredList: [], // 生成工单必填枚举值
    generateNotRequiredList: [], //生成工单可选枚举值
    dataSourceAutoMaticModified: [], //  自动定性且录黑 新数组
    blackTypeList: [], // 录黑类型下拉框
    fsGroupOptions: [], // 飞书群聊下拉
    tpReceiversNormalized: false, // 是否已按群聊枚举归类
    ivrUuiKeys: [],
    graphConfigList: [],
    graphConfigTagOptions: {},
    graphConfigVerticesOptions: {}, // 存储每个configId对应的介质列表
  })
  const [fsModalOpen, setFsModalOpen] = useState(false)
  const [fsForm] = Form.useForm()

  //新建商户时初始的输入项
  const createMarchatColumns = () => {
    let columns = []
    state.merchantList.forEach((item) => {
      columns.push({ columnName: item.value, columnValue: '', columnValueType: '' })
    })
    return columns
  }

  const columnsWorkOrder = [
    {
      title: '工单类型',
      dataIndex: 'worksheetType',
      ellipsis: true,
      valueType: 'select',
      valueEnum: WorksheetTypeEnum,
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '此项为必填项' }],
        }
      },
    },
    {
      title: '操作',
      valueType: 'option',
      render: (text, record, _, action) => [
        <a
          key="editable"
          onClick={() => {
            action?.startEditable?.(record.id)
          }}>
          编辑
        </a>,
        <a
          key="delete"
          onClick={() => {
            const { dataSourceWorkOrder } = dataSource
            setDataSource({
              dataSourceWorkOrder: dataSourceWorkOrder.filter((item) => item.id !== record.id),
            })
          }}>
          删除
        </a>,
      ],
    },
  ]
  // 拉取飞书群聊列表（与业务监控共用配置）
  useAsyncEffect(async () => {
    try {
      const res = await queryFeiShuGroupList()
      const options = (res?.body || []).map((g) => ({ value: g.groupId, label: g.groupName }))
      setState({ fsGroupOptions: options })
      // 首次加载时，将 personReceivers 中的值基于“飞书群枚举 + 纯数字”做一次归类
      if (Array.isArray(dataSource?.dataSourceTP) && dataSource?.dataSourceTP?.length > 0) {
        const groupIdSet = new Set(options.map((o) => o.value))
        const normalizeRow = (row) => {
          const raw = (row?.personReceivers || row?.receivers || '')
            .split(',')
            .map((s) => (s || '').trim())
            .filter((s) => !!s)
          const fsGroups = raw.filter((t) => groupIdSet.has(t))
          const rest = raw.filter((t) => !groupIdSet.has(t))
          const tpIds = rest.filter((t) => /^\d+$/.test(t))
          const personals = rest.filter((t) => !/^\d+$/.test(t))
          const mergedGroups = Array.from(new Set([...(row?.chatGroups || []), ...fsGroups]))
          const mergedTp = Array.from(
            new Set([...(typeof row?.tpGroups === 'string' && row.tpGroups ? row.tpGroups.split(',').map((s) => s.trim()).filter(Boolean) : []), ...tpIds])
          )
          return { ...row, personReceivers: personals.join(','), chatGroups: mergedGroups, tpGroups: mergedTp.join(',') }
        }
        const normalized = dataSource.dataSourceTP.map(normalizeRow)
        setDataSource({ dataSourceTP: normalized })
      }
    } catch (e) {
      // 忽略下拉加载错误，不影响表单其它功能
    }
  }, [])
  const columnsMerchat = [
    {
      title: '服务名称',
      dataIndex: 'title',
      ellipsis: true,
      readonly: true,
      editable: (text, record, index) => {
        return false
      },
      render: () => {
        return <span>商户综合处理服务</span>
      },
    },
    {
      title: '列数据',
      dataIndex: 'columns',
      width: 600,
      renderFormItem: (_, { record, recordKey, ...rest }) => {
        return (
          <MerchatInput
            attrFeature={state.attrFeature}
            recordKey={recordKey}
            param={state.merchantList}
          />
        )
      },
      ellipsis: true,
      render(_, { columns, action }) {
        return columns?.map(({ columnName, columnValue }) => {
          return (
            <>
              <Tag style={{ marginBottom: '5px' }}>
                <span>列名：{columnName}</span>
                <span>值：{columnValue}</span>
              </Tag>
              <br />
            </>
          )
        })
      },
    },
    {
      title: '操作',
      valueType: 'option',
      render: (text, record, _, action) => [
        <a
          key="editable"
          onClick={() => {
            action?.startEditable?.(record.id)
          }}>
          编辑
        </a>,
        <a
          key="delete"
          onClick={() => {
            const { dataSourceMerchant } = dataSource
            setDataSource({
              dataSourceMerchant: dataSourceMerchant.filter((item) => item.id !== record.id),
            })
          }}>
          删除
        </a>,
      ],
    },
  ]
  // 推送实时宽表
  const columnsWidetable = [
    {
      title: '数据更新方式',
      dataIndex: 'isDelete',
      width: 150,
      renderFormItem: (_, { record, recordKey, ...rest }) => {

        return (
          <Radio.Group
            options={[
              { label: '新增', value: 'add' },
              { label: '删除', value: 'isDelete' }
            ]}
            defaultValue={'add'}


          />
        )
      },
      render: (_, record) => (
        console.log('record宽表--', record),
        // 查看状态下的展示
        <Radio.Group
          options={[
            { label: '新增', value: 'add' },
            { label: '删除', value: 'isDelete' }
          ]}
          defaultValue={record?.isDelete || 'add'}
          disabled

        />
      )

    },

    {
      title: '变量表名',
      dataIndex: 'tableName',
      valueType: 'select',
      width: 300,
      fieldProps: (from, { rowKey, rowIndex }) => {

        return {
          showSearch: true,
          allowClear: false,
          options: state.wideTableList,
          onChange: async (value) => {

            // 通过表名的value值 筛选出第二列所映射展示的数据
            const table = state.wideTableList.filter((item) => {
              return item.value == value
            })[0]

            let tmpInput = []
            let tmpOutput = []
            table?.inputs?.forEach((item, index) => {
              tmpInput.push({
                columnName: item.columnName,
                columnValue: item.columnValue,
                // inputType: item.columnValueType == 'RAW' ? 'constant' : 'variable',
                columnValueType: item.columnValueType,
              })
            })
            table?.outputs?.forEach((item, index) => {
              tmpOutput.push({
                columnName: item.columnName,
                columnValue: item.columnValue,
                outputType: item.columnValueType == 'RAW' ? 'constant' : 'variable',

                columnValueType: '',
              })
            })
            dataSourceWIDETABLE[rowIndex].inputs = tmpInput
            dataSourceWIDETABLE[rowIndex].outputs = tmpOutput
            dataSourceWIDETABLE[rowIndex].tableName = value
            console.log('dataSourceWIDETABLE----', tmpInput)
            setTimeout(() => {
              setDataSource({
                dataSourceWIDETABLE: [...dataSourceWIDETABLE],
              })
            }, 100)
          },
        }
      },
      formItemProps: (from, { rowKey, rowIndex }) => {

        return {
          rules: [{ required: true, message: '此项为必填项' }],
          // rules: dataSourceWIDETABLE?.[rowIndex]?.isDelete === 'isDelete' ? [{ required: false}] : [{ required: true, message: '此项为必填项' }],
        }
      },
      ellipsis: true,
    },
    {
      title: '入参',
      dataIndex: 'inputs',
      width: 800,
      renderFormItem: (_, { record, recordKey, ...rest }) => {
        let table = {}
        if (record?.tableName) {
          table = state.wideTableList.filter((item) => {
            return item.value == record.tableName
          })[0]
        }
        console.log('table入参--', table, record)
        return (
          <WideInput
            attrFeature={state.attrFeature}
            recordKey={recordKey}
            tableObj={table || {}}
            columnsData={record?.inputs}
          />
        )
      },
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '此项为必填项' }],
        }
      },
      ellipsis: true,
      render(_, { inputs, action }) {
        return inputs?.map(({ columnName, columnValue, splitKey }, index) => {
          return (
            <>
              <Tag style={{ marginBottom: '5px' }}>
                <span>参数名：{columnName}</span>
                <span>值：{columnValue}</span>
                {index === 0 && (
                  <>
                    <Checkbox
                      checked={splitKey}
                      style={{ marginLeft: '5px', marginRight: '5px' }}
                    />
                    <span>拆</span>
                  </>
                )}

              </Tag>
              <br />
            </>
          )
        })
      },
    },
    {
      title: '出参',
      dataIndex: 'outputs',
      width: 800,
      renderFormItem: (_, { record, recordKey, ...rest }) => {
        let table = {}
        if (record?.tableName) {
          table = state.wideTableList.filter((item) => {
            return item.value == record.tableName
          })[0]
        }
        console.log('table出参--', table, record)
        return (
          <WideOutput
            attrFeature={state.attrFeature}
            recordKey={recordKey}
            tableObj={table || {}}
            columnsData={record?.outputs}
            isDelete={record?.isDelete}
          />
        )
      },
      ellipsis: true,
      render(_, { outputs, action, isDelete }) {
        if (isDelete === 'isDelete') {
          return null
        }
        return outputs?.map(({ columnName, columnValue }) => {
          return (
            <>
              <Tag style={{ marginBottom: '5px' }}>
                <span>参数名：{columnName}</span>
                <span>值：{columnValue}</span>
              </Tag>
              <br />
            </>
          )
        })
      },
    },
    {
      title: '操作',
      width: 100,
      fixed: 'right',
      valueType: 'option',
      render: (text, record, _, action) => [
        <a
          key="editable"
          onClick={async () => {
            console.log('宽表进入编辑')
            // 进入编辑状态
            action?.startEditable?.(record.id)

            // 重新获取最新的宽表列表
            const { body: allWideList } = await getAllOnlineWideTables()
            const wideTableList = allWideList?.map((item) => ({
              label: item.tableName + '(' + item.desc + ')',
              value: item.tableName,
              inputs: item.inputs,
              outputs: item.outputs,
            }))
            // 更新 state 中的 wideTableList
            setState({ wideTableList })

            // 如果 record 已选择表名，则根据最新模板更新 inputs 和 outputs 数据
            if (record.tableName) {
              const newTable = wideTableList?.find(item => item.value === record?.tableName)
              if (newTable) {
                console.log('newTable', newTable)
                // 保持原有 inputs 数据：若模板中某字段在原数据中存在则保留 columnValue，否则取默认值
                const newInputs = newTable.inputs?.map(templateItem => {
                  const old = record.inputs?.find(i => i.columnName === templateItem.columnName) || {}
                  console.log('old', old)
                  console.log('templateItem', templateItem)
                  return {
                    columnName: old.columnName || templateItem.columnName,
                    columnValue: old.columnValue || templateItem.columnValue,
                    columnValueType: old.columnValueType || templateItem.columnValueType,
                  }
                }) || []
                // 同理更新 outputs 数据
                const newOutputs = newTable?.outputs?.map(templateItem => {
                  const old = record.outputs?.find(i => i.columnName === templateItem.columnName) || {}
                  console.log('old222', old)
                  console.log('templateItem222', templateItem)
                  return {
                    columnName: templateItem.columnName,
                    // 若原有数据存在，则保留，否则默认使用模板值
                    columnValue: old.columnValue || templateItem.columnValue,
                    outputType: templateItem.columnValueType === 'RAW' ? 'constant' : 'variable',
                    columnValueType: old.columnValueType || templateItem.columnValueType,
                  }
                }) || []

                // 找到当前行在 dataSourceWIDETABLE 中的索引
                const newData = [...dataSourceWIDETABLE]
                console.log('newData', newData)
                const rowIndex = newData.findIndex(item => item.id === record.id)
                if (rowIndex > -1) {
                  newData[rowIndex] = {
                    ...newData[rowIndex],
                    inputs: newInputs,
                    outputs: newOutputs,
                  }
                  setDataSource({ dataSourceWIDETABLE: newData })
                }
              }
            }
          }}
        >
          编辑
        </a>,
        <a
          key="delete"
          onClick={() => {
            const { dataSourceWIDETABLE } = dataSource
            setDataSource({
              dataSourceWIDETABLE: dataSourceWIDETABLE.filter((item) => item.id !== record.id),
            })
          }}>
          删除
        </a>,
      ],
    },
  ]
  // 推送标签平台实时宽表
  const columnsRiskLabelWidetable = [
    {
      title: '数据更新方式',
      dataIndex: 'isDelete',
      width: 150,
      renderFormItem: (_, { record, recordKey, ...rest }) => {
        return (
          <Radio.Group
            options={[
              { label: '新增', value: 'add' },
              { label: '删除', value: 'isDelete' }
            ]}
            defaultValue={'add'}
          />
        )
      },
      render: (_, record) => (
        // 查看状态下的展示
        <Radio.Group
          options={[
            { label: '新增', value: 'add' },
            { label: '删除', value: 'isDelete' }
          ]}
          defaultValue={record?.isDelete || 'add'}
          disabled
        />
      )
    },
    {
      title: '变量表名',
      dataIndex: 'tableName',
      valueType: 'select',
      width: 300,
      fieldProps: (from, { rowKey, rowIndex }) => {
        return {
          showSearch: true,
          allowClear: false,
          options: state.riskLabelWideTableList,
          onChange: async (value) => {
            // 通过表名的value值 筛选出第二列所映射展示的数据
            const table = state.riskLabelWideTableList.filter((item) => {
              return item.value == value
            })[0]

            let tmpInput = []
            let tmpOutput = []
            table?.inputs?.forEach((item, index) => {
              tmpInput.push({
                columnName: item.columnName,
                columnValue: item.columnValue,
                // inputType: item.columnValueType == 'RAW' ? 'constant' : 'variable',
                columnValueType: item.columnValueType,
              })
            })
            table?.outputs?.forEach((item, index) => {
              tmpOutput.push({
                columnName: item.columnName,
                columnValue: item.columnValue,
                outputType: item.columnValueType == 'RAW' ? 'constant' : 'variable',
                columnValueType: '',
              })
            })
            dataSourceRiskLabelWideTable[rowIndex].inputs = tmpInput
            dataSourceRiskLabelWideTable[rowIndex].outputs = tmpOutput
            dataSourceRiskLabelWideTable[rowIndex].tableName = value
            setTimeout(() => {
              setDataSource({
                dataSourceRiskLabelWideTable: [...dataSourceRiskLabelWideTable],
              })
            }, 100)
          },
        }
      },
      formItemProps: (from, { rowKey, rowIndex }) => {
        return {
          rules: [{ required: true, message: '此项为必填项' }],
          // rules: dataSourceWIDETABLE?.[rowIndex]?.isDelete === 'isDelete' ? [{ required: false}] : [{ required: true, message: '此项为必填项' }],
        }
      },
      ellipsis: true,
    },
    {
      title: '入参',
      dataIndex: 'inputs',
      width: 800,
      renderFormItem: (_, { record, recordKey, ...rest }) => {
        let table = {}
        if (record?.tableName) {
          table = state.riskLabelWideTableList.filter((item) => {
            return item.value == record.tableName
          })[0]
        }
        return (
          <WideInput
            attrFeature={state.attrFeature}
            recordKey={recordKey}
            tableObj={table || {}}
            columnsData={record?.inputs}
          />
        )
      },
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '此项为必填项' }],
        }
      },
      ellipsis: true,
      render(_, { inputs }) {
        return inputs?.map(({ columnName, columnValue, splitKey }, index) => {
          return (
            <>
              <Tag style={{ marginBottom: '5px' }}>
                <span>参数名：{columnName}</span>
                <span>值：{columnValue}</span>
                {index === 0 && (
                  <>
                    <Checkbox
                      checked={splitKey}
                      style={{ marginLeft: '5px', marginRight: '5px' }}
                    />
                    <span>拆</span>
                  </>
                )}
              </Tag>
              <br />
            </>
          )
        })
      },
    },
    {
      title: '出参',
      dataIndex: 'outputs',
      width: 800,
      renderFormItem: (_, { record, recordKey, ...rest }) => {
        let table = {}
        if (record?.tableName) {
          table = state.riskLabelWideTableList.filter((item) => {
            return item.value == record.tableName
          })[0]
        }
        return (
          <WideOutput
            attrFeature={state.attrFeature}
            recordKey={recordKey}
            tableObj={table || {}}
            columnsData={record?.outputs}
            isDelete={record?.isDelete}
          />
        )
      },
      ellipsis: true,
      render(_, { outputs, isDelete }) {
        if (isDelete === 'isDelete') {
          return null
        }
        return outputs?.map(({ columnName, columnValue }) => {
          return (
            <>
              <Tag style={{ marginBottom: '5px' }}>
                <span>参数名：{columnName}</span>
                <span>值：{columnValue}</span>
              </Tag>
              <br />
            </>
          )
        })
      },
    },
    {
      title: '操作',
      width: 100,
      fixed: 'right',
      valueType: 'option',
      render: (text, record, _, action) => [
        <a
          key="editable"
          onClick={async () => {
            // 进入编辑状态
            action?.startEditable?.(record.id)

            // 重新获取最新的宽表列表
            const { body: allWideList } = await getRiskLabelOnlineWideTables()
            const wideTableList = allWideList?.map((item) => ({
              label: item.tableName + '(' + item.desc + ')',
              value: item.tableName,
              inputs: item.inputs,
              outputs: item.outputs,
            }))
            // 更新 state 中的 riskLabelWideTableList
            setState({ riskLabelWideTableList: wideTableList })

            // 如果 record 已选择表名，则根据最新模板更新 inputs 和 outputs 数据
            if (record.tableName) {
              const newTable = wideTableList?.find(item => item.value === record?.tableName)
              if (newTable) {
                // 保持原有 inputs 数据：若模板中某字段在原数据中存在则保留 columnValue，否则取默认值
                const newInputs = newTable.inputs?.map(templateItem => {
                  const old = record.inputs?.find(i => i.columnName === templateItem.columnName) || {}
                  return {
                    columnName: old.columnName || templateItem.columnName,
                    columnValue: old.columnValue || templateItem.columnValue,
                    columnValueType: old.columnValueType || templateItem.columnValueType,
                  }
                }) || []
                // 同理更新 outputs 数据
                const newOutputs = newTable?.outputs?.map(templateItem => {
                  const old = record.outputs?.find(i => i.columnName === templateItem.columnName) || {}
                  return {
                    columnName: templateItem.columnName,
                    // 若原有数据存在，则保留，否则默认使用模板值
                    columnValue: old.columnValue || templateItem.columnValue,
                    outputType: templateItem.columnValueType === 'RAW' ? 'constant' : 'variable',
                    columnValueType: old.columnValueType || templateItem.columnValueType,
                  }
                }) || []

                // 找到当前行在 dataSourceRiskLabelWideTable 中的索引
                const newData = [...dataSourceRiskLabelWideTable]
                const rowIndex = newData.findIndex(item => item.id === record.id)
                if (rowIndex > -1) {
                  newData[rowIndex] = {
                    ...newData[rowIndex],
                    inputs: newInputs,
                    outputs: newOutputs,
                  }
                  setDataSource({ dataSourceRiskLabelWideTable: newData })
                }
              }
            }
          }}
        >
          编辑
        </a>,
        <a
          key="delete"
          onClick={() => {
            const { dataSourceRiskLabelWideTable } = dataSource
            setDataSource({
              dataSourceRiskLabelWideTable: dataSourceRiskLabelWideTable.filter((item) => item.id !== record.id),
            })
          }}>
          删除
        </a>,
      ],
    },
  ]
  // 推送实时变量
  const columnsVariable = [
    {
      title: '变量表名',
      dataIndex: 'tableName',
      valueType: 'select',
      fieldProps: (from, { rowKey, rowIndex }) => {
        return {
          showSearch: true,
          allowClear: false,
          options: state.varList,
          onChange: async (value) => {
            const beginTime = new Date().getTime()
            // 通过表名的value值 筛选出第二列所映射展示的数据
            const table = state.varList.filter((item) => {
              return item.value == value
            })[0]

            let tmpCol = []
            table?.columns?.forEach((item, index) => {
              tmpCol.push({ columnName: item.name, columnValue: '', columnValueType: '' })
            })
            dataSourceVARIABLE[rowIndex].columns = tmpCol
            dataSourceVARIABLE[rowIndex].tableName = value
            const endTime = new Date().getTime()
            setTimeout(() => {
              setDataSource({
                dataSourceVARIABLE: [...dataSourceVARIABLE],
              })
            }, 100)
          },
        }
      },
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '此项为必填项' }],
        }
      },
      ellipsis: true,
    },
    {
      title: '列数据',
      dataIndex: 'columns',
      width: 600,
      renderFormItem: (_, { record, recordKey, ...rest }) => {
        let table = {}
        if (record?.tableName) {
          table = state.varList.filter((item) => {
            return item.value == record.tableName
          })[0]
        }
        console.log('table入参222--', table, record)
        return (
          <VarInput
            attrFeature={state.attrFeature}
            recordKey={recordKey}
            tableObj={table || {}}
            columnsData={record?.columns}
          />
        )
      },
      ellipsis: true,
      render(_, { columns, action }) {
        return columns?.map(({ columnName, columnValue, splitKey }) => {
          return (
            <>
              <Tag style={{ marginBottom: '5px' }}>
                <span>列名：{columnName}</span>
                <span>值：{columnValue}</span>
                {columnName === 'data_key' && (
                  <>
                    <Checkbox
                      checked={splitKey}
                      style={{ marginLeft: '5px', marginRight: '5px' }}
                    />
                    <span>拆</span>
                  </>
                )}
              </Tag>
              <br />
            </>
          )
        })
      },
    },
    {
      title: '操作',
      valueType: 'option',
      render: (text, record, _, action) => [
        <a
          key="editable"
          onClick={() => {
            action?.startEditable?.(record.id)
          }}>
          编辑
        </a>,
        <a
          key="delete"
          onClick={() => {
            const { dataSourceVARIABLE } = dataSource
            setDataSource({
              dataSourceVARIABLE: dataSourceVARIABLE.filter((item) => item.id !== record.id),
            })
          }}>
          删除
        </a>,
      ],
    },
  ]
  // 推送图配置服务
  const columnsGraphConfig = [
    {
      title: '操作类型',
      dataIndex: 'operationType',
      width: 150,
      valueType: 'select',
      valueEnum: {
        INSERT: '新增',

      },
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '此项为必填项' }],
        }
      },
      render: (_, record) => (
        <Tag>{record?.operationType === 'DELETE' ? '删除' : '新增'}</Tag>
      ),
    },
    {
      title: '图配置服务编号',
      dataIndex: 'configId',
      valueType: 'select',
      width: 200,
      fieldProps: (from, { rowKey, rowIndex }) => {
        return {
          showSearch: true,
          allowClear: false,
          options: state.graphConfigList,
          onChange: async (value) => {
            try {
              // 1. 获取标签数据
              const tagRes = await queryLabelData(value)
              if (tagRes?.success && Array.isArray(tagRes?.body)) {
                const tagOptions = tagRes.body.map((item) => ({
                  label: item.desc ? `${item.name}(${item.desc})` : item.name,
                  value: item.name,
                }))
                setState({
                  graphConfigTagOptions: {
                    ...state.graphConfigTagOptions,
                    [value]: tagOptions,
                  },
                })
              }

              // 2. 获取介质列表
              const verticesRes = await getVertices({ configId: value })
              if (verticesRes?.success && Array.isArray(verticesRes?.body)) {
                const verticesOptions = verticesRes.body.map((item) => ({
                  label: item.name,
                  value: item.name,
                  type: item.type,
                }))

                // 存储介质选项
                setState({
                  graphConfigVerticesOptions: {
                    ...state.graphConfigVerticesOptions,
                    [value]: verticesOptions,
                  },
                })

                // 3. 自动填充介质信息 - 为每个介质创建一行默认数据
                const defaultMediums = verticesRes.body.map((item) => ({
                  mediumType: item.name,
                  mediumValue: { columnValue: '', columnValueType: undefined },
                  mediumTags: [],
                }))

                // 更新当前行的 mediums 数据
                dataSourceGraphConfig[rowIndex].mediums = defaultMediums
                dataSourceGraphConfig[rowIndex].configId = value

                setTimeout(() => {
                  setDataSource({
                    dataSourceGraphConfig: [...dataSourceGraphConfig],
                  })
                }, 100)
              }
            } catch (error) {
              console.error('获取图配置数据失败:', error)
            }
          },
        }
      },
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '此项为必填项' }],
        }
      },
      ellipsis: true,
    },
    {
      title: '介质信息',
      dataIndex: 'mediums',
      width: 900,
      renderFormItem: (_, { recordKey, record }) => {
        const getMediumTagOptions = (configId) => state.graphConfigTagOptions?.[configId] || []
        const configId = record?.configId
        const mediumTypeOptions = state.graphConfigVerticesOptions?.[configId] || []

        return (
          <GraphMediumsEditor
            recordKey={recordKey}
            form={formGraphConfig}
            attrFeature={state.attrFeature}
            initialValue={record?.mediums}
            getMediumTagOptions={getMediumTagOptions}
            mediumTypeOptions={mediumTypeOptions}
          />
        )
      },
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '此项为必填项' }],
        }
      },
      ellipsis: true,
      render: (_, record) => {
        return record?.mediums?.map((item, index) => {
          return (
            <>
              <Tag style={{ marginBottom: '5px' }}>
                <span>介质类型：{item?.mediumType}</span>
                <span style={{ marginLeft: '10px' }}>
                  介质值：{item?.mediumValue?.columnValue}
                </span>
                <span style={{ marginLeft: '10px' }}>
                  介质标签信息：{(item?.mediumTags || []).join(',')}
                </span>
              </Tag>
              <br />
            </>
          )
        })
      },
    },
    {
      title: '操作',
      width: 100,
      fixed: 'right',
      valueType: 'option',
      render: (text, record, _, action) => [
        <a
          key="editable"
          onClick={async () => {
            console.log('图配置进入编辑')
            // 进入编辑状态
            action?.startEditable?.(record.id)

            // 如果 record 已选择图配置服务编号，则获取对应的标签数据和介质列表
            if (record.configId) {
              try {
                // 获取标签数据
                const tagRes = await queryLabelData(record.configId)
                if (tagRes?.success && Array.isArray(tagRes?.body)) {
                  const tagOptions = tagRes.body.map((item) => ({
                    label: item.desc ? `${item.name}(${item.desc})` : item.name,
                    value: item.name,
                  }))
                  setState({
                    graphConfigTagOptions: {
                      ...state.graphConfigTagOptions,
                      [record.configId]: tagOptions,
                    },
                  })
                }

                // 获取介质列表
                const verticesRes = await getVertices({ configId: record.configId })
                if (verticesRes?.success && Array.isArray(verticesRes?.body)) {
                  const verticesOptions = verticesRes.body.map((item) => ({
                    label: item.name,
                    value: item.name,
                    type: item.type,
                  }))
                  setState({
                    graphConfigVerticesOptions: {
                      ...state.graphConfigVerticesOptions,
                      [record.configId]: verticesOptions,
                    },
                  })
                }
              } catch (error) {
                console.error('获取图配置数据失败:', error)
              }
            }
          }}>
          编辑
        </a>,
        <a
          key="delete"
          onClick={() => {
            const { dataSourceGraphConfig } = dataSource
            setDataSource({
              dataSourceGraphConfig: dataSourceGraphConfig.filter((item) => item.id !== record.id),
            })
          }}>
          删除
        </a>,
      ],
    },
  ]
  // 自动定性且录黑
  const columnsAutoMatic = [
    {
      title: '服务名称',
      dataIndex: 'judgeType',
      valueType: 'select',
      width: 140,
      fieldProps: (from, { rowKey, rowIndex }) => {
        return {
          showSearch: true,
          allowClear: false,
          options: state.judgeTypeList,
          onChange: async (value) => {
            setState({ judgeType: value })
            let tmpCol = []
            let blackCol = []
            if (value === 'judgeB') {
              // dataSourceAutoMatic[rowIndex].dataList = state.generateRequiredList
              dataSourceAutoMatic[rowIndex].blackList = state.generateNotRequiredList
              state.generateRequiredList?.forEach((item, index) => {
                tmpCol.push({
                  columnName: item.value,
                  columnValue: undefined,
                  columnValueType: undefined,
                })
              })
              // state.generateNotRequiredList?.forEach((item, index) => {
              //   blackCol.push({columnName:item.value,columnValue:'',columnValueType:''})
              // })
            } else {
              // dataSourceAutoMatic[rowIndex].dataList = state.autoRequiredList
              dataSourceAutoMatic[rowIndex].blackList = state.autoNotRequiredList
              state.autoRequiredList?.forEach((item, index) => {
                tmpCol.push({
                  columnName: item.value,
                  columnValue: undefined,
                  columnValueType: undefined,
                })
              })
              // state.autoNotRequiredList?.forEach((item, index) => {
              //   blackCol.push({columnName:item.value,columnValue:'',columnValueType:''})
              // })
            }
            dataSourceAutoMatic[rowIndex].judgeType = value
            dataSourceAutoMatic[rowIndex].columns = tmpCol

            dataSourceAutoMatic[rowIndex].blackColumns = [
              { columnName: undefined, columnValue: undefined },
            ]
            setTimeout(() => {
              setDataSource({
                dataSourceAutoMatic: [...dataSourceAutoMatic],
              })
            }, 100)
          },
        }
      },
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '此项为必填项' }],
        }
      },
      ellipsis: true,
      // render: (_, {columns,action }) => {
      //   console.log("record服务名称",columns)
      //   const result = columns?.find(obj => obj.columnName === "judgeType" && obj.columnValue === "M");
      //   if (result) {
      //     return <span>生成工单</span>
      // } else {
      //     const resultA = columns?.find(obj => obj.columnName === "judgeType" && obj.columnValue === "A");
      //     if (resultA) {
      //       return <span>自动定性</span>
      //     }
      // }
      // }
    },
    {
      title: '列数据(必填项)',
      dataIndex: 'columns',
      width: 400,
      renderFormItem: (_, { record, recordKey, ...rest }) => {
        return (
          <AutoMatic
            attrFeature={state.attrFeature} //特征属性指标下拉框
            recordKey={recordKey}
            tableList={record?.dataList || []}
            columnsData={record?.column}
            judgeType={record?.judgeType}
            blackTypeList={state?.blackTypeList}
          />
        )
      },

      ellipsis: true,
      render(_, { columns, action }) {
        const enumData = state?.blackTypeList
        const enumObject = enumData.reduce((result, item) => {
          result[item.key] = item.label
          return result
        }, {})
        return columns?.map(({ columnName, columnValue }) => {
          return (
            <>
              <Tag style={{ marginBottom: '5px' }}>
                <span>列名：{columnName}</span>
                <span style={{ marginLeft: '10px' }}>
                  值：{columnName === 'blackType' ? enumObject[columnValue] : columnValue}
                </span>
              </Tag>
              <br />
            </>
          )
        })
      },
    },
    {
      title: '列数据2(录黑内容)',
      dataIndex: 'blackColumns',
      hideInTable: state.judgeType === 'judgeB' ? true : false,
      //  hideInForm:true,
      //  hideInDescriptions:true,
      width: 500,
      renderFormItem: (_, { record, recordKey, ...rest }) => {
        if (record?.judgeType === 'judgeA') {
          return (
            <BlackList
              attrFeature={state.attrFeature} //特征属性指标下拉框
              recordKey={recordKey}
              tableList={state?.autoNotRequiredList || []}
              columnsData={record?.blackCol}
              judgeType={record?.judgeType}
            />
          )
        } else {
          return null
        }
      },

      ellipsis: true,
      render(_, { columns, action, blackColumns }) {
        console.log('columns展示---', columns, action, blackColumns)
        return blackColumns?.map(({ columnName, columnValue }) => {
          return (
            <>
              <Tag style={{ marginBottom: '5px' }}>
                <span>
                  列名：
                  {columnName?.split('.')?.length > 1 ? columnName?.split('.')[1] : columnName}{' '}
                </span>
                <span style={{ marginLeft: '10px' }}>值：{columnValue}</span>
              </Tag>
              <br />
            </>
          )
        })
      },
    },
    {
      title: '操作',
      valueType: 'option',
      render: (text, record, _, action) => [
        <a
          key="editable"
          onClick={() => {
            action?.startEditable?.(record.id)
          }}>
          编辑
        </a>,
        <a
          key="delete"
          onClick={() => {
            const { dataSourceAutoMatic } = dataSource
            setDataSource({
              dataSourceAutoMatic: dataSourceAutoMatic.filter((item) => item.id !== record.id),
            })
          }}>
          删除
        </a>,
      ],
    },
  ]
  const columnsTP = [
    {
      title: '个人账号',
      dataIndex: 'personReceivers',
      formItemProps: (from, { rowKey }) => {
        return {
          rules: [
            {
              validator: (_, value) => {
                const row = from?.getFieldValue?.([rowKey]) || {}
                const hasPerson = typeof value === 'string' && value.trim().length > 0
                const hasGroups = Array.isArray(row?.chatGroups) && row.chatGroups.length > 0
                const hasTp = typeof row?.tpGroups === 'string' && row.tpGroups.trim().length > 0
                return hasPerson || hasGroups || hasTp
                  ? Promise.resolve()
                  : Promise.reject('请输入个人账号/选择飞书群/输入TP群')
              },
            },
          ],
        }
      },
      fieldProps: {
        placeholder: '请输入个人账号（工号），多个账号英文逗号隔开',
      },
      // ellipsis: true,
    },
    {
      title: (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>飞书群</span>
          <Button type="link" size="small" onClick={() => setFsModalOpen(true)}>
            新增
          </Button>
        </div>
      ),
      dataIndex: 'chatGroups',
      renderFormItem: (_, { record, recordKey }) => {
        const row = formTP?.getFieldValue?.([recordKey]) || {}
        const onGroupChange = (val) => {
          const current = formTP?.getFieldValue?.([recordKey]) || {}
          formTP?.setFieldsValue?.({
            [recordKey]: { ...current, chatGroups: val },
          })
        }
        return (
          <Select
            mode="multiple"
            style={{ width: '100%' }}
            placeholder="请选择群聊"
            value={row?.chatGroups || []}
            options={state.fsGroupOptions}
            onChange={onGroupChange}
          />
        )
      },
      render: (_, record) => {
        const map = new Map((state.fsGroupOptions || []).map((o) => [o.value, o.label]))
        const groups = Array.isArray(record?.chatGroups) ? record.chatGroups : []
        if (!groups.length) return '-'
        return (
          <>
            {groups.map((id) => (
              <Tag key={id} style={{ marginBottom: '4px' }}>{map.get(id) || id}</Tag>
            ))}
          </>
        )
      },
      // ellipsis: true,
    },
    {
      title: 'TP群',
      dataIndex: 'tpGroups',
      renderFormItem: (_, { recordKey }) => {
        const row = formTP?.getFieldValue?.([recordKey]) || {}
        const onChange = (e) => {
          const current = formTP?.getFieldValue?.([recordKey]) || {}
          formTP?.setFieldsValue?.({
            [recordKey]: { ...current, tpGroups: e?.target?.value },
          })
        }
        return (
          <Input
            placeholder="请输入TP群ID，多个用英文逗号隔开"
            value={row?.tpGroups}
            onChange={onChange}
          />
        )
      },
      render: (_, record) => {
        const val = typeof record?.tpGroups === 'string' ? record.tpGroups : ''
        const list = val
          .split(',')
          .map((s) => (s || '').trim())
          .filter((s) => !!s && /^\d+$/.test(s))
        return list.length ? list.join(',') : '-'
      },
      formItemProps: (from, { rowKey }) => {
        return {
          rules: [
            {
              validator: (_, value) => {
                if (!value) return Promise.resolve()
                const tokens = (value || '')
                  .split(',')
                  .map((s) => (s || '').trim())
                  .filter((s) => !!s)
                const allDigits = tokens.every((t) => /^\d+$/.test(t))
                return allDigits ? Promise.resolve() : Promise.reject('TP群必须为纯数字，多个用逗号分隔')
              },
            },
          ],
        }
      },
      // ellipsis: true,
    },
    {
      title: '通知内容',
      dataIndex: 'content',
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '此项为必填项' }],
        }
      },
      fieldProps: (from, { rowKey }) => {
        const value = from.getFieldValue([rowKey]) || {}
        const isEqualsBegin = /^=/.test(value.body)
        return {
          style: {
            border: isEqualsBegin ? '3px solid #003dbb' : '',
          },
        }
      },
      // ellipsis: true,
      valueType: 'textarea',
    },
    {
      title: '操作',
      valueType: 'option',
      render: (text, record, _, action) => [
        <a
          key="editable"
          onClick={() => {
            action?.startEditable?.(record.id)
          }}>
          编辑
        </a>,
        <a
          key="delete"
          onClick={() => {
            const { dataSourceTP } = dataSource
            setDataSource({
              dataSourceTP: dataSourceTP.filter((item) => item.id !== record.id),
            })
          }}>
          删除
        </a>,
      ],
    },
  ]
  const columnsQmq = [
    {
      title: 'QMQ主题',
      dataIndex: 'topic',
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '此项为必填项' }],
        }
      },
      ellipsis: true,
    },
    {
      title: '消息内容',
      dataIndex: 'body',
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '此项为必填项' }],
        }
      },
      fieldProps: (from, { rowKey }) => {
        const value = from.getFieldValue([rowKey]) || {}
        const isEqualsBegin = /^=/.test(value.body)
        return {
          style: {
            border: isEqualsBegin ? '3px solid #003dbb' : '',
          },
        }
      },
      ellipsis: true,
      valueType: 'textarea',
    },
    {
      title: 'payloadKey',
      dataIndex: 'payloadKey',
      ellipsis: true,
      valueType: 'textarea',
    },
    {
      title: '操作',
      valueType: 'option',
      render: (text, record, _, action) => [
        <a
          key="editable"
          onClick={() => {
            action?.startEditable?.(record.id)
          }}>
          编辑
        </a>,
        <a
          key="delete"
          onClick={() => {
            const { dataSourceQmq } = dataSource
            setDataSource({
              dataSourceQmq: dataSourceQmq.filter((item) => item.id !== record.id),
            })
          }}>
          删除
        </a>,
      ],
    },
  ]

  const columnsTip = [
    {
      title: '字段类型',
      dataIndex: 'fieldType',
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '此项为必填项' }],
        }
      },
      valueType: 'select',
      valueEnum: {
        positive: '正面因素',
        negative: '负面因素',
        legalCaseRelate: '案件相关',
        dataReview: '资料审核',
      },
      ellipsis: true,
    },
    {
      title: '样式',
      dataIndex: 'styles',

      valueType: 'checkbox',
      valueEnum: {
        strong: (
          <>
            <strong>加粗</strong>
          </>
        ),
        red: (
          <>
            <span style={{ color: 'red' }}>红色</span>
          </>
        ),
      },
      ellipsis: true,
    },
    {
      title: '内容',
      dataIndex: 'content',
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '此项为必填项' }],
        }
      },
      // fieldProps: (from, { rowKey }) => {
      //   const value = from.getFieldValue([rowKey]) || {}
      //   const isEqualsBegin = /^=/.test(value.body)
      //   return {
      //     style: {
      //       border: isEqualsBegin ? '3px solid #003dbb' : '',
      //     },
      //   }
      // },
      ellipsis: true,
      valueType: 'textarea',
    },

    {
      title: '操作',
      valueType: 'option',
      render: (text, record, _, action) => [
        <a
          key="editable"
          onClick={() => {
            action?.startEditable?.(record.id)
          }}>
          编辑
        </a>,
        <a
          key="delete"
          onClick={() => {
            const { dataSourceHandlerTip } = dataSource
            setDataSource({
              dataSourceHandlerTip: dataSourceHandlerTip.filter((item) => item.id !== record.id),
            })
          }}>
          删除
        </a>,
      ],
    },
  ]
  const columnsEmail = [
    {
      title: '收件人',
      dataIndex: 'receivers',
      formItemProps: () => {
        return {
          rules: [
            { required: true, message: '此项为必填项' },
            {
              validator: async (_, val, callback, msg = '输入域账号@前内容') => {
                if (val?.includes('@')) {
                  return Promise.reject(new Error(msg))
                } else {
                  return Promise.resolve()
                }
              },
            },
          ],
        }
      },
      fieldProps: {
        placeholder: '例：chenql,xinlin 域账号',
        suffix: (
          <>
            <Tooltip title="请输入域账号，如：chenql,xinlin">
              <InfoCircleOutlined style={{ color: 'rgba(0,0,0,.45)' }} />
            </Tooltip>
          </>
        ),
      },
      ellipsis: true,
    },
    {
      title: '邮件主题',
      dataIndex: 'subject',
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '此项为必填项' }],
        }
      },
      ellipsis: true,
    },
    {
      title: '邮件内容',
      dataIndex: 'content',
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '此项为必填项' }],
        }
      },
      fieldProps: (from, { rowKey }) => {
        const value = from.getFieldValue([rowKey]) || {}
        const isEqualsBegin = /^=/.test(value.content)
        return {
          style: {
            border: isEqualsBegin ? '3px solid #003dbb' : '',
          },
        }
      },
      ellipsis: true,
      valueType: 'textarea',
    },
    {
      title: '操作',
      valueType: 'option',
      render: (text, record, _, action) => [
        <a
          key="editable"
          onClick={() => {
            action?.startEditable?.(record.id)
          }}>
          编辑
        </a>,
        <a
          key="delete"
          onClick={() => {
            const { dataSourceEmail } = dataSource
            setDataSource({
              dataSourceEmail: dataSourceEmail.filter((item) => item.id !== record.id),
            })
          }}>
          删除
        </a>,
      ],
    },
  ]
  // 推送引擎名单库
  const columnsEngine = [
    {
      title: '数据更新方式',
      dataIndex: 'isDelete',
      width: 100,

      renderFormItem: (_, { record, recordKey, ...rest }) => {

        return (
          <Radio.Group
            options={[
              { label: '新增', value: 'add' },
              { label: '删除', value: 'isDelete' }
            ]}
            defaultValue={'add'}


          />
        )
      },
      render: (_, record) => (
        // 查看状态下的展示
        <Radio.Group
          options={[
            { label: '新增', value: 'add' },
            { label: '删除', value: 'isDelete' }
          ]}
          value={record?.isDelete || 'add'}
          disabled

        />
      )

    },
    {
      title: '名单库编号',
      // 配置表单项（FormItem）的属性 包含了表单项的验证规则和其他属性
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '此项为必填项' }],
        }
      },
      width: 300,

      valueType: 'select',
      // 配置表格列中编辑字段（field）的属性 于设置输入框的特定属性、事件处理程序等
      fieldProps: (from, { rowKey, rowIndex }) => {
        return {
          showSearch: true,
          allowClear: false,
          options: state.bwDescList,
          onChange: async (value) => {
            // const vals =  from.getFieldsValue()
            const { body = {}, code = 0 } = await getDimensionsByNo(value)
            const { multi = false, fields = [] } = body || {}
            console.log('bodymulti--', multi) // 单维名单库 or 多维名单库
            const fieldsList = []

            for (let i = 0; i < fields?.length; i++) {
              const obj = {}
              obj.key = 'dataMap.' + fields[i]
              obj.value = ''
              fieldsList.push(obj)
            }
            if (code == '-1') {
              setState({
                [value]: [],
              })
            } else {
              setState({
                [value]: body?.fields || [],
              })
            }
            const { dataSourceEngine } = dataSource
            dataSourceEngine[rowIndex].listNo = value
            dataSourceEngine[rowIndex].multi = multi
            if (multi) {
              dataSourceEngine[rowIndex].dataMap = fieldsList
              from.setFieldsValue({
                [rowKey]: {
                  dataMap: fieldsList,
                },
              })
            } else {
              dataSourceEngine[rowIndex].dataMap = [
                {
                  key: undefined,
                  value: undefined,
                },
              ]
              from.setFieldsValue({
                [rowKey]: {
                  dataMap: [
                    {
                      key: undefined,
                      value: undefined,
                    },
                  ],
                },
              })
            }
            // setDataSource({
            //   dataSourceEngine: dataSourceEngine,
            // })
            // 此延时设置非常重要 不设置则数据展示错乱
            setTimeout(() => {
              setDataSource({
                dataSourceEngine: [...dataSourceEngine],
              })
            }, 100)
            // console.log(value)
          },
        }
      },

      dataIndex: 'listNo',
      ellipsis: true,
    },
    {
      title: '维度',
      dataIndex: 'dataMap',
      width: 600,
      fieldProps: (from, { rowKey }) => {
        const value = from.getFieldValue([rowKey]) || {}
        console.log('111', value, rowKey)
        const isEqualsBegin = /^=/.test(value.prop)
        return {
          style: {
            border: isEqualsBegin ? '3px solid #003dbb' : '',
          },
        }
      },
      // 渲染表单项的回调 会在用户点击编辑按钮进入编辑模式时触发
      renderFormItem: (_, { record }) => {
        console.log('record--', record)
        const { dataSourceEngine } = dataSource
        return (
          <DimensionInput
            formEngine={formEngine}
            setDataSource={setDataSource}
            dataSourceEngine={dataSourceEngine}
            key={record?.id}
            name={record?.id}
            dimensions={state[record?.listNo]}
            isMutil={state[record?.listNo + '_multi']}
          />
        )
      },
      render(_, record) {

        const isMutil = state[record?.listNo + '_multi']
        return record?.dataMap.map(({ key, value, splitKey }, index) => {
          return (
            <>
              <Tag>
                {key?.replace('dataMap.', '')} : {value?.replace('$', '')}{' '}
                {!isMutil && (
                  <>
                    <Checkbox
                      checked={splitKey}
                      style={{ marginLeft: '5px', marginRight: '5px' }}
                    />
                    <span>拆</span>
                  </>
                )}

              </Tag>{' '}
              <br />
            </>
          )
        })
      },
      ellipsis: true,
    },
    {
      title: '录入描述',
      width: 120,
      dataIndex: 'listHitDetail',
      fieldProps: (from, { rowKey, rowIndex }) => {
        const value = from.getFieldValue([rowKey]) || {}
        const isEqualsBegin = /^=/.test(value.prop)
        return {
          style: {
            border: isEqualsBegin ? '3px solid #003dbb' : '',
            display: dataSourceEngine?.[rowIndex]?.isDelete === 'isDelete' ? 'none' : 'block',
          },
          disabled: dataSourceEngine?.[rowIndex]?.isDelete === 'isDelete' ? true : false,
        }
      },
      formItemProps: (from, { rowKey, rowIndex }) => {
        return {
          rules: dataSourceEngine?.[rowIndex]?.isDelete === 'isDelete' ? [{ required: false }] : [{ required: true, message: '此项为必填项' }],
        }
      },
      // ellipsis: true,
      valueType: 'textarea',
    },
    {
      title: '有效期',
      dataIndex: 'ttl',
      width: 140,
      formItemProps: (from, { rowKey, rowIndex }) => {
        return {
          rules: [
            {
              validator: async (_, val, callback, msg = '此项为必填项') => {
                if (val?.slice(0, -1) || dataSourceEngine?.[rowIndex]?.isDelete === 'isDelete') {
                  return Promise.resolve()
                } else {
                  return Promise.reject(new Error(msg))
                }
              },
            },
          ],
        }
      },
      renderFormItem: (_, { record }) => {
        console.log('record有效期--', record)
        return record?.isDelete === 'isDelete' ? ('') : (
          <TimeInput
            columns

          />)
      },
      render(_, record) {
        console.log('record有效期2--', record)
        return record?.isDelete === 'isDelete' ? ('') :
          (<TimeInput disabled={true} value={record.ttl} />)
      },
      valueType: 'digit',
      ellipsis: true,
    },
    {
      title: '关联名单id',
      width: 120,
      dataIndex: 'relationId',
      fieldProps: (from, { rowKey, rowIndex }) => {
        const value = from.getFieldValue([rowKey]) || {}
        const isEqualsBegin = /^=/.test(value.prop)
        return {
          style: {
            border: isEqualsBegin ? '3px solid #003dbb' : '',
            display: dataSourceEngine?.[rowIndex]?.isDelete === 'isDelete' ? 'none' : 'block',
          },
        }
      },
      render(_, { relationId, isDelete }) {
        return isDelete === 'isDelete' ? ('') : (

          <div>{relationId?.replace('$', '')}</div>

        )

      },
      valueType: 'textarea',
    },
    {
      title: '扩展维度',
      width: 260,
      dataIndex: 'extDataMap',
      fieldProps: (from, { rowKey }) => {
        const value = from.getFieldValue([rowKey]) || {}
        const isEqualsBegin = /^=/.test(value.prop)
        return {
          style: {
            border: isEqualsBegin ? '3px solid #003dbb' : '',
          },
        }
      },
      renderFormItem: (_, { record, recordKey, ...rest }) => {
        const { dataSourceEngine } = dataSource
        const { extDataMap = [], isDelete } = record
        const enumData = state.dimensionList
        return isDelete === 'isDelete' ? ('') : (
          <MutiInput
            formEngine={formEngine}
            newExtDataMap={extDataMap}
            dataSourceEngine={dataSourceEngine}
            enumData={enumData}
            recordKey={recordKey}
          />
        )
      },
      render(_, { extDataMap, isDelete }) {
        const enumData = state.dimensionList
        const enumObject = enumData.reduce((result, item) => {
          result[item.key] = item.label
          return result
        }, {})
        return extDataMap?.map(({ key, value }) => {
          const enumLabel = enumObject[key?.replace('extDataMap.', '')]
          if (enumLabel && isDelete !== 'isDelete') {
            return (
              <>
                <Tag>
                  {enumObject[key?.replace('extDataMap.', '')]} :{' '}
                  {typeof value === 'string' ? value?.replace('$', '') : ''}{' '}
                </Tag>{' '}
                <br />
              </>
            )
          }
        })
      },
    },

    {
      title: '操作',
      valueType: 'option',
      width: 100,
      fixed: 'right',
      render: (text, record, _, action) => [
        <a
          key="editable"
          onClick={() => {
            action?.startEditable?.(record.id)
          }}>
          编辑
        </a>,
        <a
          key="delete"
          onClick={() => {
            const { dataSourceEngine } = dataSource
            setDataSource({
              dataSourceEngine: dataSourceEngine.filter((item) => item.id !== record.id),
            })
          }}>
          删除
        </a>,
      ],
    },
  ]
  // 推送标签平台名单库 --start
  const riskLabelDimsRequested = useRef(new Set())
  // 查询名单库维度，按 listNo 缓存
  const loadRiskLabelBwDims = async (listNo) => {
    if (!listNo) {
      return { fields: [], multi: false }
    }
    riskLabelDimsRequested.current.add(listNo)
    const { body, code } = await getDimensionsByNo(listNo)
    const dims = code == '-1' ? { fields: [], multi: false } : { fields: body?.fields || [], multi: !!body?.multi }
    setState((prev) => ({ riskLabelBwDims: { ...prev.riskLabelBwDims, [listNo]: dims } }))
    return dims
  }
  // 回显时补齐已配置名单库的维度
  useEffect(() => {
    dataSourceRiskLabelBwList?.forEach(({ listNo }) => {
      if (listNo && !riskLabelDimsRequested.current.has(listNo)) {
        loadRiskLabelBwDims(listNo)
      }
    })
  }, [dataSourceRiskLabelBwList])
  const isRiskLabelBwDelete = (rowIndex) => dataSourceRiskLabelBwList?.[rowIndex]?.operation === 'delete'
  const riskLabelOperationOptions = [
    { label: '新增', value: 'update' },
    { label: '删除', value: 'delete' },
  ]
  const columnsRiskLabelBwList = [
    {
      title: '数据更新方式',
      dataIndex: 'operation',
      width: 100,
      renderFormItem: () => <Radio.Group options={riskLabelOperationOptions} />,
      render: (_, record) => (
        <Radio.Group options={riskLabelOperationOptions} value={record?.operation || 'update'} disabled />
      ),
    },
    {
      title: '名单库编号',
      dataIndex: 'listNo',
      width: 300,
      valueType: 'select',
      ellipsis: true,
      formItemProps: () => ({
        rules: [{ required: true, message: '此项为必填项' }],
      }),
      fieldProps: (form, { rowKey, rowIndex }) => ({
        showSearch: true,
        allowClear: false,
        options: state.riskLabelBwDescList,
        onChange: async (value) => {
          const { fields, multi } = await loadRiskLabelBwDims(value)
          // 复合维度带出全部维度，单维度给一行空维度
          const dimensions = multi
            ? fields.map((field) => ({ key: field, value: undefined, split: false }))
            : [{ key: undefined, value: undefined, split: false }]
          form.setFieldsValue({
            [rowKey]: { dimensions },
          })
          // 延时同步到 dataSource，避免与表格受控 onChange 冲突导致展示错乱
          setTimeout(() => {
            setDataSource((prev) => ({
              dataSourceRiskLabelBwList: (prev.dataSourceRiskLabelBwList || []).map((item, index) =>
                index === rowIndex ? { ...item, listNo: value, dimensions } : item
              ),
            }))
          }, 100)
        },
      }),
    },
    {
      title: '维度',
      dataIndex: 'dimensions',
      width: 600,
      formItemProps: () => ({
        rules: [{ validator: validateRiskLabelDimensions }],
      }),
      renderFormItem: (_, { record }) => {
        const { fields = [], multi = false } = state.riskLabelBwDims[record?.listNo] || {}
        return <RiskLabelDimensionInput dimensions={fields} isMulti={multi} />
      },
      render: (_, record) => {
        const { multi = false } = state.riskLabelBwDims[record?.listNo] || {}
        return record?.dimensions?.map(({ key, value, split }, index) => (
          <div key={index}>
            <Tag>
              {key} : {value}
              {!multi && (
                <>
                  <Checkbox checked={split} style={{ marginLeft: '5px', marginRight: '5px' }} />
                  <span>拆</span>
                </>
              )}
            </Tag>
          </div>
        ))
      },
    },
    {
      title: '录入描述',
      width: 120,
      dataIndex: 'listHitDetail',
      valueType: 'textarea',
      fieldProps: (form, { rowIndex }) => ({
        style: { display: isRiskLabelBwDelete(rowIndex) ? 'none' : 'block' },
        disabled: isRiskLabelBwDelete(rowIndex),
      }),
      formItemProps: (form, { rowIndex }) => ({
        rules: isRiskLabelBwDelete(rowIndex)
          ? [{ required: false }]
          : [{ required: true, message: '此项为必填项' }],
      }),
    },
    {
      title: '有效期',
      dataIndex: 'ttl',
      width: 140,
      formItemProps: (form, { rowIndex }) => ({
        rules: [
          {
            validator: async (_, val) => {
              if (isRiskLabelBwDelete(rowIndex) || val === '-1d' || RISK_LABEL_TTL_REG.test(val || '')) {
                return Promise.resolve()
              }
              return Promise.reject(new Error('请输入正整数有效期'))
            },
          },
        ],
      }),
      renderFormItem: (_, { record }) => (record?.operation === 'delete' ? '' : <TimeInput />),
      render: (_, record) =>
        record?.operation === 'delete' ? '' : <TimeInput disabled={true} value={record?.ttl} />,
    },
    {
      title: '关联名单id',
      width: 120,
      dataIndex: 'relationId',
      valueType: 'textarea',
      fieldProps: (form, { rowIndex }) => ({
        style: { display: isRiskLabelBwDelete(rowIndex) ? 'none' : 'block' },
      }),
      render: (_, { relationId, operation }) => (operation === 'delete' ? '' : <div>{relationId}</div>),
    },
    {
      title: '扩展维度',
      width: 260,
      dataIndex: 'extData',
      renderFormItem: (_, { record }) => (record?.operation === 'delete' ? '' : <RiskLabelExtInput />),
      render: (_, { extData = {}, operation }) =>
        operation === 'delete'
          ? ''
          : RISK_LABEL_BW_EXT_FIELDS.filter(({ key }) => extData?.[key]).map(({ key, label }) => (
              <div key={key}>
                <Tag>
                  {label} : {extData[key]}
                </Tag>
              </div>
            )),
    },
    {
      title: '操作',
      valueType: 'option',
      width: 100,
      fixed: 'right',
      render: (text, record, _, action) => [
        <a
          key="editable"
          onClick={() => {
            action?.startEditable?.(record.id)
          }}>
          编辑
        </a>,
        <a
          key="delete"
          onClick={() => {
            setDataSource({
              dataSourceRiskLabelBwList: dataSourceRiskLabelBwList.filter((item) => item.id !== record.id),
            })
          }}>
          删除
        </a>,
      ],
    },
  ]
  // 推送标签平台名单库 --end
  // IVR外呼
  const columnsIvr = [
    {
      title: '基本信息',
      dataIndex: 'skillGroup',
      width: 350,
      renderFormItem: (_, { recordKey }) => (
        <IvrBasicInfo
          recordKey={recordKey}
          attrFeature={state.attrFeature}
          form={formIvr}
        />
      ),
      render: (_, record) => (
        <IvrBasicInfo
          recordKey=""
          attrFeature={state.attrFeature}
          disabled={true}
          value={record}
        />
      ),
    },
    {
      title: '外呼策略',
      dataIndex: 'retryStrategy',
      width: 300,
      renderFormItem: (_, { recordKey }) => (
        <IvrStrategy
          recordKey={recordKey}
          attrFeature={state.attrFeature}
        />
      ),
      render: (_, record) => (
        <IvrStrategy
          recordKey=""
          attrFeature={state.attrFeature}
          disabled={true}
          value={record}
        />
      ),
    },
    {
      title: (
        <div style={{ display: 'flex', alignItems: 'center' }}>
          自定义外呼话术
          <ActionPop />
        </div>
      ),
      dataIndex: 'tts1',
      valueType: 'textarea',
      width: 220,
      formItemProps: {
        placeholder: '自定义外呼话术',
      },
      render: (_, record) => (
        <Input.TextArea value={record.tts1} disabled autoSize={{ minRows: 3, maxRows: 6 }} />
      ),
    },
    {
      title: '扩展字段',
      dataIndex: 'uui',
      width: 550,
      renderFormItem: (_, { recordKey }) => (
        <IvrExtended
          recordKey={recordKey}
          attrFeature={state.attrFeature}
          ivrUuiKeys={state.ivrUuiKeys}
          form={formIvr}
        />
      ),
      render: (_, record) => (
        <IvrExtended
          recordKey=""
          attrFeature={state.attrFeature}
          ivrUuiKeys={state.ivrUuiKeys}
          disabled={true}
          value={record}
        />
      ),
    },
    {
      title: '操作',
      valueType: 'option',
      width: 100,
      fixed: 'right',
      render: (text, record, _, action) => [
        <a
          key="editable"
          onClick={() => {
            action?.startEditable?.(record.id)
          }}
        >
          编辑
        </a>,
        <a
          key="delete"
          onClick={() => {
            const { dataSourceIvr } = dataSource
            setDataSource({
              dataSourceIvr: dataSourceIvr.filter((item) => item.id !== record.id),
            })
          }}
        >
          删除
        </a>,
      ],
    },
  ]

  // 风险核身决策
  const columnsIdentityVerification = [
    {
      title: '核身基本信息',
      dataIndex: 'uid',
      width: 340,
      renderFormItem: (_, { recordKey }) => (
        <IdentityBasicInfo
          recordKey={recordKey}
          attrFeature={state.attrFeature}
        />
      ),
      render: (_, record) => (
        <IdentityBasicInfo
          recordKey=""
          attrFeature={state.attrFeature}
          disabled={true}
          value={record}
        />
      ),
    },
    {
      title: '核身验证项',
      dataIndex: 'validList',
      width: 420,
      renderFormItem: (_, { recordKey }) => (
        <IdentityVerificationItems
          recordKey={recordKey}
          attrFeature={state.attrFeature}
          form={formIdentityVerification}
        />
      ),
      render: (_, record) => (
        <IdentityVerificationItems
          recordKey=""
          attrFeature={state.attrFeature}
          disabled={true}
          value={record}
        />
      ),
    },
    {
      title: '操作',
      valueType: 'option',
      width: 80,
      fixed: 'right',
      render: (text, record, _, action) => [
        <a
          key="editable"
          onClick={() => {
            action?.startEditable?.(record.id)
          }}
        >
          编辑
        </a>,
        <a
          key="delete"
          onClick={() => {
            setDataSource({
              dataSourceIdentityVerification: dataSourceIdentityVerification.filter(
                (item) => item.id !== record.id
              ),
            })
          }}
        >
          删除
        </a>,
      ],
    },
  ]

  // 鲸盾封禁解封
  const whaleGuardItemLayout = {
    labelCol: { flex: '100px' },
    wrapperCol: { flex: 'auto' },
    labelAlign: 'right',
  }
  const WHALE_GUARD_DIMENSION_OPTIONS = [
    { label: 'IP', value: 'IP' },
    { label: 'UID', value: 'UID' },
    { label: 'CID', value: 'CID' },
    { label: 'VID', value: 'VID' },
  ]
  const WHALE_GUARD_ACTION_OPTIONS = [
    { label: '拦截', value: 'BLOCK' },
    { label: '验证码', value: 'CAPTCHA' },
  ]
  const columnsWhaleGuard = [
    {
      title: '更新方式',
      dataIndex: 'operation',
      width: 180,
      renderFormItem: () => (
        <Radio.Group
          options={[
            { label: '封禁', value: 'block' },
            { label: '解封', value: 'unblock' },
          ]}
          defaultValue={'block'}
        />
      ),
      render: (_, record) => (
        <Radio.Group
          options={[
            { label: '封禁', value: 'block' },
            { label: '解封', value: 'unblock' },
          ]}
          value={record?.operation}
          disabled
        />
      ),
      formItemProps: () => ({
        rules: [{ required: true, message: '此项为必选项' }],
      }),
    },
    {
      title: '封锁名单信息',
      dataIndex: 'listId',
      width: 320,
      valueType: 'text',
      formItemProps: () => ({
        label: '名单ID',
        rules: [
          { required: true, message: '此项为必填项' },
          {
            validator: (_, value) => {
              if (value === undefined || value === null || value === '') return Promise.resolve()
              const str = String(value).trim()
              if (!/^-?\d+$/.test(str)) {
                return Promise.reject(new Error('请输入整数'))
              }
              try {
                const n = BigInt(str)
                const MIN = -9223372036854775808n
                const MAX = 9223372036854775807n
                if (n < MIN || n > MAX) {
                  return Promise.reject(new Error('超出 long 范围'))
                }
              } catch {
                return Promise.reject(new Error('请输入合法的整数'))
              }
              return Promise.resolve()
            },
          },
        ],
        ...whaleGuardItemLayout,
        style: { marginBottom: 0 },
      }),
      fieldProps: {
        placeholder: '请输入',
      },
      ellipsis: true,
    },
    {
      title: '处置信息',
      dataIndex: 'disposalInfo',
      renderFormItem: (_, { record }) => {
        const isBan = (record?.operation ?? 'block') === 'block'
        if (!isBan) {
          return (
            <div style={{ padding: '0 24px' }}>
              <Form.Item
                label="处置维度"
                name={[record?.id, 'dimension']}
                rules={[{ required: true, message: '请选择处置维度' }]}
                {...whaleGuardItemLayout}
                style={{ marginBottom: 12 }}
              >
                <Select placeholder="请选择" options={WHALE_GUARD_DIMENSION_OPTIONS} />
              </Form.Item>
              <Form.Item
                label="处置名单"
                name={[record?.id, 'values']}
                rules={[{ required: true, message: '请选择处置名单' }]}
                {...whaleGuardItemLayout}
                style={{ marginBottom: 0 }}
              >
                <MultiAttrFeatureSelect attrFeature={state.attrFeature} />
              </Form.Item>
            </div>
          )
        }
        return (
          <div style={{ padding: '0 24px' }}>
            <Form.Item
              label="处置维度"
              name={[record?.id, 'dimension']}
              rules={[{ required: true, message: '请选择处置维度' }]}
              {...whaleGuardItemLayout}
              style={{ marginBottom: 12 }}
            >
              <Select placeholder="请选择" options={WHALE_GUARD_DIMENSION_OPTIONS} />
            </Form.Item>
            <Form.Item
              label="处置动作"
              name={[record?.id, 'action']}
              rules={[{ required: true, message: '请选择处置动作' }]}
              {...whaleGuardItemLayout}
              style={{ marginBottom: 12 }}
            >
              <Select placeholder="请选择" options={WHALE_GUARD_ACTION_OPTIONS} />
            </Form.Item>
            <Form.Item
              label="处置时长"
              name={[record?.id, 'durationSecond']}
              rules={[{ required: true, message: '请输入处置时长' }]}
              {...whaleGuardItemLayout}
              style={{ marginBottom: 12 }}
            >
              <InputNumber placeholder="请输入" min={0} addonAfter="秒" style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item
              label="处置名单"
              name={[record?.id, 'values']}
              rules={[{ required: true, message: '请选择处置名单' }]}
              {...whaleGuardItemLayout}
              style={{ marginBottom: 12 }}
            >
              <MultiAttrFeatureSelect attrFeature={state.attrFeature} />
            </Form.Item>
            <Form.Item
              label="安全间隔期"
              name={[record?.id, 'safeIntervalSeconds']}
              tooltip="安全间隔期是用于防止短时间内频繁下发处置的配置参数"
              {...whaleGuardItemLayout}
              style={{ marginBottom: 0 }}
              rules={[
                {
                  validator: (_, value) => {
                    if (value === undefined || value === null || value === '') return Promise.resolve()
                    const n = Number(value)
                    if (!Number.isInteger(n) || n <= 0) return Promise.reject(new Error('请输入正整数'))
                    return Promise.resolve()
                  },
                },
              ]}
            >
              <InputNumber
                placeholder="不填则不启用"
                min={1}
                precision={0}
                addonAfter="秒"
                style={{ width: '100%' }}
              />
            </Form.Item>
          </div>
        )
      },
      render: (_, record) => {
        const rowStyle = { display: 'flex', lineHeight: '24px' }
        const labelStyle = {
          flex: '0 0 100px',
          textAlign: 'right',
          color: 'rgba(0,0,0,0.65)',
          paddingRight: 8,
        }
        const dimensionLabel =
          WHALE_GUARD_DIMENSION_OPTIONS.find((o) => o.value === record?.dimension)?.label
        const actionLabel =
          WHALE_GUARD_ACTION_OPTIONS.find((o) => o.value === record?.action)?.label
        const valuesText = Array.isArray(record?.values)
          ? record.values.map((v) => v?.columnValue ?? v).filter(Boolean).join(', ')
          : record?.values || '-'
        if ((record?.operation ?? 'block') !== 'block') {
          return (
            <div style={{ padding: '0 24px' }}>
              <div style={rowStyle}>
                <span style={labelStyle}>处置维度：</span>
                <span>{dimensionLabel || '-'}</span>
              </div>
              <div style={rowStyle}>
                <span style={labelStyle}>处置名单：</span>
                <span>{valuesText}</span>
              </div>
            </div>
          )
        }
        return (
          <div style={{ padding: '0 24px' }}>
            <div style={rowStyle}>
              <span style={labelStyle}>处置维度：</span>
              <span>{dimensionLabel || '-'}</span>
            </div>
            <div style={rowStyle}>
              <span style={labelStyle}>处置动作：</span>
              <span>{actionLabel || '-'}</span>
            </div>
            <div style={rowStyle}>
              <span style={labelStyle}>处置时长：</span>
              <span>{record?.durationSecond ?? '-'}秒</span>
            </div>
            <div style={rowStyle}>
              <span style={labelStyle}>处置名单：</span>
              <span>{valuesText}</span>
            </div>
            <div style={rowStyle}>
              <span style={labelStyle}>安全间隔期：</span>
              <span>{record?.safeIntervalSeconds ?? '-'}秒</span>
            </div>
          </div>
        )
      },
    },
    {
      title: '操作',
      valueType: 'option',
      width: 80,
      fixed: 'right',
      render: (text, record, _, action) => [
        <a
          key="editable"
          onClick={() => {
            action?.startEditable?.(record.id)
          }}
        >
          编辑
        </a>,
        <a
          key="delete"
          onClick={() => {
            setDataSource({
              dataSourceWhaleGuard: dataSourceWhaleGuard.filter(
                (item) => item.id !== record.id
              ),
            })
          }}
        >
          删除
        </a>,
      ],
    },
  ]

  // Trip账号处置
  const tripAccountItemLayout = {
    labelCol: { flex: '80px' },
    wrapperCol: { flex: 'auto' },
    labelAlign: 'right',
  }
  const TRIP_ACCOUNT_REASON_OPTIONS = [
    { label: '系统识别盗号', value: 'stolen_system' },
    { label: '其他非盗号风险', value: 'infosec_low' },
    { label: '黑产账号', value: 'infosec' },
    { label: '内容风险', value: 'violation' },
  ]
  const columnsTripAccount = [
    {
      title: '更新方式',
      dataIndex: 'operation',
      width: 140,
      renderFormItem: () => (
        <Radio.Group
          options={[{ label: '冻结', value: 'block' }]}
          defaultValue={'block'}
        />
      ),
      render: (_, record) => (
        <Radio.Group
          options={[{ label: '冻结', value: 'block' }]}
          value={record?.operation || 'block'}
          disabled
        />
      ),
      formItemProps: () => ({
        rules: [{ required: true, message: '此项为必选项' }],
      }),
    },
    {
      title: '处置账号信息',
      dataIndex: 'uidInfo',
      width: 380,
      renderFormItem: (_, { record }) => (
        <div style={{ padding: '0 24px' }}>
          <Form.Item
            label="账号UID"
            name={[record?.id, 'uid']}
            rules={[{ required: true, message: '请选择处置账号UID' }]}
            {...tripAccountItemLayout}
            style={{ marginBottom: 0 }}
          >
            <MultiAttrFeatureSelect attrFeature={state.attrFeature} />
          </Form.Item>
        </div>
      ),
      render: (_, record) => {
        const uidText = Array.isArray(record?.uid)
          ? record.uid.map((v) => v?.columnValue ?? v).filter(Boolean).join(', ')
          : record?.uid || '-'
        return (
          <div style={{ padding: '0 24px' }}>
            <div>账号UID：{uidText}</div>
          </div>
        )
      },
    },
    {
      title: '处置详情',
      dataIndex: 'disposalDetail',
      width: 500,
      renderFormItem: (_, { record }) => (
        <div style={{ padding: '0 24px' }}>
          <Form.Item
            label="处置原因"
            name={[record?.id, 'reason']}
            rules={[{ required: true, message: '请选择处置原因' }]}
            {...tripAccountItemLayout}
            style={{ marginBottom: 12 }}
          >
            <Select placeholder="请选择" options={TRIP_ACCOUNT_REASON_OPTIONS} />
          </Form.Item>
          <Form.Item
            label="冻结有效期"
            name={[record?.id, 'freezeDays']}
            {...tripAccountItemLayout}
            style={{ marginBottom: 12 }}
            extra="为空则默认永久冻结"
            rules={[
              {
                validator: (_, value) => {
                  if (value === undefined || value === null || value === '') return Promise.resolve()
                  const n = Number(value)
                  if (!Number.isInteger(n)) return Promise.reject(new Error('请输入整数'))
                  if (n < 1 || n > 365) return Promise.reject(new Error('取值范围 1-365'))
                  return Promise.resolve()
                },
              },
            ]}
          >
            <InputNumber
              placeholder="请输入 1-365"
              min={1}
              max={365}
              addonAfter="天"
              style={{ width: '100%' }}
            />
          </Form.Item>
          <Form.Item
            label="扩展信息"
            name={[record?.id, 'context']}
            {...tripAccountItemLayout}
            style={{ marginBottom: 12 }}
          >
            <MultiAttrFeatureSelect attrFeature={state.attrFeature} />
          </Form.Item>
          <Form.Item
            label="冻结描述"
            name={[record?.id, 'remark']}
            {...tripAccountItemLayout}
            style={{ marginBottom: 0 }}
          >
            <Input placeholder="请输入冻结描述" maxLength={256} />
          </Form.Item>
        </div>
      ),
      render: (_, record) => {
        const rowStyle = { display: 'flex', lineHeight: '24px' }
        const labelStyle = {
          flex: '0 0 80px',
          textAlign: 'right',
          color: 'rgba(0,0,0,0.65)',
          paddingRight: 8,
        }
        const reasonLabel =
          TRIP_ACCOUNT_REASON_OPTIONS.find((o) => o.value === record?.reason)?.label
        const contextText = Array.isArray(record?.context)
          ? record.context.map((v) => v?.columnValue ?? v).filter(Boolean).join(', ')
          : record?.context || '-'
        return (
          <div style={{ padding: '0 24px' }}>
            <div style={rowStyle}>
              <span style={labelStyle}>处置原因：</span>
              <span>{reasonLabel || '-'}</span>
            </div>
            <div style={rowStyle}>
              <span style={labelStyle}>冻结有效期：</span>
              <span>{record?.freezeDays ? `${record.freezeDays}天` : '永久冻结'}</span>
            </div>
            <div style={rowStyle}>
              <span style={labelStyle}>扩展信息：</span>
              <span>{contextText}</span>
            </div>
            <div style={rowStyle}>
              <span style={labelStyle}>冻结描述：</span>
              <span>{record?.remark || '-'}</span>
            </div>
          </div>
        )
      },
    },
    {
      title: '操作',
      valueType: 'option',
      width: 80,
      fixed: 'right',
      render: (text, record, _, action) => [
        <a
          key="editable"
          onClick={() => {
            action?.startEditable?.(record.id)
          }}
        >
          编辑
        </a>,
        <a
          key="delete"
          onClick={() => {
            setDataSource({
              dataSourceTripAccount: dataSourceTripAccount.filter(
                (item) => item.id !== record.id
              ),
            })
          }}
        >
          删除
        </a>,
      ],
    },
  ]

  // 存储编辑的key值
  useUpdateEffect(() => {
    const { dataSourceTP, dataSourceQmq, dataSourceEmail, dataSourceEngine, dataSourceAutoMatic, dataSourceIvr } =
      dataSource
    setEditableRowKeys({
      editableKeysTP: dataSourceTP.map((item) => item.id),
    })
    setEditableRowKeys({
      editableKeysQmq: dataSourceQmq.map((item) => item.id),
    })
    setEditableRowKeys({
      editableKeysEmail: dataSourceEmail.map((item) => item.id),
    })
    setEditableRowKeys({
      editableKeysCounter: dataSourceEngine?.map((item) => item.id),
    })
    // 推送实时宽表
    setEditableRowKeys({
      editableKeysWIDETABLE: dataSourceWIDETABLE?.map((item) => item.id),
    })
    // 推送标签平台实时宽表
    setEditableRowKeys({
      editableKeysRiskLabelWideTable: dataSourceRiskLabelWideTable?.map((item) => item.id),
    })
    // 推送标签平台名单库
    setEditableRowKeys({
      editableKeysRiskLabelBwList: dataSourceRiskLabelBwList?.map((item) => item.id),
    })
    setEditableRowKeys({
      editableKeysVARIABLE: dataSourceVARIABLE?.map((item) => item.id),
    })
    //自动定性 且录黑
    setEditableRowKeys({
      editableKeysAutoMatic: dataSourceAutoMatic?.map((item) => item.id),
    })
    setEditableRowKeys({
      editableKeysMerchant: dataSourceMerchant?.map((item) => item.id),
    })
    setEditableRowKeys({
      editableKeysWorkOrder: dataSourceWorkOrder?.map((item) => item.id),
    })
    setEditableRowKeys({
      editableKeysIvr: dataSourceIvr?.map((item) => item.id),
    })
    setEditableRowKeys({
      editableKeysGraphConfig: dataSourceGraphConfig?.map((item) => item.id),
    })
    setEditableRowKeys({
      editableKeysIdentityVerification: dataSourceIdentityVerification?.map((item) => item.id),
    })
    setEditableRowKeys({
      editableKeysWhaleGuard: dataSourceWhaleGuard?.map((item) => item.id),
    })
    setEditableRowKeys({
      editableKeysTripAccount: dataSourceTripAccount?.map((item) => item.id),
    })
  }, [actionsType])

  useAsyncEffect(async () => {
    //所有名单库
    const { body } = await getAllBwListNos()
    const bwList = body.map((value) => ({
      label: value,
      value,
    }))

    // 获取IVR UUI Keys
    const ivrUuisRes = await getIvrUuis()
    const ivrUuiKeys = ivrUuisRes.body || []

    // 所有名单库带描述
    const { body: allBwDesc } = await getAllBwListNoDesc()
    const bwDescList = allBwDesc.map((item) => ({
      label: item.code + '(' + item.name + ')',
      value: item.code,
    }))

    // 标签平台启用的名单库带描述（推送标签平台名单库用），失败不影响其它下拉初始化
    let riskLabelBwDescList = []
    try {
      const { body: allRiskLabelBwDesc } = await getRiskLabelAllBwListNoDesc()
      riskLabelBwDescList = (allRiskLabelBwDesc || []).map((item) => ({
        label: item.code + '(' + item.name + ')',
        value: item.code,
      }))
    } catch (e) {
      riskLabelBwDescList = []
    }

    //所有变量 获取所有实时变量列表
    const { body: allVar } = await getAllVariable()
    const varList = allVar.map((item) => ({
      label: item.name,
      value: item.name,
      columns: item.columns,
    }))
    // 获取所有宽表表名
    const { body: allWideList } = await getAllOnlineWideTables()
    const wideTableList = allWideList.map((item) => ({
      label: item.tableName + '(' + item.desc + ')',
      value: item.tableName,
      inputs: item.inputs,
      outputs: item.outputs,
    }))
    // 获取标签平台实时宽表表名
    const { body: allRiskLabelWideList } = await getRiskLabelOnlineWideTables()
    const riskLabelWideTableList = allRiskLabelWideList.map((item) => ({
      label: item.tableName + '(' + item.desc + ')',
      value: item.tableName,
      inputs: item.inputs,
      outputs: item.outputs,
    }))

    // 图配置服务编号枚举
    let graphConfigList = []
    try {
      const res = await getAllConfigIds()
      const ids = Array.isArray(res?.body) ? res.body : []
      graphConfigList = ids.map((item) => ({
        label: item,
        value: item,
      }))
    } catch (e) {
      graphConfigList = []
    }

    //所有商户类型
    const { body: merchant } = await getMerchantAction()
    const merchantList = merchant.map((item) => ({
      label: `${item.value}(${item.label})`,
      value: item.value,
    }))

    //变量表用到的指标特征数据 特征、属性、指标 下拉框
    const attrFeature = await getAttrFeature({ masterDecisionFlowNo: '' })

    // 推送引擎名单 扩展维度枚举值
    const { body: allExtDimensions } = await getExtDimensions()
    const dimensionList = allExtDimensions
    const { body: allAutoWork } = await getOfflineAutoWorksheetActionFields()
    const { body: blackTypeList } = await getOfflineBlackTypes()
    setState({
      bwList,
      bwDescList,
      varList,
      wideTableList,
      riskLabelWideTableList,
      riskLabelBwDescList,
      merchantList,
      attrFeature, // 特征 属性
      dimensionList,
      graphConfigList,
      autoRequiredList: allAutoWork?.autoRequired, // 自动定性必填枚举值
      autoNotRequiredList: allAutoWork?.autoNotRequired, // 自动定性可选枚举值
      generateRequiredList: allAutoWork?.generateRequired, // 生成工单必填枚举值
      generateNotRequiredList: allAutoWork?.generateNotRequired, //生成工单可选枚举值
      blackTypeList, // 录黑类型下拉框
      ivrUuiKeys,
    })

    await dataSourceEngine.myForEach(async ({ listNo }) => {
      const { body, code } = await getDimensionsByNo(listNo)
      console.log('调接口')
      if (code == '-1') {
        setState({
          [listNo]: [],
        })
      } else {
        setState({
          [listNo]: body?.fields || [],
          [listNo + '_multi']: body?.multi,
        })
      }
    })

    // const res = await queryAttributeDictPageList({
    //   pageNo:1,
    //   pageSize:1000
    // })
  }, [])
  useEffect(() => {
    const dataSourceAutoMaticModified = dataSourceAutoMatic?.map((item) => {
      const filteredColumnsA = item?.columns?.filter(
        (column) => column.columnName === 'judgeType' && column.columnValue === 'A'
      )
      const filteredColumnsM = item?.columns?.filter(
        (column) => column.columnName === 'judgeType' && column.columnValue === 'M'
      )
      const filteredBlackColums = item?.columns?.filter((column) =>
        column.columnName.includes('blackListData')
      )
      if (filteredColumnsA?.length > 0) {
        const newColumns = item?.columns?.filter(
          (column) =>
            !(column.columnName === 'judgeType' && column.columnValue === 'A') &&
            !column.columnName.includes('blackListData')
        )
        const newBlackColums = item?.columns?.filter(
          (column) =>
            !(column.columnName === 'judgeType' && column.columnValue === 'A') &&
            column.columnName.includes('blackListData')
        )
        return { ...item, columns: newColumns, blackColumns: newBlackColums, judgeType: 'judgeA' }
      } else if (filteredColumnsM?.length > 0) {
        const newColumns = item.columns.filter(
          (column) =>
            !(column.columnName === 'judgeType' && column.columnValue === 'M') &&
            !column.columnName.includes('blackListData')
        )
        const newBlackColums = item?.columns?.filter(
          (column) =>
            !(column.columnName === 'judgeType' && column.columnValue === 'M') &&
            column.columnName.includes('blackListData')
        )
        return { ...item, columns: newColumns, blackColumns: newBlackColums, judgeType: 'judgeB' }
      } else {
        return item
      }
    })
    setDataSource({
      dataSourceAutoMatic: dataSourceAutoMaticModified,
    })

    setState({
      judgeType:
        dataSourceAutoMaticModified && dataSourceAutoMaticModified.length > 0
          ? dataSourceAutoMaticModified[0].judgeType
          : '',
    })
  }, [dataSourceAutoMatic.length])
  return (
    <div className="action-table mt10">
      {actionsType.includes('SEND_TRIPPAL') && (
        <EditableProTable
          rowKey="id"
          editableFormRef={editorFormRefTP}
          value={dataSource?.dataSourceTP}
          onChange={(val) => {
            setDataSource({
              dataSourceTP: val,
            })
            console.log('dataSourceTP', dataSource)
          }}
          headerTitle="发送飞书或TP消息"
          recordCreatorProps={{
            position: 'bottom',
            record: () => ({ id: `0${Date.now()}`, action: 'SEND_TRIPPAL', tpGroups: '' }),
            creatorButtonText: '新增发送飞书或TP消息',
            newRecordType: 'dataSource',
          }}
          toolBarRender={() => []}
          columns={columnsTP}
          editable={{
            type: 'multiple',
            form: formTP,
            editableKeys: editableKeys?.editableKeysTP,
            onChange: (val) => {
              setEditableRowKeys({
                editableKeysTP: val,
              })
              console.log('editableKeys', editableKeys)
            },
            actionRender: (row, config, defaultDom) => {
              return [defaultDom.delete || defaultDom.cancel]
            },
          }}
          controlled={true}
          bordered
        />
      )}
      <Modal
        title="新建飞书群聊"
        open={fsModalOpen}
        onCancel={() => setFsModalOpen(false)}
        onOk={async () => {
          const values = await fsForm.validateFields()
          const res = await createFeiShuGroup({ groupId: values.groupId, groupName: values.groupName })
          if (res?.code === '0') {
            const refresh = await queryFeiShuGroupList()
            const feishuGroups = (refresh?.body || []).map((g) => ({ value: g.groupId, label: g.groupName }))
            setState({ fsGroupOptions: feishuGroups })
            setFsModalOpen(false)
            fsForm.resetFields()
          }
        }}
      >
        <Form form={fsForm} layout="vertical">
          <Form.Item name="groupId" label="群ID" rules={[{ required: true, message: '请输入群ID' }]}>
            <Input placeholder="请输入群ID" />
          </Form.Item>
          <Form.Item name="groupName" label="群名称" rules={[{ required: true, message: '请输入群名称' }]}>
            <Input placeholder="请输入群名称" />
          </Form.Item>
        </Form>
      </Modal>
      {actionsType.includes('SEND_QMQ') && (
        <EditableProTable
          rowKey="id"
          editableFormRef={editorFormRefQmq}
          value={dataSource?.dataSourceQmq}
          onChange={(val) => {
            setDataSource({
              dataSourceQmq: val,
            })
          }}
          headerTitle="发送QMQ消息"
          recordCreatorProps={{
            position: 'bottom',
            record: () => ({ id: `0${Date.now()}`, action: 'SEND_QMQ' }),
            // newRecordType: 'dataSource',
            creatorButtonText: '新增发送QMQ消息',
            newRecordType: 'dataSource',
          }}
          toolBarRender={() => [
            // <Button
            //   type="text"
            //   key="rows"
            //   onClick={() => {
            //     const rows = editorFormRef.current?.getRowsData?.()
            //     console.log(rows)
            //   }}>
            //   获取 table 的数据
            // </Button>,
          ]}
          columns={columnsQmq}
          editable={{
            type: 'multiple',
            form: formQmq,
            editableKeys: editableKeys?.editableKeysQmq,
            onChange: (val) => {
              setEditableRowKeys({
                editableKeysQmq: val,
              })
            },
            actionRender: (row, config, defaultDom) => {
              return [defaultDom.delete || defaultDom.cancel]
            },
          }}
          controlled={true}
          bordered
        />
      )}
      {actionsType.includes('PROCESS_TIPS') && (
        <EditableProTable
          rowKey="id"
          // editableFormRef={editorFormRefQmq}
          value={dataSource?.dataSourceHandlerTip}
          onChange={(val) => {
            setDataSource({
              dataSourceHandlerTip: val,
            })
          }}
          headerTitle="处理提示"
          recordCreatorProps={{
            position: 'bottom',
            record: () => ({ id: `G0${Date.now()}`, action: 'PROCESS_TIPS' }),
            // newRecordType: 'dataSource',
            creatorButtonText: '处理提示',
            newRecordType: 'dataSource',
          }}
          toolBarRender={() => [
            // <Button
            //   type="text"
            //   key="rows"
            //   onClick={() => {
            //     const rows = editorFormRef.current?.getRowsData?.()
            //     console.log(rows)
            //   }}>
            //   获取 table 的数据
            // </Button>,
          ]}
          columns={columnsTip}
          editable={{
            type: 'multiple',
            form: formHandlerTip,
            editableKeys: editableKeys?.editableKeysHandlerTip,
            onChange: (val) => {
              setEditableRowKeys({
                editableKeysHandlerTip: val,
              })
            },
            actionRender: (row, config, defaultDom) => {
              return [defaultDom.delete || defaultDom.cancel]
            },
          }}
          controlled={true}
          bordered
        />
      )}
      {actionsType.includes('SEND_EMAIL') && (
        <EditableProTable
          rowKey="id"
          editableFormRef={editorFormRefEmail}
          value={dataSource?.dataSourceEmail}
          onChange={(val) => {
            setDataSource({
              dataSourceEmail: val,
            })
          }}
          headerTitle="发送邮件"
          recordCreatorProps={{
            position: 'bottom',
            record: () => ({ id: `0${Date.now()}`, action: 'SEND_EMAIL' }),
            creatorButtonText: '新增发送邮件',
            newRecordType: 'dataSource',
          }}
          columns={columnsEmail}
          editable={{
            type: 'multiple',
            form: formEmail,
            editableKeys: editableKeys?.editableKeysEmail,
            onChange: (val) => {
              setEditableRowKeys({
                editableKeysEmail: val,
              })
            },
            actionRender: (row, config, defaultDom) => {
              return [defaultDom.delete || defaultDom.cancel]
            },
            // onValuesChange: (record, recordList) => {
            //   setDataSource({
            //     dataSourceEmail: recordList,
            //   })
            // },
          }}
          bordered
          controlled={true}
        />
      )}
      {/* 推送引擎名单库 */}
      {actionsType.includes('PUSH_ENGINE_LIST') && (
        <EditableProTable
          rowKey="id"
          editableFormRef={editorFormRefCounter}
          value={dataSource?.dataSourceEngine}
          onChange={(val) => {
            setDataSource({
              dataSourceEngine: val,
            })
          }}
          headerTitle={
            <Space>
              推送引擎名单库
              <Popover
                content={
                  <>
                    <div>
                      决策操作设置名单永久有效期(代表截止时间为2099-12-31 23:59:59)，
                      <br />{' '}
                      若对应为counter名单库，在counter名单库下线之前，同步到counter名单库时永久对应有效期为50年(适配现counter名单库支持的最大时间)
                    </div>
                  </>
                }
                title="说明">
                <ExclamationCircleOutlined />
              </Popover>
            </Space>
          }
          recordCreatorProps={{
            position: 'end',
            record: () => ({
              id: `0${Date.now()}`,
              action: 'PUSH_ENGINE_LIST',
              listNo: undefined,
              dataMap: [{ key: undefined, value: undefined }],
            }),
            creatorButtonText: '新增推送引擎名单库',
            newRecordType: 'dataSource',
          }}
          scroll={{ x: 1200 }} //表格外有一层formItem的宽度限制，只要这边开启x滚动,无论数值 超出formItem设置的宽度就会scroll
          columns={columnsEngine}
          editable={{
            type: 'multiple',
            form: formEngine,
            editableKeys: editableKeys?.editableKeysCounter,
            onChange: (val) => {
              setEditableRowKeys({
                editableKeysCounter: val,
              })
            },
            actionRender: (row, config, defaultDom) => {
              return [defaultDom.delete || defaultDom.cancel]
            },
            // onValuesChange: (record, recordList) => {
            //
            //   setDataSource({
            //     dataSourceEngine: recordList,
            //   })
            // },
          }}
          bordered
          controlled={true}
        />
      )}
      {/* 推送实时宽表 */}
      {actionsType.includes('WIDE_TABLE') && (
        <EditableProTable
          rowKey="id"
          //  editableFormRef={editorFormRefQmq}
          value={dataSourceWIDETABLE}
          onChange={(val) => {

            setDataSource({
              dataSourceWIDETABLE: val,
            })
          }}
          headerTitle="推送实时宽表"
          recordCreatorProps={{
            position: 'bottom',
            record: () => ({ id: `0${Date.now()}`, action: 'WIDE_TABLE' }),
            // newRecordType: 'dataSource',
            creatorButtonText: '推送实时宽表',
            newRecordType: 'dataSource',
          }}
          scroll={{ x: 1200 }} //表格外有一层formItem的宽度限制，只要这边开启x滚动,无论数值 超出formItem设置的宽度就会scroll
          toolBarRender={() => []}
          columns={columnsWidetable}
          editable={{
            type: 'multiple',
            form: formWideTable,
            editableKeys: editableKeys?.editableKeysWIDETABLE,
            onChange: (val) => {
              setEditableRowKeys({
                editableKeysWIDETABLE: val,
              })
            },
            actionRender: (row, config, defaultDom) => {
              return [defaultDom.delete || defaultDom.cancel]
            },
          }}
          controlled={true}
          bordered
        />
      )}
      {/* 推送标签平台实时宽表 */}
      {actionsType.includes('RISK_LABEL_WIDE_TABLE') && (
        <EditableProTable
          rowKey="id"
          value={dataSourceRiskLabelWideTable}
          onChange={(val) => {
            setDataSource({
              dataSourceRiskLabelWideTable: val,
            })
          }}
          headerTitle="推送标签平台实时宽表"
          recordCreatorProps={{
            position: 'bottom',
            record: () => ({ id: `0${Date.now()}`, action: 'RISK_LABEL_WIDE_TABLE' }),
            creatorButtonText: '推送标签平台实时宽表',
            newRecordType: 'dataSource',
          }}
          scroll={{ x: 1200 }}
          toolBarRender={() => []}
          columns={columnsRiskLabelWidetable}
          editable={{
            type: 'multiple',
            form: formRiskLabelWideTable,
            editableKeys: editableKeys?.editableKeysRiskLabelWideTable,
            onChange: (val) => {
              setEditableRowKeys({
                editableKeysRiskLabelWideTable: val,
              })
            },
            actionRender: (row, config, defaultDom) => {
              return [defaultDom.delete || defaultDom.cancel]
            },
          }}
          controlled={true}
          bordered
        />
      )}
      {/* 推送标签平台名单库 */}
      {actionsType.includes('RISK_LABEL_PUSH_BW_LIST') && (
        <EditableProTable
          rowKey="id"
          value={dataSourceRiskLabelBwList}
          onChange={(val) => {
            setDataSource({
              dataSourceRiskLabelBwList: val,
            })
          }}
          headerTitle="推送标签平台名单库"
          recordCreatorProps={{
            position: 'bottom',
            record: () => ({
              id: `0${Date.now()}`,
              action: 'RISK_LABEL_PUSH_BW_LIST',
              operation: 'update',
              listNo: undefined,
              dimensions: [{ key: undefined, value: undefined, split: false }],
              extData: {},
            }),
            creatorButtonText: '新增推送标签平台名单库',
            newRecordType: 'dataSource',
          }}
          scroll={{ x: 1200 }}
          toolBarRender={() => []}
          columns={columnsRiskLabelBwList}
          editable={{
            type: 'multiple',
            form: formRiskLabelBwList,
            editableKeys: editableKeys?.editableKeysRiskLabelBwList,
            onChange: (val) => {
              setEditableRowKeys({
                editableKeysRiskLabelBwList: val,
              })
            },
            actionRender: (row, config, defaultDom) => {
              return [defaultDom.delete || defaultDom.cancel]
            },
          }}
          controlled={true}
          bordered
        />
      )}
      {/* 推送图配置服务 */}
      {actionsType.includes('PUSH_GRAPH_CONFIG') && (
        <EditableProTable
          rowKey="id"
          value={dataSourceGraphConfig}
          onChange={(val) => {
            setDataSource({
              dataSourceGraphConfig: val,
            })
          }}
          headerTitle="推送图配置服务"
          recordCreatorProps={{
            position: 'bottom',
            record: () => ({
              id: `0${Date.now()}`,
              action: 'PUSH_GRAPH_CONFIG',
              operationType: 'INSERT',
              configId: undefined,
              mediums: [
                {
                  mediumType: undefined,
                  mediumValue: { columnValue: '', columnValueType: undefined },
                  mediumTags: [],
                },
              ],
            }),
            creatorButtonText: '推送图配置服务',
            newRecordType: 'dataSource',
          }}
          scroll={{ x: 1200 }}
          toolBarRender={() => []}
          columns={columnsGraphConfig}
          editable={{
            type: 'multiple',
            form: formGraphConfig,
            editableKeys: editableKeys?.editableKeysGraphConfig,
            onChange: (val) => {
              setEditableRowKeys({
                editableKeysGraphConfig: val,
              })
            },
            actionRender: (row, config, defaultDom) => {
              return [defaultDom.delete || defaultDom.cancel]
            },
          }}
          controlled={true}
          bordered
        />
      )}
      {/* 推送实时变量 */}
      {actionsType.includes('PUSH_VARIABLE') && (
        <EditableProTable
          rowKey="id"
          //  editableFormRef={editorFormRefQmq}
          value={dataSourceVARIABLE}
          onChange={(val) => {
            setDataSource({
              dataSourceVARIABLE: val,
            })
          }}
          headerTitle="推送实时变量"
          recordCreatorProps={{
            position: 'bottom',
            record: () => ({ id: `0${Date.now()}`, action: 'PUSH_VARIABLE' }),
            // newRecordType: 'dataSource',
            creatorButtonText: '推送实时变量',
            newRecordType: 'dataSource',
          }}
          toolBarRender={() => []}
          columns={columnsVariable}
          editable={{
            type: 'multiple',
            form: formPushVar,
            editableKeys: editableKeys?.editableKeysVARIABLE,
            onChange: (val) => {
              console.log('宽表进入编辑---', val)
              setEditableRowKeys({
                editableKeysVARIABLE: val,
              })
            },
            actionRender: (row, config, defaultDom) => {
              return [defaultDom.delete || defaultDom.cancel]
            },
          }}
          controlled={true}
          bordered
        />
      )}
      {/* 自动定性且录黑 表格dom处理*/}
      {actionsType.includes('OFFLINE_AUTO_WORKSHEET') && (
        <EditableProTable
          rowKey="id"
          //  editableFormRef={editorFormRefQmq}
          value={dataSourceAutoMatic}
          onChange={(val) => {
            setDataSource({
              dataSourceAutoMatic: val,
            })
          }}
          headerTitle="自动定性且录黑服务"
          //  recordCreatorProps={false}
          maxLength={1}
          recordCreatorProps={{
            position: 'bottom',
            record: () => ({
              id: `0${Date.now()}`,
              action: 'OFFLINE_AUTO_WORKSHEET',
              judgeType: undefined,

              blackList: [
                {
                  key: undefined,
                  value: undefined,
                  desc: undefined,
                  label: undefined,
                  children: null,
                },
              ],
              // blackColumns:[{ key: undefined, value: undefined,desc: undefined, label: undefined, }]
            }),
            // newRecordType: 'dataSource',
            creatorButtonText: '自动定性且录黑',
            newRecordType: 'dataSource',
          }}
          toolBarRender={() => []}
          columns={columnsAutoMatic}
          editable={{
            type: 'multiple',
            form: formAutoMatic,
            editableKeys: editableKeys?.editableKeysAutoMatic,
            onChange: (val) => {
              setEditableRowKeys({
                editableKeysAutoMatic: val,
              })
            },
            actionRender: (row, config, defaultDom) => {
              return [defaultDom.delete || defaultDom.cancel]
            },
          }}
          controlled={true}
          bordered
        />
      )}
      {/* 商户综合处理服务 */}
      {actionsType.includes('MERCHANT_DISPOSAL') && (
        <EditableProTable
          rowKey="id"
          //  editableFormRef={editorFormRefQmq}
          value={dataSourceMerchant}
          onChange={(val) => {
            setDataSource({
              dataSourceMerchant: val,
            })
          }}
          headerTitle="商户综合处理服务"
          recordCreatorProps={{
            position: 'bottom',
            record: () => ({
              id: `0${Date.now()}`,
              title: '商户综合处理服务',
              action: 'MERCHANT_DISPOSAL',
              columns: createMarchatColumns(),
            }),
            // newRecordType: 'dataSource',
            creatorButtonText: '商户综合处理服务',
            newRecordType: 'dataSource',
          }}
          toolBarRender={() => []}
          columns={columnsMerchat}
          editable={{
            type: 'multiple',
            form: formMerchat,
            editableKeys: editableKeys?.editableKeysMerchant,
            onChange: (val) => {
              setEditableRowKeys({
                editableKeysMerchant: val,
              })
            },
            actionRender: (row, config, defaultDom) => {
              return [defaultDom.delete || defaultDom.cancel]
            },
          }}
          controlled={true}
          bordered
        />
      )}

      {/* 推送工单 */}
      {actionsType.includes('CREATE_WORKSHEET') && (
        <EditableProTable
          rowKey="id"
          //  editableFormRef={editorFormRefQmq}
          value={dataSourceWorkOrder}
          onChange={(val) => {
            setDataSource({
              dataSourceWorkOrder: val,
            })
          }}
          headerTitle="创建工单"
          recordCreatorProps={{
            position: 'bottom',
            record: () => ({ id: `0${Date.now()}`, action: 'CREATE_WORKSHEET' }),
            // newRecordType: 'dataSource',
            creatorButtonText: '推送工单',
            newRecordType: 'dataSource',
          }}
          toolBarRender={() => []}
          columns={columnsWorkOrder}
          editable={{
            type: 'multiple',
            form: formWorkOrder,
            editableKeys: editableKeys?.editableKeysWorkOrder,
            onChange: (val) => {
              setEditableRowKeys({
                editableKeysWorkOrder: val,
              })
            },
            actionRender: (row, config, defaultDom) => {
              return [defaultDom.delete || defaultDom.cancel]
            },
          }}
          controlled={true}
          bordered
        />
      )}

      {/* IVR外呼 */}
      {actionsType.includes('IVR_OUTBOUND_CALL') && (
        <EditableProTable
          rowKey="id"
          value={dataSource?.dataSourceIvr}
          onChange={(val) => {
            setDataSource({
              dataSourceIvr: val,
            })
          }}
          headerTitle="IVR外呼"
          recordCreatorProps={{
            position: 'bottom',
            record: () => ({
              id: `0${Date.now()}`,
              action: 'IVR_OUTBOUND_CALL',
              skillGroup: '',
              ivrFlow: '',
              dnis: [],
              retryStrategy: 'round',
              languageCode: 'ZH',
              maxRetryCount: 3,
              retryInterval: 60,
              tts1: '',
              uui: [],
              extData: [],
            }),
            creatorButtonText: '新增IVR外呼',
            newRecordType: 'dataSource',
          }}
          toolBarRender={() => []}
          columns={columnsIvr}
          editable={{
            type: 'multiple',
            form: formIvr,
            editableKeys: editableKeys?.editableKeysIvr,
            onChange: (val) => {
              setEditableRowKeys({
                editableKeysIvr: val,
              })
            },
            actionRender: (row, config, defaultDom) => {
              return [defaultDom.delete || defaultDom.cancel]
            },
          }}
          controlled={true}
          bordered
        />
      )}

      {/* 风险核身决策 */}
      {actionsType.includes('PUSH_IDENTITY_VERIFICATION') && (
        <EditableProTable
          rowKey="id"
          value={dataSourceIdentityVerification}
          onChange={(val) => {
            setDataSource({
              dataSourceIdentityVerification: val,
            })
          }}
          headerTitle="风险核身决策"
          maxLength={1}
          recordCreatorProps={{
            position: 'bottom',
            record: () => ({
              id: `0${Date.now()}`,
              action: 'PUSH_IDENTITY_VERIFICATION',
              uid: null,
              platform: null,
              serverFrom: null,
              clientVersion: null,
              multipleRequired: false,
              validList: [],
            }),
            creatorButtonText: '新增风险核身决策',
            newRecordType: 'dataSource',
          }}
          scroll={{ x: 900 }}
          toolBarRender={() => []}
          columns={columnsIdentityVerification}
          editable={{
            type: 'multiple',
            form: formIdentityVerification,
            editableKeys: editableKeys?.editableKeysIdentityVerification,
            onChange: (val) => {
              setEditableRowKeys({
                editableKeysIdentityVerification: val,
              })
            },
            actionRender: (row, config, defaultDom) => {
              return [defaultDom.delete || defaultDom.cancel]
            },
          }}
          controlled={true}
          bordered
        />
      )}

      {/* 鲸盾封禁解封 */}
      {actionsType.includes('ANTIBOT_BLOCK_UNBLOCK') && (
        <EditableProTable
          rowKey="id"
          value={dataSourceWhaleGuard}
          onChange={(val) => {
            setDataSource({
              dataSourceWhaleGuard: val,
            })
          }}
          headerTitle="鲸盾封禁解封"
          recordCreatorProps={{
            position: 'bottom',
            record: () => ({
              id: `0${Date.now()}`,
              operation: 'block',
            }),
            creatorButtonText: '鲸盾封禁解封',
            newRecordType: 'dataSource',
          }}
          scroll={{ x: 900 }}
          toolBarRender={() => []}
          columns={columnsWhaleGuard}
          editable={{
            type: 'multiple',
            form: formWhaleGuard,
            editableKeys: editableKeys?.editableKeysWhaleGuard,
            onChange: (val) => {
              setEditableRowKeys({
                editableKeysWhaleGuard: val,
              })
            },
            actionRender: (row, config, defaultDom) => {
              return [defaultDom.delete || defaultDom.cancel]
            },
          }}
          controlled={true}
          bordered
        />
      )}
      {/* Trip账号处置 */}
      {actionsType.includes('TRIP_ACCOUNT_DISPOSAL') && (
        <EditableProTable
          rowKey="id"
          value={dataSourceTripAccount}
          onChange={(val) => {
            setDataSource({
              dataSourceTripAccount: val,
            })
          }}
          headerTitle="Trip账号处置"
          recordCreatorProps={{
            position: 'bottom',
            record: () => ({
              id: `0${Date.now()}`,
              action: 'TRIP_ACCOUNT_DISPOSAL',
              operation: 'block',
              uid: [],
              context: [],
            }),
            creatorButtonText: '新增Trip账号处置',
            newRecordType: 'dataSource',
          }}
          scroll={{ x: 960 }}
          toolBarRender={() => []}
          columns={columnsTripAccount}
          editable={{
            type: 'multiple',
            form: formTripAccount,
            editableKeys: editableKeys?.editableKeysTripAccount,
            onChange: (val) => {
              setEditableRowKeys({
                editableKeysTripAccount: val,
              })
            },
            actionRender: (row, config, defaultDom) => {
              return [defaultDom.delete || defaultDom.cancel]
            },
          }}
          controlled={true}
          bordered
        />
      )}
    </div>
  )
}
export default Index
