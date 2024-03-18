/*
 * @Author: zhenwangYang
 * @Date: 2022-1-6
 * @LastEditTime: 2022-1-10
 * @LastEditors: zhenwangYang
 * @Description: 特征详情
 */
import React from 'react'
import BasePage,{ MyHocPage } from '@/components/BasePage'
import { connect } from 'react-redux'
import FlowView from '@/views/flow/deciTree/Detail'
import { deciTreeDetail,flowNodeDetail } from '@/services/flow'
import { getDecisionCode } from '@/store/stateSlice/commonSlice'
import {FlowNodeType} from '@/config/ruleTypeEnum'
@MyHocPage
class Index extends BasePage {
  static menuRule = ['nse_decision_tree:edit'] //菜单权限所用字段
  constructor(props) {
    super(props)
  }
  async componentDidMount() {
    const { dispatch, decisionCodeList } = this.props
    const { type = '', ruleNo = '', ruleVersion = '' } = this.props.query || {}
    let details = { },nodeDetail={list:[],map:{}}
    if (ruleNo) {
      let res = await deciTreeDetail({
        treeNo:ruleNo,
        ruleVersion,
      })
      nodeDetail=await flowNodeDetail({ruleNo,ruleVersion,type:FlowNodeType.DECISION_TREE})
      if (res.code === '0') {
        details = res.body
      }
    }
    this.setState({
      type,
      details,
      nodeDetail
    })
    if (decisionCodeList?.treeData?.length === 0) {
      await dispatch(getDecisionCode())
    }
  }
  render() {
    const {
      userInfo: { roles },
      eventPointRead,
      eventPointWrite,
    } = this.props
    const { type, details,nodeDetail } = this.state
    return (
      <div className="main-con">
        {details && <FlowView {...this.props} details={details} nodeDetail={nodeDetail}
        eventPointRead={eventPointRead} eventPointWrite={eventPointWrite}
         />}
      </div>
    )
  }
}
function mapStateToProps(state) {
  const { decisionCodeList } = state.common
  return { decisionCodeList }
}
export default connect(mapStateToProps)(Index)
