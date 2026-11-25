/*
 * @Author: Zhenwang Yang
 * @Date: 2022/12/29
 * @LastEditTime: 2022-12-29
 * @LastEditors:Zhenwang Yang
 * @Description: 后置路由-详情
 */
import { MyHocPage } from '@/components/BasePage'
import { DownDetails } from '@/services/common'
import { Button, Card, Col, Form, InputNumber, message, Modal, Row, Select, Space } from 'antd'
import { useMemo, useRef, useState } from 'react'
import NewAndOr from '@/components/NewAndOr'
import { getAllScenesInCp } from '@/services/cp-manager/attrbute-script'
import { getCompletionRuleDetail, saveCompletionRule } from '@/services/rule-completion'
import ProForm, { ProFormSelect, ProFormText, ProFormTextArea } from '@ant-design/pro-form'
import { useAsyncEffect } from 'ahooks'
import { useSelector } from 'react-redux'
import EditTableContractFeature from './EditTableContractFeature/index'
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
/** 任务有效期「永久」：不传 validHours / validTimeExpr，由后端按 nse 平台处理 */
const PERMANENT_UNIT = 'PERMANENT'
const PERMANENT_UNIT_OPTION = { value: PERMANENT_UNIT, label: '永久' }
/** 可选择「永久」的权限码（策略不可见） */
const PERMANENT_AUTH = ['B00000365']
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
/** 保存前校验 savePayload.rules 至少一条 */
function assertSavePayloadHasRules(savePayload) {
  const r = savePayload?.rules
  if (!Array.isArray(r) || r.length === 0) {
    message.warning('请至少配置一项补齐特征或属性')
    return false
  }
  return true
}

const layout = {
  labelCol: {
    flex: '150px',
  },
  wrapperCol: {
    span: 10,
  },
}

function Index(props) {
  const {
    goto,
    query: { epNo, type, ruleNo, ruleVersion },
  } = props
  const andOrRef = useRef()

  const eventPointSelect = useSelector(({ common }) => common?.eventPointWrite?.writeList)
  const roles = useSelector(({ common }) => common?.userInfo?.roles || [])
  const hasPermanentAuth = isCanOption(roles, PERMANENT_AUTH)
  // 回显的规则本身就是「永久」（老 nse 规则），无权限用户也可原样保存
  const [loadedPermanent, setLoadedPermanent] = useState(false)
  const validUnitOptions = useMemo(
    () =>
      hasPermanentAuth || loadedPermanent
        ? [...VALID_UNIT_OPTIONS, PERMANENT_UNIT_OPTION]
        : VALID_UNIT_OPTIONS,
    [hasPermanentAuth, loadedPermanent]
  )
  const [form] = Form.useForm()
  const formRef = useRef()
  const featureAsyncRef = useRef()
  const [editableKeys, setEditableRowKeys] = useState([])
  const [details, setDetails] = useState({
    epNo,
  })
  const [scenes, setScenes] = useState({})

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
        // 既无可解析的 validTimeExpr 也无 validHours：视为「永久」
        const isPermanent = !fromExpr && validHours == null
        const validDuration = fromExpr ? fromExpr.validDuration : validHours != null ? validHours : undefined
        const validUnit = fromExpr
          ? fromExpr.validUnit
          : isPermanent
            ? PERMANENT_UNIT
            : body.validUnit || 'HOUR'
        setLoadedPermanent(isPermanent)
        form.setFieldsValue({
          ...details,
          ...body,
          epNo: body.epNos[0],
          sceneCodes: body.sceneCodes || [],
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
    const isPermanent = vals.validUnit === PERMANENT_UNIT
    if (isPermanent && !hasPermanentAuth && !loadedPermanent) {
      message.error('无权限选择永久')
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

    // 选「永久」时 validHours / validTimeExpr 均不传
    const hasDuration = !isPermanent && vals.validDuration != null && vals.validDuration > 0
    const validHours = hasDuration
      ? vals.validDuration * (VALID_UNIT_TO_HOURS[vals.validUnit] || 1)
      : undefined
    const u = vals.validUnit || 'HOUR'
    const validTimeExpr = hasDuration
      ? `${vals.validDuration}${VALID_UNIT_COMPACT[u] || 'hour'}`
      : undefined
    if (validHours != null && validHours > MAX_VALID_HOURS) {
      message.error(`任务有效期折算后不可超过 3 个月（${MAX_VALID_HOURS} 小时）`)
      return
    }
    const submitParams = {
      ...details,
      ...vals,
      epNos: [vals.epNo],
      conditionExpression: andOrData?.graphJSON,
      rules: originalData,
      validHours,
      validTimeExpr,
    }
    // executePlatform 已废弃，避免老详情数据透传
    delete submitParams.executePlatform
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
     * 补齐链路合并后不再区分执行平台，也不再做仿真校验，直接保存。
     * 选时间 / 永久的区分由后端根据 validHours、validTimeExpr 判断。
     */
    if (!assertSavePayloadHasRules(params)) return
    await runSaveCompletionRule(params)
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
              <FormItem label="任务有效期" style={{ marginBottom: 0 }}>
                <Space.Compact style={{ width: '100%' }}>
                  <Form.Item
                    noStyle
                    shouldUpdate={(prev, curr) => prev.validUnit !== curr.validUnit}>
                    {() => {
                      const unit = form.getFieldValue('validUnit') || 'HOUR'
                      const isPermanentUnit = unit === PERMANENT_UNIT
                      const maxDur = VALID_UNIT_MAX_DURATION[unit] ?? MAX_VALID_HOURS
                      return (
                        <FormItem
                          name="validDuration"
                          noStyle
                          rules={
                            // 选「永久」时不做数字校验
                            isPermanentUnit
                              ? []
                              : [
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
                              ]
                          }>
                          <InputNumber
                            min={1}
                            max={maxDur}
                            precision={0}
                            placeholder={isPermanentUnit ? '' : '请输入'}
                            disabled={isPermanentUnit}
                            style={{ width: 140 }}
                          />
                        </FormItem>
                      )
                    }}
                  </Form.Item>
                  <FormItem name="validUnit" noStyle initialValue="HOUR">
                    <Select
                      options={validUnitOptions}
                      style={{ width: 80 }}
                      onChange={(v) => {
                        if (v === PERMANENT_UNIT) {
                          // 永久：清空数字并清除已有校验错误（此时 rules 尚未切换为空，不能直接 validate）
                          form.setFields([{ name: 'validDuration', value: undefined, errors: [] }])
                          return
                        }
                        form.validateFields(['validDuration']).catch(() => undefined)
                      }}
                    />
                  </FormItem>
                </Space.Compact>
              </FormItem>
            </Col>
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
