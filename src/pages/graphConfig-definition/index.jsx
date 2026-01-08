/*
 * @Author: binbinyu
 * @Date: 2026-01-08
 * @LastEditTime: 2026-01-08 17:32:02
 * @LastEditors: binbinyu
 * @Description: 图配置服务定义
 */

import React from 'react'
import BasePage,{ MyHocPage } from '@/components/BasePage'
// import { connect } from 'react-redux'
import TableList from '@/views/graph-definition/index'
@MyHocPage
class Index extends BasePage {
  static menuRule = [''] //菜单权限所用字段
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
        <TableList goto={this.props.goto} roles={roles}/>
      </div>
    )
  }
}
// function mapStateToProps(state) {
//   const { userInfo } = state
//   return { userInfo }
// }
// export default connect(mapStateToProps)(Index)
export default Index
