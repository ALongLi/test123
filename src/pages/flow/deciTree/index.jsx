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
import TableList from '@/views/flow/deciTree'
@MyHocPage
class Index extends BasePage {
  static menuRule = ['nse_decision_tree:view'] //菜单权限所用字段
  constructor(props) {
    super(props)
  }
  async getInitialState() {
    const title = '决策子流|风控决策引擎'
    return {
      title,
    }
  }
  componentDidMount() {
    // console.log(this.props)
  }
  render() {
    const {
      userInfo: { roles },
      eventPointRead,
      eventPointWrite
    } = this.props
    return (
      <div className="main-con">
        {/* <h3 className="main-title">决策流</h3> */}
        <TableList goto={this.props.goto} roles={roles} 
        eventPointRead={eventPointRead} eventPointWrite={eventPointWrite} />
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
