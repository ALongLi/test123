/*
 * @Author: zhenwangYang
 * @Date: 2022-2-9
 * @LastEditTime: 2022-2-9
 * @LastEditors: zhenwangYang
 * @Description: 快速规则详情
 */
import React from 'react'
import BasePage, { MyHocPage } from '@/components/BasePage'
import { connect } from 'react-redux'
import TableList from '@/views/StrategyManage/RuleSpeed/Details'
import { getRuleCategory, getDecisionCode } from '@/store/stateSlice/commonSlice'
import { getFastRuleDetail } from '@/services/strategy-manage/rule-speed'
@MyHocPage
class Index extends BasePage {
  static menuRule = ['nse_fast_rule:edit'] //菜单权限所用字段
  constructor(props) {
    super(props)
  }
  async componentDidMount() {
    const { dispatch, ruleCategoryList, decisionCodeList } = this.props
    const { type = '', ruleNo = '', ruleVersion = '' } = this.props.query || {}
    let details = {}
    if (ruleNo) {
      let res = await getFastRuleDetail({
        ruleNo,
        ruleVersion,
      })
      if (res.code === '0') {
        details = res.body
      }
    }
    this.setState({
      details,
      type,
      ruleNo,
      ruleVersion,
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
      eventPoint,
      eventPointRead,
      eventPointWrite,
    } = this.props
    const { type, details, ruleNo, ruleVersion } = this.state
    return (
      <div className="main-con">
        {details && (
          <TableList
            goto={this.props.goto}
            roles={roles}
            type={type}
            details={details}
            ruleNo={ruleNo}
            ruleVersion={ruleVersion}
            eventPointRead={eventPointRead}
            eventPointWrite={eventPointWrite}
            eventPoint={eventPoint}
          />
        )}
      </div>
    )
  }
}
function mapStateToProps(state) {
  const { ruleCategoryList, decisionCodeList } = state.common
  return { ruleCategoryList, decisionCodeList }
}
export default connect(mapStateToProps)(Index)
