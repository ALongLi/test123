/*
 * @Author: zhenwangYang
 * @Date: 2022-1-6
 * @LastEditTime: 2022-1-17
 * @LastEditors: zhenwangYang
 * @Description: 特征编辑
 */
import React from 'react'
import MyBasePage,{ MyHocPage } from '@/components/BasePage'
// import { BasePage } from '@ctrip/nfes-mvc/lib'
// import { NfesContext } from '@ctrip/nfes'
import { connect } from 'react-redux'
import DetailsView from '@/views/flow/recognition/DetailsView'
import { identiDetail } from '@/services/flow'
import { getFeatureTreeData,getDecisionCode } from '@/store/stateSlice/commonSlice'
@MyHocPage
class Index extends MyBasePage {
  static menuRule = ['nse_identification_tree:view'] //菜单权限所用字段
  constructor(props) {
    super(props)
  }
  async componentDidMount() {
    // console.log(1111)
    const { dispatch, decisionCodeList } = this.props
    const { ruleNo = '', ruleVersion = '' } = this.props.query || {}
    let details = {}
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
    const { details,ruleVersion } = this.state
    return (
      <div className="main-con">
        <h3 className="main-title">识别树详情</h3>
        {/* <NfesContext.Consumer>
          {({ goto }) => <DetailsView goto={goto} roles={roles} ruleVersion={ruleVersion} details={details}></DetailsView>}
        </NfesContext.Consumer> */}
        {details && <DetailsView goto={this.props.goto} roles={roles} ruleVersion={ruleVersion} details={details} />}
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
