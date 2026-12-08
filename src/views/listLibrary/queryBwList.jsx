import ProTable from '@ant-design/pro-table'
import { Button, message, Modal, Space, Tag, Tooltip } from 'antd'
import { useEffect, useRef, useState } from 'react'

import AuthWrapper from '@/components/AuthWrapper'
import {
  disableBwList,
  getAlreadyConfigScenesNo,
  getBWListKeyType,
  getInputListNo,
  getLocalField,
  queryBwList,
} from '@/services/bwlist'
import { msgTip } from '@/utils/common'
import {
  ExclamationCircleFilled,
  MenuUnfoldOutlined,
  QuestionCircleOutlined,
} from '@ant-design/icons'
import { useAsyncEffect, useSetState } from 'ahooks'
import { useSelector } from 'react-redux'
import Import from './component/Import'
import LogButton from './LogButton'
import ManualEntry from './ManualEntry'
const { confirm } = Modal

function TableList(props) {
  const { goto, bwScenesQueryRule, bwEnumObj, scenesFileds } = props
  const actionRef = useRef()
  const globalData = useRef()
  const formRef = useRef()
  const bwListRef = useRef()
  const { webSite } = useSelector(({ common }) => {
    return { webSite: common.webSite }
  })
  const corpRef = useRef(webSite.list[0].value)

  const [state, setState] = useSetState({})
  const [dataSource, setDataSource] = useState([])
  const [searchType, setSearchType] = useState('0')
  const [importVisible, setImportVisible] = useState(false)
  // const [cpQuery, setCPQuery] = useState([])
  const [localeType, setLocaleType] = useState([])
  const [scType, setScType] = useState([])
  const [columnsState, setColumnsState] = useState({
    orderId: { show: false },
    eventId: { show: false },
    riskLevel: { show: false },
    bizLine: { show: false },
    riskLabel: { show: false },
  })
  // 根据类型 key 解析出维度列表，如 uid&&mobile(用户ID&&手机号) -> ['uid', 'mobile']
  const getTypeDimensions = (typeKey) => {
    const labelStr = (state?.localField?.[typeKey] || typeKey || '').replace(/\([^)]*\)/g, '') // 获取当前选中的label英文部门
    return labelStr ? labelStr.split('&&') : []
  }
  // 选中名单库编号后自动带出名单维度（交互同 safetrip 名单服务），不再手动选择类型
  const handleListNoChange = async (listNo) => {
    formRef.current?.setFieldsValue({ type: undefined })
    setLocaleType([])
    if (!listNo) {
      setState({ listNoKeyTypes: undefined })
      return
    }
    const { body, code } = await getBWListKeyType(listNo)
    if (code == '-1') {
      setState({ listNoKeyTypes: [] })
      return
    }
    // 返回结构为 { false: [{ keyType, desc }] }，过滤掉 keyType 为空的项
    const keyTypes = (body?.false || []).filter(({ keyType }) => keyType)
    setState({ listNoKeyTypes: keyTypes })
  }
  // 选了名单库编号：按名单维度展示输入框；否则保持按类型展示
  const queryLCColumns = state.listNoKeyTypes
    ? state.listNoKeyTypes.map(({ keyType, desc }) => ({
        title: (
          <Tooltip title={keyType} placement="topLeft">
            {desc || keyType}
          </Tooltip>
        ),
        width: 100,
        dataIndex: 'params&' + keyType,
        hideInTable: true,
      }))
    : localeType?.map((item, index) => {
    return {
      title: (
        <Tooltip title={item} placement="topLeft">
          {item.length > 15 ? `${item.substr(0, 14)}...` : item}
        </Tooltip>
      ),
      width: 100,
      dataIndex: 'params&' + item,
      hideInTable: true,
      // formItemProps: {
      //   rules: [
      //     {
      //       required: true,
      //       message: '此项为必填项',
      //     },
      //   ],
      // },
    }
  })
  const querySCColumns = scType?.map((item, index) => {
    return {
      title: (
        <Tooltip title={item} placement="topLeft">
          {item.length >= 15 ? `${item.substr(0, 14)}...` : item}
        </Tooltip>
      ),
      width: 100,
      dataIndex: 'params&' + item,
      hideInTable: true,
      formItemProps: {
        rules: [
          {
            required: true,
            message: '此项为必填项',
          },
        ],
      },
    }
  })
  // 本地查询的colums
  const localSearchList = [
    {
      title: '姓名',
      width: 80,
      dataIndex: 'name',
      hideInSearch: true,
      sorter: (a, b) => {
        const aName = a.name || ''
        const bName = b.name || ''
        return aName.localeCompare(bName, 'zh-CN')
      },
    },
    {
      title: '名单库编号',
      width: 300,
      dataIndex: 'bwNo',
      hideInSearch: true,
      sorter: (a, b) => a.bwNo.localeCompare(b.bwNo, 'zh-CN'),
      render: (val, record) => {
        return <span>{`${record.bwNo}(${record.bwName})`}</span>
      },
    },
    {
      title: '名单库编号',
      valueEnum: state.inputListNo,
      // valueEnum: bwListRef.current[corpRef.current]  ,
      fieldProps: {
        showSearch: true,
        onChange: handleListNoChange,
      },
      // 同 safetrip：名单库必选，选中后带出名单维度
      formItemProps: {
        rules: [{ required: true, message: '此项为必选项' }],
      },
      dataIndex: 'listNo',
      hideInTable: true,
      sorter: (a, b) => a.bwNo.localeCompare(b.bwNo, 'zh-CN'),
    },
    {
      title: '类型',
      width: 120,
      dataIndex: 'type',
      valueEnum: state.localField,
      // 同 safetrip：维度由名单库带出，不再提供类型选择
      hideInSearch: true,
      fieldProps: {
        showSearch: true,
        onChange: (val) => {
          console.log('globalData.current', state?.localField?.[val])
          setLocaleType(val ? getTypeDimensions(val) : [])
        },
      },
      sorter: (a, b) => a.type.localeCompare(b.type, 'zh-CN'),
    },
    {
      title: '值',
      dataIndex: 'value',
      width: 280,
      hideInSearch: true,
      fieldProps: {
        placeholder: '如果加解密失败，按原值查询',
      },
      ellipsis: true,
      render: (_, record) => {
        const splitSybol = record?.split || '|&|'
        const typeList = record?.type?.split('&&')
        const valueList = record?.value?.split(splitSybol)
        console.log('valueList', valueList, typeList)
        const result = typeList?.map((type, index) => ({ key: type, value: valueList[index] }))
        return result?.map(({ key, value }) => {
          return (
            <>
              <Tag
                style={{
                  marginBottom: '5px',
                  maxWidth: '100%',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'pre-wrap',
                  overflow: 'hidden',
                }}>
                <span>{key}</span>
                <span>{' : '}</span>
                <span style={{ color: 'blue' }} title={value}>
                  {value}
                </span>
              </Tag>

              <br />
            </>
          )
        })
      },
      //render: (value) => <span className="wbba wsbs">{value}</span>,
    },

    {
      title: '名单库名称',
      dataIndex: 'bwName',
      width: 200,
      hideInSearch: true,
      hideInTable: true,
      render: (bwName) => <span className="wbba wsbs">{bwName}</span>,
      sorter: (a, b) => a.bwName?.localeCompare(b.bwName, 'zh-CN'),
    },
    {
      title: '配置编号',
      width: 100,
      dataIndex: 'role',
      hideInSearch: true,

      sorter: (a, b) => a.role - b.role,
    },
    {
      title: '版本号',
      width: 90,
      hideInSearch: true,

      dataIndex: 'version',
      sorter: (a, b) => a.version - b.version,
    },
    {
      title: '记录描述',
      dataIndex: 'desc',
      width: 280,
      hideInSearch: true,

      sorter: (a, b) => {
        const aDesc = a.desc || ''
        const bDesc = b.desc || ''
        return aDesc.localeCompare(bDesc, 'zh-CN')
      },
      render: (record) => <span className="wbba wsbs maw200">{record}</span>,
    },
    {
      title: '数据来源',
      dataIndex: 'source',
      width: 100,
      valueEnum: {
        1: '实时',
        2: '离线',
        3: '人工',
        4: '海外',
      },
      sorter: (a, b) => a.source.localeCompare(b.source, 'zh-CN'),
    },
    {
      title: '站点',
      dataIndex: 'corp',
      hideInSearch: true,
      width: 80,
      // sorter: (a, b) => a.corp - b.corp,
    },
    {
      title: '状态',
      dataIndex: 'status',
      hideInSearch: true,
      width: 80,
      // valueEnum: {
      //   0: '有效',
      //   1: '无效',
      //   2: '有效(待更新)',
      // },
      sorter: (a, b) => a.status.localeCompare(b.status, 'zh-CN'),
      // render: (status) => (
      //   <span className="">
      //     {status == '1' ? (
      //       '无效'
      //     ) : status == '2' ? (
      //       <>
      //         有效
      //         <Tooltip title="已过期,状态待更新,每天凌晨0点刷新一次">
      //           <QuestionCircleOutlined
      //             style={{
      //               marginLeft: '5px',
      //             }}
      //           />
      //         </Tooltip>
      //       </>
      //     ) : (
      //       '有效'
      //     )}
      //   </span>
      // ),
      valueEnum: {
        1: {
          text: '无效',
          status: 'Error',
        },
        0: {
          text: '有效',
          status: 'Success',
        },
        2: {
          text: (
            <>
              有效
              <Tooltip title="已过期,状态待更新,每天凌晨0点刷新一次">
                <QuestionCircleOutlined
                  style={{
                    marginLeft: '5px',
                  }}
                />
              </Tooltip>
            </>
          ),
          status: 'Success',
        },
        3: {
          text: '未启用',
          status: 'Warning',
        },
      },
      // render: (status) => {
      //   if (status == '1') {
      //     return <span className="wbba wsbs">无效</span>
      //   } else if (status == '2') {
      //     return (
      //       <>
      //         有效
      //         <Tooltip title="已过期,状态待更新,每天凌晨0点刷新一次">
      //           <QuestionCircleOutlined
      //             style={{
      //               marginLeft: '5px',
      //             }}
      //           />
      //         </Tooltip>
      //       </>
      //     )
      //   } else if (status == '0') {
      //     return <span className="">有效</span>
      //   } else {
      //     return <span className="">未启用</span>
      //   }
      // },
    },
    {
      title: '状态',
      dataIndex: 'status',
      tooltip: '状态待更新,每天凌晨0点刷新一次',
      width: 80,
      hideInTable: true,
      valueEnum: {
        0: '有效',
        1: '无效',
      },
      sorter: (a, b) => a.status.localeCompare(b.status, 'zh-CN'),
    },
    {
      title: '开始时间',
      dataIndex: 'startTime',
      hideInSearch: true,

      width: 180,
      sorter: (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime(),
    },
    {
      title: '结束时间',
      dataIndex: 'endTime',
      width: 180,
      hideInSearch: true,

      sorter: (a, b) => new Date(a.endTime).getTime() - new Date(b.endTime).getTime(),
    },
    {
      title: '订单号',
      width: 120,
      hideInSearch: true,
      dataIndex: 'orderId',
      sorter: (a, b) => a.orderId - b.orderId,
    },
    {
      title: '事件来源',
      width: 120,
      hideInSearch: true,
      dataIndex: 'eventId',
      sorter: (a, b) => a.eventId - b.eventId,
    },
    {
      title: '风险等级',
      width: 120,
      hideInSearch: true,
      dataIndex: 'riskLevel',
      sorter: (a, b) => a.riskLevel - b.riskLevel,
    },
    {
      title: '业务线',
      width: 120,
      hideInSearch: true,
      dataIndex: 'bizLine',
      sorter: (a, b) => a.bizLine - b.bizLine,
    },
    {
      title: '风险标签',
      width: 120,
      hideInSearch: true,
      dataIndex: 'riskLabel',
      sorter: (a, b) => a.riskLabel - b.riskLabel,
    },
    {
      title: '操作',
      key: 'action',
      fixed: 'right',
      align: 'left',
      width: 200,
      hideInSearch: true,
      render: (record) => {
        const { id, status, type, bwNo, value, relationId } = record
        const params = formRef.current?.getFieldsValue() || {}
        return (
          <div className="w40">
            <Space size="middle">
              {bwScenesQueryRule && (record.status == '0' || record.status == '3') && (
                <Button
                  type="danger"
                  size="small"
                  onClick={() => {
                    confirm({
                      title: '确认禁用当前记录',
                      icon: <ExclamationCircleFilled />,
                      async onOk() {
                        try {
                          const { code, message: msg } = await disableBwList(record)
                          msgTip(code, msg)
                          requestDataSource()
                        } catch (error) {
                          console.log(error)
                        }
                      },
                      onCancel() {
                        console.log('Cancel')
                      },
                    })
                  }}>
                  <a className="delete">禁用</a>
                </Button>
              )}
              <LogButton record={record}></LogButton>
              {/* <Button type="primary" size="small">
                <a
                  target="blank"
                  href={`${getConfigInfosec(getEnv())}/bwlist/${record['id']}/log?bwNo=${
                    record['bwNo']
                  }`}>
                  查看
                </a>
              </Button> */}
              {relationId && (
                <Button type="primary" size="small">
                  <a
                    target="_blank"
                    href={`/bwgraph?id=${id}&listNo=${bwNo}&type=${encodeURIComponent(
                      type
                    )}&value=${encodeURIComponent(value)}&disable=${status}&corp=${params.corp || 0
                      }`}
                    rel="noreferrer">
                    名单图谱
                  </a>
                </Button>
              )}
            </Space>
          </div>
        )
      },
    },
  ]

  // 场景查询的colums
  const sceneSearchList = [
    {
      title: '场景编号',
      dataIndex: 'scenesNo',
      hideInTable: true,
      valueEnum: state.alreadyConfigScenesNo,
      formItemProps: {
        rules: [
          {
            required: true,
            message: '此项为必选项',
          },
        ],
      },
      fieldProps: {
        showSearch: true,
      },
      sorter: (a, b) => a.scenesId - b.scenesId,
    },
    {
      title: '场景编号',
      dataIndex: 'scenesId',
      hideInSearch: true,

      sorter: (a, b) => a.scenesId - b.scenesId,
    },
    {
      title: '场景名称',
      dataIndex: 'scenesName',
      hideInSearch: true,

      sorter: (a, b) => a.scenesName.localeCompare(b.scenesName, 'zh-CN'),
    },
    {
      title: '类型',
      valueEnum: scenesFileds.queryList,
      dataIndex: 'dataType',
      hideInTable: true,
      fieldProps: {
        showSearch: true,
        onChange: (val) => {
          console.log('globalData.current', scenesFileds?.queryList, val)
          if (val.includes('&&')) {
            setScType(val.split('&&'))
            // return labelStr.split('&&');
          } else {
            setScType([val])
          }
        },
      },
      formItemProps: {
        rules: [
          {
            required: true,
            message: '此项为必选项',
          },
        ],
      },
      sorter: (a, b) => a.scenesId - b.scenesId,
    },

    {
      title: '值',
      dataIndex: 'dataValue',
      hideInSearch: true,
      formItemProps: {
        rules: [
          {
            required: true,
            message: '此项为必选项',
          },
        ],
      },
      sorter: (a, b) => a.scenesId - b.scenesId,
    },
    {
      title: '名单库编号',
      hideInSearch: true,

      dataIndex: 'listNo',
      sorter: (a, b) => a.scenesId - b.scenesId,
    },
    {
      title: '名单库名称',
      hideInSearch: true,

      dataIndex: 'listName',
      sorter: (a, b) => a.listName.localeCompare(b.listName, 'zh-CN'),
    },
    {
      title: '记录描述',
      hideInSearch: true,

      dataIndex: 'hitDetail',
    },
    {
      title: '扩展字段',
      hideInSearch: true,
      width: 200,
      dataIndex: 'exContext',
    },
    {
      title: '有效开始日期',
      hideInSearch: true,

      dataIndex: 'dataStartTime',
      sorter: (a, b) => new Date(a.dataStartTime).getTime() - new Date(b.dataStartTime).getTime(),
    },
    {
      title: '有效截止日期',
      hideInSearch: true,

      dataIndex: 'dataEndTime',
      sorter: (a, b) => new Date(a.dataEndTime).getTime() - new Date(b.dataEndTime).getTime(),
    },
  ]
  const initColumns = [
    {
      title: '查询类型',
      dataIndex: 'queryType',
      hideInTable: true,
      valueEnum: {
        0: { text: '本地查询' },
        1: { text: '场景查询' },
      },
      initialValue: '0',
      fieldProps: {
        showSearch: true,
        allowClear: false,
        onChange: (val) => {
          console.log('globalData.current', globalData)

          setDataSource([])
          setSearchType(val)
        },
      },
    },
    {
      title: '站点',
      dataIndex: 'corp',
      hideInTable: true,
      //  valueEnum: {
      //   0: { text: 'CN' },
      //   1: { text: 'SG' },
      // },
      valueEnum: webSite.map,
      initialValue: webSite.list[0].value,
      fieldProps: {
        onChange: (val) => {
          corpRef.current = val
          queryInputListNo(val)
          // 同 safetrip：切换站点后清空名单库及名单维度
          formRef.current?.setFieldsValue({ listNo: undefined })
          handleListNoChange(undefined)
          // TODO 选择站点后，需要重新请求场景编号
          // if (val == 1) {
          //   // 场景查询
          //   setDataSource([])
          // } else {
          //   setDataSource(globalData.current)
          // }
          // setSearchType(val)
        },
      },
    },
  ]

  // 切换searchType的时候   切换展示的colums
  if (searchType == 0) {
    const initColumns2 = [...localSearchList, ...queryLCColumns].filter(Boolean) // 过滤掉所有false类型的元素 null  undefined  false等 但是不过滤{}、[]
    initColumns.push(...initColumns2)
  } else {
    const initColumns3 = [...sceneSearchList, ...querySCColumns].filter(Boolean) // 过滤掉所有false类型的元素 null  undefined  false等 但是不过滤{}、[]
    initColumns.push(...initColumns3)
  }
  initColumns.push(
    ...[
      {
        title: '创建人',
        dataIndex: 'createdName',
        width: 120,
        hideInSearch: true,
      },
      {
        title: '更新时间',
        dataIndex: 'updateTime',
        width: 180,
        hideInSearch: true,
      },
    ]
  )
  // 处理本地查询时入参 cfQueryDto

  function transformParams(inputParams) {
    // 提取 "params&" 前缀的键
    const keys = Object.keys(inputParams).filter((key) => key.startsWith('params&'))

    // 转换值并构建新对象
    const result = { ...inputParams }

    const paramArray = keys
      .map((key) => ({
        key: key.slice('params&'.length),
        val: result[key],
      }))
      .filter((obj) => obj.val !== undefined && obj.val !== null && obj.val !== '')
    for (const key in result) {
      if (key.startsWith('params&')) {
        delete result[key]
      }
    }
    // 将 paramArray 放入新对象中
    result['param'] = paramArray
    console.log('result', result)
    return result
  }
  // 处理场景查询的入参

  function transformSCParams(inputParams) {
    // 提取 "params&" 前缀的键
    const paramObj = {}

    // 转换值并构建新对象
    const result = { ...inputParams }
    Object.keys(inputParams).forEach((key) => {
      if (key.startsWith('params&')) {
        const paramKey = key.slice('params&'.length)
        paramObj[paramKey] = inputParams[key]
      }
    })
    console.log('paramObj--', paramObj)
    for (const key in result) {
      if (key.startsWith('params&')) {
        delete result[key]
      }
    }
    const newObj = Object.keys(paramObj)
      .filter(
        (key) => paramObj[key] !== undefined && paramObj[key] !== null && paramObj[key] !== ''
      )
      .reduce((result, key) => ({ ...result, [key]: paramObj[key] }), {})
    result['param'] = newObj

    console.log('resultSCC', result)
    return result
  }

  // 处理一级入参
  const removeParamsPrefix = (inputParams) => {
    const result = { ...inputParams }

    for (const key in result) {
      if (key.startsWith('params&')) {
        delete result[key]
      }
    }

    return result
  }
  const requestDataSource = async () => {
    // 本地查询必须先选名单库
    if (searchType == 0) {
      try {
        await formRef.current.validateFields(['listNo'])
      } catch (e) {
        return
      }
    }
    const params = formRef.current.getFieldsValue()
    // 维度由名单库带出时，类型取已填写的维度，多个用 && 拼接
    if (state.listNoKeyTypes) {
      const filledKeyTypes = state.listNoKeyTypes
        .map(({ keyType }) => keyType)
        .filter((keyType) => {
          const val = params['params&' + keyType]
          return val !== undefined && val !== null && val !== ''
        })
      params.type = filledKeyTypes.length > 0 ? filledKeyTypes.join('&&') : undefined
    }
    console.log('params---', params)
    const outParams = removeParamsPrefix(params)
    const {
      body,
      code,
      message: msg,
    } = await queryBwList({
      ...outParams,
      pageNo: 1,
      pageSize: 1000,
      cfQueryDto: transformParams(params),
      // cfQueryDto: {
      //   ...params,
      // },
      scQueryDto: transformSCParams(params),
      // scQueryDto: {
      //   ...params,
      //   // type: params.dataType ? params.dataType : '',
      //   // value: params.dataValue ? params.dataValue : '',
      // },
    })
    // if (code != 0) {
    //   message.error(msg)
    // }
    globalData.current = body.lists
    setDataSource(body.lists)
  }
  const resetDataSource = async () => {
    actionRef.current.reset()
    const {
      body,
      code,
      message: msg,
    } = await queryBwList({
      cfQueryDto: { corp: corpRef.current },
      pageNo: 1,
      pageSize: 1000,
      queryType: '0',
      scQueryDto: { corp: corpRef.current },
    })
    if (code != 0) {
      message.error(msg)
    }
    globalData.current = body.lists
    setDataSource(body.lists)
  }

  const queryInputListNo = async (corps = 'CTRIP') => {
    if (bwListRef?.current?.[corps]) {
      setState({ inputListNo: bwListRef.current[corps] })
      return
    }
    const { body } = await getInputListNo(corps)
    for (const key in body) {
      if (Object.hasOwnProperty.call(body, key)) {
        const element = body[key]
        body[key] = `${key}(${element})`
      }
    }
    bwListRef.current = {
      [corps]: body,
    }
    setState({ inputListNo: body })
  }
  useAsyncEffect(async () => {
    // const { body } = await getInputListNo()
    const { body: localBody } = await getLocalField()
    const { body: scenesNoBody } = await getAlreadyConfigScenesNo()

    // for (const key in body) {
    //   if (Object.hasOwnProperty.call(body, key)) {
    //     const element = body[key]
    //     body[key] = `${key}(${element})`
    //   }
    // }
    for (const key in scenesNoBody) {
      if (Object.hasOwnProperty.call(scenesNoBody, key)) {
        const element = scenesNoBody[key]
        scenesNoBody[key] = `${key}(${element})`
      }
    }
    await queryInputListNo(webSite.list[0].value)
    setState({ localField: localBody, alreadyConfigScenesNo: scenesNoBody })
  }, [])
  // getInputListNo
  useEffect(() => {
    // requestDataSource()
  }, [])
  return (
    <>
      <ProTable
        rowKey="id"
        actionRef={actionRef}
        formRef={formRef}
        form={{
          ignoreRules: false,
        }}
        // rowSelection={{
        //   selectedRowKeys,
        //   // onChange: onSelectChange,
        //   onChange: (selectedRowKeys) => {
        //     console.log('selectedRowKeys changed: ', selectedRowKeys)
        //     setSelectedRowKeys(selectedRowKeys)
        //   },
        // }}
        dataSource={dataSource}
        columns={initColumns}
        // 列显示隐藏的默认设置
        columnsState={{ value: columnsState, onChange: setColumnsState }}
        search={{
          defaultCollapsed: false,
          labelWidth: 120,
          span: 8,
          optionRender: (searchConfig, formProps, dom) => {
            let arr = [
              // ...dom.reverse(),
              <Button key="sreach" type="primary" onClick={requestDataSource}>
                查询
              </Button>,
            ]
            if (searchType == 0) {
              arr.push(
                <AuthWrapper auth={['B00000201']}>
                  <ManualEntry
                    inputListNo={[]}
                    bwEnumObj={bwEnumObj}
                    // 录入完成后保留筛选项，按当前条件重新查询
                    resetDataSource={requestDataSource}
                    key="add"
                  // corps={[corpRef.current]}
                  />
                </AuthWrapper>
              )

              arr.push(
                <AuthWrapper auth={['B00000201']}>
                  <Button
                    key="batch"
                    onClick={() => {
                      setImportVisible(true)
                    }}>
                    批量录入
                  </Button>
                </AuthWrapper>
              )
            }
            return arr
          },
        }}
        scroll={{ x: 2000 }}
        headerTitle={
          <>
            <MenuUnfoldOutlined className="mr5" />
             <span className="inline-block font-size-16 font-bold mr5">查询结果</span>
            <span className="font-size-13 c-#9eacb4">最多显示1000条数据</span>
          </>
        }
        options={{
          show: false,
          density: false,
          fullScreen: false,
          setting: true,
          reload: false,
          search: {
            onSearch: (value) => {
              if (!value) {
                setDataSource(globalData.current)
              } else {
                let globalCartQuery = dataSource.filter((item, index) => {
                  let isCheck = false
                  for (let key in item) {
                    if (String(item[key]).indexOf(value) > -1) {
                      isCheck = true
                    }
                  }
                  return isCheck
                })

                setDataSource(globalCartQuery)
              }

              // this.globalSearch(value)
            },
          },
        }}
        manualRequest={false}
        toolBarRender={() => [
          //   <Button type="primary" key="primary" onClick={() => batchOperation(1)}>
          //     启用
          //   </Button>,
          //   <Button type="primary" key="danger" danger onClick={() => batchOperation(0)}>
          //     禁用
          //   </Button>,
        ]}
      />

      <Import
        // 批量录入完成后同样保留筛选项
        reload={requestDataSource}
        importVisible={importVisible}
        setImportVisible={setImportVisible}
        inputListNo={state?.inputListNo}
      />
    </>
  )
}

export default TableList
