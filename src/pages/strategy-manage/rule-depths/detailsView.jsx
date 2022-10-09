/*
 * @Author: zhenwangYang
 * @Date: 2022-2-28
 * @LastEditTime: 2022-2-28
 * @LastEditors: zhenwangYang
 * @Description: 深度规则集详情
 */
import React from 'react'
import BasePage,{ MyHocPage } from '@/components/BasePage'
import { connect } from 'react-redux'
import DetailsView from '@/views/StrategyManage/RuleDepths/DetailsView'
import { getRuleCategory,getDecisionCode } from '@/store/stateSlice/commonSlice'
import { getDetail } from '@/services/strategy-manage/rule-depths'
@MyHocPage
class Index extends BasePage {
  static menuRule = ['nse_deep_rule_set:view'] //菜单权限所用字段
  constructor(props) {
    super(props)
  }
  async componentDidMount() {
    const { dispatch, ruleCategoryList, decisionCodeList } = this.props
    const { ruleNo = '', ruleVersion = '' } = this.props.query || {}
    let details = {}
    if (ruleNo) {
      let res = await getDetail({
        ruleSetNo :ruleNo,
        ruleVersion,
      })
      if (res.code === '0') {
        details = res.body
      }
    }
    this.setState({
      details
    })
    if (ruleCategoryList?.treeData?.length === 0) {
      await dispatch(getRuleCategory())
    }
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
        <h3 className="main-title">深度规则集详情</h3>
        {/* <NfesContext.Consumer>
          {({ goto }) => <DetailsView goto={goto} roles={roles} details={details}></DetailsView>}
        </NfesContext.Consumer> */}

        {details && <DetailsView goto={this.props.goto} roles={roles} details={details} />}
      </div>
    )
  }
}
function mapStateToProps(state) {
  const { ruleCategoryList, decisionCodeList } = state.common
  return { ruleCategoryList, decisionCodeList }
}
export default connect(mapStateToProps)(Index)
