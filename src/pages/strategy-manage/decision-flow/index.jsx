/*
 * @Author: zhenwangYang
 * @Date: 2022-1-6
 * @LastEditTime: 2022-1-6
 * @LastEditors: zhenwangYang
 * @Description: 特征
 */
import React from 'react'
import { MyHocPage } from '@/components/MyBasePage'
import { BasePage } from '@ctrip/nfes-mvc/lib'
import { NfesContext } from '@ctrip/nfes'
// import { connect } from 'react-redux'
import TableList from '@/views/decisionFlow'
@MyHocPage
class Index extends BasePage {
  static menuRule = ['nse_decision_flow:view', 'nse_decision_flow:page'] //菜单权限所用字段
  constructor(props) {
    super(props)
  }
  async getInitialState() {
    const title = '决策流|风控决策引擎'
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
    } = this.props
    return (
      <div className="main-con">
        {/* <h3 className="main-title">决策流</h3> */}
        <NfesContext.Consumer>
          {({ goto }) => <TableList goto={goto} roles={roles}></TableList>}
        </NfesContext.Consumer>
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
