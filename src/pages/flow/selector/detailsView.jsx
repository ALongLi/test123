/*
 * @Author: zhenwangYang
 * @Date: 2022-1-6
 * @LastEditTime: 2022-1-17
 * @LastEditors: zhenwangYang
 * @Description: 特征编辑
 */
import React from 'react'
import BasePage,{ MyHocPage } from '@/components/BasePage'
// import { BasePage } from '@ctrip/nfes-mvc/lib'
// import { NfesContext } from '@ctrip/nfes'
import { connect } from 'react-redux'
import DetailsView from '@/views/flow/selector/DetailsView'
import { detail } from '@/services/flow'
import { getFeatureTreeData } from '@/store/stateSlice/commonSlice'
@MyHocPage
class Index extends BasePage {
  static title = '选择器详情|风控决策引擎'
  static menuRule = ['nse_flow_selector:view'] //菜单权限所用字段
  state={}
  constructor(props) {
    super(props)
  }
  // async getInitialState(ctx) {
    
  //   const { ruleNo = '', ruleVersion = '' } = ctx.query || {}
  //   let details = {}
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
  //     details,
  //   }
  // }
  async componentDidMount() {
    // console.log(1111)
    const { ruleNo = '', ruleVersion = '' }=this.props.query
    const { dispatch, decisionCodeList } = this.props
    let details = {}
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
      details
    })
    if (decisionCodeList?.treeData?.length === 0) {
      await dispatch(getFeatureTreeData())
    }
  }
  render() {
    const {
      userInfo: { roles },
    } = this.props
    const { details } = this.state
    return (
      <div className="main-con">
        <h3 className="main-title">选择器详情</h3>
        {/* <NfesContext.Consumer>
          {({ goto }) => <DetailsView goto={goto} roles={roles} details={details}></DetailsView>}
        </NfesContext.Consumer> */}
        {details && <DetailsView goto={this.props.goto} roles={roles} details={details} />}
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
