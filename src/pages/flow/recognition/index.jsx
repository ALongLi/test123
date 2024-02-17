/*
 * @Author: zhenwangYang
 * @Date: 2022-1-6
 * @LastEditTime: 2022-1-6
 * @LastEditors: zhenwangYang
 * @Description: 特征
 */
import React from 'react'
import MyBasePage,{ MyHocPage } from '@/components/BasePage'


// import { connect } from 'react-redux'
import TableList from '@/views/flow/recognition'
@MyHocPage
class Index extends MyBasePage {
  static menuRule = ['nse_identification_tree:view'] //菜单权限所用字段
  constructor(props) {
    super(props)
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
