import React from 'react'
import BasePage,{ MyHocPage } from '@/components/BasePage'
import TableList from '@/views/UserProfile/DataSourceManage/TableList'

@MyHocPage
class Index extends BasePage {
  constructor(props) {
    super(props)
  }
  
  componentDidMount() {
    // console.log(this.props)
  }

  render() {
    const {
      userInfo: { roles },
      goto
    } = this.props
    return (
      <div className="main-con">
        <TableList goto={goto} roles={roles}/>
      </div>
    )
  }
}
export default Index