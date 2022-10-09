/*
 * @Author: hyhua
 * @Date: 2022-1-24
 * @LastEditTime: 2022-1-24
 * @LastEditors: hyhua
 * @Description: 规则分类
 */
import React from 'react'
import BasePage,{ MyHocPage } from '@/components/BasePage'
import { connect } from 'react-redux'
import TableList from '@/views/StrategyManage/RuleClassify/TableList'
import { getRuleCategory } from '@/store/stateSlice/commonSlice'
@MyHocPage
class Index extends BasePage {
  //   static menuRule = [] //菜单权限所用字段
  constructor(props) {
    super(props)
  }
  async componentDidMount() {
    const { dispatch, ruleCategoryList } = this.props
    if (ruleCategoryList?.treeData?.length === 0) {
      await dispatch(getRuleCategory())
    }
  }
  render() {
    const {
      userInfo: { roles },
    } = this.props
    return (
      <div className="main-con">
        <TableList goto={this.props.goto} roles={roles} />
      </div>
    )
  }
}
function mapStateToProps(state) {
  const { ruleCategoryList } = state.common
  return { ruleCategoryList }
}
export default connect(mapStateToProps)(Index)
