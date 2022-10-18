/*
 * @Author: zhenwangYang
 * @Date: 2022-1-6
 * @LastEditTime: 2022-1-10
 * @LastEditors: zhenwangYang
 * @Description: 特征详情
 */
import React from 'react'
import { MyHocPage } from '@/components/MyBasePage'
import { BasePage } from '@ctrip/nfes-mvc/lib'
import { NfesContext } from '@ctrip/nfes'
import { connect } from 'react-redux'
import { getDecisionCode } from '@/redux/actions'
// import { connect } from 'react-redux'
import FlowView from '@/views/flow/indicator/Detail'
import { identiDetail } from '@/services/flow'
@MyHocPage
class Index extends BasePage {
  static menuRule = ['nse_identification_tree:edit'] //菜单权限所用字段
  constructor(props) {
    super(props)
  }
  async getInitialState(ctx) {
    const title = '指标规则编辑|风控决策引擎'

    const {
      type = '',
      ruleNo = '',
      ruleVersion = '',
      nodeCode = '',
      ruleIndex = 0,
    } = ctx.query || {}
    let details = {}
    if (ruleNo) {
      let res = await identiDetail({
        treeNo: ruleNo,
        ruleVersion,
      })
      if (res.code === '0') {
        details = res.body
      }
    }

    return {
      title,
      type,
      nodeCode,
      ruleIndex: parseInt(ruleIndex),
      details,
      ruleVersion,
    }
  }
  async componentDidMount() {
    const { dispatch, decisionCodeList } = this.props
    if (decisionCodeList?.treeData?.length === 0) {
      await dispatch(getDecisionCode())
    }
  }
  render() {
    const {
      userInfo: { roles },
    } = this.props
    const { type, nodeCode, ruleIndex, details, ruleVersion } = this.state
    return (
      <div className="main-con">
        <h3 className="main-title">{`指标规则编辑`}</h3>
        <NfesContext.Consumer>
          {({ goto }) => (
            <FlowView
              goto={goto}
              type={type}
              roles={roles}
              ruleVersion={ruleVersion}
              nodeCode={nodeCode}
              ruleIndex={ruleIndex}
              details={details}
            />
          )}
        </NfesContext.Consumer>
      </div>
    )
  }
}
function mapStateToProps(state) {
  const { decisionCodeList } = state.common
  return { decisionCodeList }
}
export default connect(mapStateToProps)(Index)
