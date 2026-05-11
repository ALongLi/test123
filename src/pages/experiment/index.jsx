import React from 'react'
import BasePage, { MyHocPage } from '@/components/BasePage'
import TableList from '@/views/Experiment/TableList'

@MyHocPage
class Index extends BasePage {
  render() {
    const { userInfo: { roles }, goto } = this.props
    return (
      <div className="main-con">
        <TableList goto={goto} roles={roles} />
      </div>
    )
  }
}

export default Index
