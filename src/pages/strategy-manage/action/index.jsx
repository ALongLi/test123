/*
 * @Author: zhenwangYang
 * @Date: 2022-2-8
 * @LastEditTime: 2022-2-8
 * @LastEditors: zhenwangYang
 * @Description: 快速规则
 */
import React from 'react'
import BasePage,{ MyHocPage } from '@/components/BasePage'
// import { connect } from 'react-redux'
import TableList from '@/views/StrategyManage/Action/TableList'
// import { getRuleCategory } from '@/redux/actions'
@MyHocPage
class Index extends BasePage {
  static menuRule = ['nse_rule_action:view'] //菜单权限所用字段
  constructor(props) {
    super(props)
  }

  render() {
    const {
      userInfo: { roles },
    } = this.props
    return (
      <div className="main-con">
        <TableList goto={this.props.goto} roles={roles} />
      </div>
    )
  }
}

export default Index
