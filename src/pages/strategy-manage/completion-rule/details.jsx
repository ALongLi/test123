/*
 * @Author: Zhenwang Yang
 * @Date: 2022/12/29
 * @LastEditTime: 2022-12-29
 * @LastEditors:Zhenwang Yang
 * @Description: 后置路由-详情
 */
import { MyHocPage } from '@/components/BasePage'
import { DownDetails } from '@/services/common'
import { QuestionCircleOutlined } from '@ant-design/icons'
import { Button, Card, Col, Form, InputNumber, message, Modal, Row, Select, Space, Table, Tooltip } from 'antd'
import { useMemo, useRef, useState } from 'react'
import NewAndOr from '@/components/NewAndOr'
import { getAllScenesInCp } from '@/services/cp-manager/attrbute-script'
import {
  getCompletionRuleDetail,
  saveCompletionRule,
  simulateValidateCompletionRule,
} from '@/services/rule-completion'
import ProForm, { ProFormSelect, ProFormText, ProFormTextArea } from '@ant-design/pro-form'
import { useAsyncEffect } from 'ahooks'
import { useSelector } from 'react-redux'
import EditTableContractFeature from './EditTableContractFeature/index'
import {
  SimulationEventQueryExpireTip,
  useSimulationEventQueryExpireDaysFromQConfig,
} from '@/pages/strategy-manage/completion-rule/simulationEventQueryHint'
import { replaceAndOrSubmit } from '@/views/StrategyManage/RuleSpeed/Details'
import { isCanOption } from '@/utils/member'
// import './index.less'
const FormItem = Form.Item
const { Option } = Select

const VALID_UNIT_OPTIONS = [
  { value: 'HOUR', label: '时' },
  { value: 'DAY', label: '天' },
  { value: 'MONTH', label: '月' },
]
const VALID_UNIT_TO_HOURS = { HOUR: 1, DAY: 24, MONTH: 24 * 30 }

/** 上线最长 3 个月 */
const MAX_VALID_HOURS = 24 * 30 * 3
const VALID_UNIT_MAX_DURATION = {
  HOUR: MAX_VALID_HOURS,
  DAY: Math.floor(MAX_VALID_HOURS / 24),
  MONTH: Math.floor(MAX_VALID_HOURS / (24 * 30)),
}

/** validTimeExpr 提交格式：数字 + hour|day|month，如 1hour、3day */
const VALID_UNIT_COMPACT = { HOUR: 'hour', DAY: 'day', MONTH: 'month' }
const COMPACT_TO_VALID_UNIT = { hour: 'HOUR', day: 'DAY', month: 'MONTH' }

/** 详情里的 validTimeExpr：紧凑字符串优先；兼容 JSON 字符串、{ duration, unit } 对象 */
function readValidTimeExpr(expr) {
  if (expr == null || expr === '') return null
  if (typeof expr === 'object' && !Array.isArray(expr)) {
    const d = Number(expr.duration)
    const u = expr.unit
    if (Number.isFinite(d) && d > 0 && u && VALID_UNIT_TO_HOURS[u]) {
      return { validDuration: d, validUnit: u }
    }
    return null
  }
  if (typeof expr !== 'string') return null
  const s = expr.trim()
  const compact = s.match(/^(\d+)(hour|day|month)$/i)
  if (compact) {
    const d = Number(compact[1])
    const u = COMPACT_TO_VALID_UNIT[compact[2].toLowerCase()]
    if (u && Number.isFinite(d) && d > 0) return { validDuration: d, validUnit: u }
  }
  try {
    const o = JSON.parse(s)
    if (o && typeof o === 'object') {
      const d = Number(o.duration)
      const u = o.unit
      if (Number.isFinite(d) && d > 0 && u && VALID_UNIT_TO_HOURS[u]) {
        return { validDuration: d, validUnit: u }
      }
    }
  } catch {
    /* ignore */
  }
  return null
}
/** 校验交集里节点类型仅属性、特征（大小写兼容） */
const COMPLETION_RULE_NODE_TYPE_LABEL = {
  feature: '特征',
  attribute: '属性',
  FEATURE: '特征',
  ATTRIBUTE: '属性',
}

function formatCompletionRuleNodeType(nodeType) {
  if (nodeType == null || nodeType === '') return '—'
  return COMPLETION_RULE_NODE_TYPE_LABEL[nodeType] ?? nodeType
}

