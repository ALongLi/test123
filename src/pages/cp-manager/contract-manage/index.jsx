/*
 * @Author: zhenwangYang
 * @Date: 2023-1-9
 * @LastEditTime: 2023-4-6
 * @LastEditors: zhenwangYang
 * @Description: 契约属性概览
 */
import React, { Component } from 'react'
import { MyHocPage } from '@/components/MyBasePage'


import TableList from '@/views/cp-manager/ContractManage'
@MyHocPage
class Index extends Component  {
  static menuRule = ['contract_attributes:view'] //菜单权限所用字段
  async getInitialState() {
    const title = '契约属性概览|风控决策引擎'
    return {
      title,
    }
  }
  render() {
    const {
      userInfo: { roles },
    } = this.props
    return (
      <div className="main-con">
        <NfesContext.Consumer>
          {({ goto }) => <TableList goto={goto} roles={roles}></TableList>}
        </NfesContext.Consumer>
      </div>
    )
  }
}
export default Index
