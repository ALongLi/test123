/*
 * @Author: binbinyu
 * @Date: 2023-10-26
 * @LastEditTime: 2023-10-26
 * @LastEditors: binbinyu
 * @Description: 决策分管理
 */
import React from 'react'
import BasePage,{ MyHocPage } from '@/components/BasePage'
import TableList from '@/views/StrategyManage/DesionPoint/TableList'

@MyHocPage
class Index extends BasePage {
  static menuRule = ['decision_code:view'] //菜单权限所用字段
  constructor(props) {
    super(props)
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
        <TableList goto={this.props.goto} roles={roles}     eventPoint={eventPoint}
        eventPointRead={eventPointRead} eventPointWrite={eventPointWrite} />
      </div>
    )
  }
}
export default Index
