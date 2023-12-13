/*
 * @Author: zhenwangYang
 * @Date: 2022-2-9
 * @LastEditTime: 2022-2-9
 * @LastEditors: zhenwangYang
 * @Description: 快速规则详情
 */
import React from 'react'
import BasePage,{ MyHocPage } from '@/components/BasePage'
import { connect } from 'react-redux'
import DetailsView from '@/views/StrategyManage/PushAction/DetailsView'
import { getRuleCategory, getDecisionCode } from '@/store/stateSlice/commonSlice'
import { getPushActionDetail } from '@/services/strategy-manage/push-action'
@MyHocPage
class Index extends BasePage {
  static menuRule = ['nse_fast_rule:view'] //菜单权限所用字段
  constructor(props) {
    super(props)
  }
  
  async componentDidMount() {
    const title = 'Action推送管理|风控决策引擎'
    const { dispatch, ruleCategoryList, decisionCodeList } = this.props
    console.log("this.props---",this.props)
    const { actionNo = '', ruleNo = '', ruleVersion = '' } = this.props.query || {}
    let details = {}
    if (actionNo ||  ruleNo) {
      let res = await getPushActionDetail({
        actionNo:actionNo || ruleNo,
        ruleVersion,
      })
      if (res.code === '0') {
        details = res.body
      }
    }
    this.setState({
      details,
      title
    })
    if (ruleCategoryList?.treeData?.length === 0) {
      await dispatch(getRuleCategory())
    }
    if (decisionCodeList?.treeData?.length === 0) {
      await dispatch(getDecisionCode())
    }
    return {
      title,
      details,
    }
  }
  render() {
    const {
      userInfo: { roles },
    } = this.props
    const { details } = this.state
    return (
      <div className="main-con">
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
