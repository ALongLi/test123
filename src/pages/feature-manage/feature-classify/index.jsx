/*
 * @Author: zhenwangYang
 * @Date: 2022-1-6
 * @LastEditTime: 2022-1-6
 * @LastEditors: zhenwangYang
 * @Description: 特征
 */
import React from 'react'
import BasePage, { MyHocPage, withNavigation } from '@/components/BasePage'

import { connect } from 'react-redux'
import TableList from '@/views/FeatureManage/FeatureClassify/TableList'
import { getFeatureTreeData } from '@/store/stateSlice/commonSlice'
// import { getFeatureTreeData } from '@/redux/actions'
@MyHocPage
class Index extends BasePage {
  static menuRule = ['nse_feature:view'] //菜单权限所用字段
  constructor(props) {
    super(props)
  }
  currentDomain = {}
  async getInitialState(ctx) {
    const title = '特征分类|风控决策引擎'
    return {
      title,
    }
  }
  async componentDidMount() {
    const { dispatch, featureList } = this.props
    if (featureList?.treeData?.length === 0) {
      await dispatch(getFeatureTreeData())
    }
  }
  // componentDidUpdate = async () => {
  //   const { userInfo, dispatch } = this.props
  //   if (userInfo.currentDomain.code !== this.currentDomain.code) {
  //     //切换了右上角的风险域，重新处理下自己业务

  //     this.currentDomain = userInfo.currentDomain
  //     // await dispatch(getFeatureTreeData())
  //   }
  // }
  render() {
    const {
      userInfo: { roles },
    } = this.props
    return (
      <div className="main-con">
        {/* <h3 className="main-title">特征分类</h3> */}

        {<TableList {...this.props}></TableList>}
      </div>
    )
  }
}
function mapStateToProps(state) {
  const { featureList } = state.common
  return { featureList }
}
// withNavigation(Index)
export default connect(mapStateToProps)(withNavigation(Index))
