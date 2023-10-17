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
import DetailsView from '@/views/flow/selector/DetailsView'
import { getDecisionCode } from '@/store/stateSlice/commonSlice'
import { detail, flowNodeDetail } from '@/services/flow'
import {FlowNodeType} from '@/config/ruleTypeEnum'
@MyHocPage
class Index extends BasePage {
  static title = '选择器详情|风控决策引擎'
  static menuRule = ['nse_flow_selector:view'] //菜单权限所用字段
  state={}
  async componentDidMount() {
    // console.log(1111)
    const { ruleNo = '', ruleVersion = '' }=this.props.query
    const { dispatch, decisionCodeList } = this.props
    let details = {},nodeDetail={list:[],map:{}}
    if (ruleNo) {
      let res = await detail({
        selectorNo:ruleNo,
        ruleVersion,
      })
      nodeDetail=await flowNodeDetail({ruleNo,ruleVersion,type:FlowNodeType.FLOW_SELECTOR})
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
