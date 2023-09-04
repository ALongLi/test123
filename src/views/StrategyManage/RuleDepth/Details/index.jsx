import React, { useEffect, useRef, useState } from 'react'
import {
  Form,
  Card,
  Row,
  Col,
  Select,
  Input,
  Space,
  Button,
  message,
  notification,
  TreeSelect,
  Popover,
  Modal,
  InputNumber,
} from 'antd'

import { connect } from 'react-redux'
import { ExclamationCircleOutlined } from '@ant-design/icons'
import { saveFastRule, getDeepRuleRelationData } from '@/services/strategy-manage/rule-depth'
import { checkQualified } from '@/utils/common'
import GraphView from '@/components/Graph2'
import { paramsToActions, actionsToParams } from '../../utils'
import ActionEditTable from '../../Components/ActionEditTable'
import ActionPop from '../../Components/ActionPopover'
import { actions } from '@/views/config/dataType'
import { useSetState } from 'ahooks'
import { platformEnum,platform } from '@/utils'
import styles from './index.module.scss'
import './index.ctc.css'

// import CommonHistoryList from '@/components/CommonHistoryList'
// import { ridUrlParam } from '@/utils'
// import { querystring } from '@ctrip/nfes-util'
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
const content = (
  <div>
    <p>通过:0-80,90-99</p>
    <p>拒绝:200及以上</p>
    <p>人工审核:100-199</p>
    <p>核身:81-89</p>
  </div>
)
const Details = (props) => {
  const { details, goto, treeData, treeDataDecision, type = 'add' } = props
  const [form] = Form.useForm()
  const myGraphRef = useRef()
  // action决策配置
  const [formQmq] = Form.useForm()
  const [formEmail] = Form.useForm()
  const [formCounter] = Form.useForm()
  const [dataSource, setDataSource] = useSetState(paramsToActions(details?.actions || []))
  const [editableKeys, setEditableRowKeys] = useSetState({
    editableKeysQmq: [],
    editableKeysEmail: [],
    editableKeysCounter: [],
  })
  const [actionsType, setActionsType] = useState(() => {
    let arr = []
    const { dataSourceQmq, dataSourceEmail, dataSourceCounter } = dataSource
    if (dataSourceQmq.length > 0) {
      arr.push('SEND_QMQ')
    }
    if (dataSourceEmail.length > 0) {
      arr.push('SEND_EMAIL')
    }
    if (dataSourceCounter.length > 0) {
      arr.push('PUSH_COUNTER_LIST')
    }
    return arr
  })
  const handleChange = (vals) => {
    setActionsType(vals)
  }
  // action决策配置 --end
  /**
   * 保存
   * @param {Object} values
   * 验证action配置 触发action表单验证
   * 取消每行数据表单需要点击保存 优化用户体验
   */
  const submit = async (values) => {
    // const { editableKeysQmq, editableKeysEmail, editableKeysCounter } = editableKeys
    // const isAction =
    //   (actionsType.includes('SEND_QMQ') && editableKeysQmq.length > 0) ||
    //   (actionsType.includes('SEND_EMAIL') && editableKeysEmail.length > 0) ||
    //   (actionsType.includes('PUSH_COUNTER_LIST') && editableKeysCounter.length > 0)
    // if (isAction) {
    //   Modal.confirm({
    //     title: '确认提交吗？',
    //     icon: <ExclamationCircleOutlined />,
    //     content: '有未保存的决策操作!!!',
    //     okText: '确认',
    //     cancelText: '取消',
    //     onOk: async (close) => {
    //       await handleSubmit(values)
    //       close()
    //     },
    //   })
    // } else {
    //   await handleSubmit(values)
    // }
    if (actionsType.includes('SEND_QMQ')) {
      await formQmq.validateFields()
    }
    if (actionsType.includes('SEND_EMAIL')) {
      await formEmail.validateFields()
    }
    if (actionsType.includes('PUSH_COUNTER_LIST')) {
      await formCounter.validateFields()
    }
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
  }
  const onOk = async (values) => {
    const graphData = await myGraphRef.current.getGraphData()
    if (graphData?.code === '0') {
      let res = await saveFastRule({
        ...values,
        id: type === 'edit' ? details?.id : null,
        epNos: values?.epNos?.join(),
        conditionExpression: graphData?.graphJSON,
        actions: actionsToParams(dataSource, actionsType),
      })
      if (res.code === '0') {
        message.success('保存成功')
        goto('/strategy-manage/rule-depth')
      } else {
        notification['error']({
          message: '保存失败!!!',
          description: res.message,
          duration: 5,
          key: 'error',
        })
      }
    } else {
      notification['error']({
        message: '配置信息错误',
        description: <div className={styles.notices}>{graphData?.message.join('\n\r')}</div>,
      })
    }
  }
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
        }}>
        <Card title="基础信息(深度规则)">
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
                <Input placeholder="请输入深度规则中文名,如:规则" />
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
                  dropdownStyle={{ maxHeight: 400, overflow: 'auto' }}
                  treeData={treeData}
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
          <GraphView
            graphRef={myGraphRef}
            ref={myGraphRef}
            id="graph-strategy"
            graphData={details?.conditionExpression || ''}
            highlightID={[]}
          />
          {/* </FormItem> */}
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
            rules={[{ required: false, message: '请选择决策码' }]}
            label="风险码:">
            <TreeSelect
              style={{ width: '100%' }}
              showSearch
              treeNodeFilterProp="title"
              allowClear
              dropdownStyle={{ maxHeight: 400, overflow: 'auto' }}
              treeData={treeDataDecision}
              placeholder="请选择决策码"
              multiple
              treeDefaultExpandAll
            />
          </FormItem>
          {platform != platformEnum.JD && (
            <FormItem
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
                formQmq={formQmq}
                formEmail={formEmail}
                formCounter={formCounter}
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
          <Space size={'large'}>
            <Button type="primary" htmlType="submit">
              保存
            </Button>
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
