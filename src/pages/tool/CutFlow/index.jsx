/*
 * @Author: binbinyu
 * @Date: 2023-11-22
 * @LastEditTime: 2023-11-22
 * @LastEditors: binbinyu
 * @Description: Action推送管理
 */
import React from 'react'
import BasePage,{ MyHocPage } from '@/components/BasePage'
import { connect } from 'react-redux'
import TableList from '@/views/StrategyManage/PushAction/TableList'
import { getRuleCategory } from '@/store/stateSlice/commonSlice'
@MyHocPage
class Index extends BasePage {
  static menuRule = ['nse_push_action:view'] //菜单权限所用字段 要修改
  constructor(props) {
    super(props)
  }
  async componentDidMount() {
    const title = '切流规则管理|风控决策引擎'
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
    } = this.props
    return (
      <div className="main-con">
        <TableList goto={this.props.goto} roles={roles} eventPoint={eventPoint} />
      </div>
    )
  }
}
function mapStateToProps(state) {
  console.log("state---",state)
  const { ruleCategoryList } = state.common

  return { ruleCategoryList }
}
export default connect(mapStateToProps)(Index)
