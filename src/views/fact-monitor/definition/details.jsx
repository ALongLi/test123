import { Button, Card, Checkbox, Col, Form, Input, Modal, Row, Select, Space, Tooltip } from 'antd'
import React, { useEffect, useRef, useState } from 'react'

import { Metric } from '@/components/FactMonitor/Metric'
import { Expression } from '@/components/index'
import { saveDefinition, queryFeiShuGroupList } from '@/services/fact-monitor/definition'
import { getMonitorEnum } from '@/services/fact-monitor/dashboard'

import { convertExpressionToStr, convertStrToExpression } from '@/utils/expression'
// import Loading from '@ctrip/nfes-ui/lib/components/Loading'
import './details.ctc.css'
import styles from './details.module.scss'
import { QuestionCircleOutlined } from '@ant-design/icons'
import { platform, platformEnum } from '@/utils'
import { useRouteLoaderData } from 'react-router-dom'

const { warning } = Modal

const FormItem = Form.Item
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
const formItemLayout = {
  labelCol: {
    xs: { span: 3 },
    sm: { span: 1 },
  },
  wrapperCol: {
    xs: { span: 21 },
    sm: { span: 23 },
  },
}
const { Option } = Select

const Details = (props) => {
  const {
    details,
    goto,
    type = 'add',
    eventPointWrite = {},
    id,
  } = props
  const { writeList = [] } = eventPointWrite
  const { domainList } = useRouteLoaderData('root-layout')

  const [enumData, setEnumData] = useState({})
  console.log("🚀 ~ Details ~ enumData:", enumData)
  const [form] = Form.useForm()
  const metricRef = useRef(null)
  useEffect(() => {
    ; (async () => {
      const monitorEnum = await getMonitorEnum()
      const enums = monitorEnum.body || {}
      // 拉取飞书群列表，映射为下拉 options：value=groupId,label=groupName
      const groupRes = await queryFeiShuGroupList()
      const feishuGroups = (groupRes?.body || []).map((g) => ({
        value: g.groupId,
        label: g.groupName,
      }))
      console.log("🚀 ~ Details ~ feishuGroups:", feishuGroups)
      // 使用 allFSGroup 承载群列表（页面仅展示群ID-群名）
      setEnumData({ ...enums, allFSGroup: feishuGroups })
    })()
  }, [])
  /**
   * 保存
   * @param {Object} values
   */
  const submit = async (values) => {
    const { epNos, enabled, desc, name, ruleGroup, sitemonConfig } = values
    let condition = convertExpressionToStr(values.identifyCondition)
    //{ expr: values.condition.expr, conditions: [] }
    // values.condition.conditions.forEach((item, index) => {
    //   const {field_type,field_value,predicate,values_type,values_value}=item
    //   condition.conditions.push({
    //     id: item.id,
    //     field: {
    //       type: field_type,
    //       value:field_value,
    //     },
    //     predicate:predicate,
    //     values: [{
    //       type: values_type,
    //       value:values_value
    //     }]
    //   })
    // })
    const items = metricRef.current.getData()
    const param = {
      ...values,
      condition,
      epNos,
      enabled,
      desc,
      name,
      ruleGroup,
      items,
      sitemonConfig,
    }
    let alertFlag = false
    items.forEach(({ alertConfigs, name }) => {
      if (!name) {
        alertFlag = true
      }
      alertConfigs.forEach(({ alertConditions }) => {
        alertConditions.forEach(({ nparam, xparam }) => {
          if (!(nparam.toString() && xparam.toString())) {
            alertFlag = true
          }
        })
      })
    })
    if (alertFlag) {
      warning({
        title: `请检查报警条件参数`,
        content: <>{`名称，报警条件 N 和 X 参数不能为空`}</>,
      })
      return
    }
    if (type == 'edit') {
      param.id = id
    }
    const result = await saveDefinition(param)
    warning({
      title: `保存业务监控`,
      content: <>{result.code == '0' ? '操作成功' : result.message}</>,
      afterClose: () => {
        if (result.code == '0') {
          goto(`/fact-monitor/definition`)
        }
      },
    })
  }

  return (
    <div className={styles.fmDetails}>
      <Form
        form={form}
        {...layout}
        onFinish={submit}
        initialValues={{
          ...details,
          identifyCondition: convertStrToExpression(details?.condition),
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
                  mode="multiple">
                  {writeList?.map((v) => {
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
              <FormItem
                label="业务监控名称:"
                name="name"
                rules={[{ required: true, message: '请输入业务监控名称' }]}>
                <Input placeholder="请输入业务监控名称" />
              </FormItem>
            </Col>
            <Col span={24}>
              <FormItem
                label="所属风险域:"
                name="riskDomain"
                rules={[{ required: true, message: '请选择' }]}>
                <Select
                  placeholder="请选择"
                  showSearch
                  style={{ width: '100%' }}
                  options={domainList}
                  fieldNames={{ label: 'domainName', value: 'domainId' }}
                  allowClear></Select>
              </FormItem>
            </Col>
            <Col span={24}>
              <FormItem label="状态:" name="enabled" valuePropName="checked">
                <Checkbox>启用</Checkbox>
              </FormItem>
            </Col>
            <Col span={24}>
              <FormItem
                label={
                  <Tooltip title="sitemon告警专用，其它请勿选择">
                    <span>
                      sitemon告警
                      <QuestionCircleOutlined />
                    </span>
                  </Tooltip>
                }
                name="sitemonConfig">
                <Select style={{ width: '50%' }} defaultValue={false}>
                  <Option value={true}>是</Option>
                  <Option value={false}>否</Option>
                </Select>
              </FormItem>
            </Col>
            <Col span={24}>
              <FormItem label="描述:" name="desc" rules={[{ message: '请输入备注' }]}>
                <Input placeholder="请输入备注" />
              </FormItem>
            </Col>
          </Row>
        </Card>
        <Card title="监控条件">
          <FormItem name="identifyCondition" {...formItemLayout}>
            <Expression title="" name="condit" type={type} />
          </FormItem>
        </Card>
        <Card
          title={
            <>
              统计指标
              <QuestionCircleOutlined
                style={{
                  marginLeft: '10px',
                }}
                onClick={() => {
                  // TODO 尚城没这个链接
                  if (platform != platformEnum.NSE) {
                    window.open('/fact-monitor-help.html')
                  } else {
                    window.open('http://conf.ctripcorp.com/pages/viewpage.action?pageId=1184201397')
                  }
                }}
              />
            </>
          }>
          <Metric
            value={details?.items ? details.items : []}
            enumData={enumData}
            metricRef={metricRef}
          />
          {/* <FormItem name="indicator" {...formItemLayout}>
            <FormItem
                  label="名称:"
                  name="name"
                  rules={[{ required: true, message: '请输入指标描述' }]}>
                  <Input placeholder="请输入指标名称" />
            </FormItem>
            <FormItem
                  label="条件:"
                  name="condition"
                  rules={[{ required: true, message: '请输入指标条件' }]}>
                  <Input placeholder="请输入指标条件" />
                </FormItem>
          </FormItem> */}
        </Card>
        <div className="details_footer">
          <div className="details_footer_left"></div>
          <Space size={'large'}>
            <Button type="primary" htmlType="submit">
              保存
            </Button>
            <Button
              onClick={() => {
                goto('/fact-monitor/definition')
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
