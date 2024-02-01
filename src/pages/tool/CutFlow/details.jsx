/*
 * @Description: 切流规则管理详情
 */
import React from 'react'
import BasePage, { MyHocPage } from '@/components/BasePage'
import { connect } from 'react-redux'
import TableList from '@/views/StrategyManage/CutFlow/Details'
import { getRuleCategory, getDecisionCode } from '@/store/stateSlice/commonSlice'
import { getPushActionDetail } from '@/services/strategy-manage/cut-flow'
@MyHocPage
class Index extends BasePage {
  static menuRule = ['nse_fast_rule:edit'] //菜单权限所用字段
  constructor(props) {
    super(props)
  }
  async componentDidMount() {
    const { dispatch, ruleCategoryList, decisionCodeList } = this.props
    const { type = '', configNo = '', ruleNo = '', ruleVersion = '' } = this.props.query || {}

    let details = {}
    if (configNo ||  ruleNo) {
    
      let res = await getPushActionDetail({
        configNo:configNo || ruleNo,
        ruleVersion,
      })
      if (res.code === '0') {
        details = res.body
      }
    
    }
    this.setState({
      details,
      type,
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
    } = this.props
    const { type, details } = this.state
    return (
      <div className="main-con">
        {details && (
          <TableList
            goto={this.props.goto}
            roles={roles}
            type={type}
            details={details}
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
