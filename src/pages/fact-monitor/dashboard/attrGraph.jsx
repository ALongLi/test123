/*
 * @Author: binbinyu
 * @Date: 2023-12-6
 * @LastEditTime: 2023-12-21 15:07:54
 * @LastEditors: zhenwangYang
 * @Description: 特征
 */
import React from 'react'
import BasePage, { MyHocPage } from '@/components/BasePage'

import TableList from '@/views/fact-monitor/dashboard/attrGraph'
@MyHocPage
class Index extends BasePage {
  constructor(props) {
    super(props)
  }
  async componentDidMount() {
    const title = '图标详情|风控决策引擎'
    return {
      title,
    }
  }
  render() {
    const {
      userInfo: { roles },
    } = this.props
    return (
      <div className="main-con">
        {/* <h3 className="main-title">特征</h3> */}
        <TableList {...this.props} roles={roles}></TableList>
      </div>
    )
  }
}

export default Index
