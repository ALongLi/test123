/*
 * @Author: zhenwangYang
 * @Date: 2022-1-6
 * @LastEditTime: 2022-1-17
 * @LastEditors: zhenwangYang
 * @Description: 特征编辑
 */
import React from 'react'
import { MyHocPage } from '@/components/MyBasePage'
import { BasePage } from '@ctrip/nfes-mvc/lib'
import { NfesContext } from '@ctrip/nfes'
import { connect } from 'react-redux'
import DetailsView from '@/views/flow/indicator/DetailsView'
import { identiDetail } from '@/services/flow'
import { getDecisionCode } from '@/redux/actions'
@MyHocPage
class Index extends BasePage {
  static menuRule = ['nse_identification_tree:view'] //菜单权限所用字段
  constructor(props) {
    super(props)
  }
  async getInitialState(ctx) {
    const title = '决策指标详情|风控决策引擎'
    const { ruleNo = '', ruleVersion = '', nodeCode = '', ruleIndex = 0 } = ctx.query || {}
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
      details,
      nodeCode,
      ruleIndex: parseInt(ruleIndex),
    }
  }
  async componentDidMount() {
    // console.log(1111)
    const { dispatch, decisionCodeList } = this.props
    if (decisionCodeList?.treeData?.length === 0) {
      await dispatch(getDecisionCode())
    }
  }
  render() {
    const {
      userInfo: { roles },
    } = this.props
    const { details, nodeCode, ruleIndex } = this.state
    return (
      <div className="main-con">
        <h3 className="main-title">决策指标详情</h3>
        <NfesContext.Consumer>
          {({ goto }) => (
            <DetailsView
              goto={goto}
              roles={roles}
              nodeCode={nodeCode}
              ruleIndex={ruleIndex}
              details={details}></DetailsView>
          )}
        </NfesContext.Consumer>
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
