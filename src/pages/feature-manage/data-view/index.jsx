/*
 * @Author: zhenwangYang
 * @Date: 2022-1-6
 * @LastEditTime: 2022-1-6
 * @LastEditors: zhenwangYang
 * @Description: 特征
 */
import React from 'react'
import BasePage, { MyHocPage, withNavigation } from '@/components/BasePage'

import { connect } from 'react-redux'
import TableList from '@/views/data-view'
class Index extends BasePage {
  static menuRule = ['nse_data_view:view'] //菜单权限所用字段
  constructor(props) {
    super(props)
  }
  async getInitialState() {
    const title = '数据视图|风控决策引擎'
    return {
      title,
    }
  }
  componentDidMount() {
    console.log(this.props)
  }
  render() {
    const state = this.state
    const { goto, userInfo } = this.props
    return (
      <div className="main-con">
        {/* <h3 className="main-title">数据视图</h3> */}

        {<TableList goto={goto} roles={userInfo?.roles}></TableList>}
      </div>
    )
  }
}
function mapStateToProps(state) {
  const { userInfo, eventPoint } = state.common
  return { userInfo, eventPoint }
}
export default connect(mapStateToProps)(withNavigation(Index))
// export default withNavigation(Index)