/** 表格行唯一键：同一节点一行（不按版本拆行） */
function completionRuleIntersectionRowKey(node) {
  const { nodeName = '', nodeType = '' } = node || {}
  return `${nodeName}\0${nodeType}`
}

/** 补齐规则表格行 rules[] 与校验交集 node 是否同一特征/属性 */
function doesRuleMatchIntersectionNode(rule, node) {
  if (!rule || !node) return false
  const rNo = rule.ruleNo != null ? String(rule.ruleNo) : ''
  const nName = node.nodeName != null ? String(node.nodeName) : ''
  if (rNo !== nName) return false
  const rt = String(rule.type ?? '').toLowerCase()
  const nt = String(node.nodeType ?? '').toLowerCase()
  return rt === nt
}

/** 保存前校验 savePayload.rules 至少一条 */
function assertSavePayloadHasRules(savePayload) {
  const r = savePayload?.rules
  if (!Array.isArray(r) || r.length === 0) {
    message.warning('请至少配置一项补齐特征或属性')
    return false
  }
  return true
}

/** 接口一条记录 → 表格一行：nodeName, nodeType, ruleVersions */
function normalizeIntersectionRow(item) {
  if (!item) return null
  const { nodeName, nodeType, ruleVersion, ruleVersions } = item
  let versions = []
  if (Array.isArray(ruleVersions) && ruleVersions.length > 0) {
    versions = [...ruleVersions]
  } else if (ruleVersion != null && ruleVersion !== '') {
    versions = [ruleVersion]
  }
  return { nodeName, nodeType, ruleVersions: versions }
}

/** 解析 simulateValidate 的 body，每条交集节点一行，多版本在同一行展示 */
function parseCompletionRuleIntersectionNodes(body) {
  let list = []
  if (body == null) return []
  if (Array.isArray(body)) {
    list = body
  } else {
    list =
      body.intersectionNodes ??
      body.intersections ??
      body.nodeIntersectionList ??
      body.nodeIntersections ??
      body.list ??
      []
  }
  if (!Array.isArray(list)) return []
  return list.map(normalizeIntersectionRow).filter(Boolean)
}

const layout = {
  labelCol: {
    flex: '150px',
  },
  wrapperCol: {
    span: 10,
  },
}

/** Modal 内受控勾选，避免仅 ref onChange 时选中状态未同步导致保存未带剔除 */
function CompletionRuleIntersectionModalTable({ intersectionNodes, selectedKeysRef }) {
  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  return (
    <Table
      rowKey={(row) => completionRuleIntersectionRowKey(row)}
      size="small"
      pagination={false}
      scroll={{ y: 360 }}
      columns={[
        { title: '节点名称', dataIndex: 'nodeName', ellipsis: true },
        {
          title: '节点类型',
          dataIndex: 'nodeType',
          width: 120,
          render: (v) => formatCompletionRuleNodeType(v),
        },
        {
          title: '补齐规则历史版本',
          dataIndex: 'ruleVersions',
          width: 200,
          render: (versions) =>
            Array.isArray(versions) && versions.length > 0 ? (
              <div style={{ maxHeight: 280, overflowY: 'auto', lineHeight: 1.7 }}>
                {versions.map((v, i) => (
                  <div key={i}>{v}</div>
                ))}
              </div>
            ) : (
              '—'
            ),
        },
      ]}
      dataSource={intersectionNodes}
      rowSelection={{
        type: 'checkbox',
        selectedRowKeys,
        onChange: (keys) => {
          selectedKeysRef.current = keys
          setSelectedRowKeys(keys)
        },
      }}
    />
  )
}

