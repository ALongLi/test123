import React, { useState, useRef, useCallback } from 'react'
import { Tooltip, Tag, message } from 'antd'
import { QuestionCircleTwoTone } from '@ant-design/icons'
import ProTable from '@ant-design/pro-table'
import Apply from './components/Apply'
import { useSelector } from 'react-redux'
import { getEnumList, getEnumMap, getNewEnumMap, platform, platformEnum, getR } from '@/utils'

import { useLocalStorageState } from 'ahooks'
import dayjs from 'dayjs'
import DecisionScore from './components/DecisionScore'
import AuthWrapper, { isCanOption } from '@/components/AuthWrapper'
import { getCPQuery, getPageList, getDetailByEpNo } from '@/services/event-query'
import { getAllScenesInCp } from '@/services/cp-manager/contract-manage'
import {
  resultCode,
  cloudOrigin,
  verifyOpt,
  sourcePlatOpt,
  requestOrigin,
  sourceChannelOrig,
  requestChannelOrig,
} from '@/components/flow/config'
// import { getPageList } from '@/services/custom-decision'
import useUrlState from '@/hooks/useUrlState'
// import useUrlState from '@ahooksjs/use-url-state';
import './index.scss'
import { useEffect } from 'react'
import { withNavigation } from '@/components/BasePage'
import { cloneDeep } from 'lodash-es'

const quickOptions = [
  {
    key: '24h',
    label: '24小时',
    getRange: () => [dayjs().subtract(24, 'hours'), dayjs()],
  },
  {
    key: '7d',
    label: '7天',
    getRange: () => [dayjs().subtract(7, 'days').startOf('day'), dayjs().endOf('day')],
  },
  {
    key: '30d',
    label: '30天',
    getRange: () => [dayjs().subtract(30, 'days').startOf('day'), dayjs().endOf('day')],
  },
  {
    key: '90d',
    label: '90天',
    getRange: () => [dayjs().subtract(90, 'days').startOf('day'), dayjs().endOf('day')],
  },
  {
    key: 'today',
    label: '今天',
    getRange: () => [dayjs().subtract(0, 'days').startOf('day'), dayjs().endOf('day')],
  },
  {
    key: 'yesterday',
    label: '昨天',
    getRange: () => [
      dayjs().subtract(1, 'days').startOf('day'),
      dayjs().subtract(1, 'days').endOf('day'),
    ],
  },
  {
    key: 'currentMonth',
    label: '本月',
    getRange: () => [dayjs().startOf('month'), dayjs().endOf('month')],
  },
  {
    key: 'lastMonth',
    label: '上月',
    getRange: () => [
      dayjs().subtract(1, 'months').startOf('month'),
      dayjs().subtract(1, 'months').endOf('month'),
    ],
  },
]

