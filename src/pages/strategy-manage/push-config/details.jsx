/***
 * Action推送管理详情页
 */

import { getPushConfigDetail, savePushConfig } from '@/services/strategy-manage/push-action'
import { actions } from '@/views/config/dataType'
import ActionEditTable from '@/views/StrategyManage/Components/ActionEditTable'
import ActionPop from '@/views/StrategyManage/Components/ActionPopover'
import { useAsyncEffect, useSetState } from 'ahooks'
import { Button, Card, Col, Form, Input, message, Modal, Row, Select, Space } from 'antd'
import { useEffect, useState } from 'react'
import { withNavigation } from '@/components/BasePage'
import LoadingButton from '@/components/LoadingButton'
import { platform, platformEnum } from '@/utils'
import { actionsToParams, paramsToActions } from '@/views/StrategyManage/utils'
import { getRuleActions } from '@/services/common'
const FormItem = Form.Item
const layout = {
  labelCol: {
    xs: { span: 10 },
    sm: { span: 4 },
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

const Details = (props) => {
  const { goto, type = 'add', query } = props
  const { ruleNo = '', ruleVersion = '' } = query || {}
  const [details, setDetails] = useState(undefined)
  // const details = useRouteLoaderData('root-layout')

  const [form] = Form.useForm()
  // action决策配置
  const [formTP] = Form.useForm()
  const [formQmq] = Form.useForm()
  const [formEmail] = Form.useForm()
  const [formEngine] = Form.useForm()
  const [formPushVar] = Form.useForm()
  const [formMerchat] = Form.useForm()
  const [formWorkOrder] = Form.useForm()
  const [formHandlerTip] = Form.useForm()
  const [formAutoMatic] = Form.useForm() // 自动定性且录黑服务
  const [formWideTable] = Form.useForm() // 实时宽表
  const [formRiskLabelWideTable] = Form.useForm() // 标签平台实时宽表
  const [formRiskLabelBwList] = Form.useForm() // 标签平台名单库
  const [formIvr] = Form.useForm() // IVR外呼
  const [formGraphConfig] = Form.useForm() // 推送图配置服务
  const [formIdentityVerification] = Form.useForm() // 风险核身决策
  const [formWhaleGuard] = Form.useForm() // 鲸盾封禁解封
  const [formTripAccount] = Form.useForm() // Trip账号处置
  const [dataSource, setDataSource] = useSetState(paramsToActions(details?.actions || []))
  const [editableKeys, setEditableRowKeys] = useSetState({
    editableKeysTP: [],
    editableKeysQmq: [],
    editableKeysEmail: [],
    editableKeysCounter: [],
    editableKeysHandlerTip: [],
    editableKeysIvr: [],
    editableKeysGraphConfig: [],
    editableKeysRiskLabelWideTable: [],
    editableKeysRiskLabelBwList: [],
  })
  const [actionsType, setActionsType] = useState(() => {
    let arr = []
    const {
      dataSourceTP,
      dataSourceQmq,
      dataSourceEmail,
      dataSourceEngine,
      dataSourceVARIABLE = [],
      dataSourceMerchant,
      dataSourceWorkOrder,
      dataSourceWIDETABLE = [],
      dataSourceRiskLabelWideTable = [],
      dataSourceRiskLabelBwList = [],
      dataSourceAutoMatic = [],
      dataSourceHandlerTip = [],
      dataSourceIvr = [],
      dataSourceGraphConfig = [],
      dataSourceIdentityVerification = [],
      dataSourceWhaleGuard = [],
      dataSourceTripAccount = [],
    } = dataSource
    if (dataSourceWIDETABLE.length > 0) {
      arr.push('WIDE_TABLE')
    }
    if (dataSourceRiskLabelWideTable.length > 0) {
      arr.push('RISK_LABEL_WIDE_TABLE')
    }
    if (dataSourceRiskLabelBwList.length > 0) {
      arr.push('RISK_LABEL_PUSH_BW_LIST')
    }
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
    if (dataSourceHandlerTip.length > 0) {
      arr.push('PROCESS_TIPS')
    }
    if (dataSourceIvr.length > 0) {
      arr.push('IVR_OUTBOUND_CALL')
    }
    if (dataSourceGraphConfig.length > 0) {
      arr.push('PUSH_GRAPH_CONFIG')
    }
    if (dataSourceIdentityVerification.length > 0) {
      arr.push('PUSH_IDENTITY_VERIFICATION')
    }
    if (dataSourceWhaleGuard.length > 0) {
      arr.push('ANTIBOT_BLOCK_UNBLOCK')
    }
    if (dataSourceTripAccount.length > 0) {
      arr.push('TRIP_ACCOUNT_DISPOSAL')
    }
    return arr
  })

  const [ruleActions, setRuleActions] = useState([])
  useAsyncEffect(async () => {
    const { code, body } = await getRuleActions()
    setRuleActions(body || [])
  }, [])
  useAsyncEffect(async () => {
    if (ruleNo) {
      const { code, body } = await getPushConfigDetail({
        actionCode: ruleNo,
        ruleVersion,
      })
      if (code === '0') {
        // details = res.body

        const { conditionExpression } = body || {}
        if (body) {
          const conditionExpressionObj = conditionExpression ? JSON.parse(conditionExpression) : {}
          const conditionsArr = conditionExpressionObj ? conditionExpressionObj?.conditions : []
          if (conditionExpressionObj) {
            conditionExpressionObj.conditions = conditionsArr
            body.conditionExpression = JSON.stringify(conditionExpressionObj)
          }
        }
        setDetails(body)
        form.setFieldsValue(body)
        const dataSource = paramsToActions(body.actions || [])
        setDataSource(dataSource)

        let arr = []
        const {
          dataSourceTP,
          dataSourceQmq,
          dataSourceEmail,
          dataSourceEngine,
          dataSourceVARIABLE = [],
          dataSourceWIDETABLE,
          dataSourceRiskLabelWideTable = [],
          dataSourceRiskLabelBwList = [],
          dataSourceMerchant,
          dataSourceWorkOrder,
          dataSourceAutoMatic = [],
          dataSourceHandlerTip = [],
          dataSourceIvr = [],
          dataSourceGraphConfig = [],
          dataSourceIdentityVerification = [],
          dataSourceWhaleGuard = [],
          dataSourceTripAccount = [],
        } = dataSource
        // 推送实时宽表
        if (dataSourceWIDETABLE.length > 0) {
          arr.push('WIDE_TABLE')
        }
        if (dataSourceRiskLabelWideTable.length > 0) {
          arr.push('RISK_LABEL_WIDE_TABLE')
        }
        if (dataSourceRiskLabelBwList.length > 0) {
          arr.push('RISK_LABEL_PUSH_BW_LIST')
        }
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
        if (dataSourceHandlerTip.length > 0) {
          arr.push('PROCESS_TIPS')
        }
        if (dataSourceIvr.length > 0) {
          arr.push('IVR_OUTBOUND_CALL')
        }
        if (dataSourceGraphConfig.length > 0) {
          arr.push('PUSH_GRAPH_CONFIG')
        }
        if (dataSourceIdentityVerification.length > 0) {
          arr.push('PUSH_IDENTITY_VERIFICATION')
        }
        if (dataSourceWhaleGuard.length > 0) {
          arr.push('ANTIBOT_BLOCK_UNBLOCK')
        }
        if (dataSourceTripAccount.length > 0) {
          arr.push('TRIP_ACCOUNT_DISPOSAL')
        }
        setActionsType(arr)
      }
    }
    setDetails({})
  }, [])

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
    if (actionsType.includes('WIDE_TABLE')) {
      await formWideTable.validateFields()
    }
    if (actionsType.includes('RISK_LABEL_WIDE_TABLE')) {
      await formRiskLabelWideTable.validateFields()
    }
    if (actionsType.includes('RISK_LABEL_PUSH_BW_LIST')) {
      await formRiskLabelBwList.validateFields()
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
          content: <span className="wsbs">{errTitle.join('\n\r')}</span>,
        })
        return
      }
    }
    if (actionsType.includes('PUSH_GRAPH_CONFIG')) {
      await formGraphConfig.validateFields()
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
    // 处理提示
    if (actionsType.includes('PROCESS_TIPS')) {
      await formHandlerTip.validateFields()
    }
    if (actionsType.includes('IVR_OUTBOUND_CALL')) {
      await formIvr.validateFields()
    }
    if (actionsType.includes('PUSH_IDENTITY_VERIFICATION')) {
      await formIdentityVerification.validateFields()
    }
    if (actionsType.includes('ANTIBOT_BLOCK_UNBLOCK')) {
      await formWhaleGuard.validateFields()
    }
    if (actionsType.includes('TRIP_ACCOUNT_DISPOSAL')) {
      await formTripAccount.validateFields()
    }

    // 合并鲸盾表格编辑态中的字段回 dataSource（EditableProTable 在未保存本行时值只在 form 里）
    let effectiveDataSource = dataSource
    if (actionsType.includes('ANTIBOT_BLOCK_UNBLOCK')) {
      const wg = formWhaleGuard.getFieldsValue()
      effectiveDataSource = {
        ...effectiveDataSource,
        dataSourceWhaleGuard: (effectiveDataSource.dataSourceWhaleGuard || []).map((row) => ({
          ...row,
          ...(wg?.[row.id] || {}),
        })),
      }
    }
    if (actionsType.includes('TRIP_ACCOUNT_DISPOSAL')) {
      const ta = formTripAccount.getFieldsValue()
      effectiveDataSource = {
        ...effectiveDataSource,
        dataSourceTripAccount: (effectiveDataSource.dataSourceTripAccount || []).map((row) => ({
          ...row,
          ...(ta?.[row.id] || {}),
        })),
      }
    }

    await handleSubmit(values, effectiveDataSource)
  }
  // 推送Action保存
  const handleSubmit = async (values, effectiveDataSource = dataSource) => {
    // const graphData = await myGraphRef.current.getGraphData() //已注释
    console.log('values保存--', effectiveDataSource, actionsType)
    const  actions = actionsToParams(effectiveDataSource, actionsType)
    console.log('values保存actions--', actions)
    let res = await savePushConfig({
      ...values,
      id: type === 'edit' ? details?.id : undefined,
      epNos: typeof values.epNos == 'object' ? values?.epNos : [values?.epNos], //改成了单选，接收的是字符串，提交过去时转成数组
      actionCode: type === 'edit' ? values?.actionCode : undefined,
      // conditionExpression: graphData?.graphJSON, // 配置信息条件配置提交
      actions:actions
    })
    if (res.code === '0') {
      message.success('保存成功')
      goto('/strategy-manage/push-config')
    }
    return res
  }

  return (
    <div>
      {details && (
        <>
          <Form
            form={form}
            {...layout}
            onFinish={submit}
            initialValues={{
              ...details,
              comment: '',
              actionCode: type === 'edit' ? details?.actionCode : undefined,
              syncExecute: details?.syncExecute || 'async',
              // syncExecute: type === 'edit'? details?.syncExecute : 'async',
              // actions: details?.actions || [],
            }}>
            <Card title="基础信息">
              <Row gutter={16}>
                <Col span={24}>
                  <FormItem
                    label="Action推送配置编号:"
                    name="actionCode"
                    rules={[{ required: false, message: '请输入Action推送配置编号' }]}>
                    <Input
                      placeholder="请输入Action推送配置编号"
                      defaultValue="系统自动生成"
                      disabled
                    />
                  </FormItem>
                </Col>
                <Col span={24}>
                  <FormItem
                    label="Action推送配置描述:"
                    name="actionDesc"
                    rules={[{ required: true, message: '请输入Action推送配置描述' }]}>
                    <Input placeholder="请输入Action推送配置描述" />
                  </FormItem>
                </Col>

                <Col span={24}>
                  <FormItem label="备注:" name="remark">
                    <TextArea placeholder="请输入备注" rows={4} maxLength={256} />
                  </FormItem>
                </Col>
              </Row>
            </Card>
            <Card title="决策信息">
              {platform == platformEnum.NSE && (
                <FormItem
                  label="决策操作:"
                  {...formItemLayout2}
                  rules={[{ required: false, message: '请选择' }]}>
                  <Select
                    placeholder="请选择"
                    options={ruleActions}
                    fieldNames={{ label: 'name', value: 'code' }}
                    filterOption={(input, option) =>
                      (option?.name ?? '').toLowerCase().includes(input.toLowerCase())
                    }
                    style={{ width: '55.5%' }}
                    mode="multiple"
                    value={actionsType}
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
                    formWideTable={formWideTable}
                    formRiskLabelWideTable={formRiskLabelWideTable}
                    formRiskLabelBwList={formRiskLabelBwList}
                    formWorkOrder={formWorkOrder}
                    formHandlerTip={formHandlerTip}
                    formIvr={formIvr}
                    formGraphConfig={formGraphConfig}
                    formIdentityVerification={formIdentityVerification}
                    formWhaleGuard={formWhaleGuard}
                    formTripAccount={formTripAccount}
                  />
                </FormItem>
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
                    goto('/strategy-manage/push-config')
                  }}>
                  返回列表页
                </Button>
              </Space>
            </div>
          </Form>
        </>
      )}
    </div>
  )
}

export default withNavigation(Details)
