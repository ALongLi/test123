/*
 * @Author: zhenwangYang
 * @Date: 2021-10-22
 * @LastEditTime: 2021-12-20
 * @LastEditors: zhenwangYang
 * @Description: CP管理
 */
import React from 'react'
import MyBasePage, { MyHocPage } from '@/components/BasePage'
// import { connect } from 'react-redux'
import TableList from '@/components/CpManager/CpInfo/TableList'
@MyHocPage
class Index extends MyBasePage {
  // static title = '场景契约|风控决策引擎'
  // static menuRule = ['scene_contract:view'] //菜单权限所用字段
  // constructor(props) {
  //   super(props)
  // }
  componentDidMount() {
    // console.log(this.props)
  }
  render() {
    const {
      userInfo: { roles },
      goto,
    } = this.props
    return (
      <div className="main-con">
        {/* <h3 className="main-title">场景契约</h3> */}
        {/* <NfesContext.Consumer>
          {({ goto }) => <TableList goto={goto} roles={roles}></TableList>}
        </NfesContext.Consumer> */}
        <TableList goto={goto} roles={roles} />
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
