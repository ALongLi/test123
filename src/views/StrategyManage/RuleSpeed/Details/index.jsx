/***
 * 快速识别--快速规则--快速规则编辑
 * strategy-manage/rule-speed/details?type=
 */

import LoadingButton from '@/components/LoadingButton'
import NewAndOr from '@/components/NewAndOr'
import { getAllScenesForCPS, getFuzzyActions, replaceCondition } from '@/services/common'
import { getDetailByEpNo, saveFastRule } from '@/services/strategy-manage/rule-speed'
import { convertOfflineKeyToMap, platform, platformEnum } from '@/utils'
import { checkQualified } from '@/utils/common'
import { isCanOption } from '@/utils/member'
import { ExclamationCircleOutlined } from '@ant-design/icons'
import ProTable from '@ant-design/pro-table'
import { useAsyncEffect, useSetState } from 'ahooks'
import {
  Button,
  Card,
  Col,
  Form,
  Input,
  InputNumber,
  message,
  Modal,
  Popover,
  Radio,
  Row,
  Select,
  Space,
  Table,
  TreeSelect,
} from 'antd'
import { cloneDeep, debounce } from 'lodash-es'
import { useEffect, useRef, useState } from 'react'
import { connect } from 'react-redux'
import { actionsToParams, paramsToActions } from '../../utils'
// import './index.ctc.css'
import styles from './index.module.scss'
import { findDecisionCodeByScore } from '@/utils/riskLevel'
const FormItem = Form.Item
const { warning } = Modal
const layout = {
  labelCol: {
    xs: { span: 8 },
    sm: { span: 2 },
  },
  wrapperCol: {
    xs: { span: 16 },
    sm: { span: 10 },
  },
}
const formItemLayout2 = {
  labelCol: {
    xs: { span: 8 },
    sm: { span: 2 },
  },
  wrapperCol: {
    xs: { span: 16 },
    sm: { span: 18 },
  },
}
const { Option } = Select
const { TextArea } = Input

// const content = (
//   <div>
//     <p>通过:0-80,90-99</p>
//     <p>拒绝:200及以上</p>
//     <p>人工审核:100-199</p>
//     <p>核身:81-89</p>
//   </div>
// )

