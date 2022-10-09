/*
 * @Author: zhenwangYang
 * @Date: 2022-1-6
 * @LastEditTime: 2022-1-6
 * @LastEditors: zhenwangYang
 * @Description: 特征
 */
import React from 'react'
import BasePage,{ MyHocPage } from '@/components/BasePage'
// import { connect } from 'react-redux'
import TableList from '@/views/customDecision'
@MyHocPage
class Index extends BasePage {
   static menuRule = ['custom_decision:view'] //菜单权限所用字段
  constructor(props) {
    super(props)
  }
  componentDidMount() {
    // console.log(this.props)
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
