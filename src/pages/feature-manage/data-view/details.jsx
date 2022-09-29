/*
 * @Author: zhenwangYang
 * @Date: 2022-1-6
 * @LastEditTime: 2022-1-10
 * @LastEditors: zhenwangYang
 * @Description: 特征详情
 */
import React from 'react'
import BasePage, { MyHocPage, withNavigation } from '@/components/BasePage'

// import { connect } from 'react-redux'
import TableList from '@/views/data-view/Detail/index'
import { getDetail } from '@/services/data-view'
import { connect } from 'react-redux'
@MyHocPage
class Index extends BasePage {
  static menuRule = ['nse_data_view:edit'] //菜单权限所用字段
  constructor(props) {
    super(props)
  }

  async componentDidMount() {
    const { type = '', ruleNo = '', ruleVersion = '' } = this.props.queryObj || {}
    let details = { supportOutputMapping: true }
    if (ruleNo) {
      let res = await getDetail({
        dvName: ruleNo,
        version: ruleVersion,
      })
      if (res.code === '0') {
        details = res.body
      }
    }
    console.log(this.props)
    this.setState({ ...this.state, details, type })
    // console.log(this.props)
  }
  render() {
    const { goto, userInfo } = this.props

    const { type, details } = this.state
    return (
      <div className="main-con">
        {/* <h3 className="main-title">{`视图编辑`}</h3> */}

        {details?.dvName && (
          <TableList goto={goto} type={type} roles={userInfo?.roles} details={details}></TableList>
        )}
      </div>
    )
  }
}
function mapStateToProps(state) {
  const { userInfo, eventPoint } = state.common
  return { userInfo, eventPoint }
}

export default connect(mapStateToProps)(withNavigation(Index))
