import React from 'react'
import BasePage, { MyHocPage } from '@/components/BasePage'

import TableList from '@/views/fact-monitor/dashboard/manager'
@MyHocPage
class Index extends BasePage {
  static menuRule = ['rule_biz:view'] //菜单权限所用字段
  constructor(props) {
    super(props)
  }
  async getInitialState(ctx) {
    const title = '管理仪表盘|风控决策引擎'
    console.log('ctx------', ctx)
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
