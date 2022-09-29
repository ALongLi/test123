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
import DetailsView from '@/views/FeatureManage/Feature/DetailsView'
import { getFeatureTreeData } from '@/redux/actions'
import { getDetail } from '@/services/feature-manage'
@MyHocPage
class Index extends BasePage {
  static menuRule = ['nse_feature:view'] //菜单权限所用字段
  constructor(props) {
    super(props)
  }
  async getInitialState(ctx) {
    const title = '特征详情|风控决策引擎'
    const { ruleNo = '', ruleVersion = '' } = ctx.query || {}
    let details = {}
    if (ruleNo) {
      let res = await getDetail({
        fName: ruleNo,
        fVersion: ruleVersion,
      })
      if (res.code === '0') {
        details = res.body
      }
    }
    return {
      title,
      details,
    }
  }
  async componentDidMount() {
    const { dispatch, featureList } = this.props
    if (featureList?.treeData?.length === 0) {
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
        {/* <h3 className="main-title">特征详情</h3> */}

        {<DetailsView goto={goto} roles={roles} details={details}></DetailsView>}
      </div>
    )
  }
}
function mapStateToProps(state) {
  const { featureList } = state
  return { featureList }
}
export default connect(mapStateToProps)(Index)
