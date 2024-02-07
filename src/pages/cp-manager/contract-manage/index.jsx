/*
 * @Author: zhenwangYang
 * @Date: 2023-1-9
 * @LastEditTime: 2023-4-6
 * @LastEditors: zhenwangYang
 * @Description: 契约属性概览
 */
import React, { Component } from 'react'
import { MyHocPage } from '@/components/BasePage'
import TableList from '@/views/cp-manager/ContractManage'
@MyHocPage
class Index extends Component {
  static menuRule = ['contract_attributes:view'] //菜单权限所用字段
  render() {
    console.log("this.props--",this.props)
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
