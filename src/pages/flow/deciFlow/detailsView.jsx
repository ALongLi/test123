/*
 * @Author: zhenwangYang
 * @Date: 2022-1-6
 * @LastEditTime: 2022-1-17
 * @LastEditors: zhenwangYang
 * @Description: 特征编辑
 */
import React from 'react'
import MyBasePage,{ MyHocPage } from '@/components/BasePage'
import { connect } from 'react-redux'
import { getFeatureTreeData,getDecisionCode } from '@/store/stateSlice/commonSlice'
import DetailsView from '@/views/flow/deciFlow/DetailsView'
import { masterFlowDetail, flowNodeDetail } from '@/services/flow'
import {FlowNodeType} from '@/config/ruleTypeEnum'
@MyHocPage
class Index extends MyBasePage {
  constructor(props) {
    super(props)
  }
  // async componentDidMount() {
  //   const { ruleNo = '', ruleVersion = '' } = this.props?.query || {}
  //   let details = {}
  //   if (ruleNo) {
  //     let res = await masterFlowDetail({
  //       flowNo:ruleNo,
  //       ruleVersion,
  //     })
  //     if (res.code === '0') {
  //       details = res.body
  //     }
  //   }
  //   return {
  //     title,
  //     details,
  //   }
  // }
  async componentDidMount() {
    // console.log(1111)
    const { dispatch, decisionCodeList } = this.props
    const { ruleNo = '', ruleVersion = '' } = this.props.query || {}
    let details = {},nodeDetail={list:[],map:{}}
    if (ruleNo) {
      let res = await masterFlowDetail({
        flowNo:ruleNo,
        ruleVersion,
      })
      nodeDetail=await flowNodeDetail({ruleNo,ruleVersion,type:FlowNodeType.MASTER_DECISION_FLOW})
      if (res.code === '0') {
        details = res.body
      }
    }
    this.setState({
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
    } = this.props
    const { details,nodeDetail } = this.state
    return (
      <div className="main-con">
        {/* <NfesContext.Consumer>
          {({ goto }) => <DetailsView goto={goto} roles={roles} details={details}></DetailsView>}
        </NfesContext.Consumer> */}

        {details && <DetailsView {...this.props} details={details} nodeDetail={nodeDetail} />}
      </div>
    )
  }
}

// export default Index
function mapStateToProps(state) {
  const { decisionCodeList } = state.common
  return { decisionCodeList }
}
export default connect(mapStateToProps)(Index)
