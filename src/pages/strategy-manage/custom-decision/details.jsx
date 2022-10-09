/*
 * @Author: zhenwangYang
 * @Date: 2022-1-6
 * @LastEditTime: 2022-1-10
 * @LastEditors: zhenwangYang
 * @Description: 特征详情
 */
import React from 'react'
import BasePage,{ MyHocPage } from '@/components/BasePage'
import TableList from '@/views/customDecision/Detail'
@MyHocPage
class Index extends BasePage {
  static menuRule = ['custom_decision:edit'] //菜单权限所用字段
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
    const { type }=this.props.query

    return (
      <div className="main-con">
        <h3 className="main-title">自定义决策结果编辑</h3>
        <TableList
              goto={this.props.goto}
              roles={roles}
              type={type}
             />
      </div>
    )
  }
}
export default Index
