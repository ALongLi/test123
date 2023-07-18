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
import { getFeatureTreeData,getDecisionCode } from '@/store/stateSlice/commonSlice'
import FlowView from '@/views/flow/selector/Detail'
import { detail } from '@/services/flow'
@MyHocPage
class Index extends MyBasePage {
  static menuRule = ['nse_flow_selector:edit'] //菜单权限所用字段
  constructor(props) {
    super(props)
  }
  // async getInitialState(ctx) {
  //   const { type = '', ruleNo = '', ruleVersion = '' } = ctx.query || {}
  //   let details = { }
  //   if (ruleNo) {
  //     let res = await detail({
  //       selectorNo:ruleNo,
  //       ruleVersion,
  //     })
  //     if (res.code === '0') {
  //       details = res.body
  //     }
  //   }

  //   return {
  //     title,
  //     type,
  //     details,
  //   }
  // }
  async componentDidMount() {
    const { dispatch, decisionCodeList } = this.props
    const { type = '', ruleNo = '', ruleVersion = '' } =this.props.query
    let details = { }
    if (ruleNo) {
      let res = await detail({
        selectorNo:ruleNo,
        ruleVersion,
      })
      if (res.code === '0') {
        details = res.body
      }
    }
    this.setState({
      details,
      type
    })
    if (decisionCodeList?.treeData?.length === 0) {
      await dispatch(getDecisionCode())
    }
  }
  render() {
    const {
      userInfo: { roles,currentDomain },
    } = this.props
    const { type, details } = this.state
    return (
      <div className="main-con">
        {/* <NfesContext.Consumer>
          {({ goto }) => <FlowView goto={goto} type={type} roles={roles} details={details} />}
        </NfesContext.Consumer> */}

        {details &&  <FlowView goto={this.props.goto} type={type} roles={roles} details={details} currentDomain={currentDomain} />}
      </div>
    )
  }
}
function mapStateToProps(state) {
  const { decisionCodeList } = state.common
  return { decisionCodeList }
}
export default connect(mapStateToProps)(Index)
