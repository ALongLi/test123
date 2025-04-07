import ProTable from '@ant-design/pro-table'
import { useEffect, useRef, useState } from 'react'
// import { message } from 'antd'
import { getEnumMap } from '@/utils/common'
import { useAsyncEffect, useLocalStorageState } from 'ahooks'
import moment from 'moment'
import { useSelector } from 'react-redux'

import { isCanOption } from '@/components/AuthWrapper'
import { getAggProcesses, getEventPoints, getPageList, getQuery } from '@/services/agg-list'

import { withNavigation } from '@/components/BasePage'

import { Button, Card, Drawer, Empty, Input, message, Select, Space, Tag, Divider } from 'antd'

import { getFatEnv } from '@/utils/common'

import { sourcePlatOpt } from '@/components/flow/config'
import useUrlState from '@/hooks/useUrlState'
import { FunctionOutlined, PlusCircleOutlined, MinusCircleOutlined } from '@ant-design/icons'
import { cloneDeep, isEmpty } from 'lodash-es'
import DecisionScore from './DecisionScore'
import './index.scss'

let bypassEnum = {}
const quickOptions = [
  {
    key: '24h',
    label: '24小时',
    getRange: () => [
      moment().subtract(24, 'hours'),
      moment()
    ]
  },
  {
    key: '7d',
    label: '7天',
    getRange: () => [
      moment().subtract(7, 'days').startOf('day'),
      moment().endOf('day')
    ]
  },
  {
    key: '30d',
    label: '30天',
    getRange: () => [
      moment().subtract(30, 'days').startOf('day'),
      moment().endOf('day')
    ]
  },
  {
    key: '90d',
    label: '90天',
    getRange: () => [
      moment().subtract(90, 'days').startOf('day'),
      moment().endOf('day')
    ]
  },
  {
    key: '180d',
    label: '180天',
    getRange: () => [
      moment().subtract(180, 'days').startOf('day'),
      moment().endOf('day')
    ]
  },
  {
    key: 'today',
    label: '今天',
    getRange: () => [
      moment().startOf('day'),
      moment().endOf('day')
    ]
  },
  {
    key: 'yesterday',
    label: '昨天',
    getRange: () => [
      moment().subtract(1, 'days').startOf('day'),
      moment().subtract(1, 'days').endOf('day')
    ]
  },
  {
    key: 'currentMonth',
    label: '本月',
    getRange: () => [
      moment().startOf('month'),
      moment().endOf('month')
    ]
  },
  {
    key: 'lastMonth',
    label: '上月',
    getRange: () => [
      moment().subtract(1, 'months').startOf('month'),
      moment().subtract(1, 'months').endOf('month')
    ]
  },
  {
    key: 'currentYear',
    label: '今年',
    getRange: () => [
      moment().startOf('year'),
      moment().endOf('year')
    ]
  },
]
export default withNavigation(({ query, roles, tenantDomain }) => {
  const [open, setOpen] = useState(false)
  const [keys, setKeys] = useState([])
  const [filters, setFilters] = useState([])
  const [data, setData] = useState([])
  const [mirrorData, setMirrorData] = useState([])
  const [filterCp, setFilterCp] = useState([])
  const [filterEngine, setFilterEngine] = useState('')
  const [adnancedFilterActive, setAdnancedFilterActive] = useState(false)
  const actionRef = useRef()
  const formRef = useRef()
  const filterConfirmnButtonRef = useRef()
  const { rsk_tenant_id } = tenantDomain
  const eventPointSelect = useSelector(({ common }) => common?.enumList?.eventPointSelect)
  const webSite = useSelector(({ common }) => common?.webSite)
  const eventPointSelectEnum = getEnumMap(eventPointSelect)
  const [expandedDataMap, setExpandedDataMap] = useState({});
  const [cpQuery, setCPQuery] = useState([])
  const [currentCpOptions, setCurrentCpOptions] = useState([])
  // 聚合查询配置
  const [aggProcessesEnum, setAggProcessesEnum] = useState({})
  //预设时间区间
  const [timePreRangeOpt, setTimimePreRangeOpt] = useState('24h')
  const [pickerOpen, setPickerOpen] = useState(false)
  const [columnsStateMap, setColumnsStateMap] = useLocalStorageState('customDecisionColumnsState', {
    name: {
      show: false,
    },
  })
  const [urlState, setUrlState] = useUrlState({})
  const startTime = urlState?.date?.[0] || moment().add(-1, 'days')
  const endTime = urlState?.date?.[1] || moment()
  const refreshCurrentCpOptions = async (processCode) => {
    const result = await getEventPoints(processCode)
    setCurrentCpOptions(result.body || [])
  }

  const clearFilters = () => {
    setFilters([])
  }

  if (roles.includes('agg_query:view')) {
    bypassEnum[false] = '正式'
  }
  if (roles.includes('agg_query_bypass:view')) {
    bypassEnum[true] = '旁路'
  }
  const staticColumns = [
    {
      title: '接入点',
      dataIndex: 'epNo',
      valueEnum: eventPointSelectEnum,
      hideInSearch: true,
      width: 300,
      render: (text, record) => {
        if (record?.isNewEngine && record?.isVerify) {
          return (
            <div>
              {
                record.isExpandable ? (
                  <a onClick={() => handleExpand(record)} style={{ marginRight: '10px' }}>
                    {record.isExpanded ? <MinusCircleOutlined /> : <PlusCircleOutlined />}
                  </a>
                ) : null
              }
              {text}
              <Tag color="red" style={{ marginLeft: '5px' }}>
                新
              </Tag>
              <Tag color="green" style={{ marginLeft: '5px' }}>
                验
              </Tag>
            </div>
          )
        } else if (record?.isNewEngine || record?.isVerify) {
          return record?.isNewEngine ? (
            <div>
              {
                record.isExpandable ? (
                  <a onClick={() => handleExpand(record)} style={{ marginRight: '10px' }}>
                    {record.isExpanded ? <MinusCircleOutlined /> : <PlusCircleOutlined />}
                  </a>
                ) : null
              }
              {text}
              <Tag color="red" style={{ marginLeft: '5px' }}>
                新
              </Tag>
            </div>
          ) : (
            <div>
              {text}
              <Tag color="green" style={{ marginLeft: '5px' }}>
                验
              </Tag>
            </div>
          )
        } else {
          return (
            <div style={{ display: 'flex' }}>
              {
                record.isExpandable ? (
                  <a onClick={() => handleExpand(record)} style={{ marginRight: '10px' }}>
                    {record.isExpanded ? <MinusCircleOutlined /> : <PlusCircleOutlined />}
                  </a>
                ) : null
              }
              {text}
            </div>
          )
        }
        // return record?.isNewEngine ? (
        //   <div>
        //     {text}
        //     <Tag color="red" style={{ marginLeft: '5px' }}>新</Tag>
        //   </div>
        // ) : (
        //   text
        // )
      },
    },
    {
      title: '聚合查询配置',
      dataIndex: 'processCode',
      fieldProps: {
        showSearch: true,
        allowClear: false,
        onChange: async (value) => {
          //切换时，把URL上参数清空
          setUrlState({})
          const { body, code } = await getQuery(value)
          if (code === '0') {
            setCPQuery(body || [])
            refreshCurrentCpOptions(value)
            clearAllFilters()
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
      valueEnum: aggProcessesEnum,
      hideInTable: true,
      initialValue: urlState?.processCode,
    },
    {
      title: '时间',
      dataIndex: 'date',
      valueType: 'dateTime',
      ellipsis: true,
      hideInSearch: true,
      sorter: true,
      width: 200,
      render: (_, record) => {
        return record?.date ? moment(record?.date).format('YYYY-MM-DD HH:mm:ss') : '-'
      },
    },
    {
      title: '时间区间',
      dataIndex: 'date',
      valueType: 'dateRange',
      ellipsis: true,
      //   fieldProps: {
      //     allowEmpty: [true, true],
      //   },
      formItemProps: {
        rules: [
          {
            required: true,
            message: '此项为必选项',
          },
        ],
      },
      initialValue: [startTime, endTime],
      fieldProps: {
        open: pickerOpen,
        onOpenChange: (open) => setPickerOpen(open),
        renderExtraFooter: () => (
          <div style={{ padding: 8, display: 'flex', flexWrap: 'wrap', gap: 8, maxWidth: '350px' }}>
            {quickOptions.map(opt => (
              <Tag.CheckableTag
                key={opt.key}
                checked={timePreRangeOpt === opt.key}
                onChange={(checked) => {
                  if (checked) {
                    const range = opt.getRange()
                    setTimimePreRangeOpt(opt.key)
                    formRef?.current?.setFieldsValue({ date: range })
                    setPickerOpen(false)
                  }
                }}
                style={{
                  cursor: 'pointer',
                  border: '1px solid #d9d9d9',
                  padding: '4px 8px',
                  borderRadius: 4
                }}
              >
                {opt.label}
              </Tag.CheckableTag>
            ))}
          </div>
        ),
        onCalendarChange: (dates) => {
          setTimimePreRangeOpt(null) //预设范围高亮清空
        }
      },
      render: (_, record) => {
        return record?.date ? moment(record?.date).format('YYYY-MM-DD HH:mm:ss') : '-'
      },
      hideInTable: true,
    },
    {
      title: '运行类型',
      dataIndex: 'isBypass',
      hideInTable: true,
      valueEnum: bypassEnum,
      ellipsis: true,
      fieldProps: {
        allowClear: false,
      },
      initialValue: urlState?.isBypass || 'false',
    },
    {
      title: '验证请求',
      dataIndex: 'isVerify',
      hideInTable: true,
      hideInSearch: !isCanOption(roles, 'B00000230'),
      valueEnum: {
        false: '否',
        true: '是',
      },
      fieldProps: {
        allowClear: true,
      },
      initialValue: urlState?.isVerify || 'false',
    },
    {
      title: '最终分值',
      dataIndex: 'finalscore',
      hideInTable: true,
      initialValue: urlState?.finalscore,
      renderFormItem: () => {
        return <DecisionScore key="finalscore" />
      },
    },
    {
      title: '请求站点',
      dataIndex: 'requestChannel',
      // width: 120,
      valueType: 'select',
      hideInTable: true,
      initialValue:
        localStorage.getItem(rsk_tenant_id + 'requestChannel') ||
        (rsk_tenant_id == 'finance' ? sourcePlatOpt[0].label : webSite.list[0]?.value),
      fieldProps: {
        options: rsk_tenant_id == 'finance' ? sourcePlatOpt : webSite.list,
        allowClear: false,
        onChange: async (value) => {
          localStorage.setItem(rsk_tenant_id + 'requestChannel', value)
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
      title: '事件ID',
      dataIndex: 'eventId',
      hideInSearch: true,
      width: '20%',
      ellipsis: false,
    },
    {
      title: '内容',
      dataIndex: 'content',
      hideInSearch: true,
      width: '25%',
      ellipsis: false,
    },
    {
      title: '分值',
      dataIndex: 'riskLevel',
      hideInSearch: true,
      ellipsis: true,
      align: 'center',
      sorter: (a, b) => {
        let level_a = a.riskLevel.split(',')[0]
        let level_b = b.riskLevel.split(',')[0]
        return level_a - level_b
      },
    },
    {
      title: '最终分值',
      dataIndex: 'finalRiskLevel',
      hideInSearch: true,
      align: 'center',
    },
  ]

  // debugger
  const lastColumns = [
    {
      title: '操作',
      key: 'option',
      width: 100,
      valueType: 'option',
      fixed: 'right',
      align: 'left',
      render: (_, record) => [
        <a key="view" href={onView(record)} target="_blank" rel="noreferrer">
          查看详情
        </a>,
      ],
    },
  ]
  const queryColumns = cpQuery?.map((item) => {
    return {
      title: item,
      dataIndex: item,
      // hideInTable: true,
      initialValue: urlState?.[item],
      render: (_, record) => [
        record?.customFields?.[item]
      ],
    }
  })
  const initColumns = [...staticColumns, ...queryColumns, ...lastColumns]

  useAsyncEffect(async () => {
    let res = await getAggProcesses()
    if (res.code === '0') {
      let listMap = getEnumMap(res?.body)
      setAggProcessesEnum(listMap)
    }
  }, [])
  useEffect(() => {
    if (query?.processCode) {
      ; (async () => {
        const { body, code } = await getQuery(query?.processCode)
        if (code === '0') {
          setCPQuery(body || [])
        }
      })()
    }
  }, [])

  /**
   * 查看
   * @param {object} record
   */
  const onView = (record) => {
    if (record?.isNewEngine) {
      // window.open(`/event-query/detailsView?eventId=${record?.eventId}`)
      return `/event-query/detailsView?eventId=${record?.eventId}`
    }
    let fatEnv = ''
    const href = window.location.href
    if (href.indexOf('localhost') > -1) {
      fatEnv = 'fat78'
    } else {
      fatEnv = getFatEnv()
    }
    if (fatEnv) {
      // window.open(
      //   `http://configs.infosec.${fatEnv}.qa.nt.ctripcorp.com/event/${record?.eventId}`
      // )
      return `http://configs.infosec.${fatEnv}.qa.nt.ctripcorp.com/event/${record?.eventId}`
    } else {
      // window.open(`http://configs.infosec.ctripcorp.com/event/${record?.eventId}`)
      return `http://configs.infosec.ctripcorp.com/event/${record?.eventId}`
    }
  }



  useEffect(() => {
    updateAdvancedFilterActive()
  }, [filterCp, filterEngine, filters])

  const clearAllFilters = () => {
    setFilters([])
    setFilterCp([])
    setFilterEngine('')
  }

  const showDrawer = () => {
    setOpen(true)
  }

  const advancedFilter = () => {
    showDrawer()
  }

  const addFilter = () => {
    setFilters((prevFilters) => [...prevFilters, { key: '', value: '' }])
  }

  const deleteFilter = (index) => {
    setFilters((prevFilters) => prevFilters.filter((filter, i) => i !== index))
  }

  const updateAdvancedFilterActive = () => {
    if (isEmpty(filterCp) && isEmpty(filterEngine) && isEmpty(filters)) {
      setAdnancedFilterActive(false)
    } else {
      setAdnancedFilterActive(true)
    }
  }

  const handleConfirm = () => {
    const effectiveFilters = filters.filter((filter) => filter.key && filter.value)
    let c = 0
    if (!isEmpty(filterCp)) {
      effectiveFilters.push({ key: 'epNo', value: filterCp })
      c++
    }

    if (!isEmpty(filterEngine)) {
      effectiveFilters.push({ key: 'isNewEngine', value: filterEngine })
      c++
    }

    if (effectiveFilters.length - c !== filters.length) {
      message.warning('过滤器字段不能为空！本次过滤无效！')
      return
    }
    if (effectiveFilters.length === 0) {
      setMirrorData(data)
      setOpen(false)
      return
    }
    const filteredData = data?.filter((row) =>
      effectiveFilters.every((filter) => {
        if (filter.key == 'epNo') {
          return filter.value?.includes(row.contentMap[filter.key])
        }

        return row.contentMap[filter.key] == filter.value
      })
    )
    handleFolding(filteredData, 3)
    // setMirrorData(filteredData)
    setOpen(false)
  }

  // 处理折叠
  // minConsecutiveRows最小折叠行数
  // isExpandable 当前行是否可展开
  // expandedDataMap 存储的展开行与第一行的eventId映射
  // isExpanded 当前行是否展开
  const handleFolding = (data, minConsecutiveRows = 2) => {
    let consecutiveEpNos = [];
    let currentGroup = [];
    let lastEpNo = null;
    let expandedDataMap = {};
    data?.forEach((row) => {
      const currentEpNo = row.epNo;
      if (currentGroup.length === 0 || currentEpNo === lastEpNo) {
        // 如果当前组为空，或者当前行的 epNo 与上一行的 epNo 相同，则添加到当前组
        currentGroup.push(row);
      } else {
        // 如果当前行的 epNo 与上一行的 epNo 不同，则检查当前组是否满足最小连续行数条件
        if (currentGroup.length >= minConsecutiveRows) {
          // 只保留每个满足条件的数据段的第一条数据，并添加展开标志
          const firstItem = { ...currentGroup[0] };
          const firstItemId = currentGroup[0].eventId;
          expandedDataMap[firstItemId] = currentGroup;
          firstItem.isExpandable = true;
          consecutiveEpNos.push(firstItem);
        } else {
          consecutiveEpNos.push(...currentGroup);
        }
        // 不满足条件的数据段（如果有的话）将被忽略
        // 开始新的数据段
        currentGroup = [row];
      }
      // 更新 lastEpNo 以供下次迭代使用
      lastEpNo = currentEpNo;
    });
    // 检查循环结束后 currentGroup 是否还有数据
    if (currentGroup.length > 0) {
      if (currentGroup.length >= minConsecutiveRows) {
        const firstItem = { ...currentGroup[0] };
        const firstItemId = currentGroup[0].eventId;
        expandedDataMap[firstItemId] = currentGroup;
        firstItem.isExpandable = true;
        consecutiveEpNos.push(firstItem);
      } else {
        consecutiveEpNos.push(...currentGroup);
      }
    }
    setMirrorData(consecutiveEpNos.map(item => ({
      ...item,
      isExpanded: false, // 默认不展开
    })))
    setExpandedDataMap(expandedDataMap);
  }
  const handleExpand = (record) => {
    const recordId = record?.eventId || ''
    let itemsToExpandOrCollapse = expandedDataMap[recordId]?.slice(1) || [];
    itemsToExpandOrCollapse = itemsToExpandOrCollapse.map(item => ({
      ...item,
      isExpandedItem: true, // 添加展开项的类型
    }))
    let insertIndex = -1;
    const updatedData = mirrorData.map((item, index) => {
      if (item.eventId === recordId) {
        insertIndex = index
        return {
          ...item,
          isExpanded: !item.isExpanded,
        };
      }
      return item;
    });

    if (!record?.isExpanded) {
      if (insertIndex !== -1) {
        updatedData.splice(insertIndex + 1, 0, ...itemsToExpandOrCollapse);
      }
      setMirrorData(updatedData)
    } else {
      const remainingData = updatedData.filter((item, index) => {
        if (!itemsToExpandOrCollapse.some(subItem => subItem.eventId === item.eventId)) {
          return true;
        }
        return false;
      });
      setMirrorData(remainingData)
    }
  };

  const rowClassName = (record, index) => {
    if (record?.isExpandedItem || record.isExpandable) {
      return 'isExpand'; // 返回 CSS 类名
    } else {
      return '' // 返回另一个 CSS 类名
    }
  };
  return (
    <>
      <>
        <Drawer
          width={600}
          title="高级过滤面板"
          onClose={() => {
            setOpen(false)
          }}
          open={open}
          placement={'right'}
          closable={true}
          footer={
            <div style={{ display: 'flex', 'justify-content': 'flex-end' }}>
              <Button onClick={addFilter}>Add Filter</Button>
              <span style={{ marginLeft: 16 }} />
              <Button onClick={handleConfirm} ref={filterConfirmnButtonRef} type="primary">
                Confirm
              </Button>
              <Button onClick={clearAllFilters} style={{ marginLeft: 8 }} type="danger">
                Clear All
              </Button>
            </div>
          }>
          <Card title="基本条件" bordered={true}>
            <Space key="cpf" style={{ margin: '5px' }}>
              <label>聚合CP&nbsp;&nbsp;&nbsp;：</label>
              <Select
                style={{ width: '260px' }}
                value={filterCp}
                allowClear
                showSearch
                mode="multiple"
                onChange={(value) => {
                  setFilterCp(value)
                }}
                dropdownRender={(menu) => (

                  <div>
                    {menu}
                    <Divider style={{ margin: '8px 0' }} />
                    <Space style={{ padding: '0 8px 4px', display: 'flex', justifyContent: 'flex-end' }}>
                      <Button type="primary" onClick={() => setFilterCp(currentCpOptions.map(option => option))} disabled={filterCp.length === currentCpOptions.length}>
                        全选
                      </Button>
                    </Space>
                  </div>
                )}
              >
                {currentCpOptions.map((option, index) => (
                  <Option key={option} value={option} showSearch showArrow>
                    {eventPointSelectEnum[option]?.text}
                  </Option>
                ))}
              </Select>
            </Space>

            <Space key="newEngine" style={{ margin: '5px' }}>
              <label>执行引擎：</label>
              <Select
                style={{ width: '160px' }}
                value={filterEngine}
                allowClear
                onChange={(value) => {
                  setFilterEngine(value)
                }}>
                <Option value="true">NSE</Option>
                <Option value="false">
                  反欺诈
                  <Tag color="green" style={{ marginLeft: '5px' }}>
                    旧版事件
                  </Tag>
                </Option>
              </Select>
            </Space>
          </Card>

          <Card title="内容过滤器" bordered={true} style={{ marginTop: '20px' }}>
            {filters.length === 0 && (
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description="此处还没有任何过滤器，点击下方按钮进行添加"
              />
            )}

            {filters.map((filter, index) => (
              <Space key={index} style={{ margin: '5px' }}>
                <Select
                  showSearch
                  showArrow
                  style={{ width: 160 }}
                  value={filter.key}
                  onChange={(value) =>
                    setFilters((prevFilters) =>
                      prevFilters.map((filter, i) =>
                        i === index ? { ...filter, key: value } : filter
                      )
                    )
                  }>
                  {keys.map((key) => (
                    <Select.Option key={key} value={key}>
                      {key}
                    </Select.Option>
                  ))}
                </Select>
                <strong>=</strong>
                <Input
                  value={filter.value}
                  onChange={(e) =>
                    setFilters((prevFilters) =>
                      prevFilters.map((filter, i) =>
                        i === index ? { ...filter, value: e.target.value } : filter
                      )
                    )
                  }
                />
                <Button onClick={() => deleteFilter(index)}>Delete</Button>
              </Space>
            ))}
          </Card>
        </Drawer>
      </>
      <ProTable
        headerTitle=""
        rowKey="eventId"
        actionRef={actionRef}
        formRef={formRef}
        dataSource={mirrorData}
        rowClassName={rowClassName}
        form={{
          ignoreRules: false,
          // syncToUrl: true,
          // isKeyPressSubmit: true,
        }}
        request={async (params, sort, filter) => {
          if (params.processCode) {
            const relParams = {
              //   ...params,
              startDate: params?.date?.[0] || undefined,
              endDate: params?.date?.[1] || undefined,
              processCode: params?.processCode,
              bypass: params.isBypass,
              requestChannel: params.requestChannel,
              minLevel: params?.finalscore?.[0] || '',
              maxLevel: params?.finalscore?.[1] || '',
              isVerify: params?.isVerify,
              //   current: undefined,
              //   date: undefined,
              //   pageSize: undefined,
            }
            let dataColumn
            if (Object.keys(cpQuery).length === 0) {
              const { body: cpQueryBody, code } = await getQuery(query?.processCode)
              dataColumn = cpQueryBody?.reduce((pre, next) => {
                pre[next] = params?.[next] || urlState?.[next] || ''
                return pre
              }, {})
            } else {
              dataColumn = cpQuery?.reduce((pre, next) => {
                pre[next] = params?.[next] || urlState?.[next] || ''
                return pre
              }, {})
            }
            relParams.keyWordMap = dataColumn
            const { body } = await getPageList(relParams)
            setUrlState(params)
            if (body?.length > 0) {
              const localKeys = []
              body.forEach((row) => {
                const contentJson = JSON.parse(row.content)
                row.contentMap = contentJson
                row.contentMap.epNo = row.epNo
                row.contentMap.isNewEngine = row.isNewEngine + ''
                Object.keys(contentJson).forEach((key) => {
                  if (!localKeys.includes(key)) {
                    localKeys.push(key)
                  }
                })
              })
              setKeys(localKeys)
            }
            if (sort?.date === "descend") {
              body.sort((a, b) => {
                return new Date(b.date) - new Date(a.date);
              });
            }
            setData(body)
            const clone = body.map((item) => ({ ...item }))
            setMirrorData(clone)

            if (filters.length > 0 || !isEmpty(filterCp) || !isEmpty(filterEngine)) {
              filterConfirmnButtonRef.current.click()
            } else {
              handleFolding(clone, 3)
            }
          } else {
            setCPQuery([])
          }
        }}
        columns={initColumns}
        search={{
          defaultCollapsed: false,
          labelWidth: '120',
          collapseRender: false,
          optionRender: (searchConfig, formProps, dom) => [...dom.reverse()],
        }}
        columnsState={{
          value: columnsStateMap,
          onChange: setColumnsStateMap,
        }}
        manualRequest={false}
        scroll={{
          x: 1500,
        }}
        tableAlertRender={false}
        toolBarRender={() => [
          <Button
            key="adnancedFilter"
            icon={
              <FunctionOutlined
                className={
                  adnancedFilterActive
                    ? 'calculate__con_leftselect-btn-icon blink'
                    : 'calculate__con_leftselect-btn-icon'
                }
              />
            }
            onClick={advancedFilter}>
            高级筛选
          </Button>,
        ]}
        options={{
          search: false,
          show: false,
          density: false,
          fullScreen: true,
          setting: true,
          reload: false,
        }}></ProTable>
    </>
  )
})
