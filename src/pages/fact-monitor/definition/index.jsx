/*
 * @Author: zhenwangYang
 * @Date: 2022-1-6
 * @LastEditTime: 2022-1-17
 * @LastEditors: zhenwangYang
 * @Description: 特征
 */
import React from 'react'
import BasePage, { MyHocPage } from '@/components/BasePage'

import TableList from '@/views/fact-monitor/definition'
@MyHocPage
class Index extends BasePage {
  static menuRule = ['rule_biz:view'] //菜单权限所用字段
  constructor(props) {
    super(props)
  }
  async getInitialState(ctx) {
    const title = '业务监控|风控决策引擎'
    return {
      title,
    }
  }
  render() {
    const {
      userInfo: { roles },
      eventPoint,
    } = this.props
    return (
      <div className="main-con">
        {/* <h3 className="main-title">特征</h3> */}
        <TableList {...this.props} roles={roles} eventPoint={eventPoint}></TableList>
      </div>
    )
  }
}

export default Index
