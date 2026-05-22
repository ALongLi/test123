import {
  Button,
  Card,
  Col,
  Form,
  Input,
  InputNumber,
  message,
  Modal,
  notification,
  Popover,
  Row,
  Select,
  Space,
  TreeSelect,
} from 'antd'
import { useEffect, useRef, useState } from 'react'

import AuthWrapper, { isCanOption } from '@/components/AuthWrapper'
import { CodeEditor } from '@/components/CodeEditor'
import LoadingButton from '@/components/LoadingButton'
import NewAndOr from '@/components/NewAndOr'
import { getFuzzyActions } from '@/services/common'
import {
  checkRuleExists,
  computeRuleLabel,
  getDeepRuleRelationData,
  saveDeepRule,
} from '@/services/strategy-manage/rule-depth'
import { convertOfflineKeyToMap, platform, platformEnum } from '@/utils'
import { checkQualified } from '@/utils/common'
import { ExclamationCircleOutlined } from '@ant-design/icons'
import { useAsyncEffect, useSetState } from 'ahooks'
import { cloneDeep, debounce } from 'lodash-es'
import { connect } from 'react-redux'
import { replaceAndOrSubmit } from '../../RuleSpeed/Details'
import { actionsToParams, paramsToActions } from '../../utils'
// import './index.ctc.css'
import styles from './index.module.scss'
// import CommonHistoryList from '@/components/CommonHistoryList'
// import { ridUrlParam } from '@/util'
// import { querystring } from '@ctrip/nfes/util'
const FormItem = Form.Item
const layout = {
  labelCol: {
    xs: { span: 9 },
    lg: { span: 3 },
  },
  wrapperCol: {
    xs: { span: 16 },
    lg: { span: 10 },
  },
}

const { TextArea } = Input
const content = (
  <div>
    <p>通过:0-80,90-99</p>
    <p>拒绝:200及以上</p>
    <p>人工审核:100-199</p>
    <p>核身:81-89</p>
  </div>
)

