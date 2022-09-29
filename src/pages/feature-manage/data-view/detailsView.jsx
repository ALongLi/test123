/*
 * @Author: zhenwangYang
 * @Date: 2022-1-6
 * @LastEditTime: 2022-1-17
 * @LastEditors: zhenwangYang
 * @Description: 特征编辑
 */
import React from 'react'
import BasePage, { MyHocPage, withNavigation } from '@/components/BasePage'

import DetailsView from '@/views/data-view/DetailsView'
import { getDetail, viewDvScopeType, viewDvType } from '@/services/data-view'
import { connect } from 'react-redux'
// @MyHocPage
class Index extends BasePage {
  static menuRule = ['nse_data_view:view'] //菜单权限所用字段
  constructor(props) {
    super(props)
  }
  async getInitialState(ctx) {
    const title = '视图详情|风控决策引擎'
    const { ruleNo = '', ruleVersion = '' } = ctx.query || {}
    let details
    const scopetype = await viewDvScopeType()
    const dvtype = await viewDvType()
    let res = await getDetail({
      dvName: ruleNo,
      version: ruleVersion,
    })

    if (res.code === '0') {
      details = res.body
      details.dvScopeTypeDesc = scopetype.map[details.dvScopeType]
      details.dvTypeDesc = dvtype.map[details.dvType]
    }
    return {
      title,
      details,
    }
  }
  async componentDidMount() {
    const { ruleNo = '', ruleVersion = '' } = this.props.queryObj || {}
    let details
    const scopetype = await viewDvScopeType()
    const dvtype = await viewDvType()
    let res = await getDetail({
      dvName: ruleNo,
      version: ruleVersion,
    })

    if (res.code === '0') {
      details = res.body
      details.dvScopeTypeDesc = scopetype.map[details.dvScopeType]
      details.dvTypeDesc = dvtype.map[details.dvType]
    }

    this.setState({ ...this.state, details })
  }
  render() {
    const {
      userInfo: { roles },
      goto,
    } = this.props
    const { details } = this.state
    return (
      <div className="main-con">
        {/* <h3 className="main-title">视图详情</h3> */}
        {<DetailsView goto={goto} roles={roles} details={details}></DetailsView>}
      </div>
    )
  }
}
function mapStateToProps(state) {
  const { userInfo, eventPoint } = state.common
  return { userInfo, eventPoint }
}

export default connect(mapStateToProps)(withNavigation(Index))
