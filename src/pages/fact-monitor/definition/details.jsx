/*
 * @Author: zhenwangYang
 * @Date: 2022-1-6
 * @LastEditTime: 2022-1-17
 * @LastEditors: zhenwangYang
 * @Description: 特征
 */
import React from 'react'
import BasePage, { MyHocPage } from '@/components/BasePage'

import Details from '@/views/fact-monitor/definition/details'
import { getDetail } from '@/services/fact-monitor/definition'
@MyHocPage
class Index extends BasePage {
  static menuRule = ['rule_biz:edit'] //菜单权限所用字段
  constructor(props) {
    super(props)
  }
  async getInitialState(ctx) {
    const title = '业务监控详情|风控决策引擎'
    let details = {}
    const { type = '', id = '' } = this.props.query || {}
    if (type == 'copy' || type == 'edit') {
      const res = await getDetail({ id })
      details = res.body || {}
    }
    this.setState({
      title,
      type,
      id,
      details,
    })
  }
  componentDidMount = async () => {
    await this.getInitialState()
  }
  render() {
    const {
      userInfo: { roles },
      eventPoint,
    } = this.props
    const { type, id, details } = this.state
    return (
      <div className="main-con">
        {/* <h3 className="main-title">特征</h3> */}

        {details && (
          <Details
            {...this.props}
            roles={roles}
            type={type}
            id={id}
            details={details}
            eventPoint={eventPoint}
          />
        )}
      </div>
    )
  }
}

export default Index
