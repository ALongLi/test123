/*
 * @Author: zhenwangYang
 * @Date: 2023-4-4
 * @LastEditTime: 2023-4-4
 * @LastEditors: zhenwangYang
 * @Description: 场景管理
 */
import React, { Component } from 'react'
import { MyHocPage } from '@/components/BasePage'
import TableList from '@/views/cp-manager/SceneManage'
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
        eventPointWrite={eventPointWrite}></TableList>
      </div>
    )
  }
}
export default Index
