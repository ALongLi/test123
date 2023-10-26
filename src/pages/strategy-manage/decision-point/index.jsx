/*
 * @Author: binbinyu
 * @Date: 2023-10-26
 * @LastEditTime: 2023-10-26
 * @LastEditors: binbinyu
 * @Description: 决策分管理
 */
import React from 'react'
import BasePage,{ MyHocPage } from '@/components/BasePage'
import { connect } from 'react-redux'
import TableList from '@/views/StrategyManage/DecisionCode/TableList'
import { getDecisionCode } from '@/store/stateSlice/commonSlice'
@MyHocPage
class Index extends BasePage {
  static menuRule = ['decision_code:view'] //菜单权限所用字段
  constructor(props) {
    super(props)
  }
  async componentDidMount() {
    const { dispatch, decisionCodeList } = this.props
    if (decisionCodeList?.treeData?.length === 0) {
      await dispatch(getDecisionCode()) // 调接口获取决策分管理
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
  const { decisionCodeList } = state.common
  console.log("decisionCodeList---",decisionCodeList) // 包括一级分类 二级分类 和 表格数据treeData 
  return { decisionCodeList }
}
export default connect(mapStateToProps)(Index)
