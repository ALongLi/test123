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
import FlowView from '@/views/flow/deciFlow/Detail'
import { masterFlowDetail } from '@/services/flow'
import { getFeatureTreeData,getDecisionCode } from '@/store/stateSlice/commonSlice'
@MyHocPage
class Index extends MyBasePage {
  static menuRule = ['nse_master_flow:edit'] //菜单权限所用字段
  constructor(props) {
    super(props)
  }
  async getInitialState(ctx) {

    const { type = '', ruleNo = '', ruleVersion = '' } = ctx.query || {}
    let details = { }
    if (ruleNo) {
      let res = await masterFlowDetail({
        flowNo:ruleNo,
        ruleVersion,
      })
      if (res.code === '0') {
        details = res.body
      }
    }

    return {
      title,
      type,
      details,
    }
  }
  async componentDidMount() {
    const { dispatch, decisionCodeList } = this.props
    const { type = '', ruleNo = '', ruleVersion = '' } = this.props.query || {}
    let details = { }
    if (ruleNo) {
      let res = await masterFlowDetail({
        flowNo:ruleNo,
        ruleVersion,
      })
      if (res.code === '0') {
        details = res.body
      }
    }
    this.setState({
      details
    })
    if (decisionCodeList?.treeData?.length === 0) {
      await dispatch(getDecisionCode())
    }
  }
  render() {
    const {
      userInfo: { roles },
    } = this.props
    const { type, details } = this.state
    return (
      <div className="main-con">
        <h3 className="main-title">{`决策流编辑`}</h3>
        {details && <FlowView goto={this.props.goto} type={type} roles={roles} details={details} />}
      </div>
    )
  }
}
function mapStateToProps(state) {
  const { decisionCodeList } = state.common
  return { decisionCodeList }
}
export default connect(mapStateToProps)(Index)
