import { getEnumList, getEnumMap, getNewEnumMap, platform, platformEnum } from '@/utils'
import { DownOutlined, QuestionCircleTwoTone, UpOutlined } from '@ant-design/icons'
import ProTable from '@ant-design/pro-table'
import { Button, Input, Select, Space, Tag, Tooltip, message } from 'antd'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useSelector } from 'react-redux'
import Apply from './components/Apply'

import AuthWrapper, { isCanOption } from '@/components/AuthWrapper'
import {
  cloudOrigin,
  requestChannelOrig,
  resultCode,
  sourceChannelOrig,
  verifyOpt,
} from '@/components/flow/config'
import { getAllScenesInCp } from '@/services/cp-manager/contract-manage'
import {
  getAllOperators,
  getDetailByEpNo,
  getDumpFields,
  getDynamicCriteria,
  getEventList,
  getOperatorsGroupByDataType,
} from '@/services/event-query'
import { useAsyncEffect, useLocalStorageState } from 'ahooks'
import dayjs from 'dayjs'
import DecisionScore from './components/DecisionScore'
// import { getPageList } from '@/services/custom-decision'
import useUrlState from '@/hooks/useUrlState'
// import useUrlState from '@ahooksjs/use-url-state';
import { withNavigation } from '@/components/BasePage'
import DownloadModal from './components/DownloadModal'
import './index.scss'

const POST_CONTENT_MAX_HEIGHT = 220

function CollapsiblePostContent({ content, eventId, isExpanded, onToggle }) {
  const contentRef = useRef(null)
  const [needsCollapse, setNeedsCollapse] = useState(false)

  useLayoutEffect(() => {
    const el = contentRef.current
    if (!el || !content) {
      setNeedsCollapse(false)
      return
    }
    setNeedsCollapse(el.scrollHeight > POST_CONTENT_MAX_HEIGHT)
  }, [content])

  return (
    <div>
      <div
        ref={contentRef}
        style={{
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word',
          maxHeight: isExpanded ? 'none' : `${POST_CONTENT_MAX_HEIGHT}px`,
          overflow: 'hidden',
        }}>
        {content}
      </div>
      {needsCollapse ? (
        <a
          onClick={(e) => {
            e.preventDefault()
            onToggle(eventId, isExpanded)
          }}
          style={{ marginTop: '4px', display: 'block', cursor: 'pointer', color: '#1890ff' }}>
          {isExpanded ? '收起' : '展开'}
        </a>
      ) : null}
    </div>
  )
}

// 判断是否为数字类型
const isNumberType = (dataType) => {
  return ['long', 'double'].includes(dataType)
}

