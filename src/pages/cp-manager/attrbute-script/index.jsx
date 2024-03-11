/*
 * @Author: zhenwangYang
 * @Date: 2023-4-7
 * @LastEditTime: 2023-4-7
 * @LastEditors: zhenwangYang
 * @Description: 标准属性管理
 */
import React, { Component } from 'react'
import { MyHocPage } from '@/components/BasePage'
import TableList from '@/views/cp-manager/AttrbuteScript'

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
        <TableList 
         eventPointRead={eventPointRead} 
         eventPointWrite={eventPointWrite} goto={goto} roles={roles}></TableList>
      </div>
    )
  }
}

export default Index
