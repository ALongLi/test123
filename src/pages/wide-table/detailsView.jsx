/*
 * @Author: binbinyu
 * @Date: 2024-11-11 11:02:17
 * @LastEditors: binbinyu
 * @LastEditTime: 2024-11-11 11:05:04
 * @FilePath: \cloudweb\src\pages\wide-table\detailsView.jsx
 * @Description:  实时宽表详情 查看页
 * Copyright (c) 2024 by ${git_name_email}, All Rights Reserved. 
 */

import React from 'react'
import BasePage,{ MyHocPage } from '@/components/BasePage'
import { connect } from 'react-redux'
import DetailsView from '@/views/DecisionTable/DetailsView'
// import { getFeatureTreeData } from '@/redux/actions'
import { detail } from '@/services/decision-table'
@MyHocPage
class Index extends BasePage {
  constructor(props) {
    super(props)
  }
  async componentDidMount() {
    const { type = '', ruleNo = '', ruleVersion = '' } = this.props.query || {}
    let details = {}
    if (ruleNo) {
      let res = await detail({
        decisionName: ruleNo,
        version: ruleVersion,
      })
      if (res.code === '0') {
        details = res.body
      }
    }
    this.setState({
      type,
      ruleVersion,
      ruleNo,
      details,
    })
  }
  render() {
    const {
      userInfo: { roles },
    } = this.props
    const { details, ruleVersion ,ruleNo} = this.state
    return (
      <div className="main-con">
        {details && <DetailsView
          goto={this.props.goto}
          roles={roles}
          ruleVersion={ruleVersion}
          ruleNo={ruleNo}
          details={details} />}
      </div>
    )
  }
}
function mapStateToProps(state) {
  const { featureList } = state.common
  return { featureList }
}
export default connect(mapStateToProps)(Index)
