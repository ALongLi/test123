import React from 'react'
import BasePage, { MyHocPage } from '@/components/BasePage'
import DetailForm from '@/views/UserProfile/DataSourceManage/Details'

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
        <DetailForm goto={goto}/>
      </div>
    )
  }
}
export default Index