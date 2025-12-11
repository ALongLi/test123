/*
 * @Author: zhenwangYang
 * @Date: 2022-1-13
 * @LastEditTime: 2022-1-17
 * @LastEditors: zhenwangYang
 * @Description: 特征详情
 */
import React from 'react'
import BasePage, { MyHocPage } from '@/components/BasePage'

import { connect } from 'react-redux'
import TableList from '@/views/FeatureManage/Feature/Details'
import { getDetail } from '@/services/feature-manage'
import { getFeatureTreeData } from '@/store/stateSlice/commonSlice'
@MyHocPage
class Index extends BasePage {
  static menuRule = ['nse_feature:edit'] //菜单权限所用字段
  constructor(props) {
    super(props)
  }

  async componentDidMount() {
    const { type = '', ruleNo = '', ruleVersion = '' } = this.props.query || {}
    let details
    if (ruleNo) {
      let res = await getDetail({
        fName: ruleNo,
        fVersion: ruleVersion,
      })
      if (res.code === '0') {
        details = res.body
      }
    }
    this.setState({ ...this.state, details, type })
    const { dispatch, featureList } = this.props
    if (featureList?.treeData?.length === 0) {
      await dispatch(getFeatureTreeData())
    }
  }
  render() {
    const { type, details } = this.state
    return (
      <div className="main-con">
        <TableList
          {...this.props}
          details={{
            configMark: 'Normal',
            ...details,
          }}></TableList>
      </div>
    )
  }
}
function mapStateToProps(state) {
  const { featureList } = state.common
  return { featureList }
}
export default connect(mapStateToProps)(Index)
