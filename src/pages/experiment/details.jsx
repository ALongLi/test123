import React from 'react'
import BasePage, { MyHocPage } from '@/components/BasePage'
import Details from '@/views/Experiment/Details'

@MyHocPage
class Index extends BasePage {
  render() {
    const { goto, eventPointWrite } = this.props
    return (
      <div className="main-con">
        <Details goto={goto} eventPointWrite={eventPointWrite} />
      </div>
    )
  }
}

export default Index
