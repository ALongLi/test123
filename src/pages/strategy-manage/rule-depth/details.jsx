/*
 * @Author: zhenwangYang
 * @Date: 2022-2-28
 * @LastEditTime: 2022-2-28
 * @LastEditors: zhenwangYang
 * @Description: 深度规则详情
 */
import React from 'react'
import { MyHocPage } from '@/components/MyBasePage'
import { BasePage } from '@ctrip/nfes-mvc/lib'
import { NfesContext } from '@ctrip/nfes'
import { connect } from 'react-redux'
import DetailsView from '@/views/StrategyManage/RuleDepth/Details'
import { getRuleCategory, getDecisionCode } from '@/redux/actions'
import { getDetail } from '@/services/strategy-manage/rule-depth'
@MyHocPage
class Index extends BasePage {
  static menuRule = ['nse_deep_rule:edit'] //菜单权限所用字段
  constructor(props) {
    super(props)
  }
  async getInitialState(ctx) {
    const title = '深度规则编辑|风控决策引擎'
    const { ruleNo = '', ruleVersion = '', type = '' } = ctx.query || {}
    let details = {}
    if (ruleNo) {
      let res = await getDetail({
        ruleNo,
        ruleVersion,
      })
      if (res.code === '0') {
        details = res.body
      }
    }
    return {
      title,
      details,
      type,
    }
  }
  async componentDidMount() {
    const { dispatch, ruleCategoryList, decisionCodeList } = this.props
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
    const { details, type } = this.state
    return (
      <div className="main-con">
        <h3 className="main-title">深度规则编辑</h3>
        <NfesContext.Consumer>
          {({ goto }) => (
            <DetailsView goto={goto} roles={roles} details={details} type={type}></DetailsView>
          )}
        </NfesContext.Consumer>
      </div>
    )
  }
}
function mapStateToProps(state) {
  const { ruleCategoryList, decisionCodeList } = state
  return { ruleCategoryList, decisionCodeList }
}
export default connect(mapStateToProps)(Index)
