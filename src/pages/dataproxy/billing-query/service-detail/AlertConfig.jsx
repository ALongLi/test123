/*
 * 告警配置：一条不可删除的默认模型预警 + 多条自定义告警，卡片列表 + 弹窗编辑。
 * 字段与 GET/POST /billing/alerts 对齐；下拉选项来自 GET /billing/alerts/options。
 */
import { ExclamationCircleOutlined } from '@ant-design/icons'
import {
  ModalForm,
  ProFormDependency,
  ProFormDigit,
  ProFormList,
  ProFormSelect,
} from '@ant-design/pro-form'
import { Button, Card, Col, Divider, Empty, message, Modal, Row, Space, Tag, Typography } from 'antd'
import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react'

import {
  deleteBillingAlertConfig,
  getBillingAlertConfigs,
  getBillingAlertOptions,
  saveBillingAlertConfig,
} from '@/services/dataproxy'
import { getMonitorEnum } from '@/services/fact-monitor/dashboard'
import { queryFeiShuGroupList } from '@/services/fact-monitor/definition'

import {
  ALERT_CONDITION_TYPE_OPTIONS,
  ALERT_FREQUENCY_OPTIONS,
  ALERT_LEVEL_OPTIONS,
  ALERT_METRIC_BILLABLE,
  ALERT_METRIC_CALLS,
  ALERT_METRIC_OPTIONS,
  ALERT_TIME_RANGE_OPTIONS,
  ALL_STATISTICS_LABEL,
  ALL_STATISTICS_VALUE,
  DEFAULT_ALERT_FREQUENCY,
  DEFAULT_ALERT_NAME,
  DEFAULT_ALERT_TYPE,
  FIXED_VALUE_TYPES,
  TOTAL_RATIO_TYPES,
  WINDOW_MINUTES_MAX,
  WINDOW_MINUTES_MIN,
} from './constants'

/** 默认模型预警不可删除，且只能改通知相关字段 */
const isDefaultAlert = (record) => record?.alertType === DEFAULT_ALERT_TYPE

const labelOf = (options, value, fallback = '-') =>
  options.find((item) => item.value === value)?.label || value || fallback

const isAllStatItem = (value) =>
  !value || value === ALL_STATISTICS_VALUE || String(value).endsWith('_ALL')

const filterByLabel = (input, option) => {
  const keyword = input?.toLowerCase() || ''
  return (
    option?.label?.toLowerCase?.()?.includes?.(keyword) ||
    String(option?.value ?? '')
      .toLowerCase()
      .includes(keyword)
  )
}

/** 卡片上的条件文案：把 N、X 填进选项 label，如「10分钟次数≥十日平均值1.5倍」 */
const describeCondition = (condition, typeOptions) =>
  labelOf(typeOptions, condition?.type)
    .replace(/^N/, condition?.windowMinutes ?? 'N')
    .replace(/X/g, condition?.threshold ?? 'X')

