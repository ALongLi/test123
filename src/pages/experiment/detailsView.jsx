import React from 'react'
import BasePage, { MyHocPage } from '@/components/BasePage'
import DetailsView from '@/views/Experiment/DetailsView'

@MyHocPage
class Index extends BasePage {
  render() {
    const { goto, userInfo: { roles } } = this.props
    return (
      <div className="main-con">
        <DetailsView goto={goto} roles={roles} />
      </div>
    )
  }
}

export default Index
