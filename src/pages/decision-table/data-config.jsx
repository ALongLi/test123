import React from 'react'
import BasePage,{ MyHocPage } from '@/components/BasePage'
import { connect } from 'react-redux'
import DetailsView from '@/views/DecisionTable/DataConfig'

import { detail } from '@/services/decision-table'
@MyHocPage
class Index extends BasePage {
  static menuRule = ['nse_feature_function:view'] //菜单权限所用字段
  constructor(props) {
    super(props)
  }
  async componentDidMount() {
    const title = '决策表|风控决策引擎'
    const { type = '', ruleNo = '', ruleVersion = '' } = this.props?.query || {}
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
    return {
      title,
      type,
      details,
      ruleVersion,
      ruleNo,
    }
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
      details,
      ruleVersion,
      ruleNo,
      type
    })
  }
  render() {
    const {
      userInfo: { roles },
    } = this.props
    const { details, ruleVersion, ruleNo,type } = this.state
    return (
      <div className="main-con">
        {/* <h3 className="main-title">函数详情</h3> */}
        {details && <DetailsView
          goto={this.props.goto}
          roles={roles}
          details={details}
          ruleVersion={ruleVersion}
          type={type}
          ruleNo={ruleNo} />}
      </div>
    )
  }
}
function mapStateToProps(state) {
  const { featureList } = state.common
  return { featureList }
}
export default connect(mapStateToProps)(Index)