const quickOptions = [
  {
    key: '5min',
    label: '5min',
    getRange: () => [dayjs().subtract(5, 'minutes'), dayjs()],
  },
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

const defaulTreeData = [
  {
    value: '系统字段',
    key: 'systemFields',
    children: [
      {
        title: 'parent 1-0',
        key: '0-0-0',
        disabled: true,
        children: [
          {
            title: 'leaf',
            key: '0-0-0-0',
            disableCheckbox: true,
          },
          {
            title: 'leaf',
            key: '0-0-0-1',
          },
        ],
      },
    ],
  },
  {
    value: '属性/特征',
    key: 'propertyFields',
    children: [{ title: <span style={{ color: '#1677ff' }}>sss</span>, key: '0-0-1-0' }],
  },
]

let globalParams = {}
function Index({ roles, tenantDomain }) {
  const actionRef = useRef()
  const cpQueryMapRef = useRef()
  const dataTypeOperRef = useRef()
  const allOperMapRef = useRef()
  const downloadEventIdRef = useRef()
  const formRef = useRef()
  const tableRef = useRef()
  // const [selectedRowKeys, setSelectedRowKeys] = useState([])

  const { rsk_tenant_id } = tenantDomain
  const webSite = useSelector(({ common }) => common?.webSite)

  // CP列表--事件查询
  const eventPointRiskSelect = useSelector(({ common }) => {
    return common?.eventPointRisk
  })

  const [treeData, setTreeData] = useState(() => defaulTreeData)

  const riskDomainSelect = useSelector(({ common }) => common?.enumList?.riskDomainSelect)
  const riskDomainSelectEnum = getEnumMap(riskDomainSelect)

  const eventPointRiskEnum = getNewEnumMap(eventPointRiskSelect?.riskList)

  const [conditionCollapsd, setConditionCollapsd] = useState(true)
  const [currentEventPoint, setCurrentEventPoint] = useState('') // 当前选择的事件名称
  const [selectedCustomConditions, setSelectedCustomConditions] = useState([]) // 选中的自定义条件

  // 批量案件库
  const [batchVisible, setBatchVisible] = useState(false)
  const [batchType, setBatchType] = useState('')
  const [cpQuery, setCPQuery] = useState([])
  const [byPass, setBypass] = useState(0)
  const [urlState, setUrlState] = useUrlState({})
  const [realParams, setRealParams] = useUrlState({})
  const startTime = urlState?.dateRange?.[0] || dayjs().startOf('day').format('YYYY-MM-DD HH:mm:ss') // 当天0点的时间格式
  const endTime = urlState?.dateRange?.[1] || dayjs().endOf('day').format('YYYY-MM-DD HH:mm:ss') //当天24点的时间格式
  const [riskDomain, setRiskDomain] = useState(urlState?.riskDomain || '')

  // const [columnsStateMap, setColumnsStateMap] = useLocalStorageState('customDecisionColumnsState' + currentEventPoint, {
  //   name: {
  //     show: false,
  //   },
  // })

  const [decisionResult, setDecisionResult] = useState(resultCode || [])
  const [recordClickState, setRecordClickState] = useState({})
  const [scenarioEnum, setScenarioEnum] = useState([]) //场景枚举
  const [timePreRangeOpt, setTimimePreRangeOpt] = useState('today')
  const [pickerOpen, setPickerOpen] = useState(false)

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [expandedPostContent, setExpandedPostContent] = useState(new Set()) // 管理 post_content 的展开状态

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
      // obj['sim'] = '仿真'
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

  // 处理自定义条件选择
  const handleCustomConditionSelect = (values) => {
    if (!currentEventPoint) return // 如果没有选择接入点，不处理

    setSelectedCustomConditions(values || [])

    localStorage.setItem(
      `eventQuery_customConditions_${currentEventPoint}`,
      JSON.stringify(values || [])
    )
  }

  // 处理自定义条件值变化
  const handleCustomConditionChange = (key, field, value) => {
    if (!currentEventPoint) return // 如果没有选择事件名称，不处理
    const currentCondition = cpQueryMapRef.current[key]

    if (field === 'operator') {
      // 如果改变的是操作符

      // 清空值
      cpQueryMapRef.current[key] = {
        ...currentCondition,
        operator: value,
        value: '',
        rangeStart: '',
        rangeEnd: '',
      }
    } else {
      cpQueryMapRef.current[key] = {
        ...currentCondition,
        [field]: value,
      }
    }

    // 保存到localStorage
    // localStorage.setItem(
    //   `eventQuery_customConditions_opts_${currentEventPoint}`,
    //   JSON.stringify(cpQueryMapRef.current)
    // )

    setSelectedCustomConditions([...selectedCustomConditions])
  }
  // 处理自定义条件删除
  const handleCustomConditionRemove = (id) => {
    if (!currentEventPoint) return // 如果没有选择事件名称，不处理

    const updatedConditions = selectedCustomConditions.filter((item) => item !== id)
    setSelectedCustomConditions(updatedConditions)

    // 保存到localStorage
    localStorage.setItem(
      `eventQuery_customConditions_${currentEventPoint}`,
      JSON.stringify(updatedConditions)
    )
  }
  const handleEpChange = async (value) => {
    formRef?.current?.resetFields()
    // console.log('>>>>>>>>')
    //切换时清除下columnsState, 我们这版本不支持方法：actionRef.current.resetColumnsState(); 直接清除localstroage
    // localStorage.removeItem('customDecisionColumnsState')
    // setColumnsStateMap({
    //   name: {
    //     show: false,
    //   },
    // })
    globalParams = {}
    setCurrentEventPoint(value)
    formRef?.current?.setFieldsValue({
      eventPoint: value,
    })
    //切换CP点时，把URL上参数清空
    setUrlState({})
    // 获取每个接入点下对应的列表筛选项
    // const { body, code, message: msg } = await getCPQuery(value)
    let { body, code, message: msg } = await getDynamicCriteria(value)
    const cpQueryList = []

    if (code != 0) {
      // 失败了
      body = {}
    }
    if (code == '0') {
      const cacheOpts = JSON.parse(
        localStorage.getItem(`eventQuery_customConditions_opts_${value}`) || '{}'
      )

      for (const key in body) {
        if (Object.prototype.hasOwnProperty.call(body, key)) {
          const element = body[key]
          body[key] = {
            ...element,
            operator: 'eq', // 默认选择等于操作符
            value: '',
            rangeStart: '', // 范围开始值
            rangeEnd: '', // 范围结束值
            ...cacheOpts[key],
          }
          cpQueryList.push(element)
        }
      }
      cpQueryMapRef.current = body || {}
      for(const key in body){
        const urlKeyVal=urlState[key]
        if(urlKeyVal){
          //url中带了参数，则从url中获取,用于在输入框中回显
          try{
            const urlKeyValObj=JSON.parse(urlKeyVal)
            cpQueryMapRef.current[key].value=urlKeyValObj.value
            cpQueryMapRef.current[key].operator=urlKeyValObj.operator
          }catch(error){
            console.error('解析url中带了参数失败',error)
          }

        }
      }

      // 从localStorage恢复该事件名称对应的自定义条件
      const savedConditions = localStorage.getItem(`eventQuery_customConditions_${value}`)
      if (savedConditions) {
        const parsedConditions = JSON.parse(savedConditions)
        // 过滤出仍然有效的条件（字段路径在当前选项中存在）
        const validConditions = parsedConditions.filter((condition) => body[condition])

        setSelectedCustomConditions(validConditions)
        // 如果过滤后的条件与保存的不一致，更新localStorage
        if (validConditions.length !== parsedConditions.length) {
          localStorage.setItem(
            `eventQuery_customConditions_${value}`,
            JSON.stringify(validConditions)
          )
        }
      } else {
        setSelectedCustomConditions(Object.keys(body))
      }
      setCPQuery(cpQueryList)
    } else {
      message.error(msg)
      cpQueryMapRef.current = null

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
      // setShowSceneCol(false)
    }
  }

  // 批量上下线 --end
  const staticColumns = [
    {
      title: '接入点',
      dataIndex: 'eventPoint',
      fieldProps: {
        showSearch: true,
        allowClear: false,
        onChange: handleEpChange,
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
    {
      title: riskDomain ? '风险域决策分' : '总决策分',
      dataIndex: 'risklevel',
      initialValue: urlState?.risklevel,
      renderFormItem: () => {
        // 这里应该是改后
        return <DecisionScore key="risklevel" />
      },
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
      title: '场景',
      dataIndex: 'scene',
      hideInTable: true,
      valueType: 'select',
      fieldProps: {
        showSearch: true,
        options: scenarioEnum,
      },
    },
  ].filter(Boolean)

  if (rsk_tenant_id == 'finance') {
    // 添加金融独有条件
    staticColumns.push(
      ...[
        {
          title: '决策区域',
          dataIndex: 'riskDecision',
          // width: 120,
          // hideInSearch: conditionCollapsd,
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
          title: '请求区域',
          dataIndex: 'sourceChannel',
          // width: 120,
          valueType: 'select',
          hideInTable: true,
          hideInSearch: conditionCollapsd,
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
          hideInSearch: conditionCollapsd,
          initialValue: urlState?.requestChannel,
          fieldProps: {
            options: requestChannelOrig,
            allowClear: true,
          },
        },
      ]
    )
  } else {
    staticColumns.push({
      title: '请求站点',
      dataIndex: 'requestPlatform',
      // width: 120,
      valueType: 'select',
      hideInTable: true,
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
    })

    // 添加非金融独有条件
  }
  staticColumns.push(
    ...[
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
        hideInSearch: conditionCollapsd,
      },
      {
        title: '实验编号',
        dataIndex: 'experimentNo',
        initialValue: urlState?.experimentNo,
        hideInTable: true,
        hideInSearch: conditionCollapsd,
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
        hideInSearch: conditionCollapsd,
      },

      {
        title: riskDomain ? '风险域场景决策分' : '场景决策分',
        dataIndex: 'sceneRisklevel',
        initialValue: urlState?.sceneRisklevel,
        hideInSearch: conditionCollapsd,

        renderFormItem: () => {
          return <DecisionScore key="sceneRisklevel" />
        },
        render: (_, record) => {
          const arr = record?.sceneRisklevel?.split(',')
          return arr?.map((item, i) => (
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
        hideInSearch: conditionCollapsd,
      },
      {
        title: riskDomain ? '风险域规则决策分' : '规则决策分',
        dataIndex: 'ruleRisklevel',
        initialValue: urlState?.ruleRisklevel,
        hideInSearch: conditionCollapsd,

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
        title: '命中缓存',
        dataIndex: 'isHitCache',
        valueType: 'select',
        initialValue: urlState?.isHitCache,
        width: 150,
        hideInTable: true,
        hideInSearch: conditionCollapsd,

        fieldProps: {
          allowClear: true,
          options: [
            {
              label: '否',
              value: 'false',
            },
            {
              label: '是',
              value: 'true',
            },
          ],
        },
      },
      {
        title: '是否超时',
        dataIndex: 'isTimeout',
        valueType: 'select',
        initialValue: urlState?.isTimeout,
        width: 150,
        hideInTable: true,
        hideInSearch: conditionCollapsd,

        fieldProps: {
          allowClear: true,
          options: [
            {
              label: '否',
              value: 'false',
            },
            {
              label: '是',
              value: 'true',
            },
          ],
        },
      },
      {
        title: '运行类型',
        dataIndex: 'bypass',
        valueType: 'radioButton',
        initialValue: bypassInitValue,
        width: 150,
        hideInTable: true,
        valueEnum: byPassType,
        fieldProps: {
          onChange: (e) => {
            setBypass(e.target.value)
          },
        },
      },

      {
        title: '仿真编号',
        dataIndex: 'flowNo',
        width: 150,
        hideInSearch: byPass != 'sim',
        hideInTable: true,
      },
    ]
  )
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
      title: '自定义条件',
      dataIndex: 'customCondition',
      valueType: 'select',
      hideInTable: true,
      colSize: 24,
      renderFormItem: () => {
        // 如果没有选择事件名称，不显示自定义条件
        if (!currentEventPoint) {
          return <div style={{ color: '#999', fontSize: '12px' }}>请选择接入点</div>
        }

        return (
          <div>
            <div style={{ marginBottom: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Select
                  placeholder="请选择自定义条件"
                  style={{ flex: 1, maxWidth: '600px' }}
                  options={cpQuery.map((item) => ({
                    label: item.key,
                    value: item.key,
                  }))}
                  showSearch
                  allowClear
                  mode="multiple"
                  maxTagCount="responsive"
                  value={selectedCustomConditions}
                  onChange={handleCustomConditionSelect}
                />
                <Button
                  type="link"
                  size="small"
                  onClick={() => {
                    const allFieldPaths = cpQuery.map((item) => item.key)
                    handleCustomConditionSelect(allFieldPaths)
                  }}
                  style={{
                    padding: '4px 8px',
                    height: 'auto',
                    fontSize: '12px',
                    whiteSpace: 'nowrap',
                  }}>
                  全选
                </Button>
                <Button
                  type="link"
                  size="small"
                  onClick={() => handleCustomConditionSelect([])}
                  style={{
                    padding: '4px 8px',
                    height: 'auto',
                    fontSize: '12px',
                    whiteSpace: 'nowrap',
                  }}>
                  清空
                </Button>
                <span style={{ fontSize: '12px', color: '#8c8c8c', whiteSpace: 'nowrap' }}>
                  {selectedCustomConditions.length}/{cpQuery.length}
                </span>
              </div>
            </div>
            <div
              className="custom-conditions-container"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 350px))',
                gap: '16px',
                maxWidth: '100%',
              }}>
              {selectedCustomConditions.map((condition) => {
                const cacheOpts = JSON.parse(
                  localStorage.getItem(`eventQuery_customConditions_opts_${currentEventPoint}`) ||
                    '{}'
                )
                const selectedConditionOpts =
                  cacheOpts[condition] || cpQueryMapRef.current?.[condition]
                const {
                  key,
                  props: { dataType },
                  operator,
                  value,
                  rangeStart,
                  rangeEnd,
                } = selectedConditionOpts
                const operatorList = dataTypeOperRef.current[dataType]
                const selectedOperator = operatorList.find((op) => op.code === operator)
                const needsValue = selectedOperator?.paramsLength > 0
                const isRange = selectedOperator?.paramsLength == 2 //两个参数
                return (
                  <div
                    key={condition}
                    style={{
                      padding: '6px 16px',
                      border: '1px solid #e8e8e8',
                      borderRadius: '8px',
                      backgroundColor: '#ffffff',
                      position: 'relative',
                      minHeight: '80px',
                      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
                      transition: 'all 0.3s ease',
                      borderLeft: '4px solid #1890ff',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.12)'
                      e.currentTarget.style.transform = 'translateY(-2px)'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.06)'
                      e.currentTarget.style.transform = 'translateY(0)'
                    }}>
                    <div
                      style={{
                        position: 'absolute',
                        top: '8px',
                        right: '8px',
                        cursor: 'pointer',
                        fontSize: '14px',
                        color: '#bfbfbf',
                        width: '24px',
                        height: '24px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderRadius: '50%',
                        transition: 'all 0.2s ease',
                        backgroundColor: '#f5f5f5',
                      }}
                      onMouseEnter={(e) => {
                        e.target.style.backgroundColor = '#ff4d4f'
                        e.target.style.color = '#fff'
                        e.target.style.transform = 'scale(1.1)'
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.backgroundColor = '#f5f5f5'
                        e.target.style.color = '#bfbfbf'
                        e.target.style.transform = 'scale(1)'
                      }}
                      onClick={() => handleCustomConditionRemove(key)}>
                      ×
                    </div>
                    <div
                      style={{
                        marginBottom: '12px',
                        fontWeight: '600',
                        paddingRight: '32px',
                        fontSize: '14px',
                        color: '#262626',
                        lineHeight: '1.4',
                      }}>
                      {key}
                    </div>
                    <Space.Compact style={{ width: '100%' }}>
                      <Select
                        placeholder="操作符"
                        style={{
                          width: needsValue ? '35%' : '100%',
                          borderRadius: '6px 0 0 6px',
                        }}
                        options={operatorList}
                        fieldNames={{ label: 'name', value: 'code' }}
                        value={operator}
                        onChange={(value) => {
                          handleCustomConditionChange(key, 'operator', value)
                        }}
                      />
                      {needsValue &&
                        !isRange &&
                        (isNumberType(dataType) ? (
                          <Input
                            placeholder="请输入数字"
                            style={{
                              width: '65%',
                              borderRadius: '0 6px 6px 0',
                            }}
                            value={value}
                            allowClear
                            type="number"
                            step="any"
                            onChange={(e) =>
                              handleCustomConditionChange(key, 'value', e.target.value)
                            }
                            onKeyPress={(e) => {
                              // 只允许输入数字、小数点、负号、退格键等
                              const allowedKeys = [
                                '0',
                                '1',
                                '2',
                                '3',
                                '4',
                                '5',
                                '6',
                                '7',
                                '8',
                                '9',
                                '.',
                                '-',
                                'Backspace',
                                'Delete',
                                'Tab',
                                'Enter',
                                'ArrowLeft',
                                'ArrowRight',
                                'ArrowUp',
                                'ArrowDown',
                              ]
                              if (!allowedKeys.includes(e.key)) {
                                e.preventDefault()
                              }
                              // 防止多个小数点
                              if (e.key === '.' && e.target.value.includes('.')) {
                                e.preventDefault()
                              }
                              // 防止多个负号
                              if (e.key === '-' && e.target.value.includes('-')) {
                                e.preventDefault()
                              }
                            }}
                          />
                        ) : (
                          <Input
                            placeholder="值"
                            style={{
                              width: '65%',
                              borderRadius: '0 6px 6px 0',
                            }}
                            allowClear
                            value={value}
                            onChange={(e) =>
                              handleCustomConditionChange(key, 'value', e.target.value)
                            }
                          />
                        ))}
                      {needsValue && isRange && (
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            width: '65%',
                          }}>
                          <Input
                            placeholder="最小值"
                            style={{
                              flex: 1,
                              borderRadius: '6px',
                            }}
                            value={rangeStart}
                            allowClear
                            type={isNumberType(dataType) ? 'number' : 'text'}
                            step="any"
                            onChange={(e) =>
                              handleCustomConditionChange(key, 'rangeStart', e.target.value)
                            }
                            onKeyPress={
                              isNumberType(dataType)
                                ? (e) => {
                                    const allowedKeys = [
                                      '0',
                                      '1',
                                      '2',
                                      '3',
                                      '4',
                                      '5',
                                      '6',
                                      '7',
                                      '8',
                                      '9',
                                      '.',
                                      '-',
                                      'Backspace',
                                      'Delete',
                                      'Tab',
                                      'Enter',
                                      'ArrowLeft',
                                      'ArrowRight',
                                      'ArrowUp',
                                      'ArrowDown',
                                    ]
                                    if (!allowedKeys.includes(e.key)) {
                                      e.preventDefault()
                                    }
                                    if (e.key === '.' && e.target.value.includes('.')) {
                                      e.preventDefault()
                                    }
                                    if (e.key === '-' && e.target.value.includes('-')) {
                                      e.preventDefault()
                                    }
                                  }
                                : undefined
                            }
                          />
                          <span
                            style={{
                              color: '#8c8c8c',
                              fontSize: '12px',
                              fontWeight: '500',
                              whiteSpace: 'nowrap',
                            }}>
                            至
                          </span>
                          <Input
                            placeholder="最大值"
                            style={{
                              flex: 1,
                              borderRadius: '6px',
                            }}
                            value={rangeEnd}
                            allowClear
                            type={isNumberType(dataType) ? 'number' : 'text'}
                            step="any"
                            onChange={(e) =>
                              handleCustomConditionChange(key, 'rangeEnd', e.target.value)
                            }
                            onKeyPress={
                              isNumberType(dataType)
                                ? (e) => {
                                    const allowedKeys = [
                                      '0',
                                      '1',
                                      '2',
                                      '3',
                                      '4',
                                      '5',
                                      '6',
                                      '7',
                                      '8',
                                      '9',
                                      '.',
                                      '-',
                                      'Backspace',
                                      'Delete',
                                      'Tab',
                                      'Enter',
                                      'ArrowLeft',
                                      'ArrowRight',
                                      'ArrowUp',
                                      'ArrowDown',
                                    ]
                                    if (!allowedKeys.includes(e.key)) {
                                      e.preventDefault()
                                    }
                                    if (e.key === '.' && e.target.value.includes('.')) {
                                      e.preventDefault()
                                    }
                                    if (e.key === '-' && e.target.value.includes('-')) {
                                      e.preventDefault()
                                    }
                                  }
                                : undefined
                            }
                          />
                        </div>
                      )}
                    </Space.Compact>
                  </div>
                )
              })}
            </div>
          </div>
        )
      },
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

  // const queryColumns = cpQuery?.map(({ key, value, label, props }) => {
  //   if (props.isIndex) {
  //     return {
  //       title: value,
  //       dataIndex: key,
  //       initialValue: urlState?.[key],
  //       hideInTable: true,
  //     }
  //   }
  // })

  const tableColumns = cpQuery?.map(({ key, value, label, props }) => {
    if (props.isDisplay) {
      return {
        title: label ? (
          <span>
            {label}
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
        render: (_, record) => {
          const content = record['dataColumn']?.[key] || '-'
          // post_content 列内容超长自动折叠
          if (key === 'post_content' && typeof content === 'string') {
            const isExpanded = expandedPostContent.has(record.eventId)

            return (
              <CollapsiblePostContent
                content={content}
                eventId={record.eventId}
                isExpanded={isExpanded}
                onToggle={(eventId, expanded) => {
                  setExpandedPostContent((prev) => {
                    const newSet = new Set(prev)
                    if (expanded) {
                      newSet.delete(eventId)
                    } else {
                      newSet.add(eventId)
                    }
                    return newSet
                  })
                }}
              />
            )
          }
          return content
        },
      }
    }
  })
  let initColumns = [...staticColumns, ...tableColumns, ...lastColumns].filter(Boolean) // 过滤掉所有false类型的元素 null  undefined  false等 但是不过滤{}、[]
  useEffect(() => {
    ;(async () => {
      if (urlState?.eventPoint) {
        handleEpChange(urlState?.eventPoint)
        // const res = await getDetailByEpNo(urlState?.eventPoint)
        // if (res.code == '0') {
        //   const decisionList = res?.body?.descriptions.map((item) => ({
        //     value: item.code,
        //     label: item.name,
        //   }))
        //   setDecisionResult(decisionList)
        // }
        // const { body, code, message: msg } = await getCPQuery(urlState?.eventPoint)
        // if (code == '0') {
        //   setCPQuery(body)
        // } else {
        //   message.error(msg)
        //   setCPQuery([])
        // }
        // //如果url中有cp点值，那么获取场景枚举
        // const { code: sceneCode, body: sceneBody } = await getAllScenesInCp({
        //   epNo: urlState?.eventPoint,
        // })
        // sceneCode == '0' ? setScenarioEnum(getEnumList(sceneBody)) : null
      }
    })()
  }, [])

  useAsyncEffect(async () => {
    // 获取条件运算符枚举

    const { body, code, message: msg } = await getOperatorsGroupByDataType()
    dataTypeOperRef.current = body
  }, [])

  useAsyncEffect(async () => {
    // 获取条件运算符枚举
    const { body, code, message: msg } = await getAllOperators()
    allOperMapRef.current = body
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

  const handleDownloadData = async () => {
    if (downloadEventIdRef.current) {
      // 下载数据
      const { body } = await getDumpFields(downloadEventIdRef.current)

      treeData[0].children = body.categoryMap.systemFields
      treeData[1].children = body.categoryMap.propertyFields

      setTreeData([...treeData])
      setIsModalOpen(true)
    } else {
      message.warning('未查询到数据')
    }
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
            persistenceKey: 'eventQuery' + currentEventPoint,
            persistenceType: 'localStorage',
          }}
          form={{
            ignoreRules: false,
            onValuesChange: (changedValues) => {
              //预设范围高亮清空移动到onValuesChange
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

                pageNo: params.current,

                bypass: params.bypass == '1' ? true : false,
                minLevel: params?.risklevel?.[0] || '',
                maxLevel: params?.risklevel?.[1] || '',
                ruleMinLevel: params?.ruleRisklevel?.[0],
                ruleMaxLevel: params?.ruleRisklevel?.[1] || '',
                sceneMinLevel: params?.sceneRisklevel?.[0] || '',
                sceneMaxLevel: params?.sceneRisklevel?.[1] || '',
                startDate: params?.dateRange?.[0],
                endDate: params?.dateRange?.[1],
                experimentNo: params?.experimentNo || '',
                ruleRisklevel: undefined,
                sceneRisklevel: undefined,
                flowType: 'real',
              }
              if (rsk_tenant_id == 'finance') {
                relParams.sourceChannel = params.sourceChannel
                relParams.requestChannel = params.requestChannel
              } else {
                if ('TRIP' == relParams.requestPlatform) {
                  relParams.sourceChannel = 'SIN'
                  relParams.requestChannel = 'TRIP'
                  relParams.riskDecision = 'SIN'
                } else if ('CTRIP' == relParams.requestPlatform) {
                  relParams.sourceChannel = 'CHN'
                  relParams.requestChannel = 'CTRIP'
                  relParams.riskDecision = 'CHN'
                }
              }
              if (params.bypass == '2') {
                //选了场景切流多传个字段
                relParams.switchTest = true
              }
              if (params.bypass == 'sim') {
                //选了仿真
                relParams.flowType = 'sim'
              }
              const conditions = selectedCustomConditions
                .map((condition) => {
                  const cacheOpts = cpQueryMapRef.current

                  const conditionItem = cacheOpts[condition]
                  const paramsLength =
                    allOperMapRef.current[cacheOpts[condition].operator].paramsLength

                  if (paramsLength === 0) {
                    return conditionItem
                  } else if (paramsLength === 1) {
                    if (conditionItem.value) {
                      return conditionItem
                    }
                  } else if (paramsLength === 2) {
                    if (conditionItem.rangeStart || conditionItem.rangeEnd) {
                      conditionItem.value = conditionItem.rangeStart + ',' + conditionItem.rangeEnd
                      return conditionItem
                    }
                  }
                })
                .filter(Boolean)
              delete relParams.current
              delete relParams.dateRange
              delete relParams.risklevel
              relParams.conditions = conditions
              setBypass(params.bypass)
              globalParams = relParams
              const dowanParams = JSON.stringify(relParams)
              const { body, code, message: msg } = await getEventList(relParams)
              // setParams(params)
              setRealParams(dowanParams)

              delete params.customCondition
              conditions.map((item)=>{
                params[item.key] =JSON.stringify({value:item.value,operator:item.operator})
              })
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

              if (body?.eventQueryList.length == 0) {
                downloadEventIdRef.current = null
              } else {
                downloadEventIdRef.current = body?.eventQueryList[0].eventId
              }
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
            optionRender: (searchConfig, formProps, dom) => [
              ...dom.reverse(),
              <a
                key="collapsea"
                onClick={() => {
                  setConditionCollapsd(!conditionCollapsd)
                }}>
                {conditionCollapsd ? (
                  <>
                    {'展开全部筛选'}
                    <DownOutlined style={{ marginLeft: '4px' }}></DownOutlined>
                  </>
                ) : (
                  <>
                    {'收起全部筛选'}
                    <UpOutlined style={{ marginLeft: '4px' }}></UpOutlined>
                  </>
                )}
              </a>,
            ],
          }}
          // columnsState={{
          //   value: columnsStateMap,
          //   onChange: setColumnsStateMap,
          // }}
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
          toolBarRender={() => [
            <a key={'download'} onClick={handleDownloadData}>
              下载数据
            </a>,
          ]}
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

      <DownloadModal
        realParams={globalParams}
        open={isModalOpen}
        treeData={treeData}
        setIsModalOpen={setIsModalOpen}
      />
    </>
  )
}
export default withNavigation(Index)
