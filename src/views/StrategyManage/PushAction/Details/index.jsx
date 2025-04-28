/***
 * Action推送管理详情页
 */

import React, { useState, useRef, useEffect } from 'react'
import { Form, Card, Row, Col, Select, Input, Space, Button, message, Modal } from 'antd'
import { getExecutionTypes, savePushAction } from '@/services/strategy-manage/push-action'
import { getAllScenesForCPS, getFuzzyActions } from '@/services/common'
import { checkQualified } from '@/utils/common'
import NewAndOr from '@/components/NewAndOr'
import ActionEditTable from '../../Components/ActionEditTable'
import ActionPop from '../../Components/ActionPopover'
import { actions } from '@/views/config/dataType'
import { useSetState } from 'ahooks'
import { paramsToActions, actionsToParams } from '../../utils'
import styles from './index.module.scss'
import './index.ctc.css'
import LoadingButton from '@/components/LoadingButton'
import { platform, platformEnum } from '@/utils'
import { debounce } from 'lodash-es'
const FormItem = Form.Item
const { warning } = Modal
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
  const {
    details,
    goto,
    type = 'add',
    eventPoint: { list },
    eventPointWrite,
  } = props
  const [scenes, setScenes] = useState({ list: [], map: {} })
  const [form] = Form.useForm()
  const andOrRef=useRef()

  const [syncExecuteEmun, setSyncExecuteEmun] = useState([])
  const [actionsList, setActionsList] = useState([])
  // 决策信息--决策操作下拉框选择
  // const handleChange = (vals) => {
  //   setActionsType(vals)
  // }
  // action决策配置 --end
  /**
   * 保存
   * 验证action配置 触发action表单验证
   * 取消每行数据表单需要点击保存 优化用户体验
   * @param {Object} values
   */
  const submit = async () => {
    const values = await form.validateFields()
    await handleSubmit(values)
  }
  // 推送Action保存
  const handleSubmit = async (values) => {
    const data=await andOrRef.current.getData()
    if (data?.code === '0') {
      let res = await savePushAction({
        ...details,
        ...values,
        id: type === 'edit' ? details?.id : undefined,
        epNos: typeof values.epNos == 'object' ? values?.epNos : [values?.epNos], //改成了单选，接收的是字符串，提交过去时转成数组
        actionNo: type === 'edit' ? values?.actionNo : undefined,
        conditionExpression: data?.graphJSON, // 配置信息条件配置提交
        // actions: actionsToParams(dataSource, actionsType),
      })
      if (res.code === '0') {
        message.success('保存成功')
        goto('/strategy-manage/push-action')
      }
      return res
    } else {
      warning({
        title: '配置信息错误',
        content: <div className={styles.notices}>{data?.message.join('\n\r')}</div>,
      })
    }
  }
  const [state, setState] = useSetState({
    details: [],
  })
  useEffect(() => {
    console.log('details--', details)
    const { conditionExpression } = details || {}
    if (details) {
      const conditionExpressionObj = conditionExpression ? JSON.parse(conditionExpression) : {}
      const conditionsArr = conditionExpressionObj ? conditionExpressionObj?.conditions : []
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
      const { code, body, message: msg } = await getExecutionTypes()
      if (code == '0') {
        setSyncExecuteEmun(body)
      }
      if (['edit', 'copy'].includes(type)) {
        const { list, map } = await getAllScenesForCPS({
          epNos: details.epNos,
          ruleNo: details.actionNo || '',
          ruleType: 'PUSH_ACTION',
          enabled: true,
        })
        setScenes({ list, map })
      }
    })()
  }, [])

  const handleSearch = debounce(async (value) => {
    if (!value) setActionsList([])
    const { code, body } = await getFuzzyActions(value)
    setActionsList(body.map(({ name, code }) => ({ label: code + ' - ' + name, value: code })))
  }, 500)
  return (
    <div className={styles.fmDetails}>
      <Form
        form={form}
        {...layout}
        onFinish={submit}
        initialValues={{
          ...details,
          comment: '',
          actionNo: type === 'edit' ? details?.actionNo : undefined,
          syncExecute: details?.syncExecute || 'async',
          pushActionCodes: type !== 'add' ? details?.pushActionCodes || undefined : [],
          // syncExecute: type === 'edit'? details?.syncExecute : 'async',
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
                  //mode="multiple"
                  disabled={type === 'edit'}
                  // onChange={async(value)=>{
                  //   const { list,map} = await getAllScenesForCPS({epNos:value,ruleNo:details.actionNo||'',ruleType:'PUSH_ACTION'})
                  //   setScenes({list,map})
                  // }}
                >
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
            {/* <Col span={24}>
            <FormItem
                label="场景:"
                name="sceneCodes"
                rules={[{ required: true, message: '请选择接入点' }]}>
                <Select
                  placeholder="请选择场景"
                  showSearch
                  style={{ width: '100%' }}
                  allowClear
                  mode="multiple"
                  options={scenes.list}
                  >
                </Select>
              </FormItem>
            </Col> */}
            <Col span={24}>
              <FormItem label="Action规则名称:" name="actionNo">
                <Input placeholder="请输入" defaultValue="系统自动生成" disabled />
              </FormItem>
            </Col>
            <Col span={24}>
              <FormItem
                label="Action规则描述:"
                name="actionDesc"
                rules={[{ required: true, message: '不能为空' }]}>
                <Input placeholder="请输入" />
              </FormItem>
            </Col>
            <Col span={24}>
              <FormItem
                label="Action配置编号:"
                name="pushActionCodes"
                rules={[{ required: true, message: '请选择' }]}>
                <Select
                  placeholder="请输入关键字搜索"
                  showSearch
                  style={{ width: '100%' }}
                  onSearch={handleSearch}
                  allowClear
                  filterOption={(input, option) =>
                    (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                  }
                  // optionItemRender={(item, { inputValue }) => {
                  //   return item.label + ' - ' + item.value
                  // }}

                  options={actionsList}
                  // fieldNames={{ label: 'code', value: 'code' }}
                  mode="multiple"></Select>
              </FormItem>
            </Col>

            <Col span={24}>
              <FormItem
                label="推送方式:"
                name="syncExecute"
                rules={[{ required: true, message: '请选择推送方式' }]}>
                <Select
                  placeholder="请选择推送方式"
                  showSearch
                  style={{ width: '100%' }}
                  allowClear>
                  {syncExecuteEmun.map((v) => {
                    return (
                      <Option key={v.key} value={v.value}>
                        {v.desc}
                      </Option>
                    )
                  })}
                </Select>
              </FormItem>
            </Col>
            <Col span={24}>
              <FormItem label="备注:" name="remark">
                <TextArea placeholder="请输入备注" rows={4} maxLength={256} />
              </FormItem>
            </Col>
          </Row>
        </Card>
        <Card title="配置信息" name="conditionExpression">
          <NewAndOr
            data={state.details?.conditionExpression || ''}
            highlightID={[]}
            andOrRef={andOrRef}
          />
          {/* </FormItem> */}
        </Card>
        {/* <Card title="决策信息">
          {platform == platformEnum.NSE && (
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
                formTP={formTP}
                formQmq={formQmq}
                formEmail={formEmail}
                formEngine={formEngine}
                formWideTable={formWideTable}
                formPushVar={formPushVar}
                formAutoMatic={formAutoMatic}
                formMerchat={formMerchat}
                formWorkOrder={formWorkOrder}
              />
            </FormItem>
          )}
        </Card> */}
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
                goto('/strategy-manage/push-action')
              }}>
              返回列表页
            </Button>
          </Space>
        </div>
      </Form>
    </div>
  )
}

export default Details
