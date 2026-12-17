/*
 * 限额限次配置与管理：卡片列表 + 弹窗编辑，支持 Dry-run／正式执行、启停、手动解除。
 * 字段与 GET/POST /billing/limits 对齐。
 */
import { ExclamationCircleOutlined } from '@ant-design/icons'
import {
  ModalForm,
  ProFormDependency,
  ProFormDigit,
  ProFormRadio,
  ProFormSelect,
  ProFormSwitch,
} from '@ant-design/pro-form'
import {
  Alert,
  Button,
  Card,
  Col,
  Divider,
  Empty,
  Form,
  Input,
  message,
  Modal,
  Row,
  Space,
  Tag,
  Typography,
} from 'antd'
import { forwardRef, useCallback, useEffect, useImperativeHandle, useState } from 'react'

import {
  deleteBillingLimitConfig,
  enableBillingLimitConfig,
  getBillingLimitConfigs,
  releaseBillingLimitConfig,
  saveBillingLimitConfig,
} from '@/services/dataproxy'
import { getMonitorEnum } from '@/services/fact-monitor/dashboard'
import { queryFeiShuGroupList } from '@/services/fact-monitor/definition'

import { isValidAmount } from '@/pages/dataproxy/billing-query/config/check'
import {
  ALERT_LEVEL_OPTIONS,
  ALL_STATISTICS_LABEL,
  ALL_STATISTICS_VALUE,
  DEFAULT_LIMIT_LEVEL,
  canRelease,
  formatLimitValue,
  getRemaining,
  LIMIT_MODE_DRY_RUN,
  LIMIT_MODE_HELP,
  LIMIT_MODE_OPTIONS,
  LIMIT_PERIOD_OPTIONS,
  LIMIT_RUN_STATUS_INTERCEPTED,
  LIMIT_RUN_STATUS_META,
  LIMIT_TYPE_AMOUNT,
  LIMIT_TYPE_CALL,
  LIMIT_TYPE_OPTIONS,
} from './constants'

const periodLabel = (value) =>
  LIMIT_PERIOD_OPTIONS.find((item) => item.value === value)?.label || value || '-'

const limitTypeLabel = (value) =>
  LIMIT_TYPE_OPTIONS.find((item) => item.value === value)?.label || value || '-'

const modeLabel = (value) =>
  LIMIT_MODE_OPTIONS.find((item) => item.value === value)?.label || value || '-'

/** 「全部」统计项：接口不传表示全部，返回的 ID 形如 1001_item_ALL */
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