function Index(props) {
  const {
    goto,
    query: { epNo, type, ruleNo, ruleVersion },
  } = props
  const andOrRef = useRef()
  const isFinanceTenant = window.tenantAndDomain?.rsk_tenant_id === 'finance'

  const eventPointSelect = useSelector(({ common }) => common?.eventPointWrite?.writeList)
  const roles = useSelector(({ common }) => common?.userInfo?.roles || [])
  const executePlatformOptions = useMemo(
    () =>
      isFinanceTenant
        ? [
          { value: 'SIMULATION', label: '仿真平台' },
          { value: 'NSE', label: 'nse', disabled: !isCanOption(roles, ['B00000365']) },
        ]
        : [{ value: 'NSE', label: 'nse' }],
    [isFinanceTenant, roles]
  )
  const [form] = Form.useForm()
  const formRef = useRef()
  const featureAsyncRef = useRef()
  const [editableKeys, setEditableRowKeys] = useState([])
  const [details, setDetails] = useState({
    epNo,
  })
  const [scenes, setScenes] = useState({})
  const simulationEventQueryExpireDays = useSimulationEventQueryExpireDaysFromQConfig()

  useAsyncEffect(async () => {
    if (ruleNo) {
      let { body, code } = await getCompletionRuleDetail({
        ruleNo,
        ruleVersion,
      })
      // handleScenesInCp(body.epNos[0])
      if (code === '0') {
        const epNo = body.epNos[0] || []
        const validHours = body.validHours != null ? body.validHours : undefined
        const fromExpr = readValidTimeExpr(body.validTimeExpr)
        const validDuration = fromExpr ? fromExpr.validDuration : validHours != null ? validHours : undefined
        const validUnit = fromExpr ? fromExpr.validUnit : body.validUnit || 'HOUR'
        form.setFieldsValue({
          ...details,
          ...body,
          epNo: body.epNos[0],
          sceneCodes: body.sceneCodes || [],
          executePlatform: body.executePlatform,
          validDuration,
          validUnit,
        })
        setDetails({
          ...details,
          ...body,
        })

        const scenesRes = await getAllScenesInCpFun(epNo)
        setScenes(scenesRes)
      }
    }
  }, [])
  const handleScenesInCp = async (epNo) => {
    const res = await getAllScenesInCp({ epNo })
    const { body = [] } = res
    if (res.code == '0') {
      let newObj = {}
      body.forEach((item) => {
        newObj[item?.key] = item?.key + '-' + item?.value

        item.label = item.value
        item.value = item.key
      })
      console.log('newObj--', newObj)
      console.log('list--', body)
      setScenes({ list: body, map: newObj })
    }
  }

  /**
   * 提交
   */
  const onSubmit = async (vals) => {
    if (isFinanceTenant && vals.executePlatform === 'NSE' && !isCanOption(roles, ['B00000365'])) {
      message.error('无权限选择 nse 执行平台')
      return
    }
    const andOrData = await andOrRef.current.getData()
    if (andOrData?.code !== '0') {
      Modal.error({
        title: '配置信息错误',
        content: <div>{andOrData?.message.join('\n\r')}</div>,
      })
      return
    }

    const originalData = await featureAsyncRef.current.getData()
    // 检测重复项逻辑
    const duplicates = []
    const seenKeys = new Map() // 使用Map记录首次出现位置
    const duplicateItems = []

    originalData.forEach((item, index) => {
      const uniqueKey = `${item.ruleNo}-${item.type}`
      if (seenKeys.has(uniqueKey)) {
        duplicates.push({
          ruleNo: item.ruleNo,
          type: item.type,
        })
        duplicateItems.push(uniqueKey)
      } else {
        seenKeys.set(uniqueKey, index)
      }
    })
    if (duplicates.length > 0) {
      // 显示重复项弹窗
      Modal.confirm({
        title: '发现重复特征/属性',
        width: 800,
        content: (
          <div>
            <p>共发现 {duplicates.length} 处重复项：</p>
            <div style={{ maxHeight: 400, overflow: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr>
                    <th style={{ border: '1px solid #ddd', padding: 8 }}>特征/属性</th>
                    <th style={{ border: '1px solid #ddd', padding: 8 }}>类型</th>
                  </tr>
                </thead>
                <tbody>
                  {duplicates.map((dup, i) => (
                    <tr key={i}>
                      <td style={{ border: '1px solid #ddd', padding: 8 }}>{dup.ruleNo}</td>
                      <td style={{ border: '1px solid #ddd', padding: 8 }}>{dup.type}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ),
        okText: '去重',
        cancelText: '取消',
        onOk: async () => {
          // 执行去重操作
          const isFinanceTenant = window.tenantAndDomain?.rsk_tenant_id === 'finance'
          const uniqueData = originalData
            .filter((item, index) => {
              const uniqueKey = `${item.ruleNo}-${item.type}`
              return !duplicateItems.includes(uniqueKey) || seenKeys.get(uniqueKey) === index
            })
            .map((item) =>
              isFinanceTenant && item.type === 'attribute'
                ? { ...item, multiLevelCategoryName: item.categoryName }
                : item
            )

          // 更新表格数据
          featureAsyncRef.current.setData(uniqueData)
        },
      })
      return
    }

    const validHours =
      vals.executePlatform === 'SIMULATION' && vals.validDuration != null && vals.validDuration > 0
        ? vals.validDuration * (VALID_UNIT_TO_HOURS[vals.validUnit] || 1)
        : undefined
    const u = vals.validUnit || 'HOUR'
    const validTimeExpr =
      vals.executePlatform === 'SIMULATION' && vals.validDuration != null && vals.validDuration > 0
        ? `${vals.validDuration}${VALID_UNIT_COMPACT[u] || 'hour'}`
        : undefined
    if (vals.executePlatform === 'SIMULATION' && validHours != null && validHours > MAX_VALID_HOURS) {
      message.error(`任务有效期折算后不可超过 3 个月（${MAX_VALID_HOURS} 小时）`)
      return
    }
    const submitParams = {
      ...details,
      ...vals,
      epNos: [vals.epNo],
      conditionExpression: andOrData?.graphJSON,
      rules: originalData,
      executePlatform: vals.executePlatform,
      validHours,
      validTimeExpr,
    }
    delete submitParams.validDuration
    delete submitParams.validUnit
    await handleSubmit(submitParams)
  }

  /** @returns {Promise<boolean>} 是否保存成功（成功则已跳转列表） */
  const runSaveCompletionRule = async (saveParams) => {
    const res = await saveCompletionRule(saveParams)
    if (res.code === '0') {
      message.success('保存成功')
      goto('/strategy-manage/completion/rule')
      return true
    }
    if (res.code == '-4') {
      Modal.confirm({
        title: '导入校验不通过',
        content: (
          <div>
            <span>{`总条数:${res.body.totalCnt}，校验成功:${res.body.successCnt}`}</span>
            <div>
              查看错误信息:
              <a
                onClick={() => {
                  DownDetails({ fileId: res.body.fileId })
                }}>
                下载
              </a>
            </div>
          </div>
        ),
        okText: '移除失败的属性/特征',
        cancelText: '关闭',
        onOk: async () => {
          const currentData = (await featureAsyncRef.current.getData()) || []
          const failedFeatures = new Set(
            res.body.resultList
              .filter((item) => !item.success)
              .map((item) => `${item.rowData[1]}-${item.rowData[2]}`)
          )

          const isFinanceTenant = window.tenantAndDomain?.rsk_tenant_id === 'finance'
          const newList = currentData
            .filter((item) => !failedFeatures.has(`${item.ruleNo}-${item.type}`))
            .map((item) =>
              isFinanceTenant && item.type === 'attribute'
                ? { ...item, multiLevelCategoryName: item.categoryName }
                : item
            )

          featureAsyncRef.current.setData(newList)
          message.success('已移除失败的属性/特征')
          Modal.destroyAll()
        },
      })
      return false
    }
    Modal.error({
      title: '系统异常',
      content: res.message,
    })
    return false
  }

  const handleSubmit = replaceAndOrSubmit(async (params, replaceStr) => {
    if (replaceStr) {
      setDetails({
        ...details,
        conditionExpression: replaceStr,
      })

      return false
    }
    /**
     * 仅「执行平台 = 仿真平台」时在保存前调 simulateValidate；选 nse 等其它平台不落仿真校验，直接保存。
     * 仿真校验流程：
     * - 校验没通过 → 提示「仿真校验未通过」，先别保存；
     * - 校验通过，且没有「以前在别的版本里已经做过仿真的特征/属性」→ 直接保存；
     * - 有这类重复数据 → 弹出「已仿真数据校验」，问你要不要把其中一些从本次规则里去掉再保存（减少重复仿真）。
     */
    if (params.executePlatform !== 'SIMULATION') {
      if (!assertSavePayloadHasRules(params)) return
      await runSaveCompletionRule(params)
      return
    }

    const validateRes = await simulateValidateCompletionRule(params)
    if (validateRes.code !== '0') {
      Modal.error({
        title: '仿真校验未通过',
        content: validateRes.message || '校验失败，请检查配置后重试',
      })
      return
    }

    const intersectionNodes = parseCompletionRuleIntersectionNodes(validateRes.body)
    // 没有「已仿真过的重复项」直接保存
    if (intersectionNodes.length === 0) {
      if (!assertSavePayloadHasRules(params)) return
      await runSaveCompletionRule(params)
      return
    }

    // 有重复：弹窗里可以勾选要从本次规则里删掉的项；一个都不勾就按原样保存
    const selectedExcludeKeysRef = { current: [] }
    Modal.confirm({
      title: '已仿真数据校验',
      width: 800,
      content: (
        <div>
          <p style={{ marginBottom: 12 }}>
            系统校验到以下数据在之前版本已执行过仿真验证流程，为保证系统运行效率，请确认是否移除：
          </p>
          <CompletionRuleIntersectionModalTable
            intersectionNodes={intersectionNodes}
            selectedKeysRef={selectedExcludeKeysRef}
          />
        </div>
      ),
      okText: '移除并保存',
      cancelText: '取消',
      onOk: async () => {
        const keys = selectedExcludeKeysRef.current || []
        let savePayload = params
        if (keys.length > 0) {
          const keySet = new Set(keys)
          const excludedNodes = intersectionNodes.filter((n) =>
            keySet.has(completionRuleIntersectionRowKey(n))
          )
          const filteredRules = (params.rules || []).filter(
            (r) => !excludedNodes.some((n) => doesRuleMatchIntersectionNode(r, n))
          )
          savePayload = { ...params, rules: filteredRules }
        }
        if (!assertSavePayloadHasRules(savePayload)) return Promise.reject()
        const saved = await runSaveCompletionRule(savePayload)
        if (!saved) return Promise.reject()
      },
    })
  })
  const getAllScenesInCpFun = async (epNo) => {
    let res = await getAllScenesInCp({
      epNo,
    })
    let scenesListEnum = {}
    let defaultValue = []
    if (res.code === '0') {
      res.body?.forEach((item) => {
        scenesListEnum[item?.key] = {
          text: `${item?.key}-${item?.value}`,
          disabled: item?.extra?.isDefault,
        }
        item?.extra?.isDefault && defaultValue.push(item?.key)
      })
      // setScenesList({
      //   scenesListEnum,
      //   defaultValue,
      // })
    }
    return {
      scenesListEnum,
      defaultValue,
    }
  }
  return (
    <div>
      <ProForm
        form={form}
        formRef={formRef}
        {...layout}
        layout="horizontal"
        labelAlign="right"
        submitter={false}
        onFinish={onSubmit}
        initialValues={{
          ...details,
          comment: '',
          validUnit: 'HOUR',
          executePlatform: isFinanceTenant ? 'SIMULATION' : 'NSE',
        }}>
        <Card title="基础信息">
          <Row>
            <Col span={24}>
              <FormItem label="CP点:" name="epNo" rules={[{ required: true, message: '请选择' }]}>
                <Select
                  placeholder="请选择"
                  showSearch
                  style={{ width: '100%' }}
                  allowClear
                  disabled={type === 'view' || type === 'edit'}
                  onChange={async (value) => {
                    // const { list,map} = await getAllScenesForCPS({epNos:[value],ruleNo:'',ruleType:''})
                    const scenes = await getAllScenesInCpFun(value)
                    setScenes(scenes)
                    form.setFieldsValue({
                      sceneCodes: undefined,
                    })
                    // console.log("list--",list,map)
                    // setScenes({list,map})
                  }}
                // disabled={epNo}
                >
                  {eventPointSelect?.map((v) => {
                    return (
                      <Option key={v.key} value={v.code}>
                        {v.desc}
                      </Option>
                    )
                  })}
                </Select>
              </FormItem>
            </Col>
            <Col span={24}>
              <ProFormSelect
                name="sceneCodes"
                valueEnum={scenes.scenesListEnum}
                allowClear={false}
                label="场景"
                mode="multiple"
                placeholder="不选默认全部"
                multiple
              // rules={[{ required: true, message: '不能为空' }]}
              />
            </Col>

            <Col span={24}>
              <ProFormText
                name="desc"
                allowClear={false}
                label="描述"
                rules={[{ required: true, message: '不能为空' }]}
              />
            </Col>

            <Col span={24}>
              <ProFormTextArea name="remark" allowClear={false} label="备注" />
            </Col>

            <Col span={24}>
              <ProFormSelect
                name="executePlatform"
                label={
                  <span>
                    执行平台
                    <Tooltip title="选择仿真平台后，补齐规则发布成功后将在仿真平台自动创建对应仿真任务。">
                      <QuestionCircleOutlined style={{ marginLeft: 4, cursor: 'help', color: 'rgba(0,0,0,0.45)' }} />
                    </Tooltip>
                  </span>
                }
                placeholder="请选择"
                fieldProps={{
                  onChange: (v) => {
                    if (v !== 'SIMULATION') {
                      form.setFieldsValue({ validDuration: undefined, validUnit: 'HOUR' })
                    }
                  },
                }}
                options={executePlatformOptions}
              />
            </Col>

            <Form.Item noStyle shouldUpdate={(prev, curr) => prev.executePlatform !== curr.executePlatform}>
              {() =>
                form.getFieldValue('executePlatform') === 'SIMULATION' ? (
                  <Col span={24}>
                    <FormItem
                      label="任务有效期"
                      style={{ marginBottom: 0 }}>
                      <>
                        <Space.Compact style={{ width: '100%' }}>
                          <Form.Item
                            noStyle
                            shouldUpdate={(prev, curr) => prev.validUnit !== curr.validUnit}>
                            {() => {
                              const unit = form.getFieldValue('validUnit') || 'HOUR'
                              const maxDur = VALID_UNIT_MAX_DURATION[unit]
                              return (
                                <FormItem
                                  name="validDuration"
                                  noStyle
                                  rules={[
                                    { required: true, message: '请填写有效期时长' },
                                    {
                                      validator: async (_, value) => {
                                        const u = form.getFieldValue('validUnit') || 'HOUR'
                                        if (value == null || value <= 0) {
                                          return Promise.reject(new Error('请输入正整数'))
                                        }
                                        const hours = value * (VALID_UNIT_TO_HOURS[u] || 1)
                                        if (hours > MAX_VALID_HOURS) {
                                          return Promise.reject(
                                            new Error(`不可超过 3 个月（${MAX_VALID_HOURS} 小时）`)
                                          )
                                        }
                                      },
                                    },
                                  ]}>
                                  <InputNumber
                                    min={1}
                                    max={maxDur}
                                    precision={0}
                                    placeholder="请输入"
                                    style={{ width: 140 }}
                                  />
                                </FormItem>
                              )
                            }}
                          </Form.Item>
                          <FormItem name="validUnit" noStyle initialValue="HOUR">
                            <Select
                              options={VALID_UNIT_OPTIONS}
                              style={{ width: 80 }}
                              onChange={() => {
                                form.validateFields(['validDuration']).catch(() => undefined)
                              }}
                            />
                          </FormItem>
                        </Space.Compact>
                        <SimulationEventQueryExpireTip days={simulationEventQueryExpireDays} />
                      </>
                    </FormItem>
                  </Col>
                ) : null
              }
            </Form.Item>
          </Row>
        </Card>

        <Card title="配置信息" name="conditionExpression">
          <NewAndOr
            andOrRef={andOrRef}
            data={details?.conditionExpression || ''}
            configNo={ruleNo}
            configVersion={ruleVersion}
            configType="COMPLETION_RULE"
            highlightID={[]}
          />
        </Card>
        <EditTableContractFeature
          title="补齐特征与属性"
          tableRef={featureAsyncRef}
          // dataSource={featureAsync.feature}
          // setDataSource={(value) => {
          //   setFeatureAsync({ ...featureAsync, feature: value })
          // }}
          type={type}
          setEditableRowKeys={(val) => {
            setEditableRowKeys(val)
          }}
          featureInfos={details?.rules}
          // featureInfos={ {
          //   [workDomain]: {
          //     features: [],
          //   },
          // }}
          editableKeys={editableKeys}
        // features={details.features}
        />

        {type === 'edit' && (
          <Card>
            <Row gutter={16}>
              <Col span={24}>
                <ProFormTextArea
                  label="变更描述:"
                  name="comment"
                  placeholder="请输入变更描述"
                  rules={[{ required: true, message: '请输入变更描述' }]}
                  rows={4}
                  maxLength={256}
                />
              </Col>
            </Row>
          </Card>
        )}
        <div className="details_footer">
          <Space size={'large'}>
            <Button type="primary" htmlType="submit" id="btnSubmit">
              保存
            </Button>
            <Button
              onClick={() => {
                goto('/strategy-manage/completion/rule')
              }}>
              返回列表页
            </Button>
          </Space>
        </div>
      </ProForm>
    </div>
  )
}
export default MyHocPage(Index)