const Details = (props) => {
  const { details, goto, treeData, type = 'add', ruleNo, ruleVersion, roles } = props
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
  const myGraphRef = useRef()
  const recommendRef = useRef(false)
  // action决策配置
  const [formTP] = Form.useForm()
  const [formQmq] = Form.useForm()
  const [formEmail] = Form.useForm()
  const [formEngine] = Form.useForm()
  const [formWideTable] = Form.useForm() //实时宽表
  const [formPushVar] = Form.useForm()
  const [formAutoMatic] = Form.useForm() // 自动定性且录黑服务
  const [formMerchat] = Form.useForm()
  const [formWorkOrder] = Form.useForm()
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
      dataSourceWIDETABLE,
      dataSourceVARIABLE,
      dataSourceMerchant,
      dataSourceWorkOrder,
      dataSourceAutoMatic,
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
    if (dataSourceEngine.length > 0) {
      arr.push('PUSH_ENGINE_LIST')
    }
    // 推送实时宽表
    if (dataSourceWIDETABLE.length > 0) {
      arr.push('WIDE_TABLE')
    }
    if (dataSourceVARIABLE.length > 0) {
      arr.push('PUSH_VARIABLE')
    }

    if (dataSourceMerchant.length > 0) {
      arr.push('MERCHANT_DISPOSAL')
    }
    if (dataSourceAutoMatic.length > 0) {
      arr.push('OFFLINE_AUTO_WORKSHEET')
    }
    if (dataSourceMerchant.length > 0) {
      arr.push('MERCHANT_DISPOSAL')
    }
    if (dataSourceGraphConfig.length > 0) {
      arr.push('PUSH_GRAPH_CONFIG')
    }

    return arr
  })

  const [conditionExpression, setConditionExpression] = useState('')
  const handleChange = (vals) => {
    setActionsType(vals)
  }
  const getConditionExpression = () => {
    console.log('details--', details)
    const { offlineKeyRules = [], conditionExpression = '' } = details || {}

    const conditionExpressionObj = conditionExpression ? JSON.parse(conditionExpression) : {}
    const conditionsArr = conditionExpressionObj ? conditionExpressionObj?.conditions : []
    if (offlineKeyRules && offlineKeyRules?.length > 0) {
      // 循环遍历 offlineKeyRules 数组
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
    conditionExpressionObj.conditions = conditionsArr
    const expressObj = JSON.stringify(conditionExpressionObj)
    return expressObj
  }

  useEffect(() => {
    setConditionExpression(getConditionExpression())
  }, [])
  // action决策配置 --end
  /**
   * 保存
   * @param {Object} values
   * 验证action配置 触发action表单验证
   * 取消每行数据表单需要点击保存 优化用户体验
   */
  const submit = async () => {
    if (isCanOption(roles, 'B00000307')) {
      // 有权限才校验
      if (!recommendRef.current) {
        message.warning('请先点击规则分类标签推荐')
        return
      }
    }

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
    // 自动定性且录黑 保存提交
    if (actionsType.includes('OFFLINE_AUTO_WORKSHEET')) {
      await formAutoMatic.validateFields()
    }
    if (actionsType.includes('MERCHANT_DISPOSAL')) {
      await formMerchat.validateFields()
    }
    if (actionsType.includes('CREATE_WORKSHEET')) {
      await formWorkOrder.validateFields()
    }
    if (actionsType.includes('PUSH_GRAPH_CONFIG')) {
      await formGraphConfig.validateFields()
    }
    // if (!recommendRef.current) {
    //   message.warning('请先点击规则分类标签推荐')
    // }
    await handleSubmit(values)
  }
  const handleSubmit = async (values) => {
    let res = await getDeepRuleRelationData({
      ruleNo: values?.ruleNo || details?.ruleNo,
    })
    if (res.code === '0') {
      await onOk(values)
    } else if (res.code === '1') {
      Modal.confirm({
        title: '确定继续修改吗？',
        icon: <ExclamationCircleOutlined />,
        content: res?.message,
        okText: '确认',
        cancelText: '取消',
        onOk: async (close) => {
          await onOk(values)
          close()
        },
        // centered: true,
      })
    }
    return res
  }

  const handleSave = replaceAndOrSubmit(async (params, replaceStr) => {
    if (replaceStr) {
      andOrRef.current.setData(replaceStr)
      // setConditionExpression(replaceStr)

      return false
    }
    let res = await saveDeepRule(params)
    if (res.code === '0') {
      message.success('保存成功')
      goto('/strategy-manage/rule-depth')
    }
  })
  // 深度规则保存
  const onOk = async (values) => {
    const andOrData = await andOrRef.current.getData()

    const showConfigError = () => {
      notification['error']({
        message: '配置信息错误',
        description: <div className={styles.notices}>{andOrData?.message.join('\n\r')}</div>,
      })
    }
    const { body } = await checkRuleExists(JSON.parse(andOrData?.graphJSON))

    // 如果规则已存在，提示用户
    if (body) {
      Modal.confirm({
        title: '规则已存在',
        content: body,
        okText: '继续创建',
        cancelText: '取消',
        onOk: async () => {
          if (andOrData?.code === '0') {
            await handleSave({
              ...values,
              id: type === 'edit' ? details?.id : null,
              epNos: values?.epNos?.join(),
              conditionExpression: andOrData?.graphJSON,
              offlineKeyRules: andOrData?.offlineKeyRules,
              actions: actionsToParams(dataSource, actionsType),
            })
          } else {
            showConfigError()
          }
        },
      })
      return
    }
    // 正常保存流程
    if (andOrData?.code === '0') {
      await handleSave({
        ...values,
        id: type === 'edit' ? details?.id : null,
        epNos: values?.epNos?.join(),
        conditionExpression: andOrData?.graphJSON,
        offlineKeyRules: andOrData?.offlineKeyRules,
        actions: actionsToParams(dataSource, actionsType),
      })
    } else {
      showConfigError()
    }
  }

  const handleSearch = debounce(async (value) => {
    // if (!value) setActionsList([])
    const { code, body } = await getFuzzyActions(undefined, 'deep_rule')
    setActionsList(body.map(({ name, code }) => ({ label: code + ' - ' + name, value: code })))
  }, 500)

  useAsyncEffect(async () => {
    // 量少,不用模糊搜索了,直接全量
    await handleSearch('')
  }, [])

  // 添加 DOM 操作的错误处理（谷歌翻译为英文的情况下，如果添加treeSelect节点，然后删除到空时，会报错）
  useEffect(() => {
    // 保存原始方法
    const originalRemoveChild = Node.prototype.removeChild
    const originalInsertBefore = Node.prototype.insertBefore

    // 重写 removeChild 方法
    Node.prototype.removeChild = function (child) {
      try {
        if (child.parentNode === this) {
          return originalRemoveChild.call(this, child)
        }
        return child
      } catch (e) {
        console.warn('removeChild error caught (likely due to Google Translate):', e)
        return child
      }
    }

    // 重写 insertBefore 方法
    Node.prototype.insertBefore = function (newNode, referenceNode) {
      try {
        if (!referenceNode || referenceNode.parentNode === this) {
          return originalInsertBefore.call(this, newNode, referenceNode)
        }
        return this.appendChild(newNode)
      } catch (e) {
        console.warn('insertBefore error caught (likely due to Google Translate):', e)
        return this.appendChild(newNode)
      }
    }

    // 清理函数
    return () => {
      Node.prototype.removeChild = originalRemoveChild
      Node.prototype.insertBefore = originalInsertBefore
    }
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
          decisionCode: details?.decisionCode || [],
          pushActionCodes: type === 'edit' ? details?.pushActionCodes || undefined : [],
        }}>
        <Card title="基础信息">
          <Row gutter={16}>
            <Col span={24}>
              <FormItem
                label="深度规则名称:"
                name="ruleNo"
                rules={[
                  { required: true, message: '请输入深度规则名称' },
                  { validator: checkQualified },
                ]}>
                <Input placeholder="请输入深度规则名称" disabled={type === 'edit'} />
              </FormItem>
            </Col>
            <Col span={24}>
              <FormItem
                label="深度规则描述:"
                name="ruleDesc"
                rules={[{ required: true, message: '请输入深度规则描述' }]}>
                <TextArea placeholder="请输入深度规则中文名,如:规则" rows={4} maxLength={256} />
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
              }}                  treeData={treeData}
                  placeholder="请选择规则分类"
                  treeDefaultExpandAll
                />
              </FormItem>
            </Col>
            <Col span={24}>
              <FormItem label="深度规则备注:" name="remark">
                <TextArea placeholder="请输入备注" rows={4} maxLength={256} />
              </FormItem>
            </Col>
          </Row>
        </Card>
        <Card title="配置信息" name="conditionExpression">
          <NewAndOr
            andOrRef={andOrRef}
            data={conditionExpression || ''}
            configNo={ruleNo}
            configVersion={ruleVersion}
            configType="deepRule"
            highlightID={[]}
            isRuleFlag
          />
        </Card>
        <Card title="决策信息">
          <FormItem
            label="风险分:"
            labelCol={{
              xs: { span: 8 },
              sm: { span: 2 },
            }}>
            <Space>
              <FormItem
                name="riskLevel"
                rules={[{ required: true, message: '请输入风险分' }]}
                noStyle>
                <InputNumber style={{ width: '200px' }} placeholder="请输入风险分" min={0} />
              </FormItem>
              <Popover content={content} title="分值说明">
                <ExclamationCircleOutlined />
              </Popover>
            </Space>
          </FormItem>

          <FormItem
            name="decisionCode"
            labelCol={{
              xs: { span: 8 },
              sm: { span: 2 },
            }}
            rules={[{ required: false, message: '请选择风险码' }]}
            label="风险码:">
            <TreeSelect
              key="decision-code-tree-select"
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
              }}              treeData={treeDataDecision}
              placeholder="请选择风险码"
              multiple
              treeDefaultExpandAll
            />
          </FormItem>
          {platform == platformEnum.NSE && isCanOption(roles, ['B00000253']) && (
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
                  formMerchat={formMerchat}
                  formWorkOrder={formWorkOrder}
                  formAutoMatic={formAutoMatic}
                  formGraphConfig={formGraphConfig}
                />
              </FormItem> */}

              <FormItem
                label="Action配置编号:"
                name="pushActionCodes"
                labelCol={{
                  xs: { span: 8 },
                  sm: { span: 2 },
                }}>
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
                  labelCol={{
                    xs: { span: 8 },
                    sm: { span: 2 },
                  }}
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
            <AuthWrapper auth={['B00000307']}>
              <Button
                type="primary"
                onClick={async () => {
                  // TODO 调后端接口获取推荐标签

                  const graphData = await andOrRef.current.getData()
                  if (graphData?.code === '0') {
                    let res = await computeRuleLabel({
                      ...JSON.parse(graphData?.graphJSON),
                    })
                    // 无论成功失败都认为点过了
                    recommendRef.current = true

                    if (res.code === '0') {
                      form.setFieldsValue({
                        categoryCode: res.body?.ruleNo,
                      })

                      if (res.body?.ruleNo) {
                        message.success('规则分类标签推荐成功：' + res.body?.ruleName)
                      } else {
                        message.warning('规则分类标签推荐为空')
                      }
                      Modal.info({
                        width: '80%',
                        title: '规则分类标签推荐报文',
                        icon: null,
                        content: (
                          <CodeEditor
                            value={JSON.stringify(
                              JSON.parse(res.body?.requestFact || '{}'),
                              null,
                              4
                            )}
                            side={false}
                            showRight={{
                              compare: false,
                              commit: false,
                              help: false,
                              fullScreen: false,
                              copy: true,
                            }}
                            showFooter={false}
                            language="json"
                          />
                        ),
                      })
                      // goto('/strategy-manage/rule-depth')
                    }
                  } else {
                    notification['error']({
                      message: '配置信息错误',
                      description: (
                        <div className={styles.notices}>{graphData?.message.join('\n\r')}</div>
                      ),
                    })
                  }
                }}>
                规则分类标签推荐
              </Button>
            </AuthWrapper>

            <LoadingButton
              type="primary"
              onClick={() => {
                submit()
              }}>
              保存
            </LoadingButton>
            <Button
              onClick={() => {
                goto('/strategy-manage/rule-depth')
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
