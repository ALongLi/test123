/*
 * @Author: zhenwangYang
 * @Date: 2022-1-6
 * @LastEditTime: 2022-1-17
 * @LastEditors: zhenwangYang
 * @Description: 特征
 */
import React from 'react'
import BasePage, { MyHocPage } from '@/components/BasePage'

import { connect } from 'react-redux'
import TableList from '@/views/FeatureManage/Feature/TableList-CommonTool'
import { getFeatureTreeData } from '@/redux/actions'
@MyHocPage
class Index extends BasePage {
  static menuRule = ['nse_feature:view'] //菜单权限所用字段
  constructor(props) {
    super(props)
  }
  async getInitialState(ctx) {
    const title = '特征|风控决策引擎'
    console.log('ctx------', ctx)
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
  render() {
    const {
      userInfo: { roles },
    } = this.props
    return (
      <div className="main-con">
        {/* <h3 className="main-title">特征</h3> */}

        {<TableList goto={goto} roles={roles}></TableList>}
      </div>
    )
  }
}
function mapStateToProps(state) {
  const { featureList } = state.common
  return { featureList }
}
export default connect(mapStateToProps)(Index)
