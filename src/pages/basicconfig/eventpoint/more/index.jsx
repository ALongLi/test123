/*
 * @Author: ziqian.wang
 * @Date: 2021/8/18
 * @LastEditTime: 2022-09-29
 * @LastEditors:Zhenwang Yang
 * @Description: 迁移到京东云部署
 */
import React from 'react'
import MyBasePage, { MyHocPage } from '@/components/BasePage'
import { Button, Form, Spin } from 'antd'
import { Expression, SelectBox, Values } from '@/components/index'
import { getEventPoints } from '@/utils/expression'
import { getInitConditions, formItemLayout, onFinish } from './service'
import { initValue } from '@/components/Expression/service'

import './index.scss'
import './index.ctc.css'

@MyHocPage
export default class More extends MyBasePage {
  pageName = 'event-point-more'
  formRef = React.createRef()

  state = {
    epNo: '',
    eventPoints: [],
    initialValues: {},
    loading: true,
  }

  // init
  getInitialState = async () => {
    const { searchParams } = this.props
    // const epNo = ctx.query.epNo
    let epNo = searchParams.get('epNo')
    let eventPoint = await this.getEventPoint(epNo)
    let initialValues = getInitConditions(eventPoint)
    this.setState({
      epNo,
      initialValues,
      loading: false,
    })
    // form.resetFields()
    const forwardCondition = initValue(initialValues?.forwardCondition)
    const discardCondition = initValue(initialValues?.discardCondition)
    this.formRef?.current?.setFieldsValue({
      ...initialValues,
      // forwardCondition: ,
      forwardCondition_condition: forwardCondition?.conditions || [],
      forwardCondition_expr: forwardCondition?.expr || '',
      discardCondition_condition: discardCondition?.conditions || [],
      discardCondition_expr: discardCondition?.expr || '',
    })
  }

  async componentDidMount() {
    await this.getInitialState()
    let eventPoints = getEventPoints(this.props.eventPoint.list)
    this.setState({
      eventPoints,
    })
  }

  getEventPoint = async (epNo) => {
    let eventPointRes = await this.fetchData({
      url: 'ep/getEventPoint/' + epNo,
      method: 'GET',
      urlType: 'old',
    })
    if (eventPointRes.code != '0') {
      return {}
    }
    return eventPointRes.body
  }

  render() {
    const { initialValues, eventPoints, epNo, loading } = this.state

    return (
      <div>
        {/* <span className="c697882 fs22 mb20">接入点配置</span> */}
        <div className="p24 bgcfff search">
          <Spin spinning={loading}>
            <Form
              name="advanced_search"
              className="mr15 ml15"
              onFinish={(values) => onFinish(epNo, values, this.props?.goto)}
              initialValues={initialValues}
              layout={formItemLayout}
              ref={this.formRef}>
              <Form.Item name="forwardCondition">
                <Expression title="转发条件" name="forwardCondition" />
              </Form.Item>

              <Form.Item name="forwardEventPoint" label="接入点" {...formItemLayout}>
                <SelectBox options={eventPoints || []} style={{ width: '90%' }} />
              </Form.Item>

              <Form.Item name="discardCondition">
                <Expression title="丢弃请求条件" name="discardCondition" />
              </Form.Item>

              <Values name="hashKeys" title="请求哈希的键(OR关系)" layout={formItemLayout} />

              <Form.Item wrapperCol={{ offset: 10 }}>
                <Button
                  className="mr20"
                  // href={`/basicconfig/eventpoint/eventpoint?epNo=${epNo}`}
                  onClick={() => {
                    this.props.goto(`/basicconfig/eventpoint?epNo=${epNo}`)
                  }}>
                  返回
                </Button>
                <Button type="primary" htmlType="submit">
                  保存
                </Button>
              </Form.Item>
            </Form>
          </Spin>
        </div>
      </div>
    )
  }
}
