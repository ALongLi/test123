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
import { masterFlowDetail } from '@/services/flow'
@MyHocPage
class Index extends MyBasePage {
  constructor(props) {
    super(props)
  }
  // async getInitialState(ctx) {
  //   const { ruleNo = '', ruleVersion = '' } = ctx.query || {}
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
    let details = {}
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
    const { details } = this.state
    return (
      <div className="main-con">
        <h3 className="main-title">决策流详情</h3>
        {/* <NfesContext.Consumer>
          {({ goto }) => <DetailsView goto={goto} roles={roles} details={details}></DetailsView>}
        </NfesContext.Consumer> */}

        {details &&  <DetailsView goto={this.props.goto} roles={roles} details={details} />}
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
