/*
 * @Author: zhenwangYang
 * @Date: 2022-1-6
 * @LastEditTime: 2022-1-6
 * @LastEditors: zhenwangYang
 * @Description: 特征
 */
import React from 'react'
import BasePage, { MyHocPage } from '@/components/BasePage'
// import { connect } from 'react-redux'
import TableList from '@/views/customDecision'
@MyHocPage
class Index extends BasePage {
  constructor(props) {
    super(props)
  }

  render() {
    const {
      userInfo: { roles },
      eventPointRead,
      eventPointWrite
    } = this.props
    return (
      <div className="main-con">
        <TableList {...this.props} eventPointRead={eventPointRead} eventPointWrite={eventPointWrite} />
      </div>
    )
  }
}
export default Index
