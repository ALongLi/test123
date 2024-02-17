/*
 * @Author: zhenwangYang
 * @Date: 2022-2-8
 * @LastEditTime: 2022-2-8
 * @LastEditors: zhenwangYang
 * @Description: 快速规则
 */
import React from 'react'
import BasePage,{ MyHocPage } from '@/components/BasePage'
import { connect } from 'react-redux'
import TableList from '@/views/StrategyManage/RuleSpeed/TableList'
import { getRuleCategory } from '@/store/stateSlice/commonSlice'
@MyHocPage
class Index extends BasePage {
  static menuRule = ['nse_fast_rule:view'] //菜单权限所用字段
  constructor(props) {
    super(props)
  }
  async componentDidMount() {
    const title = '快速规则|风控决策引擎'
    const { dispatch, ruleCategoryList } = this.props
    if (ruleCategoryList?.treeData?.length === 0) {
      await dispatch(getRuleCategory())
    }
    this.setState({
      title
    })
    return {
      title,
    }
  }
  render() {
    const {
      userInfo: { roles },
      eventPoint,
      eventPointRead,
      eventPointWrite
    } = this.props
    return (
      <div className="main-con">
        <TableList goto={this.props.goto} roles={roles} eventPoint={eventPoint} 
        eventPointRead={eventPointRead} eventPointWrite={eventPointWrite} />
      </div>
    )
  }
}
function mapStateToProps(state) {
  const { ruleCategoryList } = state.common
  return { ruleCategoryList }
}
export default connect(mapStateToProps)(Index)
