/*
 * @Author: zhenwangYang
 * @Date: 2022-4-6
 * @LastEditTime: 2023-5-18
 * @LastEditors: zhenwangYang
 * @Description: counter
 */
import React, { Component } from 'react'
import { MyHocPage } from '@/components/BasePage'
import TableList from '@/views/counter/TableList'
@MyHocPage
class Index extends Component {
  render() {
    const {
      userInfo: { roles },
      eventPoint,
      eventPointRead,
      eventPointWrite,
      goto,
    } = this.props
    return (
      <div className="main-con">
        <TableList goto={goto} roles={roles} eventPoint={eventPoint} eventPointRead={eventPointRead} 
    eventPointWrite={eventPointWrite}></TableList>
      </div>
    )
  }
}
export default Index
