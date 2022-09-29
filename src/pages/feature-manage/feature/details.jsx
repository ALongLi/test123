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
import { getFeatureTreeData } from '@/redux/actions'
import { getDetail } from '@/services/feature-manage'
@MyHocPage
class Index extends BasePage {
  static menuRule = ['nse_feature:edit'] //菜单权限所用字段
  constructor(props) {
    super(props)
  }
  async getInitialState(ctx) {
    const title = '特征编辑|风控决策引擎'
    const { type = '', ruleNo = '', ruleVersion = '' } = ctx.query || {}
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
      type,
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
    const { type, details } = this.state
    return (
      <div className="main-con">
        {/* <h3 className="main-title">特征编辑</h3> */}

        {<TableList goto={goto} roles={roles} type={type} details={details}></TableList>}
      </div>
    )
  }
}
function mapStateToProps(state) {
  const { featureList } = state
  return { featureList }
}
export default connect(mapStateToProps)(Index)
