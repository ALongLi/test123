/*
 * @Author: zhenwangYang
 * @Date: 2022-1-6
 * @LastEditTime: 2022-1-17
 * @LastEditors: zhenwangYang
 * @Description: 特征编辑
 */
import React from 'react'
import BasePage,{ MyHocPage } from '@/components/BasePage'
import { connect } from 'react-redux'
import DetailsView from '@/views/DecisionTable/DetailsView'
// import { getFeatureTreeData } from '@/redux/actions'
import { detail } from '@/services/decision-table'
@MyHocPage
class Index extends BasePage {
  static menuRule = ['nse_feature_function:view'] //菜单权限所用字段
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
