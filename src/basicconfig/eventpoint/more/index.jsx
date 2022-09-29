import React from 'react'
import MyBasePage, { MyHocPage } from '@/components/MyBasePage'
import { Button, Form, Divider } from 'antd'
import { Expression, SelectBox, Values } from '@/components/index'
import { getEventPoints } from '@/util/expression'
import { getInitConditions, formItemLayout, onFinish } from './service'

import './index.scss'
import './index.ctc.css'

/**
 * @description More Configuration Pages of EventPoints
 * @author ziqian.wang
 * @since 2021/8/18
 */
@MyHocPage
export default class More extends MyBasePage {
  static menuRule = ['base_configs:edit']

  pageName = 'event-point-more'

  state = {
    epNo: '',
    eventPoints: [],
  }

  
  // init
  async getInitialState(ctx) {
    const epNo = ctx.query.epNo
    let eventPoint = await this.getEventPoint(epNo)
    let initialValues = getInitConditions(eventPoint)
    return {
      epNo,
      initialValues,
    }
  }

  componentDidMount = async () => {
    let eventPoints = getEventPoints(this.props.eventPoint.list)
    this.setState({
      eventPoints,
    })
  }

  getEventPoint = async (epNo) => {
    let eventPointRes = await this.fetchData({ url: 'ep/getEventPoint/' + epNo, method: 'GET' })
    if (eventPointRes.code != '0') {
      return {}
    }
    return eventPointRes.body
  }

  render() {
    const { initialValues, eventPoints, epNo } = this.state

    return (
      <div>
        <span className="c697882 fs22 mb20">接入点配置</span>
        <div className="p24 bgcfff search">
          <Form
            name="advanced_search"
            className="mr15 ml15"
            onFinish={(values) => onFinish(epNo, values)}
            initialValues={initialValues}
            layout={formItemLayout}>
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
                href={`/basicconfig/eventpoint/eventpoint?epNo=${epNo}`}>
                返回
              </Button>
              <Button type="primary" htmlType="submit">
                保存
              </Button>
            </Form.Item>
          </Form>
        </div>
      </div>
    )
  }
}
