/*
 * @Author: zhenwangYang
 * @Date: 2023-4-6
 * @LastEditTime: 2023-4-14
 * @LastEditors: zhenwangYang
 * @Description: 业务契约管理
 */
import React, { Component } from 'react'
import { MyHocPage } from '@/components/BasePage'
import TableList from '@/views/cp-manager/ContractBusiness'
@MyHocPage
class Index extends Component {
  render() {
    const {
      userInfo: { roles },
      goto,
      eventPointRead,
      eventPointWrite
    } = this.props
    return (
      <div className="main-con">
        <TableList goto={goto} roles={roles}
        eventPointRead={eventPointRead}
        eventPointWrite={eventPointWrite}></TableList>
      </div>
    )
  }
}
export default Index
