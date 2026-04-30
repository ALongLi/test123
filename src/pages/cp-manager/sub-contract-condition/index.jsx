/**
 * @Description: 子契约条件
 */
import React, { Component } from 'react'
import { MyHocPage } from '@/components/BasePage'
import TableList from '@/views/cp-manager/SubContractCondition'
@MyHocPage
class Index extends Component {
  render() {
    const {
      userInfo: { roles },
      goto,
      eventPointRead,
      eventPointWrite,
    } = this.props
    return (
      <div className="main-con">
        <TableList
          goto={goto}
          roles={roles}
          eventPointRead={eventPointRead}
          eventPointWrite={eventPointWrite}
        ></TableList>
      </div>
    )
  }
}
export default Index