const LimitConfig = forwardRef(function LimitConfig(
  { baseParams, statisticsOptions, amountConfigured, currency },
  ref
) {
  const { serviceId } = baseParams || {}

  const [configs, setConfigs] = useState([])
  const [allUser, setAllUser] = useState([])
  const [fsGroupOptions, setFsGroupOptions] = useState([])
  const [editing, setEditing] = useState(null)
  const [modalOpen, setModalOpen] = useState(false)

  const fetchConfigs = useCallback(async () => {
    if (!serviceId) return
    try {
      const { body } = await getBillingLimitConfigs({ serviceId })
      setConfigs(Array.isArray(body) ? body : [])
    } catch (error) {
      setConfigs([])
    }
  }, [serviceId])

  useEffect(() => {
    fetchConfigs()
  }, [fetchConfigs])

  useEffect(() => {
    const loadOptions = async () => {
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

  const handleToggleEnable = async (record) => {
    const nextEnabled = !record.enabled
    const res = await enableBillingLimitConfig({ limitId: record.limitId, enabled: nextEnabled })
    if (res?.code === '0') {
      message.success(nextEnabled ? '已启用' : '已停用')
      fetchConfigs()
    }
  }

  const handleDelete = (record) => {
    Modal.confirm({
      title: '删除限额限次配置',
      icon: <ExclamationCircleOutlined />,
      content: `确认删除「${periodLabel(record.periodType)}${limitTypeLabel(
        record.limitType
      )}」？删除后立即生效、不可恢复，本周期已有的达限和解除记录都会失效。`,
      okButtonProps: { danger: true },
      onOk: async () => {
        const res = await deleteBillingLimitConfig({ limitId: record.limitId })
        if (res?.code === '0') {
          message.success('删除成功')
          fetchConfigs()
        }
      },
    })
  }

  /** 手动解除：仅解除当前规则本周期剩余时间，已用量不清零，下一周期自动恢复 */
  const handleRelease = (record) => {
    let reason = ''
    Modal.confirm({
      title: '手动解除限制',
      icon: <ExclamationCircleOutlined />,
      content: (
        <div>
          <div>
            {`仅解除本规则在${
              record.periodType === 'MONTH' ? '本月' : '本日'
            }剩余时间的限制，已用量不清零，下一周期自动恢复。其他达限规则不受影响。`}
          </div>
          <Input.TextArea
            rows={2}
            maxLength={200}
            showCount
            style={{ marginTop: 12 }}
            placeholder="解除原因（选填），会记录在卡片上"
            onChange={(event) => {
              reason = event.target.value
            }}
          />
        </div>
      ),
      onOk: async () => {
        const res = await releaseBillingLimitConfig({
          limitId: record.limitId,
          reason: reason.trim() || undefined,
        })
        if (res?.code === '0') {
          message.success('已解除本周期限制')
          fetchConfigs()
        }
      },
    })
  }

  const handleSubmit = async (values) => {
    const payload = {
      limitId: editing?.limitId,
      serviceId,
      // 不传 billingItemId 表示「全部」
      billingItemId: isAllStatItem(values.billingItemId) ? undefined : values.billingItemId,
      limitType: values.limitType,
      periodType: values.periodType,
      threshold: Number(values.threshold),
      mode: values.mode,
      enabled: Boolean(values.enabled),
      level: Number(values.level ?? DEFAULT_LIMIT_LEVEL),
      accounts: values.accounts || [],
      chatGroups: values.chatGroups || [],
    }

    const res = await saveBillingLimitConfig(payload)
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
    // 状态一律以接口返回的 runStatus 为准，不按「已用 ≥ 上限」推算
    const { runStatus } = record
    const statusMeta = LIMIT_RUN_STATUS_META[runStatus] || {
      text: runStatus || '-',
      color: 'default',
    }
    const statLabel = isAllStatItem(record.billingItemId)
      ? ALL_STATISTICS_LABEL
      : statisticsOptions.find((item) => item.value === record.billingItemId)?.label ||
        record.billingItemId
    const isCount = record.limitType === LIMIT_TYPE_CALL
    const unit = isCount ? '笔' : record.currency || ''
    const remaining = getRemaining(record)
    const receivers = [
      ...(record.accounts || []).map(labelOfAccount),
      ...(record.chatGroups || []).map(labelOfGroup),
    ].join('、')

    return (
      <Col key={record.limitId} xs={24} xl={12}>
        <Card
          size="small"
          className={`billing-detail-card${
            runStatus === LIMIT_RUN_STATUS_INTERCEPTED ? ' billing-detail-card-limited' : ''
          }`}
          title={`${periodLabel(record.periodType)}${limitTypeLabel(record.limitType)}`}
          extra={<Tag color={statusMeta.color}>{statusMeta.text}</Tag>}>
          <div className="billing-detail-row">
            计费统计项：{statLabel} · {modeLabel(record.mode)}
          </div>

          <div className="billing-detail-box billing-detail-box-primary">
            上限 {formatLimitValue(record)}
          </div>

          <div className="billing-detail-row">
            本周期 {record.periodKey || '-'}：已用 {record.used ?? '-'} {unit} · 剩余{' '}
            {remaining ?? '-'} {unit}
          </div>
          <div className="billing-detail-row">
            告警级别：{record.level ? `P${record.level}` : '-'} · 接收人：{receivers || '创建人'}
          </div>
          {(record.evaluatedAt || record.notifiedAt) && (
            <div className="billing-detail-row">
              {record.evaluatedAt ? `最近判定：${record.evaluatedAt}` : ''}
              {record.evaluatedAt && record.notifiedAt ? ' · ' : ''}
              {record.notifiedAt ? `达限提醒：${record.notifiedAt}` : ''}
            </div>
          )}
          {record.releasedAt && (
            <div className="billing-detail-row">
              解除人：{record.releasedByName || '-'} · {record.releasedAt}
              {record.releaseReason ? ` · 原因：${record.releaseReason}` : ''}
            </div>
          )}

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
              <Button type="link" size="small" onClick={() => handleToggleEnable(record)}>
                {record.enabled ? '停用' : '启用'}
              </Button>
              {canRelease(record) && (
                <Button type="link" size="small" onClick={() => handleRelease(record)}>
                  手动解除
                </Button>
              )}
              <Button type="link" size="small" danger onClick={() => handleDelete(record)}>
                删除
              </Button>
            </Space>
          </div>
        </Card>
      </Col>
    )
  }

  const renderModal = () => (
    <ModalForm
      key={editing?.limitId || 'create'}
      title={editing ? '编辑限额限次配置' : '新增限额限次配置'}
      open={modalOpen}
      onOpenChange={setModalOpen}
      modalProps={{ destroyOnClose: true, maskClosable: false }}
      layout="horizontal"
      labelCol={{ span: 6 }}
      wrapperCol={{ span: 16 }}
      initialValues={
        editing
          ? {
              ...editing,
              billingItemId: isAllStatItem(editing.billingItemId)
                ? ALL_STATISTICS_VALUE
                : editing.billingItemId,
              level: String(editing.level ?? DEFAULT_LIMIT_LEVEL),
            }
          : {
              // 新增规则默认 Dry-run、未启用
              mode: LIMIT_MODE_DRY_RUN,
              limitType: LIMIT_TYPE_CALL,
              billingItemId: ALL_STATISTICS_VALUE,
              periodType: LIMIT_PERIOD_OPTIONS[0].value,
              level: DEFAULT_LIMIT_LEVEL,
              enabled: false,
            }
      }
      onFinish={handleSubmit}>
      <ProFormSelect
        name="billingItemId"
        label="计费统计项"
        options={statisticsOptions}
        rules={[{ required: true, message: '请选择计费统计项' }]}
        extra="独立选择，不继承看板筛选"
      />
      <ProFormRadio.Group
        name="limitType"
        label="限制类型"
        options={LIMIT_TYPE_OPTIONS.filter(
          (option) =>
            option.value !== LIMIT_TYPE_AMOUNT ||
            amountConfigured ||
            editing?.limitType === LIMIT_TYPE_AMOUNT
        )}
        rules={[{ required: true, message: '请选择限制类型' }]}
        extra={amountConfigured ? '' : '未配置单笔金额，仅支持限次'}
      />
      <ProFormRadio.Group
        name="periodType"
        label="周期维度"
        options={LIMIT_PERIOD_OPTIONS}
        rules={[{ required: true, message: '请选择周期维度' }]}
      />
      <ProFormDependency name={['limitType']}>
        {({ limitType }) =>
          limitType === LIMIT_TYPE_AMOUNT ? (
            <ProFormDigit
              name="threshold"
              label="上限"
              placeholder="金额上限，大于 0，最多两位小数"
              fieldProps={{ min: 0.01, precision: 2, addonAfter: currency || '' }}
              rules={[
                { required: true, message: '请输入金额上限' },
                {
                  validator: (_, value) =>
                    value == null || isValidAmount(value)
                      ? Promise.resolve()
                      : Promise.reject(new Error('金额上限须大于 0，最多两位小数')),
                },
              ]}
              extra="本周期总费用达到此上限即命中"
            />
          ) : (
            <ProFormDigit
              name="threshold"
              label="上限"
              placeholder="次数上限，正整数"
              fieldProps={{ min: 1, precision: 0, addonAfter: '笔' }}
              rules={[{ required: true, message: '请输入次数上限' }]}
              extra="本周期计费量达到此上限即命中"
            />
          )
        }
      </ProFormDependency>
      <ProFormRadio.Group
        name="mode"
        label="执行方式"
        options={LIMIT_MODE_OPTIONS}
        rules={[{ required: true, message: '请选择执行方式' }]}
      />
      <ProFormDependency name={['mode']}>
        {({ mode }) => (
          <Form.Item label=" " colon={false} style={{ marginTop: -16 }}>
            <Typography.Text type="secondary">{LIMIT_MODE_HELP[mode]}</Typography.Text>
          </Form.Item>
        )}
      </ProFormDependency>
      <ProFormSelect
        name="level"
        label="告警级别"
        options={ALERT_LEVEL_OPTIONS}
        rules={[{ required: true, message: '请选择告警级别' }]}
      />
      <ProFormSelect
        name="accounts"
        label="接收人"
        mode="multiple"
        options={allUser}
        placeholder="默认创建人"
        fieldProps={{ showSearch: true, filterOption: filterByLabel }}
        extra="飞书提醒默认开启；创建人会自动收到提醒，不用再填"
      />
      <ProFormSelect
        name="chatGroups"
        label="飞书群"
        mode="multiple"
        options={fsGroupOptions}
        placeholder="请选择飞书群（选填）"
        fieldProps={{ showSearch: true, filterOption: filterByLabel }}
      />
      <ProFormSwitch name="enabled" label="启用规则" extra="启用此规则" />
    </ModalForm>
  )

  /** 存在正式执行且已达限的规则时顶部给红色警示 */
  const hasCapped = configs.some((item) => item.runStatus === LIMIT_RUN_STATUS_INTERCEPTED)

  return (
    <div>
      <Alert
        type="info"
        style={{ marginBottom: 16 }}
        message="Dry-run：达限只提醒、不限制调用；正式执行：达限提醒并限制后续调用。多条规则独立生效，任一启用的正式规则达限即限制调用。"
      />
      {hasCapped && (
        <Alert
          type="error"
          style={{ marginBottom: 16 }}
          message="存在正式执行且已达上限的规则，相关调用已被限制；Dry-run 命中不会拦截调用"
        />
      )}

      <div className="billing-detail-section-head">
        <Space align="baseline">
          <Typography.Text strong>已保存的限额限次配置</Typography.Text>
          <Typography.Text type="secondary">（{configs.length} 条）</Typography.Text>
        </Space>
        <Typography.Text type="secondary">
          已限制的正式规则可点击「手动解除」放行本周期，其他达限规则仍独立生效
        </Typography.Text>
      </div>

      {configs.length ? (
        <Row gutter={16}>{configs.map(renderCard)}</Row>
      ) : (
        <Empty description="暂无限额限次配置" image={Empty.PRESENTED_IMAGE_SIMPLE} />
      )}

      {renderModal()}
    </div>
  )
})

export default LimitConfig