export const replaceAndOrSubmit = (submitFn) => {
  return async function (...args) {
    const { body } = await replaceCondition({
      ...args[0],
      content: args[0].conditionExpression,
    })
    const { replaceItems, result } = body
    if (body?.replaceItems?.length > 0) {
      // 有替换的项
      Modal.confirm({
        title: '当前条件表达式中引用了待下线变量，已有取值相同的规范变量，明细如下',
        icon: <ExclamationCircleOutlined />,
        width: '800px',
        content: (
          <>
            <Table
              dataSource={replaceItems}
              scroll={{ y: 55 * 5 }}
              columns={[
                {
                  title: '待下线变量',
                  dataIndex: 'originNo',
                },
                {
                  title: '待下线变量类型',
                  dataIndex: 'originType',
                },
                {
                  title: '替代变量',
                  dataIndex: 'replaceNo',
                },
                {
                  title: '替代变量类型',
                  dataIndex: 'replaceType',
                },
              ]}></Table>
          </>
        ),
        okText: '一键替换',
        cancelText: '返回修改',
        onOk: async () => {
          await submitFn.apply(this, [...args, result])
        },
        onCancel: () => {
          // message.info('已取消')
        },
      })
    } else {
      submitFn.apply(this, args)
    }
  }
}
const Details = (props) => {
  const {
    details,
    goto,
    treeData,
    type = 'add',
    eventPoint: { list },
    eventPointWrite,
    ruleNo,
    ruleVersion,
    roles,
  } = props
  let treeDataDecision = props.treeDataDecision
  if (treeDataDecision.length > 0) {
    treeDataDecision = cloneDeep(treeDataDecision)
    treeDataDecision.forEach((item) => {
      item.disabled = true
    })
  }

  const [actionsList, setActionsList] = useState([])

  const [form] = Form.useForm()
  const andOrRef = useRef()
  // action决策配置
  const [formTP] = Form.useForm()
  const [formQmq] = Form.useForm()
  const [formEmail] = Form.useForm()
  const [formEngine] = Form.useForm()
  const [formPushVar] = Form.useForm() // 推送实时变量表单
  const [formWideTable] = Form.useForm() // 推送实时宽表
  const [formMerchat] = Form.useForm()
  const [formWorkOrder] = Form.useForm()
  const [formAutoMatic] = Form.useForm() // 自动定性且录黑服务
  const [formGraphConfig] = Form.useForm() // 推送图配置服务
  const [dataSource, setDataSource] = useSetState(paramsToActions(details?.actions || []))
  const [editableKeys, setEditableRowKeys] = useSetState({
    editableKeysTP: [],
    editableKeysQmq: [],
    editableKeysEmail: [],
    editableKeysCounter: [],
    editableKeysGraphConfig: [],
  })
  const [actionsType, setActionsType] = useState(() => {
    let arr = []
    const {
      dataSourceTP,
      dataSourceQmq,
      dataSourceEmail,
      dataSourceEngine,
      dataSourceWIDETABLE = [],
      dataSourceVARIABLE = [],
      dataSourceMerchant,
      dataSourceWorkOrder,
      dataSourceAutoMatic = [],
      dataSourceGraphConfig = [],
    } = dataSource
    if (dataSourceTP.length > 0) {
      arr.push('SEND_TRIPPAL')
    }
    if (dataSourceQmq.length > 0) {
      arr.push('SEND_QMQ')
    }
    if (dataSourceEmail.length > 0) {
      arr.push('SEND_EMAIL')
    }
    // 推送引擎名单库
    if (dataSourceEngine.length > 0) {
      arr.push('PUSH_ENGINE_LIST')
    }
    // 推送实时宽表
    if (dataSourceWIDETABLE.length > 0) {
      arr.push('WIDE_TABLE')
    }
    // 推送实时变量
    if (dataSourceVARIABLE.length > 0) {
      arr.push('PUSH_VARIABLE')
    }
    // 自动定性且录黑 回显
    if (dataSourceAutoMatic.length > 0) {
      arr.push('OFFLINE_AUTO_WORKSHEET')
    }
    if (dataSourceWorkOrder.length > 0) {
      arr.push('CREATE_WORKSHEET')
    }
    if (dataSourceMerchant.length > 0) {
      arr.push('MERCHANT_DISPOSAL')
    }
    if (dataSourceGraphConfig.length > 0) {
      arr.push('PUSH_GRAPH_CONFIG')
    }
    return arr
  })
  const [state, setState] = useSetState({
    details: [],
  })
  const [selectNos, setSelectNos] = useState('')
  const [riskLevelConfigId, setRiskLevelConfigId] = useState('')
  const [sceneOpt, setSceneOpt] = useState([])

  const [decisionTable, setDecisionTable] = useState([])
  const [noDecisionTips, setNoDecisionTips] = useState('')

  const nestedColumns = [
    {
      title: '决策分',
      dataIndex: 'levelRange',
    },
    {
      title: '决策结果名称',
      dataIndex: 'code',
    },
    {
      title: '决策结果描述',
      dataIndex: 'name',
    },
    // {
    //   title: '备注',
    //   dataIndex: 'remark',
    // },
  ]
  const expandedRowRender = (record) => (
    <ProTable
      columns={nestedColumns}
      dataSource={record}
      search={false}
      options={false}
      pagination={false}
      headerTitle={false}
      rowKey={(record) => record?.levelRange}
    />
  )
  const content =
    decisionTable?.length > 0 ? (
      expandedRowRender(decisionTable)
    ) : (
      <div>
        <p>通过:0-80,90-99</p>
        <p>拒绝:200及以上</p>
        <p>人工审核:100-199</p>
        <p>核身:81-89</p>
      </div>
    )

  // 接入点选择下拉
  const handleEpNoChange = async (vals) => {
    if (vals) {
      setSelectNos(vals)
      getSaveSelectOptionFun(vals)
      const res = await getDetailByEpNo({ epNo: vals })
      const { code, body, message: msg } = res || { code: '', body: {} }
      if (code == '0') {
        const { id, descriptions } = body || { id: '', descriptions: [] }
        setDecisionTable(descriptions)
        setRiskLevelConfigId(id)
        setNoDecisionTips(msg)
        // setContent(expandedRowRender(desription))
      }
    }
  }

  const getSaveSelectOptionFun = async (epNo) => {
    // let res = await getSaveSelectOption({
    //   epNo,
    // })
    const { list, map } = await getAllScenesForCPS({ epNos: [epNo], enabled: true })
    setSceneOpt(list)
  }
  const handleRiskLevelAutoSelect = (val) => {
    const code = findDecisionCodeByScore(decisionTable, val)
    if (code) {
      form.setFieldsValue({ decisionType: code })
    } else {
      form.setFieldsValue({ decisionType: undefined })
    }
  }

  // 决策信息--决策操作下拉框选择
  const handleChange = (vals) => {
    setActionsType(vals)
  }
  // action决策配置 --end
  /**
   * 保存
   * 验证action配置 触发action表单验证
   * 取消每行数据表单需要点击保存 优化用户体验
   * @param {Object} values
   */
  const submit = async () => {
    const values = await form.validateFields()
    if (actionsType.includes('SEND_TRIPPAL')) {
      await formTP.validateFields()
    }
    if (actionsType.includes('SEND_QMQ')) {
      await formQmq.validateFields()
    }
    if (actionsType.includes('SEND_EMAIL')) {
      await formEmail.validateFields()
    }
    if (actionsType.includes('PUSH_ENGINE_LIST')) {
      await formEngine.validateFields()
    }
    // 处理实时宽表的入参
    if (actionsType.includes('WIDE_TABLE')) {
      await formWideTable.validateFields()
    }
    if (actionsType.includes('PUSH_VARIABLE')) {
      await formPushVar.validateFields()
      const errTitle = []
      dataSource.dataSourceVARIABLE?.forEach((item) => {
        const column = item.columns.filter((colItem) => {
          return !!colItem.columnValue
        })
        if (item.columns.length > 1) {
          //如果一个表下面列有多个，则至少要配置两列有值， 如果只有一列只需选个主键即可
          if (column.length < 2) {
            errTitle.push(`表名:${item.tableName}，至少2列需有值`)
          }
        }
      })
      if (errTitle.length > 0) {
        //推送实时变量时至少需要2列有值
        Modal.warning({
          title: '缺少列数据',
          width: '500px',
          content: <span className="whitespace-break-spaces">{errTitle.join('\n\r')}</span>,
        })
        return
      }
    }
    if (actionsType.includes('MERCHANT_DISPOSAL')) {
      await formMerchat.validateFields()
    }
    if (actionsType.includes('CREATE_WORKSHEET')) {
      await formWorkOrder.validateFields()
    }
    // 自动定性且录黑服务
    if (actionsType.includes('OFFLINE_AUTO_WORKSHEET')) {
      await formAutoMatic.validateFields()
    }
    if (actionsType.includes('PUSH_GRAPH_CONFIG')) {
      await formGraphConfig.validateFields()
    }
    const andOrData = await andOrRef.current.getData()
    if (Array.isArray(values?.epNos)) {
      values.epNos = values?.epNos?.join()
    }
    if (andOrData?.code === '0') {
      await handleSubmit({
        ...values,
        id: type === 'edit' ? details?.id : null,
        // epNos: values?.epNos?.join(),
        decisionCodes: values?.decisionCodes?.join(),
        conditionExpression: andOrData?.graphJSON, // 配置信息条件配置提交
        offlineKeyRules: andOrData?.offlineKeyRules,
        actions: actionsToParams(dataSource, actionsType),
        riskLevelConfigId: riskLevelConfigId,
      })
    } else {
      warning({
        title: '配置信息错误',
        content: <div className={styles.notices}>{andOrData?.message.join('\n\r')}</div>,
      })
    }
    // await handleSubmit(values)
  }
  // 快速规则保存 提交接口
  const handleSubmit = replaceAndOrSubmit(async (values, replaceStr) => {
    if (replaceStr) {
      andOrRef.current.setData(replaceStr)
      return false
    }
    let res = await saveFastRule(values)
    if (res.code === '0') {
      message.success('保存成功')
      goto('/strategy-manage/rule-speed')
    }
    return res
  })

  useEffect(() => {
    const { offlineKeyRules = [], conditionExpression = '', epNos = [] } = details || {}
    if (details) {
      const conditionExpressionObj = conditionExpression ? JSON.parse(conditionExpression) : {}
      const conditionsArr = conditionExpressionObj ? conditionExpressionObj?.conditions : []
      if (offlineKeyRules && offlineKeyRules?.length > 0) {
        let offlineKeyRuleMap = convertOfflineKeyToMap(offlineKeyRules)
        conditionsArr?.forEach((conditionGroup) => {
          conditionGroup?.conditions?.forEach((condition) => {
            if (offlineKeyRuleMap[`${condition?.leftValue}-${condition?.leftType}`]) {
              // 匹配成功，给条件对象添加 flagStatus 属性
              condition.flagStatus = 'light'
            }
          })
        })
      }

      if (conditionExpressionObj) {
        conditionExpressionObj.conditions = conditionsArr
        details.conditionExpression = JSON.stringify(conditionExpressionObj)
      }
    }
    setState({
      details,
    })
  }, [])
  useEffect(() => {
    ;(async () => {
      if (details && details?.epNos && details?.epNos?.length > 0) {
        getSaveSelectOptionFun(details?.epNos[0])
        const res = await getDetailByEpNo({ epNo: details?.epNos[0] })
        const { code, body, message: msg } = res || { code: '', body: {} }

        if (code == '0') {
          const { id, descriptions } = body || { id: '', descriptions: [] }
          setDecisionTable(descriptions)
          setRiskLevelConfigId(id)
          setNoDecisionTips(msg)
        }
      }
    })()
  }, [details])

  const handleSearch = debounce(async (value) => {
    // if (!value) setActionsList([])
    const { code, body } = await getFuzzyActions(undefined, 'fast_rule')
    setActionsList(body.map(({ name, code }) => ({ label: code + ' - ' + name, value: code })))
  }, 500)

  useAsyncEffect(async () => {
    // 量少,不用模糊搜索了,直接全量
    await handleSearch('')
  }, [])

  return (
    <div className={styles.fmDetails}>
      <Form
        form={form}
        {...layout}
        onFinish={submit}
        initialValues={{
          ...details,
          comment: '',
          decisionCodes: details?.decisionCodes || [],
          scenes: details?.scenes || [],
          pushActionCodes: type === 'edit' ? details?.pushActionCodes || undefined : [],

          // actions: details?.actions || [],
        }}>
        <Card title="基础信息">
          <Row gutter={16}>
            <Col span={24}>
              <FormItem
                label="接入点:"
                name="epNos"
                rules={[{ required: true, message: '请选择接入点' }]}>
                <Select
                  placeholder="请选择接入点"
                  showSearch
                  style={{ width: '100%' }}
                  allowClear
                  // mode="multiple"
                  disabled={type === 'edit'}
                  onChange={handleEpNoChange}>
                  {eventPointWrite?.writeList?.map((v) => {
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
              <FormItem label="场景:" name="scenes">
                <Select
                  placeholder="不选默认为全部"
                  showSearch
                  style={{ width: '100%' }}
                  allowClear
                  mode="multiple"
                  options={sceneOpt}></Select>
              </FormItem>
            </Col>

            <Col span={24}>
              <FormItem
                label="规则名称:"
                name="ruleNo"
                rules={[
                  { required: true, message: '请输入规则名称' },
                  { validator: checkQualified },
                ]}>
                <Input placeholder="请输入规则名称" disabled={type === 'edit'} />
              </FormItem>
            </Col>
            <Col span={24}>
              <FormItem
                label="规则描述:"
                name="ruleDesc"
                rules={[{ required: true, message: '请输入规则描述' }]}>
                <Input placeholder="请输入规则中文名,如:规则" />
              </FormItem>
            </Col>
            <Col span={24}>
              <FormItem
                label="规则分类:"
                name="categoryCode"
                rules={[{ required: true, message: '请选择规则分类!' }]}>
                <TreeSelect
                  style={{ width: '100%' }}
                  showSearch
                  treeNodeFilterProp="title"
                  allowClear
                  styles={{
                    popup: {
                      root: {
                        maxHeight: 400,
                        overflow: 'auto',
                      },
                    },
                  }}
                  treeData={treeData}
                  placeholder="请选择规则分类"
                  treeDefaultExpandAll
                />
              </FormItem>
            </Col>
            <Col span={24}>
              <FormItem label="规则备注:" name="remark">
                <TextArea placeholder="请输入备注" rows={4} maxLength={256} />
              </FormItem>
            </Col>
          </Row>
        </Card>
        <Card title="配置信息" name="conditionExpression">
          <NewAndOr
            andOrRef={andOrRef}
            data={state.details?.conditionExpression || ''}
            configNo={ruleNo}
            configVersion={ruleVersion}
            configType="fastRule"
            highlightID={[]}
            isRuleFlag
          />
        </Card>
        <Card title="决策信息">
          <FormItem label="决策分:">
            <Space>
              <FormItem
                name="riskLevel"
                rules={[{ required: true, message: '请输入决策分' }]}
                noStyle>
                <InputNumber
                  placeholder="请输入决策分"
                  min={0}
                  onChange={handleRiskLevelAutoSelect}
                />
              </FormItem>
              <Popover content={content} title="分值说明">
                <ExclamationCircleOutlined />
              </Popover>
            </Space>
          </FormItem>

          {decisionTable && decisionTable?.length > 0 ? (
            <FormItem
              label="决策结果:"
              name="decisionType"
              rules={[{ required: true, message: '请选择决策结果' }]}>
              <Radio.Group disabled className={styles.decisionRadio}>
                {decisionTable?.map((v) => (
                  <Radio value={v.code} key={v.code + v.name}>
                    {v.name}
                  </Radio>
                ))}
              </Radio.Group>
            </FormItem>
          ) : (
            <FormItem
              label="决策结果:"
              name="decisionType"
              rules={[{ required: true, message: '请选择决策结果' }]}>
              <span style={{ color: 'red' }}>
                {' '}
                {noDecisionTips || '该接入点下未配置决策分，请先去决策分管理配置。'}
              </span>
            </FormItem>
          )}

          <FormItem
            name="decisionCodes"
            rules={[{ required: false, message: '请选择决策码' }]}
            label="决策码:">
            <TreeSelect
              style={{ width: '100%' }}
              showSearch
              treeNodeFilterProp="title"
              allowClear
              styles={{
                popup: {
                  root: {
                    maxHeight: 400,
                    overflow: 'auto',
                  },
                },
              }}
              treeData={treeDataDecision}
              placeholder="请选择决策码"
              multiple
              treeDefaultExpandAll
            />
          </FormItem>
          {platform == platformEnum.NSE && isCanOption(roles, ['B00000251']) && (
            <>
              {/* <FormItem
                label="决策操作:"
                {...formItemLayout2}
                rules={[{ required: false, message: '请选择' }]}>
                <Select
                  placeholder="请选择"
                  options={actions}
                  style={{ width: '55.5%' }}
                  mode="multiple"
                  defaultValue={actionsType}
                  onChange={handleChange}
                />
                <ActionPop />
                <ActionEditTable
                  dataSource={dataSource}
                  setDataSource={setDataSource}
                  editableKeys={editableKeys}
                  setEditableRowKeys={setEditableRowKeys}
                  actionsType={actionsType}
                  formTP={formTP}
                  formQmq={formQmq}
                  formEmail={formEmail}
                  formEngine={formEngine}
                  formPushVar={formPushVar}
                  formAutoMatic={formAutoMatic}
                  formMerchat={formMerchat}
                  formWorkOrder={formWorkOrder}
                  formGraphConfig={formGraphConfig}
                />
              </FormItem> */}
              <FormItem label="Action配置编号:" name="pushActionCodes">
                <Select
                  placeholder="请输入关键字搜索"
                  showSearch
                  style={{ width: '100%' }}
                  // onSearch={handleSearch}
                  allowClear
                  options={actionsList}
                  filterOption={(input, option) =>
                    (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                  }
                  mode="multiple"></Select>
              </FormItem>
            </>
          )}
        </Card>
        {type === 'edit' && (
          <Card>
            <Row gutter={16}>
              <Col span={24}>
                <FormItem
                  label="变更描述:"
                  name="comment"
                  rules={[{ required: true, message: '请输入变更描述' }]}>
                  <TextArea placeholder="请输入备注" rows={4} maxLength={256} />
                </FormItem>
              </Col>
            </Row>
          </Card>
        )}
        <div className="details_footer">
          <div className="details_footer_left"></div>
          <Space size={'large'}>
            <LoadingButton
              type="primary"
              onClick={() => {
                submit()
              }}>
              保存
            </LoadingButton>
            <Button
              onClick={() => {
                goto('/strategy-manage/rule-speed')
              }}>
              返回列表页
            </Button>
          </Space>
        </div>
      </Form>
    </div>
  )
}
function mapStateToProps(state) {
  const {
    ruleCategoryList: { treeData },
    decisionCodeList: { treeData: treeDataDecision },
  } = state.common
  return { treeData, treeDataDecision }
}
export default connect(mapStateToProps)(Details)
