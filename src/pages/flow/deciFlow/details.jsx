/*
 * @Author: zhenwangYang
 * @Date: 2022-1-6
 * @LastEditTime: 2022-1-10
 * @LastEditors: zhenwangYang
 * @Description: 特征详情
 */
import React from 'react'
import MyBasePage, { MyHocPage } from '@/components/BasePage'
import { connect } from 'react-redux'
// import { connect } from 'react-redux'
import FlowView from '@/views/flow/deciFlow/Detail'
import { masterFlowDetail, flowNodeDetail } from '@/services/flow'
import { getFeatureTreeData, getDecisionCode } from '@/store/stateSlice/commonSlice'
import { FlowNodeType } from '@/config/ruleTypeEnum'
@MyHocPage
class Index extends MyBasePage {
  static menuRule = ['nse_master_flow:edit'] //菜单权限所用字段
  constructor(props) {
    super(props)
  }
  async componentDidMount() {
    const { dispatch, decisionCodeList } = this.props
    const { type = '', ruleNo = '', ruleVersion = '' } = this.props.query || {}
    let details,
      nodeDetail = { list: [], map: {} }
    if (ruleNo) {
      let res = await masterFlowDetail({
        flowNo: ruleNo,
        ruleVersion,
      })
      nodeDetail = await flowNodeDetail({
        ruleNo,
        ruleVersion,
        type: FlowNodeType.MASTER_DECISION_FLOW,
      })
      if (res.code === '0') {
        details = res.body
      }
    }
    details = details || {}
    this.setState({
      details,
      type,
      nodeDetail,
    })
    if (decisionCodeList?.treeData?.length === 0) {
      await dispatch(getDecisionCode())
    }
  }
  render() {
    const {
      userInfo: { roles },
    } = this.props
    const { type, details, nodeDetail } = this.state
    return (
      <div className="main-con">
        {details && <FlowView {...this.props} details={details} nodeDetail={nodeDetail} />}
      </div>
    )
  }
}
function mapStateToProps(state) {
  const { decisionCodeList } = state.common
  return { decisionCodeList }
}
export default connect(mapStateToProps)(Index)
