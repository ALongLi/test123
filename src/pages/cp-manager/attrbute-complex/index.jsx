/*
 * @Author: zhenwangYang
 * @Date: 2023-4-11
 * @LastEditTime: 2023-4-11
 * @LastEditors: zhenwangYang
 * @Description: 拼接属性管理
 */
import React, { Component } from 'react'
import { MyHocPage } from '@/components/MyBasePage'
import TableList from '@/views/cp-manager/AttrbuteComplex'

@MyHocPage
class Index extends Component {
  render() {
    const {
      userInfo: { roles },
    } = this.props
    return (
      <div className="main-con">
        <TableList roles={roles}></TableList>
      </div>
    )
  }
}

export default Index
