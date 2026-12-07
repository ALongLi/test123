/**
 * 查看决策详情页
 *
 */
import { getExtDimensions, getOfflineBlackTypes, getIvrUuis } from '@/services/common'
import { Checkbox, Tag, Input, Select, InputNumber } from 'antd'
import { queryFeiShuGroupList } from '@/services/fact-monitor/definition'
import ProTable from '@ant-design/pro-table'
import { useAsyncEffect, useSetState } from 'ahooks'
import { WorksheetTypeEnum } from '@/config/strategyManager'
import { getAttrFeature } from '@/services/graph'
import IvrBasicInfo from '../ActionEditTable/IvrBasicInfo'
import IvrStrategy from '../ActionEditTable/IvrStrategy'
import IvrExtended from '../ActionEditTable/IvrExtended'
import IdentityBasicInfo from '../ActionEditTable/IdentityBasicInfo'
import IdentityVerificationItems from '../ActionEditTable/IdentityVerificationItems'
import { RISK_LABEL_BW_EXT_FIELDS } from '@/views/StrategyManage/utils'
// import { Button } from 'antd'
import '../ActionEditTable/index.scss'
// import './index.ctc.css'
import './index.scss'
const Index = (props) => {
  console.log('props--', props)
  const { dataSource } = props
  const [state, setState] = useSetState({
    dimensionList: [], // 扩展维度的枚举
    dataSourceAutoMatic: [],
    judgeType: '',
    blackTypeList: [], // 录黑类型下拉框
    fsGroupOptions: [], // 飞书群聊下拉
    attrFeature: {}, // 特征 属性
    ivrUuiKeys: [], // IVR UUI Keys
  })

  useAsyncEffect(async () => {
    // 变量表用到的指标特征数据 特征、属性、指标 下拉框
    const attrFeature = await getAttrFeature({ masterDecisionFlowNo: '' })

    // 获取IVR UUI Keys
    const ivrUuisRes = await getIvrUuis()
    const ivrUuiKeys = ivrUuisRes.body || []

    // 推送引擎名单 扩展维度枚举值
    const { body: dimensionList } = await getExtDimensions()
    const { body: blackTypeList } = await getOfflineBlackTypes()
    console.log('dataSource?.dataSourceAutoMatic--', dataSource?.dataSourceAutoMatic)
    const dataSourceAutoMaticModified = dataSource?.dataSourceAutoMatic?.map((item) => {
      const filteredColumnsA = item.columns.filter(
        (column) => column.columnName === 'judgeType' && column.columnValue === 'A'
      )
      const filteredColumnsM = item.columns.filter(
        (column) => column.columnName === 'judgeType' && column.columnValue === 'M'
      )

      if (filteredColumnsA.length > 0) {
        // Remove objects with columnName === "judgeType" and columnValue === "A"
        const newColumns = item.columns.filter(
          (column) => !(column.columnName === 'judgeType' && column.columnValue === 'A')
        )
        // Add new property judgeType = 'judgeA'
        return { ...item, columns: newColumns, judgeType: '自动定性' }
      } else if (filteredColumnsM.length > 0) {
        // Remove objects with columnName === "judgeType" and columnValue === "M"
        const newColumns = item.columns.filter(
          (column) => !(column.columnName === 'judgeType' && column.columnValue === 'M')
        )
        // Add new property judgeType = 'judgeB'
        return { ...item, columns: newColumns, judgeType: '生成工单' }
      } else {
        return item
      }
    })
    setState({
      dimensionList,
      dataSourceAutoMatic: dataSourceAutoMaticModified,
      blackTypeList,
      attrFeature,
      ivrUuiKeys,
    })
    setState({
      judgeType:
        dataSourceAutoMaticModified && dataSourceAutoMaticModified.length > 0
          ? dataSourceAutoMaticModified[0].judgeType
          : '',
    })
    // 拉取飞书群聊枚举
    try {
      const res = await queryFeiShuGroupList()
      const options = (res?.body || []).map((g) => ({ value: g.groupId, label: g.groupName }))
      setState({ fsGroupOptions: options })
    } catch (e) {
      console.log('error', e)
    }
  }, [])

  const columnsWorkOrder = [
    {
      title: '工单类型',
      dataIndex: 'worksheetType',
      ellipsis: true,
      valueEnum: WorksheetTypeEnum,
    },
  ]
  const columnsMerchant = [
    {
      title: '服务名称',
      dataIndex: '',
      ellipsis: true,
      render: () => {
        return <span>商户综合处置服务</span>
      },
    },
    {
      title: '列数据',
      dataIndex: 'columns',
      ellipsis: true,
      render(_, { columns }) {
        return columns?.map(({ columnName, columnValue }) => {
          return (
            <>
              <Tag style={{ marginBottom: '5px' }}>
                <span>列名：{columnName} </span>
                <span>值：{columnValue}</span>
              </Tag>
              <br />
            </>
          )
        })
      },
    },
  ]
  // 推送实时宽表
  const columnsWidetable = [
    {
      title: '数据更新方式',
      dataIndex: 'isDelete',
      width: 150,
      render: (_, record) => (
        console.log('record回显', record),
        <Tag>{record?.isDelete === 'isDelete' ? '删除' : '新增'}</Tag>
      )

    },
    {
      title: '变量表名',
      dataIndex: 'tableName',
      ellipsis: true,
    },
    {
      title: '入参',
      dataIndex: 'inputs',
      ellipsis: true,
      render(_, { inputs }) {
        return inputs?.map(({ columnName, columnValue, splitKey }, index) => {
          return (
            <>
              <Tag style={{ marginBottom: '5px' }}>
                <span>列名：{columnName} </span>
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
      ellipsis: true,
      render(_, { outputs, isDelete }) {
        if (isDelete === 'isDelete') {
          return ''
        }
        return outputs?.map(({ columnName, columnValue }) => {
          return (
            <>
              <Tag style={{ marginBottom: '5px' }}>
                <span>列名：{columnName} </span>
                <span>值：{columnValue}</span>

              </Tag>
              <br />
            </>
          )
        })
      },
    },
  ]
  // 推送图配置服务
  const columnsGraphConfig = [
    {
      title: '操作类型',
      dataIndex: 'operationType',
      width: 150,
      render: (_, record) => (
        <Tag>{record?.operationType === 'DELETE' ? '删除' : '新增'}</Tag>
      ),
    },
    {
      title: '图配置服务编号',
      dataIndex: 'configId',
      ellipsis: true,
    },
    {
      title: '介质信息',
      dataIndex: 'mediums',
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
  ]

  // 推送实时变量
  const columnsVariable = [
    {
      title: '变量表名',
      dataIndex: 'tableName',
      ellipsis: true,
    },
    {
      title: '列数据',
      dataIndex: 'columns',
      ellipsis: true,
      render(_, { columns }) {
        return columns?.map(({ columnName, columnValue, splitKey }) => {
          return (
            <>
              <Tag style={{ marginBottom: '5px' }}>
                <span>列名：{columnName} </span>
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
  ]
  // 自动定性且录黑
  const columnsAutoMatic = [
    {
      title: '服务名称',
      dataIndex: 'judgeType',
      ellipsis: true,
    },
    {
      title: '列数据(必填项)',
      dataIndex: 'columns',
      ellipsis: true,
      render(_, { columns }) {
        const enumData = state?.blackTypeList
        const enumObject = enumData.reduce((result, item) => {
          result[item.key] = item.label
          return result
        }, {})
        return columns
          .filter((item) => !item.columnName.includes('blackListData'))
          ?.map(({ columnName, columnValue }) => {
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
      dataIndex: 'columns',
      hideInTable: state.judgeType === '生成工单' ? true : false,
      ellipsis: true,
      // hideInTable: true,
      render(_, { columns }) {
        const blackColumns = columns?.filter((item) => item.columnName.includes('blackListData'))

        if (blackColumns && blackColumns.length > 0) {
          return blackColumns?.map(({ columnName, columnValue }) => {
            return (
              <>
                <Tag style={{ marginBottom: '5px' }}>
                  <span>
                    列名：
                    {columnName?.split('.')?.length > 1
                      ? columnName?.split('.')[1]
                      : columnName}{' '}
                  </span>
                  <span style={{ marginLeft: '10px' }}>值：{columnValue}</span>
                </Tag>
                <br />
              </>
            )
          })
        } else {
          return ''
        }
      },
    },
  ]
  // 基于群聊枚举将 receivers 拆分为个人账号与群聊
  const splitTpReceivers = (row) => {
    const groupIdSet = new Set((state.fsGroupOptions || []).map((o) => o.value))
    // 优先从 receivers 拆分，保持与编辑页一致；若无 receivers 再回退 personReceivers
    const raw = (row?.receivers || row?.personReceivers || '')
      .split(',')
      .map((s) => (s || '').trim())
      .filter((s) => !!s)
    const groupIds = raw.filter((t) => groupIdSet.has(t))
    const rest = raw.filter((t) => !groupIdSet.has(t))
    const isDigits = (s) => /^\d+$/.test(s)
    const tpIds = rest.filter((t) => isDigits(t))
    const personals = rest.filter((t) => !isDigits(t))
    return { personals, groupIds, tpIds }
  }
  const columnsTP = [
    {
      title: '个人账号',
      dataIndex: 'receivers',
      // ellipsis: true,
      render: (_, record) => {
        const { personals } = splitTpReceivers(record)
        return personals.length ? personals.join(',') : '-'
      },
    },
    {
      title: '飞书群',
      dataIndex: 'chatGroups',
      // ellipsis: true,
      render: (_, record) => {
        const { groupIds } = splitTpReceivers(record)
        if (!groupIds.length) return '-'
        const map = new Map((state.fsGroupOptions || []).map((o) => [o.value, o.label]))
        return (
          <>
            {groupIds.map((id) => (
              <Tag key={id} style={{ marginBottom: '4px' }}>{map.get(id) || id}</Tag>
            ))}
          </>
        )
      },
    },
    {
      title: 'TP群',
      dataIndex: 'tpGroups',
      // ellipsis: true,
      render: (_, record) => {
        const { tpIds } = splitTpReceivers(record)
        return tpIds.length ? tpIds.join(',') : '-'
      },
    },
    {
      title: '通知内容',
      dataIndex: 'content',
      // ellipsis: true,
      valueType: 'textarea',
    },
  ]
  const columnsQmq = [
    {
      title: 'QMQ主题',
      dataIndex: 'topic',
      ellipsis: true,
    },
    {
      title: '消息内容',
      dataIndex: 'body',
      ellipsis: true,
      valueType: 'textarea',
    },
    {
      title: 'payloadKey',
      dataIndex: 'payloadKey',
      ellipsis: true,
      valueType: 'textarea',
    },
  ]

  const columnsTip = [
    {
      title: '字段类型',
      dataIndex: 'fieldType',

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

      ellipsis: true,
      valueType: 'textarea',
    },
  ]
  const columnsEmail = [
    {
      title: '收件人',
      dataIndex: 'receivers',
      ellipsis: true,
    },
    {
      title: '邮件主题',
      dataIndex: 'subject',
      ellipsis: true,
    },
    {
      title: '邮件内容',
      dataIndex: 'content',
      ellipsis: true,
      valueType: 'textarea',
    },
  ]
  const columnsCounter = [
    {
      title: '数据更新方式',
      dataIndex: 'isDelete',
      width: 150,
      render: (_, record) => (
        console.log('record回显', record),
        <Tag>{record?.isDelete === 'isDelete' ? '删除' : '新增'}</Tag>
      )

    },
    {
      title: '名单库编号',
      dataIndex: 'listNo',
      width: 120,
      ellipsis: true,
    },
    {
      title: '维度',
      dataIndex: 'dataMap',
      ellipsis: true,
      render(_, { dataMap }) {
        console.log('record', dataMap)
        return dataMap.map(({ key, value, splitKey }) => {
          return (
            <>
              <Tag>
                {key.replace('dataMap.', '')} : {value.replace('$', '')}

                <Checkbox
                  checked={splitKey}
                  style={{ marginLeft: '5px', marginRight: '5px' }}
                />
                <span>拆</span>

              </Tag>
              <br />
            </>
          )
        })
      },
    },
    {
      title: '有效期',
      dataIndex: 'ttl',
      ellipsis: true,
      width: 100,
      render(_, { ttl, isDelete }) {
        const unitMap = {
          mi: '分',
          hh: '时',
          d: '天',
          m: '月',
          y: '年',
        }
        const list = ['MI', 'mi', 'HH', 'hh']
        let unit = '',
          realVal = ''
        if (ttl && list.some((item) => ttl?.includes(item))) {
          unit = ttl?.slice(-2)
          realVal = ttl?.slice(0, -2) || ''
        } else {
          unit = ttl?.slice(-1) || 'd'
          realVal = ttl?.slice(0, -1) || ''
        }
        if (isDelete === 'isDelete') {
          return ''
        }
        if (ttl == '-1d') {
          return '永久'
        } else {
          return realVal + unitMap[unit]
        }
      },
    },
    {
      title: '描述',
      width: 120,
      dataIndex: 'listHitDetail',
      render(_, { listHitDetail, isDelete }) {
        return isDelete === 'isDelete' ? ('') : (
          <>
            {listHitDetail}
          </>
        )
      }
    },
    {
      title: '关联名单id',
      width: 120,
      dataIndex: 'relationId',
      render(_, { relationId, isDelete }) {
        return isDelete === 'isDelete' ? ('') : (
          <>
            {relationId}
          </>
        )
      }

    },
    // 详情展示扩展维度
    {
      title: '扩展维度',
      dataIndex: 'extDataMap',
      ellipsis: true,
      render(_, { extDataMap, isDelete }) {
        const enumData = state.dimensionList
        const enumObject = enumData.reduce((result, item) => {
          result[item.key] = item.label
          return result
        }, {})
        return isDelete === 'isDelete' ? ('') : (extDataMap?.map(({ key, value }) => {
          const enumLabel = enumObject[key?.replace('extDataMap.', '')]
          if (enumLabel) {
            return (
              <>
                <Tag>
                  {enumLabel} : {typeof value === 'string' ? value?.replace('$', '') : ''}{' '}
                </Tag>{' '}
                <br />
              </>
            )
          }
        }))
      },
    },
  ]
  // 推送标签平台名单库
  const ttlUnitTextMap = { mi: '分', hh: '时', d: '天', m: '月', y: '年' }
  const columnsRiskLabelBwList = [
    {
      title: '数据更新方式',
      dataIndex: 'operation',
      width: 120,
      render: (_, { operation }) => <Tag>{operation === 'delete' ? '删除' : '新增'}</Tag>,
    },
    {
      title: '名单库编号',
      dataIndex: 'listNo',
      width: 120,
      ellipsis: true,
    },
    {
      title: '维度',
      dataIndex: 'dimensions',
      render: (_, { dimensions = [] }) =>
        dimensions.map(({ key, value, split }, index) => (
          <div key={index}>
            <Tag>
              {key} : {value}
              <Checkbox checked={split} style={{ marginLeft: '5px', marginRight: '5px' }} />
              <span>拆</span>
            </Tag>
          </div>
        )),
    },
    {
      title: '有效期',
      dataIndex: 'ttl',
      width: 100,
      render: (_, { ttl, operation }) => {
        if (operation === 'delete') {
          return ''
        }
        if (!ttl || ttl === '-1d') {
          return '永久'
        }
        const match = /^(\d+)(mi|hh|d|m|y)$/i.exec(ttl)
        return match ? match[1] + ttlUnitTextMap[match[2].toLowerCase()] : ttl
      },
    },
    {
      title: '描述',
      width: 120,
      dataIndex: 'listHitDetail',
      render: (_, { listHitDetail, operation }) => (operation === 'delete' ? '' : listHitDetail),
    },
    {
      title: '关联名单id',
      width: 120,
      dataIndex: 'relationId',
      render: (_, { relationId, operation }) => (operation === 'delete' ? '' : relationId),
    },
    {
      title: '扩展维度',
      dataIndex: 'extData',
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
  ]
  // IVR外呼
  const columnsIvr = [
    {
      title: '基本信息',
      dataIndex: 'skillGroup',
      width: 350,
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
      title: '自定义外呼话术',
      dataIndex: 'tts1',
      width: 220,
      render: (_, record) => (
        <Input.TextArea value={record.tts1} disabled autoSize={{ minRows: 3, maxRows: 6 }} />
      ),
    },
    {
      title: '扩展字段',
      dataIndex: 'uui',
      width: 560,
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
  ]
  // 风险核身决策
  const columnsIdentityVerification = [
    {
      title: '核身基本信息',
      dataIndex: 'uid',
      width: 340,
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
      render: (_, record) => (
        <IdentityVerificationItems
          recordKey=""
          attrFeature={state.attrFeature}
          disabled={true}
          value={record}
        />
      ),
    },
  ]
  // 鲸盾封禁解封
  const WHALE_GUARD_DIMENSION_MAP = { IP: 'IP', UID: 'UID', CID: 'CID', VID: 'VID' }
  const WHALE_GUARD_ACTION_MAP = { BLOCK: '拦截', CAPTCHA: '验证码' }
  const columnsWhaleGuard = [
    {
      title: '更新方式',
      dataIndex: 'operation',
      width: 120,
      render: (_, record) => (
        <Tag>{record?.operation === 'unblock' ? '解封' : '封禁'}</Tag>
      ),
    },
    {
      title: '封锁名单信息',
      dataIndex: 'listId',
      ellipsis: true,
    },
    {
      title: '处置信息',
      dataIndex: 'disposalInfo',
      render: (_, record) => {
        const valuesText = Array.isArray(record?.values)
          ? record.values.map((v) => v?.columnValue ?? v).filter(Boolean).join(', ')
          : record?.values || '-'
        if ((record?.operation ?? 'block') !== 'block') {
          return (
            <div>
              <div>处置维度：{WHALE_GUARD_DIMENSION_MAP[record?.dimension] || '-'}</div>
              <div>处置名单：{valuesText}</div>
            </div>
          )
        }
        return (
          <div>
            <div>处置维度：{WHALE_GUARD_DIMENSION_MAP[record?.dimension] || '-'}</div>
            <div>处置动作：{WHALE_GUARD_ACTION_MAP[record?.action] || '-'}</div>
            <div>处置时长：{record?.durationSecond ?? '-'}秒</div>
            <div>处置名单：{valuesText}</div>
            <div>安全间隔期：{record?.safeIntervalSeconds ?? '-'}秒</div>
          </div>
        )
      },
    },
  ]
  // Trip账号处置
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
      render: () => <Tag>冻结</Tag>,
    },
    {
      title: '处置账号信息',
      dataIndex: 'uid',
      width: 380,
      render: (_, record) => {
        const uidText = Array.isArray(record?.uid)
          ? record.uid.map((v) => v?.columnValue ?? v).filter(Boolean)
          : []
        return (
          <Select
            mode="multiple"
            value={uidText}
            disabled
            placeholder="请选择"
            style={{ width: '100%' }}
          />
        )
      },
    },
    {
      title: '处置详情',
      dataIndex: 'disposalDetail',
      width: 340,
      render: (_, record) => {
        const contextText = Array.isArray(record?.context)
          ? record.context.map((v) => v?.columnValue ?? v).filter(Boolean)
          : []
        return (
          <div style={{ padding: '8px 0' }}>
            <div style={{ marginBottom: 8 }}>
              <span style={{ display: 'inline-block', width: 80, textAlign: 'right', marginRight: 8, color: 'rgba(0,0,0,0.65)' }}>处置原因：</span>
              <Select
                value={record?.reason}
                disabled
                placeholder="请选择"
                options={TRIP_ACCOUNT_REASON_OPTIONS}
                style={{ width: 'calc(100% - 96px)' }}
              />
            </div>
            <div style={{ marginBottom: 8 }}>
              <span style={{ display: 'inline-block', width: 80, textAlign: 'right', marginRight: 8, color: 'rgba(0,0,0,0.65)' }}>冻结有效期：</span>
              <InputNumber
                value={record?.freezeDays}
                disabled
                placeholder="请输入"
                addonAfter="天"
                style={{ width: 'calc(100% - 96px)' }}
              />
            </div>
            <div style={{ marginBottom: 8 }}>
              <span style={{ display: 'inline-block', width: 80, textAlign: 'right', marginRight: 8, color: 'rgba(0,0,0,0.65)' }}>扩展信息：</span>
              <Select
                mode="multiple"
                value={contextText}
                disabled
                placeholder="请选择"
                style={{ width: 'calc(100% - 96px)' }}
              />
            </div>
            <div>
              <span style={{ display: 'inline-block', width: 80, textAlign: 'right', marginRight: 8, color: 'rgba(0,0,0,0.65)' }}>冻结描述：</span>
              <Input
                value={record?.remark}
                disabled
                placeholder="请输入冻结描述"
                style={{ width: 'calc(100% - 96px)' }}
              />
            </div>
          </div>
        )
      },
    },
  ]
  return (
    <div className="action-table mt-10px">
      {dataSource?.dataSourceTP?.length > 0 && (
        <ProTable
          rowKey="id"
          columns={columnsTP}
          headerTitle="发送飞书或TP消息"
          dataSource={dataSource?.dataSourceTP}
          search={false}
          options={false}
          pagination={false}
          bordered
        />
      )}
      {dataSource?.dataSourceQmq?.length > 0 && (
        <ProTable
          rowKey="id"
          columns={columnsQmq}
          headerTitle="发送QMQ消息"
          dataSource={dataSource?.dataSourceQmq}
          search={false}
          options={false}
          pagination={false}
          bordered
        />
      )}

      {dataSource?.dataSourceHandlerTip?.length > 0 && (
        <ProTable
          rowKey="id"
          columns={columnsTip}
          headerTitle="处理提示"
          dataSource={dataSource?.dataSourceHandlerTip}
          search={false}
          options={false}
          pagination={false}
          bordered
        />
      )}
      {dataSource?.dataSourceEmail?.length > 0 && (
        <ProTable
          rowKey="id"
          columns={columnsEmail}
          dataSource={dataSource?.dataSourceEmail}
          headerTitle="发送邮件"
          search={false}
          options={false}
          pagination={false}
          bordered
        />
      )}
      {dataSource?.dataSourceEngine?.length > 0 && (
        <ProTable
          rowKey="id"
          dataSource={dataSource?.dataSourceEngine || []}
          columns={columnsCounter}
          headerTitle="推送引擎名单库"
          search={false}
          options={false}
          pagination={false}
          bordered
        />
      )}
      {dataSource?.dataSourceWIDETABLE?.length > 0 && (
        <ProTable
          rowKey="id"
          columns={columnsWidetable}
          headerTitle="推送实时宽表"
          dataSource={dataSource?.dataSourceWIDETABLE}
          search={false}
          options={false}
          pagination={false}
          bordered
        />
      )}
      {dataSource?.dataSourceRiskLabelWideTable?.length > 0 && (
        <ProTable
          rowKey="id"
          columns={columnsWidetable}
          headerTitle="推送标签平台实时宽表"
          dataSource={dataSource?.dataSourceRiskLabelWideTable}
          search={false}
          options={false}
          pagination={false}
          bordered
        />
      )}
      {dataSource?.dataSourceRiskLabelBwList?.length > 0 && (
        <ProTable
          rowKey="id"
          columns={columnsRiskLabelBwList}
          headerTitle="推送标签平台名单库"
          dataSource={dataSource?.dataSourceRiskLabelBwList}
          search={false}
          options={false}
          pagination={false}
          bordered
        />
      )}
      {dataSource?.dataSourceGraphConfig?.length > 0 && (
        <ProTable
          rowKey="id"
          columns={columnsGraphConfig}
          headerTitle="推送图配置服务"
          dataSource={dataSource?.dataSourceGraphConfig}
          search={false}
          options={false}
          pagination={false}
          bordered
        />
      )}
      {dataSource?.dataSourceVARIABLE?.length > 0 && (
        <ProTable
          rowKey="id"
          columns={columnsVariable}
          headerTitle="推送实时变量"
          dataSource={dataSource?.dataSourceVARIABLE}
          search={false}
          options={false}
          pagination={false}
          bordered
        />
      )}
      {state?.dataSourceAutoMatic?.length > 0 && (
        <ProTable
          rowKey="id"
          columns={columnsAutoMatic}
          headerTitle="自动定性且录黑服务"
          dataSource={state?.dataSourceAutoMatic}
          search={false}
          options={false}
          pagination={false}
          bordered
        />
      )}
      {dataSource?.dataSourceMerchant?.length > 0 && (
        <ProTable
          rowKey="id"
          columns={columnsMerchant}
          headerTitle="商户综合处置服务"
          dataSource={dataSource?.dataSourceMerchant}
          search={false}
          options={false}
          pagination={false}
          bordered
        />
      )}
      {dataSource?.dataSourceWorkOrder?.length > 0 && (
        <ProTable
          rowKey="id"
          columns={columnsWorkOrder}
          headerTitle="创建工单"
          dataSource={dataSource?.dataSourceWorkOrder}
          search={false}
          options={false}
          pagination={false}
          bordered
        />
      )}
      {dataSource?.dataSourceIvr?.length > 0 && (
        <ProTable
          rowKey="id"
          columns={columnsIvr}
          headerTitle="IVR外呼"
          dataSource={dataSource?.dataSourceIvr}
          search={false}
          options={false}
          pagination={false}
          bordered
        />
      )}
      {dataSource?.dataSourceIdentityVerification?.length > 0 && (
        <ProTable
          rowKey="id"
          columns={columnsIdentityVerification}
          headerTitle="风险核身决策"
          dataSource={dataSource?.dataSourceIdentityVerification}
          search={false}
          options={false}
          pagination={false}
          bordered
        />
      )}
      {dataSource?.dataSourceWhaleGuard?.length > 0 && (
        <ProTable
          rowKey="id"
          columns={columnsWhaleGuard}
          headerTitle="鲸盾封禁解封"
          dataSource={dataSource?.dataSourceWhaleGuard}
          search={false}
          options={false}
          pagination={false}
          bordered
        />
      )}
      {dataSource?.dataSourceTripAccount?.length > 0 && (
        <ProTable
          rowKey="id"
          columns={columnsTripAccount}
          headerTitle="Trip账号处置"
          dataSource={dataSource?.dataSourceTripAccount}
          search={false}
          options={false}
          pagination={false}
          bordered
        />
      )}
    </div>
  )
}
export default Index
