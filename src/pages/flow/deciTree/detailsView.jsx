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
import DetailsView from '@/views/flow/deciTree/DetailsView'
import { deciTreeDetail,flowNodeDetail } from '@/services/flow'
import { getDecisionCode } from '@/store/stateSlice/commonSlice'
import { FlowNodeType } from '@/views/config/dataType'
@MyHocPage
class Index extends BasePage {
  static menuRule = ['nse_decision_tree:view'] //菜单权限所用字段
  constructor(props) {
    super(props)
  }
  async componentDidMount() {
    // console.log(1111)
    const { dispatch, decisionCodeList } = this.props
    const { ruleNo = '', ruleVersion = '' } = this.props.query || {}
    let details = {},nodeDetail={list:[],map:{}}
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
        {details &&  <DetailsView {...this.props} details={details} nodeDetail={nodeDetail} />}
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