function Index({ roles, tenantDomain }) {
  const actionRef = useRef()
  const formRef = useRef()
  const tableRef = useRef()
  // const [selectedRowKeys, setSelectedRowKeys] = useState([])
  const eventPointSelect = useSelector(({ common }) => {
    return common?.enumList?.eventPointSelect
  })

  const { rsk_tenant_id } = tenantDomain
  const webSite = useSelector(({ common }) => common?.webSite)
  // CP列表--读取
  const eventPointReadSelect = useSelector(({ common }) => {
    return common?.eventPointRead
  })
  // CP列表--写入
  const eventPointWriteSelect = useSelector(({ common }) => {
    return common?.eventPointWrite
  })
  // CP列表--事件查询
  const eventPointRiskSelect = useSelector(({ common }) => {
    return common?.eventPointRisk
  })

  const riskDomainSelect = useSelector(({ common }) => common?.enumList?.riskDomainSelect)
  const eventPointSelectEnum = getEnumMap(eventPointSelect)
  const riskDomainSelectEnum = getEnumMap(riskDomainSelect)

  const eventPointReadEnum = getNewEnumMap(eventPointReadSelect?.readList)
  const eventPointWriteEnum = getNewEnumMap(eventPointWriteSelect?.writeList)
  const eventPointRiskEnum = getNewEnumMap(eventPointRiskSelect?.riskList)
  // 批量案件库
  const [batchVisible, setBatchVisible] = useState(false)
  const [batchType, setBatchType] = useState('')
  const [cpQuery, setCPQuery] = useState([])
  const [byPass, setBypass] = useState(0)
  const [urlState, setUrlState] = useUrlState({})
  const startTime = urlState?.dateRange?.[0] || dayjs().startOf('day').format('YYYY-MM-DD HH:mm:ss') // 当天0点的时间格式
  const endTime = urlState?.dateRange?.[1] || dayjs().endOf('day').format('YYYY-MM-DD HH:mm:ss') //当天24点的时间格式
  const [riskDomain, setRiskDomain] = useState(urlState?.riskDomain || '')
  const [columnsStateMap, setColumnsStateMap] = useLocalStorageState('customDecisionColumnsState', {
    name: {
      show: false,
    },
  })
  const [decisionResult, setDecisionResult] = useState(resultCode || [])
  const [recordClickState, setRecordClickState] = useState({})
  const [scenarioEnum, setScenarioEnum] = useState([]) //场景枚举
  const [timePreRangeOpt, setTimimePreRangeOpt] = useState('today')
  const [pickerOpen, setPickerOpen] = useState(false)

  let bypassInitValue = urlState?.bypass
  const getByPassType = () => {
    if (platform == platformEnum.NSE) {
      bypassInitValue = bypassInitValue || '0' //nse默认0
      let obj = {}
      if (isCanOption(roles, 'B00000117')) {
        obj['0'] = '正式'
      }
      if (isCanOption(roles, 'B00000118')) {
        obj['1'] = '旁路'
      }
      // if (isCanOption(roles, 'B00000119')) {
      //   obj['2'] = '场景迁移'
      // }

      return obj
    } else if (platform == platformEnum.JD) {
      bypassInitValue = bypassInitValue || '0' //VL默认0
      return {
        0: '正式',
        1: '旁路',
      }
    } else if (platform == platformEnum.SC) {
      //sc, bypassInitValue默认值还要分权限
      const obj = {}
      if (roles.includes('risk_event:view')) {
        bypassInitValue = bypassInitValue || '0'
        obj['0'] = '正式'
      }
      if (roles.includes('risk_event_bypass:view')) {
        bypassInitValue = bypassInitValue || '1'
        obj['1'] = '旁路'
      }
      return obj
    }
  }
  const byPassType = getByPassType()

  // 批量上下线 --end
  const staticColumns = [
    {
      title: '接入点',
      dataIndex: 'eventPoint',
      fieldProps: {
        showSearch: true,
        allowClear: false,
        onChange: async (value) => {
          formRef?.current?.resetFields()
          //切换时清除下columnsState, 我们这版本不支持方法：actionRef.current.resetColumnsState(); 直接清除localstroage
          localStorage.removeItem('customDecisionColumnsState')
          setColumnsStateMap({
            name: {
              show: false,
            },
          })
          formRef?.current?.setFieldsValue({
            eventPoint: value,
          })
          //切换CP点时，把URL上参数清空
          setUrlState({})
          // 获取每个接入点下对应的列表筛选项
          const { body, code, message: msg } = await getCPQuery(value)
          if (code == '0') {
            setCPQuery(body)
          } else {
            message.error(msg)
            setCPQuery([])
          }
          //获取决策分结果
          if (value) {
            const res = await getDetailByEpNo(value)
            if (res.code == '0') {
              const decisionList = res?.body?.descriptions.map((item) => ({
                value: item.code,
                label: item.name,
              }))
              setDecisionResult(decisionList)
            }

            //获取场景枚举
            const {
              code: sceneCode,
              body: sceneBody,
              message: msg,
            } = await getAllScenesInCp({ epNo: value })
            sceneCode == '0' ? setScenarioEnum(getEnumList(sceneBody, 'key')) : null
          } else {
            setShowSceneCol(false)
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
      initialValue: urlState?.eventPoint,
      valueEnum: eventPointRiskEnum,
      hideInTable: true,
    },
    {
      title: '决策区域',
      dataIndex: 'riskDecision',
      // width: 120,
      hideInSearch: rsk_tenant_id != 'finance',
      valueType: 'select',
      hideInTable: true,
      initialValue: urlState.riskDecision || localStorage.getItem('riskDecision') || 'CHN',
      fieldProps: {
        options: cloudOrigin,
        allowClear: false,
        onChange: async (value) => {
          localStorage.setItem('riskDecision', value || '')
        },
      },
    },
    {
      title: '请求区域',
      dataIndex: 'sourceChannel',
      // width: 120,
      valueType: 'select',
      hideInTable: true,
      hideInSearch: rsk_tenant_id != 'finance',
      initialValue: urlState?.sourceChannel,
      fieldProps: {
        options: sourceChannelOrig,
        allowClear: true,
      },
    },
    {
      title: '渠道',
      dataIndex: 'requestChannel',
      // width: 120,
      valueType: 'select',
      hideInTable: true,
      hideInSearch: rsk_tenant_id != 'finance',
      initialValue: urlState?.requestChannel,
      fieldProps: {
        options: requestChannelOrig,
        allowClear: true,
      },
    },
    {
      title: '场景',
      dataIndex: 'scene',
      hideInTable: true,
      valueType: 'select',
      fieldProps: {
        showSearch: true,
        options: scenarioEnum,
      },
    },
    {
      title: '请求站点',
      dataIndex: 'requestPlatform',
      // width: 120,
      valueType: 'select',
      hideInTable: true,
      hideInSearch: rsk_tenant_id == 'finance',
      initialValue:
        urlState?.requestPlatform ||
        localStorage.getItem(rsk_tenant_id + 'requestPlatform') ||
        webSite.list[0].value,
      fieldProps: {
        options: webSite.list,
        allowClear: false,
        onChange: async (value) => {
          localStorage.setItem(rsk_tenant_id + 'requestPlatform', value)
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
    },
    {
      title: '风险域',
      dataIndex: 'riskDomain',
      fieldProps: {
        showSearch: true,
        allowClear: true,
        onChange: async (value) => {
          setRiskDomain(value)
        },
      },
      formItemProps: {
        rules: [
          {
            required: false,
            message: '请选择',
          },
        ],
      },
      valueEnum: riskDomainSelectEnum,
      initialValue: urlState?.riskDomain || riskDomain,
      hideInTable: true,
    },
    // {
    //   title: '规则引擎',
    //   dataIndex: 'async',
    //   fieldProps: {
    //     showSearch: true,
    //     onChange: (value) => {
    //       console.log(value)
    //     },
    //   },
    //   valueEnum: {
    //     0: '正式',
    //     1: '观察',
    //   },
    //   initialValue: urlState?.async,
    //   hideInTable: true,
    // },
    {
      title: riskDomain ? '风险域决策码' : '决策码',
      dataIndex: 'decisionCode',
      initialValue: urlState?.decisionCode,
    },
    {
      title: riskDomain ? '风险域决策分' : '总决策分',
      dataIndex: 'risklevel',
      initialValue: urlState?.risklevel,
      renderFormItem: () => {
        return <DecisionScore key="risklevel" />
      },
    },
    {
      title: riskDomain ? '风险域场景决策分' : '场景决策分',
      dataIndex: 'sceneRisklevel',
      initialValue: urlState?.sceneRisklevel,
      renderFormItem: () => {
        return <DecisionScore key="sceneRisklevel" />
      },
      render: (_, record) => {
        const arr = record?.sceneRisklevel?.split(',')
        return arr.map((item, i) => (
          <p key={i} style={{ margin: 0 }}>
            {item}
          </p>
        ))
      },
    },
    {
      title: '规则编号',
      dataIndex: 'ruleName',
      hideInTable: true,
    },
    {
      title: riskDomain ? '风险域规则决策分' : '规则决策分',
      dataIndex: 'ruleRisklevel',
      initialValue: urlState?.ruleRisklevel,
      ellipsis: true,
      renderFormItem: () => {
        return <DecisionScore key="ruleRisklevel" />
      },
      // render: (_, record) => {
      //   const arr = record?.ruleRisklevel?.split(',')
      //   return (
      //     <span className="ant-typography ant-typography-ellipsis ant-typography-single-line ant-typography-ellipsis-single-line">
      //       {record?.ruleRisklevel}
      //     </span>
      //   )
      //   return arr.map((item, i) => (
      //     <p key={i} style={{ margin: 0 }}>
      //       {item}
      //     </p>
      //   ))
      // },
    },
    {
      title: riskDomain ? '风险域决策结果' : '决策结果',
      dataIndex: 'decisionResult',
      initialValue: urlState?.decisionResult,

      valueType: 'select',
      fieldProps: {
        options: decisionResult,
      },
      // valueEnum: resultCode
    },

    {
      title: '运行类型',
      dataIndex: 'bypass',
      valueType: 'radioButton',
      initialValue: bypassInitValue,
      width: 150,
      hideInTable: true,
      valueEnum: byPassType,
    },
    {
      title: '时间',
      dataIndex: 'dateRange',
      valueType: 'dateTimeRange',
      //initialValue:[dayjs('00:00:00', 'HH:mm:ss'), dayjs('11:59:59', 'HH:mm:ss')],
      hideInTable: true,

      fieldProps: {
        showTime: {
          defaultValue: [dayjs('00:00:00', 'HH:mm:ss'), dayjs('23:59:59', 'HH:mm:ss')],
        },
        allowClear: true,
        open: pickerOpen,
        onOpenChange: (open) => setPickerOpen(open),
        renderExtraFooter: () => (
          <div style={{ padding: '8px', display: 'flex', flexWrap: 'wrap', maxWidth: '250px' }}>
            {quickOptions.map((opt) => (
              <Tag.CheckableTag
                key={opt.key}
                checked={timePreRangeOpt === opt.key}
                onChange={(checked) => {
                  if (checked) {
                    const range = opt.getRange()
                    setTimimePreRangeOpt(opt.key)
                    formRef?.current?.setFieldsValue({ dateRange: range })
                    setPickerOpen(false)
                  }
                }}
                style={{
                  cursor: 'pointer',
                  border: '1px solid #d9d9d9',
                  padding: '4px 8px',
                  borderRadius: 4,
                  marginBottom: '6px',
                  marginRight: '8px',
                }}>
                {opt.label}
              </Tag.CheckableTag>
            ))}
          </div>
        ),
        // onCalendarChange: (dates) => {
        //   // setTimimePreRangeOpt(null) //预设范围高亮清空
        // },
      },
      formItemProps: {
        rules: [
          {
            required: true,
            message: '此项为必选项',
          },
        ],
      },
      initialValue: [startTime, endTime],
    },
  ]

  if (platform == platformEnum.NSE) {
    staticColumns.push(
      ...[
        // {
        //   title: '事件来源',
        //   dataIndex: 'natureSource',
        //   // width: 120,
        //   valueType: 'select',
        //   hideInTable: true,
        //   fieldProps: {
        //     options: cloudOrigin,
        //   },
        // },
        {
          title: '验证请求',
          dataIndex: 'isVerify',
          valueType: 'select',
          hideInTable: true,
          hideInSearch: !isCanOption(roles, 'B00000120'),
          allowClear: true,
          fieldProps: {
            options: verifyOpt,
          },
        },
        {
          title: 'tags',
          dataIndex: 'tags',
          width: 200,
          hideInSearch: true,
          render: (_, record) => {
            const arr = record?.tags || []
            return arr.map((item, i) => (
              <Tag key={i} color="blue" style={{ marginBottom: '5px' }}>
                {item.desc}
              </Tag>
            ))
          },
        },
      ]
    )
  }

  const lastColumns = [
    // {
    //   title: '案件标记',
    //   dataIndex: '案件标记',
    //   hideInSearch: true,
    // },
    // {
    //   title: '案件分类',
    //   dataIndex: '案件分类',
    //   hideInSearch: true,
    // },

    // {
    //   title: '案件来源',
    //   dataIndex: '案件来源',
    //   hideInSearch: true,
    // },
    {
      title: '请求时间',
      dataIndex: 'requestReceive',
      hideInSearch: true,
    },
    {
      title: '操作',
      key: 'option',
      width: 100,
      valueType: 'option',
      fixed: 'right',
      align: 'left',
      render: (_, record) => [
        <AuthWrapper key="view" auth={['risk_event:view', 'risk_event_bypass:view', 'B00000001']}>
          <a
            className="clickDetail"
            onClick={() => {
              // 点击过的变色
              const newClickState = { ...recordClickState }
              newClickState[record.eventId].clickState = true
              setRecordClickState(newClickState)

              onView(record)
            }}
            style={recordClickState[record?.eventId].clickState == true ? { color: 'red' } : null}>
            查看详情
          </a>
        </AuthWrapper>,
        //   <AuthWrapper key="view" auth={['risk_event:view']}>
        //   <a
        //     onClick={() => {
        //       onTotalViewPath(record)
        //     }}>
        //     事件快照
        //   </a>
        // </AuthWrapper>,
        // <AuthWrapper key="view" auth={['risk_event:view']}>
        //   <a
        //     onClick={() => {
        //       onViewPath(record)
        //     }}>
        //     稽核路径
        //   </a>
        // </AuthWrapper>,
      ],
    },
  ]

  const queryColumns = cpQuery?.map(({ key, value, label, props }) => {
    if (props.isIndex) {
      return {
        title: value,
        dataIndex: key,
        initialValue: urlState?.[key],
        hideInTable: true,
      }
    }
  })

  const tableColumns = cpQuery?.map(({ key, value, label, props }) => {
    if (props.isDisplay) {
      return {
        title: label ? (
          <span>
            {value} ({label})
            {props.isSensitive ? (
              <Tooltip className="ml5" title="敏感字段不显示">
                <QuestionCircleTwoTone />
              </Tooltip>
            ) : (
              ''
            )}
          </span>
        ) : (
          value
        ),
        dataIndex: key,
        initialValue: urlState?.[key],
        hideInSearch: true,
        render: (_, record) => record['dataColumn'][value] || '-',
      }
    }
  })
  let initColumns = [...staticColumns, ...queryColumns, ...tableColumns, ...lastColumns].filter(
    Boolean
  ) // 过滤掉所有false类型的元素 null  undefined  false等 但是不过滤{}、[]
  useEffect(() => {
    ; (async () => {
      if (urlState?.eventPoint) {
        const res = await getDetailByEpNo(urlState?.eventPoint)
        if (res.code == '0') {
          const decisionList = res?.body?.descriptions.map((item) => ({
            value: item.code,
            label: item.name,
          }))
          setDecisionResult(decisionList)
        }
        const { body, code, message: msg } = await getCPQuery(urlState?.eventPoint)
        if (code == '0') {
          setCPQuery(body)
        } else {
          message.error(msg)
          setCPQuery([])
        }
        //如果url中有cp点值，那么获取场景枚举
        const { code: sceneCode, body: sceneBody } = await getAllScenesInCp({
          epNo: urlState?.eventPoint,
        })
        sceneCode == '0' ? setScenarioEnum(getEnumList(sceneBody)) : null
      }
    })()
  }, [])

  // useEffect(()=>{
  //   const handleScroll = () => {
  //     const elementRef=document.querySelector('.ant-pro-table-list-toolbar');
  //     const offtop = elementRef.offsetTop;

  //     if (offtop==100) {
  //       console.log('元素到达顶部');
  //     }
  //   };
  //   window.addEventListener('scroll', handleScroll);

  //   return () => {
  //     window.removeEventListener('scroll', handleScroll);
  //   };

  // })

  /**
   * 查看
   * @param {object} record
   */
  const onView = (record) => {
    window.open(`event-query/detailsView?eventId=${record.eventId}`)
  }

  /**
   * 查看
   * @param {object} record
   */
  // const onViewPath = (record) => {
  //   window.open(`event-query/decisionDetails?eventId=${record.eventId}`)
  // }

  // const onTotalViewPath = (record) => {
  //   window.open(`event-query/decisionEventDetails?eventId=${record.eventId}`)
  // }
  /**
   * 批量案件标记
   */
  const handleBatchONOFF = async (val) => {
    // let res = await enableDecision({
    //   ...val,
    //   enable: batchType === 'online' ? true : false,
    //   nos: selectedRowKeys,
    // })
    // if (res.code === '0') {
    //   message.success(res.message || '操作成功')
    //   setSelectedRowKeys([])
    //   setBatchVisible(false)
    //   reload()
    // } else if (res.code == 1) {
    //   message.warning(res?.message)
    //   setSelectedRowKeys([])
    //   setBatchVisible(false)
    //   reload()
    // }
  }
  /**
   * 删除
   * @param {string} id
   */
  // const onMark = () => {
  //   setBatchType('online')
  //   setBatchVisible(true)
  // }
  // const onSelectChange = (selectedRowKeys) => {
  //   setSelectedRowKeys(selectedRowKeys)
  // }
  const reload = useCallback(() => {
    actionRef.current.reload()
  }, [])

  return (
    <>
      <div className="tableWrapperSticky">
        <ProTable
          ref={tableRef}
          headerTitle=""
          rowKey="code"
          actionRef={actionRef}
          formRef={formRef}
          columnsState={{
            persistenceKey: 'event2Table',
            persistenceType: 'localStorage'
          }}
          form={{
            ignoreRules: false,
            onValuesChange: (changedValues) => {
              if (changedValues.dateRange) {
                setTimimePreRangeOpt(null)
              }
            },
          }}
          beforeSearchSubmit={(params) => {
            //统一去除空格
            for (const item of Object.keys(params)) {
              if (typeof params[item] === 'string') {
                params[item] = params[item].trim()
              }
            }
            return params
          }}
          onReset={() => {
            formRef?.current?.resetFields()
            // formRef?.current?.setFieldsValue({
            //   risklevel:'',
            //   ruleRisklevel:'',
            //   sceneRisklevel:''
            // })
          }}
          request={async (params, sorter) => {
            if (params.eventPoint) {
              const relParams = {
                ...params,
                pageReq: {
                  pageNo: params.current,
                  pageSize: params.pageSize,
                },
                bypass: params.bypass == '1' ? true : false,
                minLevel: params?.risklevel?.[0] || '',
                maxLevel: params?.risklevel?.[1] || '',
                ruleMinLevel: params?.ruleRisklevel?.[0],
                ruleMaxLevel: params?.ruleRisklevel?.[1] || '',
                sceneMinLevel: params?.sceneRisklevel?.[0] || '',
                sceneMaxLevel: params?.sceneRisklevel?.[1] || '',
                startDate: params?.dateRange?.[0],
                endDate: params?.dateRange?.[1],
                ruleRisklevel: undefined,
                sceneRisklevel: undefined,
              }
              if (rsk_tenant_id == 'finance') {
                relParams.sourceChannel = params.sourceChannel
                relParams.requestChannel = params.requestChannel
              }
              if (params.bypass == '2') {
                //选了场景切流多传个字段
                relParams.switchTest = true
              }

              const dataColumn = cpQuery.reduce((pre, next) => {
                pre[next.key] = params?.[next.key] || ''
                return pre
              }, {})
              delete relParams.current
              delete relParams.dateRange
              delete relParams.risklevel
              relParams.dataColumn = dataColumn
              setBypass(params.bypass)
              const { body, code, message: msg } = await getPageList(relParams)
              // setParams(params)
              // globalParam = params
              setUrlState(params)
              // setRiskDomain(params?.riskDomain || '')
              // const newurl= location.origin + location.pathname + '?' +stringify({ ...params });
              // history.pushState(null, '', newurl)
              // setCount(count + 1)

              const newStateObj = {}
              body?.eventQueryList.map((item) => {
                newStateObj[item?.eventId] = { clickState: false }
              })
              setRecordClickState({ ...newStateObj })

              return {
                data: body?.eventQueryList || [],
                success: true,
                total: body?.totalCount || 0,
              }
            } else {
              setCPQuery([])
              return {
                data: [],
                success: true,
                total: 0,
              }
            }
          }}
          columns={initColumns}
          search={{
            defaultCollapsed: false,
            //labelWidth: '120',
            labelWidth: 'auto',
            collapseRender: false,
            optionRender: (searchConfig, formProps, dom) => [...dom.reverse()],
          }}
          columnsState={{
            value: columnsStateMap,
            onChange: setColumnsStateMap,
          }}
          manualRequest={true}
          scroll={{
            x: 2000,
            y: 1000,
          }}
          // rowSelection={{
          //   selectedRowKeys,
          //   onChange: onSelectChange,
          // }}
          tableAlertRender={false}
          // toolBarRender={() => [
          //   <AuthWrapper key="del" auth={['custom_decision:del']}>
          //     <Button disabled={selectedRowKeys.length === 0} onClick={onMark}>
          //       案件标记
          //     </Button>
          //   </AuthWrapper>,
          // ]}
          options={{
            search: false,
            show: false,
            density: false,
            fullScreen: true,
            setting: true,
            reload: false,
          }}
        />
      </div>
      {/* 批量案件标记 */}
      <Apply
        batchVisible={batchVisible}
        batchType={batchType}
        setBatchVisible={setBatchVisible}
        handleBatchONOFF={handleBatchONOFF}
      />
    </>
  )
}
export default withNavigation(Index)
