/*
 * @Author: zhenwangYang
 * @Date: 2022-1-6
 * @LastEditTime: 2022-1-10
 * @LastEditors: zhenwangYang
 * @Description: 特征详情
 */
import React from 'react'
import MyBasePage,{ MyHocPage } from '@/components/BasePage'
import { connect } from 'react-redux'
// import { connect } from 'react-redux'
import FlowView from '@/views/flow/indicator/Detail'
import { identiDetail } from '@/services/flow'
import { getDecisionCode } from '@/store/stateSlice/commonSlice'
@MyHocPage
class Index extends MyBasePage {
  static menuRule = ['nse_identification_tree:edit'] //菜单权限所用字段
  constructor(props) {
    super(props)
  }
  async getInitialState() {
    const {
      type = '',
      ruleNo = '',
      ruleVersion = '',
      nodeCode = '',
      indicatorRuleNo
    } = this.props.query || {}
    let details = {}
    if (ruleNo) {
      let res = await identiDetail({
        treeNo: ruleNo,
        ruleVersion,
      })
      if (res.code === '0') {
        details = res.body
      }
    }
    this.setState({
      type,
      nodeCode,
      details,
      ruleVersion,
      indicatorRuleNo
    })
  }
  async componentDidMount() {
    this.getInitialState()
    const { dispatch, decisionCodeList } = this.props
    if (decisionCodeList?.treeData?.length === 0) {
      await dispatch(getDecisionCode())
    }
  }
  render() {
    const {
      userInfo: { roles },
    } = this.props
    const { type, nodeCode, details, ruleVersion,indicatorRuleNo } = this.state
    return (
      <div className="main-con">
        {
          details &&   <FlowView
            goto={this.props.goto}
            type={type}
            roles={roles}
            ruleVersion={ruleVersion}
            nodeCode={nodeCode}
            indicatorRuleNo={indicatorRuleNo}
            details={details}
          />
        }
      </div>
    )
  }
}
function mapStateToProps(state) {
  const { decisionCodeList } = state.common
  return { decisionCodeList }
}
export default connect(mapStateToProps)(Index)
