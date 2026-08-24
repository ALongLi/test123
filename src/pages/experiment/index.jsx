import React from 'react'
import BasePage, { MyHocPage } from '@/components/BasePage'
import TableList from '@/views/Experiment/TableList'

@MyHocPage
class Index extends BasePage {
  render() {
    const { userInfo: { roles }, goto, eventPointRead } = this.props
    return (
      <div className="main-con">
        <TableList goto={goto} roles={roles} eventPointRead={eventPointRead} />
      </div>
    )
  }
}

export default Index
