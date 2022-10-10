/*
 * @Author: zhenwangYang
 * @Date: 2022-2-28
 * @LastEditTime: 2022-2-28
 * @LastEditors: zhenwangYang
 * @Description: 深度规则
 */
import React from 'react'
import BasePage,{ MyHocPage } from '@/components/BasePage'
import { connect } from 'react-redux'
import TableList from '@/views/StrategyManage/RuleDepth/TableList'
import { getRuleCategory } from '@/store/stateSlice/commonSlice'
@MyHocPage
class Index extends BasePage {
  static menuRule = ['nse_deep_rule:view'] //菜单权限所用字段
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
      eventPoint,
    } = this.props
    return (
      <div className="main-con">
        <TableList goto={this.props.goto} roles={roles} eventPoint={eventPoint} />
      </div>
    )
  }
}
function mapStateToProps(state) {
  const { ruleCategoryList } = state.common
  return { ruleCategoryList }
}
export default connect(mapStateToProps)(Index)
