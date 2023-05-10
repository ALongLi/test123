/*
 * @Author: zhenwangYang
 * @Date: 2021-10-22
 * @LastEditTime: 2021-10-12
 * @LastEditors: zhenwangYang
 * @Description: CP管理
 */
import React, { Component } from 'react'
import { MyHocPage } from '@/components/BasePage'
import TableList from '@/views/cp-manager/Attrbute/TableList'
@MyHocPage
class Index extends Component {
  render() {
    const {
      userInfo: { roles },
      query: { ruleNo },
    } = this.props
    return (
      <div className="main-con">
        <TableList goto={this.props.goto} roles={roles} ruleNo={ruleNo} />
      </div>
    )
  }
}
export default Index
