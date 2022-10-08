/*
 * @Author: zhenwangYang
 * @Date: 2021-10-22
 * @LastEditTime: 2021-10-12
 * @LastEditors: zhenwangYang
 * @Description: CP管理
 */
import React from 'react'
import MyBasePage, { MyHocPage } from '@/components/BasePage'
import { querystring } from '@ctrip/nfes-util'
// import { connect } from 'react-redux'
import TableList from '@/components/CpManager/Attrbute/TableList'
// import './index.scss'
@MyHocPage
class Index extends MyBasePage {
  static title = '属性字典|风控决策引擎'
  static menuRule = ['attribute_dict:view'] //菜单权限所用字段
  constructor(props) {
    super(props)
  }
  componentDidMount() {
    // console.log(this.props);
  }
  render() {
    const {
      userInfo: { roles },
    } = this.props
    const ruleNo=querystring("ruleNo",location.href)
    return (
      <div className="main-con">
        {/* <h3 className="main-title">属性字典</h3> */}
        {/* <NfesContext.Consumer>
          {({ goto }) => <TableList goto={goto} roles={roles} ruleNo={ruleNo}></TableList>}
        </NfesContext.Consumer> */}

        <TableList goto={this.props.goto} roles={roles} ruleNo={ruleNo} />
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
