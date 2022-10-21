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
import FlowView from '@/views/flow/recognition/Detail'
import { identiDetail } from '@/services/flow'
import { getFeatureTreeData,getDecisionCode } from '@/store/stateSlice/commonSlice'
@MyHocPage
class Index extends MyBasePage {
  static menuRule = ['nse_identification_tree:edit'] //菜单权限所用字段
  constructor(props) {
    super(props)
  }
  async componentDidMount() {
    const { dispatch, decisionCodeList } = this.props
    const { type = '', ruleNo = '', ruleVersion = '' } = this.props.query || {}
    let details = { }
    if (ruleNo) {
      let res = await identiDetail({
        treeNo:ruleNo,
        ruleVersion,
      })
      if (res.code === '0') {
        details = res.body
      }
    }
    this.setState({
      type,
      details,
      ruleVersion
    })
    if (decisionCodeList?.treeData?.length === 0) {
      await dispatch(getDecisionCode())
    }
  }
  render() {
    const {
      userInfo: { roles },
    } = this.props
    const { type, details,ruleVersion } = this.state
    return (
      <div className="main-con">
        <h3 className="main-title">{`识别树编辑`}</h3>
        {details &&  <FlowView goto={this.props.goto} type={type} ruleVersion={ruleVersion} roles={roles} details={details} />}
      </div>
    )
  }
}
function mapStateToProps(state) {
  const { decisionCodeList } = state.common
  return { decisionCodeList }
}
export default connect(mapStateToProps)(Index)
