/*
 * @Author: zhenwangYang
 * @Date: 2023-4-7
 * @LastEditTime: 2023-4-7
 * @LastEditors: zhenwangYang
 * @Description: 标准属性管理
 */
import React, { Component } from 'react'
import { MyHocPage } from '@/components/MyBasePage'
import TableList from '@/views/cp-manager/AttrbuteScript'

@MyHocPage
class Index extends Component {
  render() {
    const {
      userInfo: { roles },
      goto,
    } = this.props
    return (
      <div className="main-con">
        <TableList goto={goto} roles={roles}></TableList>
      </div>
    )
  }
}

export default Index
