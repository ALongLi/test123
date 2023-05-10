/*
 * @Author: zhenwangYang
 * @Date: 2023-1-9
 * @LastEditTime: 2023-1-9
 * @LastEditors: zhenwangYang
 * @Description: 数据合并
 */
import React, { Component } from 'react'
import { MyHocPage } from '@/components/MyBasePage'
import TableList from '@/views/cp-manager/DataMerge'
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
