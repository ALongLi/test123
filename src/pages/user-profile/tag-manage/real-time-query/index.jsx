import React from 'react'
import BasePage, { MyHocPage } from '@/components/BasePage'
import  QueryDetail from '@/views/UserProfile/TagManage/RealTimeQuery'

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
        <QueryDetail goto={goto} />
      </div>
    )
  }
}
export default Index