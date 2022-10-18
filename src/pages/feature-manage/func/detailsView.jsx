/*
 * @Author: zhenwangYang
 * @Date: 2022-1-6
 * @LastEditTime: 2022-1-17
 * @LastEditors: zhenwangYang
 * @Description: 特征编辑
 */
import React from 'react'
import BasePage, { MyHocPage } from '@/components/BasePage'

import { connect } from 'react-redux'
import DetailsView from '@/views/func/DetailsView'
// import { getFeatureTreeData } from '@/redux/actions'
import { view } from '@/services/func'
@MyHocPage
class Index extends BasePage {
  static menuRule = ['nse_feature_function:view'] //菜单权限所用字段
  constructor(props) {
    super(props)
  }
  async getInitialState(ctx) {
    const title = '函数详情|风控决策引擎'
    const { type = '', ruleNo = '', ruleVersion = '' } = ctx.query || {}
    let details = {}
    if (ruleNo) {
      let res = await view({
        ruleNo,
        ruleVersion,
      })
      if (res.code === '0') {
        details = res.body
      }
    }
    return {
      title,
      type,
      details,
    }
  }
  async componentDidMount() {
    // const { dispatch, featureList } = this.props
    // if (featureList?.treeData?.length === 0) {
    //   await dispatch(getFeatureTreeData())
    // }
  }
  render() {
    const {
      userInfo: { roles },
    } = this.props
    const { details } = this.state
    return (
      <div className="main-con">
        {/* <h3 className="main-title">函数详情</h3> */}

        {<DetailsView goto={goto} roles={roles} details={details}></DetailsView>}
      </div>
    )
  }
}
function mapStateToProps(state) {
  const { featureList } = state.common
  return { featureList }
}
export default connect(mapStateToProps)(Index)
