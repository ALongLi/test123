/*
 * @Author: zhenwangYang
 * @Date: 2023-1-9
 * @LastEditTime: 2023-1-9
 * @LastEditors: zhenwangYang
 * @Description: 数据合并
 */
import React, { Component } from 'react'
import { MyHocPage } from '@/components/BasePage'
import TableList from '@/views/cp-manager/DataMerge'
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
        ></TableList>
      </div>
    )
  }
}
export default Index