const AlertConfig = forwardRef(function AlertConfig({ baseParams, statisticsOptions }, ref) {
  const { serviceId } = baseParams || {}

  const [configs, setConfigs] = useState([])
  const [allUser, setAllUser] = useState([])
  const [fsGroupOptions, setFsGroupOptions] = useState([])
  const [options, setOptions] = useState({
    metrics: ALERT_METRIC_OPTIONS,
    conditionTypes: ALERT_CONDITION_TYPE_OPTIONS,
    levels: ALERT_LEVEL_OPTIONS,
    frequencies: ALERT_FREQUENCY_OPTIONS,
    timeRanges: ALERT_TIME_RANGE_OPTIONS,
  })
  const [editing, setEditing] = useState(null)
  const [modalOpen, setModalOpen] = useState(false)
  const formRef = useRef()

  const fetchConfigs = useCallback(async () => {
    if (!serviceId) return
    try {
      const { body } = await getBillingAlertConfigs({ serviceId })
      setConfigs(Array.isArray(body) ? body : [])
    } catch (error) {
      setConfigs([])
    }
  }, [serviceId])

  useEffect(() => {
    fetchConfigs()
  }, [fetchConfigs])

  /** 下拉选项由后端枚举生成，取不到时保留兜底 */
  useEffect(() => {
    const loadOptions = async () => {
      try {
        const { body } = await getBillingAlertOptions()
        if (body) {
          setOptions((prev) => ({
            metrics: body.metrics?.length ? body.metrics : prev.metrics,
            conditionTypes: body.conditionTypes?.length ? body.conditionTypes : prev.conditionTypes,
            levels: body.levels?.length ? body.levels : prev.levels,
            frequencies: body.frequencies?.length ? body.frequencies : prev.frequencies,
            timeRanges: body.timeRanges?.length ? body.timeRanges : prev.timeRanges,
          }))
        }
      } catch (error) {
        // 保留兜底选项
      }
      // 两个来源互不影响：任一失败时另一个仍要加载，否则卡片上只能显示域账号和群 ID
      const [monitorRes, fsRes] = await Promise.all([
        getMonitorEnum().catch((error) => {
          console.error('获取通知人列表失败', error)
          return null
        }),
        queryFeiShuGroupList().catch((error) => {
          console.error('获取飞书群列表失败', error)
          return null
        }),
      ])
      setAllUser(monitorRes?.body?.allUser || [])
      setFsGroupOptions(
        (fsRes?.body || []).map((group) => ({ value: group.groupId, label: group.groupName }))
      )
    }
    loadOptions()
  }, [])

  const openModal = (record) => {
    setEditing(record || null)
    setModalOpen(true)
  }

  /** 新增按钮在 tab 栏上，由 ConfigTabs 调用 */
  useImperativeHandle(ref, () => ({ openCreate: () => openModal(null) }))

  const handleDelete = (record) => {
    if (isDefaultAlert(record)) return
    Modal.confirm({
      title: '删除告警',
      icon: <ExclamationCircleOutlined />,
      content: '删除后立即生效，不可恢复。确认删除这条自定义告警？',
      okButtonProps: { danger: true },
      onOk: async () => {
        const res = await deleteBillingAlertConfig({ alertId: record.alertId })
        if (res?.code === '0') {
          message.success('删除成功')
          fetchConfigs()
        }
      },
    })
  }

  const handleSubmit = async (values) => {
    // 通知人与群通知不能都为空
    if (!values.accounts?.length && !values.chatGroups?.length) {
      message.error('通知人与群通知不能都为空')
      return false
    }

    const isDefault = isDefaultAlert(editing)
    const payload = {
      // 修改要提交完整内容，没传的字段会被清空
      alertId: editing?.alertId,
      serviceId,
      level: values.level,
      accounts: values.accounts || [],
      chatGroups: values.chatGroups || [],
      frequency: values.frequency || DEFAULT_ALERT_FREQUENCY,
      timeRange: values.timeRange || [],
    }

    // 默认模型预警的命中指标、统计项、触发条件后端会忽略，不提交
    if (!isDefault) {
      payload.metric = values.metric
      // 命中指标选「调用量」时统计项只能是「全部」；不传 billingItemId 即表示「全部」
      const statItemId =
        values.metric === ALERT_METRIC_CALLS ? ALL_STATISTICS_VALUE : values.billingItemId
      payload.billingItemId = isAllStatItem(statItemId) ? undefined : statItemId
      payload.conditions = (values.conditions || []).map((condition) => ({
        type: condition.type,
        windowMinutes: Number(condition.windowMinutes),
        threshold: Number(condition.threshold),
      }))
    }

    const res = await saveBillingAlertConfig(payload)
    if (res?.code !== '0') return false
    message.success('保存成功')
    setModalOpen(false)
    fetchConfigs()
    return true
  }

  const labelOfAccount = (account) =>
    allUser.find((item) => item.value === account)?.label || account

  const labelOfGroup = (groupId) =>
    fsGroupOptions.find((item) => item.value === groupId)?.label || groupId

  const renderCard = (record) => {
    const isDefault = isDefaultAlert(record)
    // billingItemId 为空或为总计费项都视作「全部」
    const statLabel = isAllStatItem(record.billingItemId)
      ? ALL_STATISTICS_LABEL
      : statisticsOptions.find((item) => item.value === record.billingItemId)?.label ||
        record.billingItemId
    // 群显示群名而不是 oc_ 开头的群 ID；取不到对应项时退回原值
    const receivers =
      [
        ...(record.accounts || []).map(labelOfAccount),
        ...(record.chatGroups || []).map(labelOfGroup),
      ].join('、') || '-'

    return (
      <Col key={record.alertId} xs={24} xl={12}>
        <Card
          size="small"
          className={`billing-detail-card${isDefault ? ' billing-detail-card-default' : ''}`}
          title={
            isDefault ? DEFAULT_ALERT_NAME : `${labelOf(options.metrics, record.metric)}告警`
          }
          extra={
            isDefault ? <Tag color="blue">模型预警 · 不可删除</Tag> : <Tag>自定义告警</Tag>
          }>
          <div className="billing-detail-row">
            监控指标：{labelOf(options.metrics, record.metric)} ·{' '}
            {/* 文档：触发条件全部满足才告警 */}
            {isDefault ? '模型判断' : '全部条件满足（AND）'}
          </div>

          <div className="billing-detail-box">计费统计项：{statLabel}</div>

          {isDefault ? (
            <div className="billing-detail-box billing-detail-box-primary">
              模型判断计费量突增或骤减，无需配置条件。
            </div>
          ) : (
            <ol className="billing-detail-conditions">
              {(record.conditions || []).map((condition, index) => (
                <li key={`${condition.type}_${index}`}>
                  {describeCondition(condition, options.conditionTypes)}
                </li>
              ))}
            </ol>
          )}

          <div className="billing-detail-row">
            告警等级：{labelOf(options.levels, String(record.level ?? ''))}
          </div>
          <div className="billing-detail-row">接收人：{receivers}</div>
          <div className="billing-detail-row">
            通知频率：{labelOf(options.frequencies, record.frequency)} · 通知时段：
            {record.timeRange?.length
              ? record.timeRange.map((item) => labelOf(options.timeRanges, item)).join('、')
              : '全天'}
          </div>

          <Divider style={{ margin: '12px 0' }} />
          <div className="billing-detail-foot">
            <Typography.Text type="secondary">
              {record.updateUserName ? `${record.updateUserName} · ` : ''}
              {record.updateAt || ''}
            </Typography.Text>
            <Space>
              <Button type="link" size="small" onClick={() => openModal(record)}>
                编辑
              </Button>
              {/* 默认模型预警不可删除 */}
              <Button
                type="link"
                size="small"
                danger={!isDefault}
                disabled={isDefault}
                onClick={() => handleDelete(record)}>
                删除
              </Button>
            </Space>
          </div>
        </Card>
      </Col>
    )
  }

  const renderModal = () => {
    const isDefault = isDefaultAlert(editing)
    return (
      <ModalForm
        key={editing?.alertId || 'create'}
        formRef={formRef}
        title={editing ? '编辑告警' : '新增告警'}
        open={modalOpen}
        onOpenChange={setModalOpen}
        modalProps={{ destroyOnClose: true, maskClosable: false }}
        layout="horizontal"
        labelCol={{ span: 6 }}
        wrapperCol={{ span: 16 }}
        onValuesChange={(changed) => {
          if (!('metric' in changed) && !('billingItemId' in changed)) return
          const form = formRef.current
          if (!form) return
          const values = form.getFieldsValue()
          const lockedToAll = values.metric === ALERT_METRIC_CALLS
          if (lockedToAll && values.billingItemId !== ALL_STATISTICS_VALUE) {
            form.setFieldsValue({ billingItemId: ALL_STATISTICS_VALUE })
          }
          if (!lockedToAll && !isAllStatItem(values.billingItemId)) return
          const conditions = values.conditions || []
          if (!conditions.some((item) => TOTAL_RATIO_TYPES.includes(item?.type))) return
          form.setFieldsValue({
            conditions: conditions.map((item) =>
              TOTAL_RATIO_TYPES.includes(item?.type) ? { ...item, type: undefined } : item
            ),
          })
        }}
        initialValues={
          editing
            ? {
                ...editing,
                level: String(editing.level ?? ''),
                billingItemId: isAllStatItem(editing.billingItemId)
                  ? ALL_STATISTICS_VALUE
                  : editing.billingItemId,
              }
            : {
                metric: ALERT_METRIC_BILLABLE,
                billingItemId: ALL_STATISTICS_VALUE,
                conditions: [{ windowMinutes: 10 }],
                frequency: DEFAULT_ALERT_FREQUENCY,
              }
        }
        onFinish={handleSubmit}>
        {isDefault && (
          <Typography.Paragraph type="secondary">
            默认模型预警由模型判断，只能修改告警等级、通知人、群通知、通知频率和通知时段。
          </Typography.Paragraph>
        )}

        {!isDefault && (
          <>
            <ProFormSelect
              name="metric"
              label="命中指标"
              options={options.metrics}
              rules={[{ required: true, message: '请选择命中指标' }]}
              extra="选「调用量」时计费统计项只能是「全部」"
            />
            {/* 命中指标选调用量时，统计项锁定为「全部」 */}
            <ProFormDependency name={['metric']}>
              {({ metric }) => (
                <ProFormSelect
                  name="billingItemId"
                  label="计费统计项"
                  options={
                    metric === ALERT_METRIC_CALLS
                      ? statisticsOptions.filter((item) => item.value === ALL_STATISTICS_VALUE)
                      : statisticsOptions
                  }
                  disabled={metric === ALERT_METRIC_CALLS}
                  rules={[{ required: true, message: '请选择计费统计项' }]}
                />
              )}
            </ProFormDependency>

            <ProFormDependency name={['billingItemId']}>
              {({ billingItemId }) => {
                // 选「全部」时没有总量可比，隐藏总量倍数两种类型
                const isAll = isAllStatItem(billingItemId)
                const typeOptions = isAll
                  ? options.conditionTypes.filter(
                      (item) => !TOTAL_RATIO_TYPES.includes(item.value)
                    )
                  : options.conditionTypes
                return (
                  <ProFormList
                    name="conditions"
                    label="触发条件"
                    min={1}
                    copyIconProps={false}
                    deleteIconProps={{ tooltipText: '删除条件' }}
                    creatorRecord={{ windowMinutes: 10 }}
                    creatorButtonProps={{
                      creatorButtonText: '新增条件',
                      type: 'dashed',
                      style: { width: 'unset' },
                    }}
                    rules={[
                      {
                        validator: async (_, value) =>
                          value?.length
                            ? Promise.resolve()
                            : Promise.reject(new Error('请至少配置一个触发条件')),
                      },
                    ]}>
                    <Space align="start" wrap>
                      <ProFormSelect
                        name="type"
                        placeholder="触发类型"
                        options={typeOptions}
                        width="sm"
                        rules={[{ required: true, message: '请选择触发类型' }]}
                      />
                      <ProFormDigit
                        name="windowMinutes"
                        placeholder="N"
                        // 前后两个 addon（N、分钟）约占 83px，xs 的 104px 会把输入区挤到无法点击
                        width={160}
                        fieldProps={{
                          addonBefore: 'N',
                          addonAfter: '分钟',
                          min: WINDOW_MINUTES_MIN,
                          max: WINDOW_MINUTES_MAX,
                          precision: 0,
                        }}
                        rules={[{ required: true, message: `请输入 N（${WINDOW_MINUTES_MIN}～${WINDOW_MINUTES_MAX}）` }]}
                      />
                      {/* 倍数类 X 须大于 0，固定值类可以为 0 */}
                      <ProFormDependency name={['type']}>
                        {({ type }) => (
                          <ProFormDigit
                            name="threshold"
                            placeholder="X"
                            width="xs"
                            fieldProps={{
                              addonBefore: 'X',
                              min: FIXED_VALUE_TYPES.includes(type) ? 0 : 0.01,
                            }}
                            rules={[{ required: true, message: '请输入 X' }]}
                          />
                        )}
                      </ProFormDependency>
                    </Space>
                  </ProFormList>
                )
              }}
            </ProFormDependency>
          </>
        )}

        <ProFormSelect
          name="level"
          label="告警等级"
          options={options.levels}
          rules={[{ required: true, message: '请选择告警等级' }]}
        />
        <ProFormSelect
          name="accounts"
          label="通知人"
          mode="multiple"
          options={allUser}
          placeholder="请选择通知人"
          fieldProps={{ showSearch: true, filterOption: filterByLabel }}
          extra="通知人与群通知不能都为空"
        />
        <ProFormSelect
          name="chatGroups"
          label="群通知"
          mode="multiple"
          options={fsGroupOptions}
          placeholder="请选择飞书群"
          fieldProps={{ showSearch: true, filterOption: filterByLabel }}
        />
        <ProFormSelect
          name="frequency"
          label="通知频率"
          options={options.frequencies}
          extra="距上次告警不足这个时间不会再次告警"
        />
        <ProFormSelect
          name="timeRange"
          label="通知时段"
          mode="multiple"
          options={options.timeRanges}
          placeholder="不选表示全天"
        />
      </ModalForm>
    )
  }

  return (
    <div>
      <div className="billing-detail-section-head">
        <Space align="baseline">
          <Typography.Text strong>已保存的告警配置</Typography.Text>
          <Typography.Text type="secondary">（{configs.length} 条）</Typography.Text>
        </Space>
        <Typography.Text type="secondary">
          默认「{DEFAULT_ALERT_NAME}」由模型判断，不可删除；自定义告警的多个条件需全部满足才触发
        </Typography.Text>
      </div>

      {configs.length ? (
        <Row gutter={16}>{configs.map(renderCard)}</Row>
      ) : (
        <Empty description="暂无告警配置" image={Empty.PRESENTED_IMAGE_SIMPLE} />
      )}

      {renderModal()}
    </div>
  )
})

export default AlertConfig
