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
import FlowView from '@/views/flow/indicator/Detail'
import { identiDetail, flowNodeDetail } from '@/services/flow'
import { getDecisionCode } from '@/store/stateSlice/commonSlice'
import { FlowNodeType } from '@/config/ruleTypeEnum'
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
      indicatorRuleNo,
    } = this.props.query || {}
    let details = {},
      nodeDetail = { list: [], map: {} }
    if (ruleNo) {
      let res = await identiDetail({
        treeNo: ruleNo,
        ruleVersion,
      })
      nodeDetail = await flowNodeDetail({
        nodeId: nodeCode,
        indicatorRuleNo,
        ruleNo,
        ruleVersion,
        type: 'identificationNode',
      })
      if (res.code === '0') {
        details = {
          ...res.body,
        }
      }
    }
    this.setState({
      type,
      nodeCode,
      details,
      ruleVersion,
      indicatorRuleNo,
      nodeDetail: {
        graphVersion: 2, // 2表示新版规则配置,
        ...nodeDetail,
      },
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
    const { type, nodeCode, details, ruleVersion, indicatorRuleNo, nodeDetail } = this.state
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
