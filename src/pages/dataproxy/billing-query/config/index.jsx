/*
 * 计费服务配置：服务级计费条件 + 多条计费规则 + 计费统计项。
 * 入口在计费查询列表页的「计费配置」操作按钮。
 */
import { Alert, Button, Card, Col, Form, message, Row, Select, Space } from 'antd'
import dayjs from 'dayjs'
import { useCallback, useEffect, useState } from 'react'

import ProForm, {
  ProFormDatePicker,
  ProFormDependency,
  ProFormDigit,
  ProFormList,
  ProFormRadio,
  ProFormSelect,
  ProFormText,
  ProFormTextArea,
} from '@ant-design/pro-form'
import ProDescriptions from '@ant-design/pro-descriptions'

import { withNavigation } from '@/components/BasePage'
import DataProxyExpr from '@/components/DataProxyExpr'
import {
  getBillingConfig,
  getBillingConfigVersions,
  getBillingLimitConfigs,
  saveBillingConfig,
  testBillingCondition,
} from '@/services/dataproxy'
import { LIMIT_TYPE_AMOUNT } from '@/pages/dataproxy/billing-query/service-detail/constants'

import VersionInfo from './VersionInfo'
import { fromBillingConfigBody, toBillingConfigPayload, toConditionJson } from './utils'

import './index.scss'

import {
  checkPricingRules,
  checkStatisticsItems,
  COUNT_PERIOD_OPTIONS,
  CURRENCY_OPTIONS,
  isValidUnitPrice,
  MAX_UNIT_PRICE_DECIMALS,
  MAX_PRICING_RULES,
  MAX_STATISTICS_ITEMS,
  MAX_STATISTICS_NAME_LENGTH,
  MAX_TIERS,
  PRICING_FIXED,
  PRICING_NONE,
  PRICING_OPTIONS,
  PRICING_TIERED,
  RESERVED_STATISTICS_NAME,
} from './check'

const layout = {
  labelCol: { span: 3 },
  wrapperCol: { span: 12 },
}

const exprLayout = {
  labelCol: { span: 2 },
  wrapperCol: { span: 22 },
}

/** 计费配置 Card 内三块内容的 label 行：label 居左，内容区占满剩余宽度 */
const sectionLayout = {
  labelCol: { span: 3 },
  wrapperCol: { span: 21 },
}

/** 新增计费规则时的默认值：固定单笔金额、服务累计周期；币种在服务级，不在规则里 */
const defaultRule = () => ({
  pricing: PRICING_FIXED,
  countPeriod: COUNT_PERIOD_OPTIONS[0].value,
  tiers: [{ start: '0', end: '', price: '' }],
})

const defaultStatisticsItem = () => ({
  name: '',
  scope: { expr: '', conditions: [] },
})

/** 计费条件/统计项条件的测试走计费服务的专用接口，条件结构也按该接口的格式提交 */
const testBillingScope = async (scope, data) => {
  const expr = toConditionJson(scope)
  if (!expr) {
    message.warning('请先配置条件')
    return null
  }
  const res = await testBillingCondition({ expr, data })
  if (res?.code !== '0') {
    message.error(res?.message || '条件测试失败')
    return null
  }
  return res.body
}

