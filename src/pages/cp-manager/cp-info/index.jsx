/*
 * @Author: zhenwangYang
 * @Date: 2021-10-22
 * @LastEditTime: 2023-5-10
 * @LastEditors: zhenwangYang
 * @Description: CP管理
 */
import React, { Component } from 'react'
import { MyHocPage } from '@/components/BasePage'
import TableList from '@/views/cp-manager/CpInfo/TableList'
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
        eventPointWrite={eventPointWrite}
        />
      </div>
    )
  }
}

export default Index
