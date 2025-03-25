import React, { Component } from 'react'
import { MyHocPage } from '@/components/BasePage'
import TableList from '@/views/contract/validator-configuration'

@MyHocPage
class Index extends Component {
  static menuRule = ['B00000298'] //菜单权限所用字段
  render() {
    const {
      userInfo: { roles },
      goto,
      query
    } = this.props
    return (
      <div className="main-con">
        <TableList goto={goto} roles={roles} query={query}></TableList>
      </div>
    )
  }
}

export default Index