export function BillingConfig({ goto, query, readOnly = false }) {
  const {
    ruleNo = '',
    serviceId = '',
    thirdPartyProductName = '',
    versionNo: versionNoParam = '',
  } = query || {}
  const [form] = Form.useForm()
  // 规则卡片里的币种只读展示用，跟着服务级那个选择器变
  const serviceCurrency = Form.useWatch('currency', form)
  const [loading, setLoading] = useState(false)
  // 查询已有配置期间禁用保存，避免空表单整体覆盖线上配置
  const [pageLoading, setPageLoading] = useState(Boolean(serviceId))
  const [versions, setVersions] = useState([])
  const [versionsLoading, setVersionsLoading] = useState(Boolean(serviceId))
  const [editingVersion, setEditingVersion] = useState(null)
  const [activeAmountLimits, setActiveAmountLimits] = useState([])
  const hasActiveAmountLimit = activeAmountLimits.length > 0

  const applyConfigBody = useCallback(
    (body) => {
      const values = fromBillingConfigBody(body)
      const rules = values.pricingRules.length ? values.pricingRules : [defaultRule()]
      form.setFieldsValue({
        currency: values.currency,
        billingScope: values.billingScope,
        // 日期选择器要 dayjs 对象，接口返回的是 yyyy-MM-dd 字符串
        pricingRules: rules.map((rule) => ({
          ...rule,
          effectiveStart: rule.effectiveStart ? dayjs(rule.effectiveStart) : undefined,
          effectiveEnd: rule.effectiveEnd ? dayjs(rule.effectiveEnd) : undefined,
        })),
        statisticsItems: values.statisticsItems,
      })
    },
    [form]
  )

  useEffect(() => {
    if (!serviceId) {
      setPageLoading(false)
      setVersionsLoading(false)
      return undefined
    }

    let active = true
    setPageLoading(true)
    const loadConfig = async () => {
      // 配置、版本列表、限额互不阻塞，任一失败都保留可用状态
      const [configRes, versionsRes, limitsRes] = await Promise.all([
        getBillingConfig({ serviceId }).catch(() => null),
        getBillingConfigVersions({ serviceId }).catch(() => null),
        getBillingLimitConfigs({ serviceId }).catch(() => null),
      ])
      if (!active) return

      setActiveAmountLimits(
        (Array.isArray(limitsRes?.body) ? limitsRes.body : []).filter(
          (item) => item?.enabled && item?.limitType === LIMIT_TYPE_AMOUNT
        )
      )

      const list = Array.isArray(versionsRes?.body) ? versionsRes.body : []
      let body = configRes?.code === '0' ? configRes.body : null
      let editing = null

      // 带 versionNo 进来表示基于该版本编辑；找不到则退回当前配置
      if (versionNoParam) {
        const target = list.find((item) => String(item.versionNo) === String(versionNoParam))
        if (target) {
          body = target
          // 编辑最新版本等同于普通编辑，不需要提示「基于历史版本」
          const latest = list.reduce(
            (max, item) => Math.max(max, Number(item.versionNo) || 0),
            0
          )
          editing = Number(target.versionNo) === latest ? null : target.versionNo
        } else {
          message.warning(`未找到版本 v${versionNoParam}，已加载当前配置`)
        }
      }

      if (body) applyConfigBody(body)
      setVersions(list)
      setEditingVersion(editing)
      setPageLoading(false)
      setVersionsLoading(false)
    }
    loadConfig()
    return () => {
      active = false
    }
  }, [serviceId, versionNoParam, applyConfigBody])

  /** 版本相关跳转参数 */
  const buildVersionQuery = (record) =>
    new URLSearchParams({
      ruleNo,
      serviceId,
      thirdPartyProductName,
      versionNo: record.versionNo,
    }).toString()

  /** 查看历史版本：跳到只读页 */
  const openVersionView = (record) => {
    goto(`/dataproxy/bill/config-view?${buildVersionQuery(record)}`)
  }

  /** 编辑历史版本：在当前编辑页回填该版本，保存后生成新版本，不做回滚 */
  const openVersionEdit = (record) => {
    goto(`/dataproxy/bill/config?${buildVersionQuery(record)}`)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  /** 放弃历史版本，重新载入当前配置 */
  const resetToCurrentConfig = () => {
    const params = new URLSearchParams({ ruleNo, serviceId, thirdPartyProductName })
    goto(`/dataproxy/bill/config?${params.toString()}`)
  }

  const baseParams = {
    thirdPartyDataSourceName: ruleNo,
    serviceId,
    thirdPartyProductName,
  }

  const submit = async (values) => {
    const pricingRules = values.pricingRules || []
    const statisticsItems = values.statisticsItems || []

    // 跨行校验（区间重叠、币种一致）单字段 rules 覆盖不到，提交前统一兜一次
    const ruleError = checkPricingRules(pricingRules, values.currency)
    if (ruleError) {
      message.error(ruleError)
      return
    }
    const statError = checkStatisticsItems(statisticsItems)
    if (statError) {
      message.error(statError)
      return
    }
    if (
      hasActiveAmountLimit &&
      pricingRules.every((rule) => rule?.pricing === PRICING_NONE)
    ) {
      message.error(
        '还有启用中的限额，规则至少要有一条配置单笔金额，或先停用相关限额'
      )
      return
    }
    if (!serviceId) {
      message.error('缺少服务 ID，无法保存')
      return
    }

    setLoading(true)
    try {
      const params = toBillingConfigPayload(values, serviceId)
      const res = await saveBillingConfig(params)
      if (res?.code === '0') {
        message.success('保存成功')
        goto(`/dataproxy/bill/query`)
      } else {
        message.error(res?.message || '保存失败')
      }
    } finally {
      setLoading(false)
    }
  }

  const renderPricingRules = () => (
    <ProForm.Item label="计费规则" {...sectionLayout}>
      <Alert
        type="info"
        style={{ marginBottom: 16 }}
        message={`至少 ${1} 条、最多 ${MAX_PRICING_RULES} 条规则；生效日期范围不得重叠（包含起止日）。币种为服务级设置，所有规则共用，在上方统一选择。规则间可有空档，空档不计费；规则不会自动修改已有日期。`}
      />
      {hasActiveAmountLimit && (
        <Alert
          type="warning"
          showIcon
          style={{ marginBottom: 16 }}
          message={`服务有 ${activeAmountLimits.length} 条启用中的「限额（限制费用）」，规则至少要有一条配置单笔金额，不能全部选「暂不配置金额」。如需全部改为不配置金额，请先到计费详情页的「限额限次」停用相关配置。`}
        />
      )}
      <ProFormList
        name="pricingRules"
        min={1}
        max={MAX_PRICING_RULES}
        copyIconProps={false}
        deleteIconProps={readOnly ? false : { tooltipText: '删除规则' }}
        creatorRecord={defaultRule}
        creatorButtonProps={
          readOnly
            ? false
            : {
                creatorButtonText: '新增计费规则',
                type: 'dashed',
                style: { width: 'unset', marginBottom: 16 },
              }
        }
        itemRender={({ listDom, action }, { index }) => (
          <Card
            size="small"
            title={`规则 ${index + 1}`}
            style={{ marginBottom: 16 }}
            extra={action}
            bordered>
            {listDom}
          </Card>
        )}>
        <Row gutter={16}>
          <Col span={24}>
            <ProFormRadio.Group
              name="pricing"
              label="金额配置"
              rules={[{ required: true, message: '请选择金额配置' }]}
              options={PRICING_OPTIONS}
            />
          </Col>
          <Col span={24}>
            <ProFormDependency name={['pricing']}>
              {({ pricing }) => {
                if (pricing === PRICING_NONE) return null
                return (
                  <ProForm.Item label="计费币种">
                    <Select
                      disabled
                      value={serviceCurrency || undefined}
                      options={CURRENCY_OPTIONS}
                      placeholder="请先在上方选择计费币种"
                    />
                  </ProForm.Item>
                )
              }}
            </ProFormDependency>
          </Col>
          <Col span={24}>
            <ProFormSelect
              name="countPeriod"
              label="计费周期"
              options={COUNT_PERIOD_OPTIONS}
              placeholder="请选择"
              rules={[{ required: true, message: '请选择计费周期' }]}
            />
          </Col>
          <Col span={24}>
            <ProFormDependency name={['pricing']}>
              {({ pricing }) => {
                if (pricing !== PRICING_FIXED) return null
                return (
                  <ProFormText
                    name="fixedPrice"
                    label="单笔金额"
                    placeholder={`必填，大于 0，最多 ${MAX_UNIT_PRICE_DECIMALS} 位小数`}
                    rules={[
                      { required: true, message: '请输入单笔金额' },
                      {
                        validator: (_, value) =>
                          value == null || String(value).trim() === '' || isValidUnitPrice(value)
                            ? Promise.resolve()
                            : Promise.reject(
                                new Error(`金额须大于 0，最多 ${MAX_UNIT_PRICE_DECIMALS} 位小数`)
                              ),
                      },
                    ]}
                  />
                )
              }}
            </ProFormDependency>
          </Col>
          <Col span={24}>
            <ProFormDependency name={['pricing']}>
              {({ pricing }) => {
                if (pricing !== PRICING_TIERED) return null
                return renderTiers()
              }}
            </ProFormDependency>
          </Col>
          <Col span={24}>
            <ProFormDependency name={['pricing']}>
              {({ pricing }) => {
                if (pricing !== PRICING_NONE) return null
                return (
                  <ProForm.Item label=" " colon={false}>
                    <span style={{ color: '#8c8c8c' }}>
                      不配置金额：本规则仍统计调用与计费量，不产生费用，不涉及币种。
                    </span>
                  </ProForm.Item>
                )
              }}
            </ProFormDependency>
          </Col>
          <Col span={24}>
            <ProForm.Item label="生效起止时间" required>
              <Space align="start">
                <ProFormDatePicker
                  name="effectiveStart"
                  noStyle
                  rules={[{ required: true, message: '请选择生效开始日期' }]}
                  fieldProps={{ style: { width: 180 } }}
                />
                <span style={{ lineHeight: '32px' }}>至</span>
                <ProFormDatePicker
                  name="effectiveEnd"
                  noStyle
                  rules={[
                    { required: true, message: '请选择生效结束日期' },
                    () => ({
                      validator: (rule, value) => {
                        // rule.field 形如 pricingRules.0.effectiveEnd，取同行的开始日期比较
                        const path = rule?.field?.split('.') || []
                        const startPath = [...path.slice(0, -1), 'effectiveStart']
                        const start = form.getFieldValue(startPath)
                        if (!value || !start) return Promise.resolve()
                        const startText = start?.format?.('YYYY-MM-DD') || String(start).slice(0, 10)
                        const endText = value?.format?.('YYYY-MM-DD') || String(value).slice(0, 10)
                        return startText <= endText
                          ? Promise.resolve()
                          : Promise.reject(new Error('结束日期不能早于开始日期'))
                      },
                    }),
                  ]}
                  fieldProps={{ style: { width: 180 } }}
                />
              </Space>
              <div style={{ color: '#8c8c8c', marginTop: 4 }}>
                必填年月日，允许过去日期；起日 00:00 至终日 23:59:59，包含端点。相邻日期合法，同日重叠不合法。
              </div>
            </ProForm.Item>
          </Col>
        </Row>
      </ProFormList>
      <div className="billing-config-help">
        每条规则生效时从 0 重新累计，按该规则的自然日／月／年周期重置；服务累计在该规则内不重置。阶梯计数基于规则生效区间内的全部调用，不随计费条件或统计项过滤；逐笔计价，不回溯重算。
      </div>
    </ProForm.Item>
  )

  const renderTiers = () => (
    <ProForm.Item label="阶梯金额" required>
      <ProFormList
        name="tiers"
        min={1}
        max={MAX_TIERS}
        copyIconProps={false}
        deleteIconProps={readOnly ? false : { tooltipText: '删除阶梯' }}
        creatorRecord={{ start: '', end: '', price: '' }}
        creatorButtonProps={
          readOnly
            ? false
            : {
                creatorButtonText: '新增阶梯',
                type: 'dashed',
                style: { width: 'unset' },
              }
        }
        itemContainerRender={(doms) => <ProForm.Group>{doms}</ProForm.Group>}
        alwaysShowItemLabel>
        <ProFormDigit
          name="start"
          label="起始次数"
          width="xs"
          fieldProps={{ min: 0, precision: 0 }}
          rules={[
            { required: true, message: '请输入起始次数' },
            {
              validator: (_, value) =>
                value == null ||
                value === '' ||
                (Number.isInteger(Number(value)) && Number(value) >= 0)
                  ? Promise.resolve()
                  : Promise.reject(new Error('起始次数须为非负整数')),
            },
          ]}
        />
        <ProFormDigit
          name="end"
          label="结束次数"
          width="xs"
          placeholder="留空为无上限"
          fieldProps={{ min: 0, precision: 0 }}
          rules={[
            () => ({
              validator: (rule, value) => {
                if (value == null || value === '') return Promise.resolve()
                if (!Number.isInteger(Number(value)) || Number(value) < 0) {
                  return Promise.reject(new Error('结束次数须为非负整数或留空'))
                }
                // rule.field 形如 pricingRules.0.tiers.0.end，取同行的起始次数比较
                const path = rule?.field?.split('.') || []
                const start = form.getFieldValue([...path.slice(0, -1), 'start'])
                if (start != null && start !== '' && Number(value) < Number(start)) {
                  return Promise.reject(new Error('结束次数不能小于起始次数'))
                }
                return Promise.resolve()
              },
            }),
          ]}
        />
        <ProFormText
          name="price"
          label="单价"
          width="xs"
          placeholder="请输入单价"
          rules={[
            { required: true, message: '请输入单价' },
            {
              validator: (_, value) =>
                value == null || String(value).trim() === '' || isValidUnitPrice(value)
                  ? Promise.resolve()
                  : Promise.reject(
                      new Error(`单价须大于 0，最多 ${MAX_UNIT_PRICE_DECIMALS} 位小数`)
                    ),
            },
          ]}
        />
      </ProFormList>
      <div style={{ color: '#8c8c8c' }}>
        范围含端点，首档从 0 开始，末档结束留空＝无上限；逐笔计价，不回溯重算。
      </div>
    </ProForm.Item>
  )

  const renderStatisticsItems = () => (
    <ProForm.Item label="计费统计项" {...sectionLayout}>
      <Alert
        type="info"
        style={{ marginBottom: 16 }}
        message={`系统默认统计「${RESERVED_STATISTICS_NAME}」，无需配置。自定义统计项独立匹配、可重叠，不改变计费条件和金额；留空则不拆分。`}
      />
      <ProFormList
        name="statisticsItems"
        max={MAX_STATISTICS_ITEMS}
        copyIconProps={false}
        deleteIconProps={readOnly ? false : { tooltipText: '删除统计项' }}
        creatorRecord={defaultStatisticsItem}
        creatorButtonProps={
          readOnly
            ? false
            : {
                creatorButtonText: '新增统计项',
                type: 'dashed',
                style: { width: 'unset', marginBottom: 16 },
              }
        }
        itemRender={({ listDom, action }, { index }) => (
          <Card
            size="small"
            title={`统计项 ${index + 1}`}
            style={{ marginBottom: 16 }}
            extra={action}
            bordered>
            {listDom}
          </Card>
        )}>
        <Row gutter={16}>
          <Col span={24}>
            <ProFormText
              name="name"
              label="名称"
              placeholder="请输入唯一名称"
              rules={[
                { required: true, message: '请输入统计项名称' },
                { max: MAX_STATISTICS_NAME_LENGTH, message: `名称最多 ${MAX_STATISTICS_NAME_LENGTH} 个字符` },
                {
                  validator: (_, value) =>
                    String(value ?? '').trim() === RESERVED_STATISTICS_NAME
                      ? Promise.reject(
                          new Error(`「${RESERVED_STATISTICS_NAME}」为系统保留名称，请换一个`)
                        )
                      : Promise.resolve(),
                },
              ]}
            />
          </Col>
          <Col span={24}>
            <DataProxyExpr
              title=""
              required
              type={readOnly ? 'view' : 'edit'}
              exprName={['scope', 'expr']}
              conditionsName={['scope', 'conditions']}
              layout={exprLayout}
              testFn={testBillingScope}
            />
          </Col>
        </Row>
      </ProFormList>
      <div className="billing-config-help">
        最多 {MAX_STATISTICS_ITEMS} 项；名称唯一、每项至少 1 条条件。运算留空默认 AND。
      </div>
    </ProForm.Item>
  )

  return (
    <div>
      {!readOnly && editingVersion && (
        <Alert
          type="warning"
          showIcon
          style={{ marginBottom: 16 }}
          message={`当前基于历史版本 v${editingVersion} 编辑，保存后将生成新版本`}
          action={
            <Button size="small" onClick={resetToCurrentConfig}>
              恢复当前配置
            </Button>
          }
        />
      )}
      <ProForm
        form={form}
        {...layout}
        layout="horizontal"
        labelAlign="right"
        submitter={false}
        disabled={pageLoading || readOnly}
        onFinish={submit}
        initialValues={{
          billingScope: { expr: '', conditions: [] },
          pricingRules: [defaultRule()],
          statisticsItems: [],
        }}>
        <Card title="基础信息">
          <ProDescriptions column={2} dataSource={baseParams}>
            <ProDescriptions.Item label="三方数据源名称" dataIndex="thirdPartyDataSourceName" />
            <ProDescriptions.Item label="三方产品名称" dataIndex="thirdPartyProductName" />
            <ProDescriptions.Item label="风控服务名称" dataIndex="serviceId" />
          </ProDescriptions>
        </Card>

        <Card title="计费配置" style={{ marginTop: 16 }}>
          <ProForm.Item label="计费条件" {...sectionLayout}>
            <div className="billing-config-section">
              <DataProxyExpr
                title=""
                type={readOnly ? 'view' : 'edit'}
                exprName={['billingScope', 'expr']}
                conditionsName={['billingScope', 'conditions']}
                layout={exprLayout}
                testFn={testBillingScope}
              />
              <div className="billing-config-help">
                选填；未配置默认全量参与计费。填写后仅满足条件的调用参与计费，不影响总调用统计。
              </div>
            </div>
          </ProForm.Item>

          {/* 币种是服务级的，各规则共用，所以放在条件和规则之间统一选 */}
          <ProFormDependency name={['pricingRules']}>
            {({ pricingRules }) => (
              <ProFormSelect
                name="currency"
                label="计费币种"
                options={CURRENCY_OPTIONS}
                placeholder="请选择"
                // 有启用中的限额时后端不允许改币种，这里直接锁住
                disabled={readOnly || pageLoading || hasActiveAmountLimit}
                extra={
                  hasActiveAmountLimit
                    ? `已锁定：服务有 ${activeAmountLimits.length} 条启用中的「限额（限制费用）」，不能修改币种。如需修改，请先到计费详情页的「限额限次」停用相关配置。`
                    : '服务级设置，下方所有计费规则共用；全部规则都选「暂不配置金额」时可不填。'
                }
                rules={[
                  {
                    required: (pricingRules || []).some(
                      (rule) => rule && rule.pricing !== PRICING_NONE
                    ),
                    message: '请选择计费币种',
                  },
                ]}
              />
            )}
          </ProFormDependency>

          {renderPricingRules()}
          {renderStatisticsItems()}

          {!readOnly && (
            <ProFormTextArea
              name="auditNote"
              label="变更说明"
              placeholder="选填，会显示在历史版本里"
              fieldProps={{ rows: 2, maxLength: 200, showCount: true }}
              {...sectionLayout}
            />
          )}
        </Card>

        <div className="details_footer">
          <Space size="large">
            {!readOnly && (
              <Button
                type="primary"
                htmlType="submit"
                loading={loading}
                disabled={pageLoading}>
                保存
              </Button>
            )}
            <Button disabled={false} onClick={() => goto('/dataproxy/bill/query')}>
              返回列表页
            </Button>
          </Space>
        </div>
      </ProForm>

      {!versionNoParam && (
        <VersionInfo
          versions={versions}
          loading={versionsLoading}
          onView={openVersionView}
          onEdit={openVersionEdit}
        />
      )}
    </div>
  )
}

export default withNavigation(BillingConfig)
