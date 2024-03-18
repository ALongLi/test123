/*
 * @Author: zhenwangYang
 * @Date: 2023-4-11
 * @LastEditTime: 2023-4-11
 * @LastEditors: zhenwangYang
 * @Description: 拼接属性管理
 */
import React, { Component } from 'react'
import { MyHocPage } from '@/components/BasePage'
import TableList from '@/views/cp-manager/AttrbuteComplex'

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
        <TableList roles={roles} goto={goto}
         eventPointRead={eventPointRead} 
         eventPointWrite={eventPointWrite}
        ></TableList>
      </div>
    )
  }
}

export default Index
