/*
 * @Author: zhenwangYang
 * @Date: 2022-1-6
 * @LastEditTime: 2022-1-6
 * @LastEditors: zhenwangYang
 * @Description: 特征
 */
import React from 'react'
import BasePage, { MyHocPage } from '@/components/BasePage'

// import { connect } from 'react-redux'
import TableList from '@/views/func'
@MyHocPage
class Index extends BasePage {
  static menuRule = ['nse_feature_function:view'] //菜单权限所用字段
  constructor(props) {
    super(props)
  }
  async getInitialState() {
    const title = '函数|风控决策引擎'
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
        {/* <h3 className="main-title">函数</h3> */}

        {<TableList goto={goto} roles={roles}></TableList>}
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
