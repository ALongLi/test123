import React, { Component } from 'react'
import { MyHocPage } from '@/components/BasePage'
import Analysis from '@/views/contract/contract-scene/Analysis'

@MyHocPage
class Index extends Component {
  static menuRule = ['B00000273']

  render() {
    const { goto, query } = this.props
    return (
      <div className="main-con">
        <Analysis goto={goto} query={query} />
      </div>
    )
  }
}

export default Index
