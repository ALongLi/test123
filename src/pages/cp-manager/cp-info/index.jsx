/*
 * @Author: zhenwangYang
 * @Date: 2021-10-22
 * @LastEditTime: 2023-5-10
 * @LastEditors: zhenwangYang
 * @Description: CP管理
 */
import React, { Component } from 'react'
import MyBasePage, { MyHocPage } from '@/components/BasePage'
import TableList from '@/views/cp-manager/CpInfo/TableList'
@MyHocPage
class Index extends MyBasePage {
  // static title = '场景契约|风控决策引擎'
  // static menuRule = ['scene_contract:view'] //菜单权限所用字段
  componentDidMount() {
    // console.log(this.props)
  }
  render() {
    const {
      userInfo: { roles },
      goto,
    } = this.props
    return (
      <div className="main-con">
        <TableList goto={goto} roles={roles} />
      </div>
    )
  }
}

export default Index
